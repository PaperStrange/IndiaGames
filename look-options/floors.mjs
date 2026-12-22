import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const source = await readFile(process.argv[2], 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
page.on('pageerror', (error) => { throw error; });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">${source}</body></html>`);

const OVERLAP_LIMIT = 0.6, GROUND_CONTRAST_FLOOR = 3;
const rows = await page.evaluate(() => {
  const api = window.lookSamples, GRID = 160, TIMES = [1, 2.2, 4.6, 6.2, 8], report = [];
  const toLinear = (v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; };
  const luminance = (data, at) => .2126 * toLinear(data[at]) + .7152 * toLinear(data[at + 1]) + .0722 * toLinear(data[at + 2]);
  const contrast = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);

  // 轮廓：把透明画布缩放到 640×360，从边缘向内填充透明区域，剩下的就是带内部的外形
  const outline = (layer) => {
    const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 360;
    const context = canvas.getContext('2d'); context.imageSmoothingEnabled = false; context.drawImage(layer, 0, 0, 640, 360);
    const { data } = context.getImageData(0, 0, 640, 360), outside = new Uint8Array(640 * 360), queue = [];
    const visit = (x, y) => { const at = y * 640 + x; if (x < 0 || y < 0 || x > 639 || y > 359 || outside[at] || data[at * 4 + 3] > 127) return; outside[at] = 1; queue.push(at); };
    for (let x = 0; x < 640; x += 1) { visit(x, 0); visit(x, 359); }
    for (let y = 0; y < 360; y += 1) { visit(0, y); visit(639, y); }
    while (queue.length) { const at = queue.pop(), x = at % 640, y = (at - x) / 640; visit(x - 1, y); visit(x + 1, y); visit(x, y - 1); visit(x, y + 1); }
    let left = 640, right = 0, top = 360, bottom = 0, area = 0;
    outside.forEach((out, at) => { if (out) return; const x = at % 640, y = (at - x) / 640; area += 1; left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); });
    return { data, inside: (x, y) => x >= 0 && y >= 0 && x < 640 && y < 360 && !outside[y * 640 + x], left, right, top, bottom, area };
  };
  // 两个外形按外框中心对齐后，共有面积除以合并面积
  const overlap = (a, b) => {
    const centre = (o) => [Math.round((o.left + o.right) / 2), Math.round((o.top + o.bottom) / 2)], [ax, ay] = centre(a), [bx, by] = centre(b);
    let both = 0, any = 0;
    for (let y = -GRID; y <= GRID; y += 1) for (let x = -GRID; x <= GRID; x += 1) { const p = a.inside(ax + x, ay + y), q = b.inside(bx + x, by + y); if (p && q) both += 1; if (p || q) any += 1; }
    return both / any;
  };
  // 玩家身上最清楚的 15% 像素所达到的对比度；底色取外形外 3 到 10 个单位一圈的中位数
  const againstGround = (body, frame) => {
    const ring = [], levels = [];
    for (let y = body.top - 10; y <= body.bottom + 10; y += 1) for (let x = body.left - 10; x <= body.right + 10; x += 1) {
      if (x < 0 || y < 0 || x > 639 || y > 359) continue;
      const at = (y * 640 + x) * 4;
      if (body.inside(x, y)) { if (body.data[at + 3] > 250) levels.push(luminance(body.data, at)); continue; }
      let near = false, close = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) { if (body.inside(Math.round(x + dx * 10), Math.round(y + dy * 10))) near = true; if (body.inside(Math.round(x + dx * 3), Math.round(y + dy * 3))) close = true; }
      if (near && !close) ring.push(luminance(frame, at));
    }
    ring.sort((a, b) => a - b); const ground = ring[ring.length >> 1];
    return levels.map((level) => contrast(level, ground)).sort((a, b) => b - a)[Math.floor(levels.length * .15)];
  };
  for (let index = 0; index < api.count; index += 1) {
    let worstOverlap = 0, one = 99, two = 99, sizes = '';
    for (const time of TIMES) {
      const layers = api.bodiesAt(index, time), a = outline(layers.one), b = outline(layers.two);
      if (!a.area || !b.area) throw new Error(`sample ${index + 1} draws no player at ${time}`);
      const small = document.createElement('canvas'); small.width = 640; small.height = 360;
      const context = small.getContext('2d'); context.drawImage(api.canvas(index), 0, 0, 640, 360);
      const frame = context.getImageData(0, 0, 640, 360).data;
      worstOverlap = Math.max(worstOverlap, overlap(a, b)); one = Math.min(one, againstGround(a, frame)); two = Math.min(two, againstGround(b, frame));
      if (time === 1) sizes = `${a.right - a.left}x${a.bottom - a.top} and ${b.right - b.left}x${b.bottom - b.top}`;
    }
    // 颜色：全部不同颜色、面积不低于 0.3% 的颜色，以及等于某个 ink 或位于两个 ink 之间的像素比例
    api.renderAt(index, api.still); const canvas = api.canvas(index), { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height), counts = new Map();
    for (let at = 0; at < data.length; at += 4) { const key = (data[at] << 16) | (data[at + 1] << 8) | data[at + 2]; counts.set(key, (counts.get(key) ?? 0) + 1); }
    const inks = api.inks[index].map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))), pixels = data.length / 4;
    const toSegment = (p, a, b) => { const d = b.map((v, i) => v - a[i]), length = d.reduce((sum, v) => sum + v * v, 0), share = length ? Math.min(1, Math.max(0, d.reduce((sum, v, i) => sum + v * (p[i] - a[i]), 0) / length)) : 0; return Math.hypot(...p.map((v, i) => v - a[i] - d[i] * share)); };
    let exact = 0, between = 0, main = 0; const strangers = [];
    for (const [key, count] of counts) {
      const p = [key >> 16, (key >> 8) & 255, key & 255], isInk = inks.some((ink) => toSegment(p, ink, ink) < 6), isBetween = isInk || inks.some((a, i) => inks.slice(i + 1).some((b) => toSegment(p, a, b) < 10));
      if (isInk) exact += count; if (isBetween) between += count;
      if (count / pixels >= .003) { main += 1; if (!isInk) strangers.push(`#${key.toString(16).padStart(6, '0')} ${(100 * count / pixels).toFixed(1)}%`); }
    }
    report.push({ name: `${index + 1} ${api.names[index]}`, overlap: worstOverlap, one, two, sizes, colours: counts.size, main, inks: inks.length, exact: exact / pixels, between: between / pixels, strangers });
  }
  return report;
});
await browser.close();
let failures = 0;
for (const row of rows) {
  const problems = [row.overlap > OVERLAP_LIMIT && 'outlines too alike', row.one < GROUND_CONTRAST_FLOOR && 'player one unclear', row.two < GROUND_CONTRAST_FLOOR && 'player two unclear'].filter(Boolean);
  failures += problems.length;
  console.log(`${row.name}: overlap ${row.overlap.toFixed(2)} (${row.sizes}); ground one ${row.one.toFixed(2)}, two ${row.two.toFixed(2)}; colours ${row.colours}, main ${row.main}, inks ${row.inks}, on an ink ${(100 * row.exact).toFixed(1)}%, ink or between ${(100 * row.between).toFixed(1)}%${problems.length ? ` FAIL ${problems.join(', ')}` : ''}`);
  if (row.strangers.length) console.log(`   main colours beside the inks: ${row.strangers.slice(0, 14).join(', ')}`);
}
console.log(`FAILURES ${failures}`);
process.exitCode = failures ? 1 : 0;
