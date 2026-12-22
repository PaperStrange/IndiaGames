import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const source = await readFile(process.argv[2], 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
page.on('pageerror', (error) => { throw error; });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">${source}</body></html>`);

const rows = await page.evaluate(() => {
  const api = window.lookSamples, TIMES = [1, 2.2, 4.6, 6.2, 8], W = 160, H = 90, CELL = 4;
  // 投影条件（假设值）：白与黑只有 7:1，环境光相当于白色的 1/6；屏幕另按 0.05 计算
  const PROJECTOR_VEIL = 1 / 6, SCREEN_VEIL = .05;
  const toLinear = (v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; };
  const LINEAR = Float64Array.from({ length: 256 }, (_, v) => toLinear(v));
  const ratio = (a, b, veil) => (Math.max(a, b) + veil) / (Math.min(a, b) + veil);
  const percentile = (list, share) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * share))];
  const read = (canvas) => { const small = document.createElement('canvas'); small.width = 640; small.height = 360; const context = small.getContext('2d'); context.drawImage(canvas, 0, 0, 640, 360); return context.getImageData(0, 0, 640, 360).data; };
  const level = (data, at) => .2126 * LINEAR[data[at]] + .7152 * LINEAR[data[at + 1]] + .0722 * LINEAR[data[at + 2]];
  // 远看：每 4×4 个单位的亮度在线性空间取平均
  const far = (data, value) => { const cells = new Float64Array(W * H); for (let y = 0; y < 360; y += 1) for (let x = 0; x < 640; x += 1) cells[(y >> 2) * W + (x >> 2)] += value(data, (y * 640 + x) * 4) / CELL ** 2; return cells; };
  const playerFar = (layer, cells, veil) => {
    const cover = far(read(layer), (data, at) => data[at + 3] / 255), body = [], ring = [];
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      if (cover[y * W + x] > .3) { body.push(cells[y * W + x]); continue; }
      let near = false, touching = false;
      for (let j = -3; j <= 3; j += 1) for (let i = -3; i <= 3; i += 1) { const q = (y + j) * W + x + i; if (y + j < 0 || y + j >= H || x + i < 0 || x + i >= W || cover[q] <= .3) continue; near = true; if (Math.max(Math.abs(i), Math.abs(j)) < 2) touching = true; }
      if (near && !touching) ring.push(cells[y * W + x]);
    }
    const ground = percentile(ring, .5);
    return percentile(body.map((value) => ratio(value, ground, veil)), .85);
  };
  const report = [];
  for (let index = 0; index < api.count; index += 1) {
    let one = 99, two = 99, text = 99, letters = 999; const moving = [];
    for (const time of TIMES) {
      const layers = api.bodiesAt(index, time), texts = api.renderAt(index, time), data = read(api.canvas(index)), cells = far(data, level);
      one = Math.min(one, playerFar(layers.one, cells, PROJECTOR_VEIL)); two = Math.min(two, playerFar(layers.two, cells, PROJECTOR_VEIL));
      for (const { left, top, right, bottom } of texts) {
        const box = []; for (let y = Math.max(0, Math.floor(top)); y < Math.min(360, bottom); y += 1) for (let x = Math.max(0, Math.floor(left)); x < Math.min(640, right); x += 1) box.push(level(data, (y * 640 + x) * 4));
        text = Math.min(text, ratio(percentile(box, .95), percentile(box, .05), PROJECTOR_VEIL)); letters = Math.min(letters, bottom - top);
      }
      api.renderAt(index, time + .25); const later = read(api.canvas(index)); let changed = 0;
      for (let at = 0; at < data.length; at += 4) if (Math.abs(data[at] - later[at]) + Math.abs(data[at + 1] - later[at + 1]) + Math.abs(data[at + 2] - later[at + 2]) > 60) changed += 1;
      moving.push(changed / 230400);
    }
    // 画面构成：面积最大的一色与三色、近黑面积、平均亮度、平均饱和度、边缘密度
    api.renderAt(index, api.still); const data = read(api.canvas(index)), areas = new Map(); let black = 0, light = 0, vivid = 0, edges = 0;
    for (let at = 0; at < data.length; at += 4) {
      const [r, g, b] = [data[at], data[at + 1], data[at + 2]], key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4), value = level(data, at);
      areas.set(key, (areas.get(key) ?? 0) + 1); if (value < .02) black += 1; light += value; vivid += (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
      if ((at / 4) % 640 < 639 && ratio(value, level(data, at + 4), SCREEN_VEIL) > 1.5) edges += 1;
    }
    const sorted = [...areas.values()].sort((a, b) => b - a);
    report.push({ name: `${index + 1} ${api.names[index]}`, one, two, text, letters, inks: api.inks[index].length, first: sorted[0] / 230400, three: (sorted[0] + sorted[1] + (sorted[2] ?? 0)) / 230400, black: black / 230400, light: light / 230400, vivid: vivid / 230400, edges: edges / 230400, moving: moving.reduce((a, b) => a + b, 0) / moving.length });
  }
  return report;
});
await browser.close();
const PICKED = [2, 3, 7, 8, 9], percent = (v) => `${(100 * v).toFixed(0)}%`;
for (const row of rows) console.log(`${PICKED.includes(Number.parseInt(row.name, 10)) ? 'PICKED' : 'left  '} ${row.name}: far one ${row.one.toFixed(2)}, two ${row.two.toFixed(2)}, text ${row.text.toFixed(2)}, letters ${row.letters.toFixed(0)}; inks ${row.inks}, largest colour ${percent(row.first)}, three largest ${percent(row.three)}, near black ${percent(row.black)}, light ${row.light.toFixed(3)}, vivid ${row.vivid.toFixed(2)}, edges ${(100 * row.edges).toFixed(1)}%, moving ${percent(row.moving)}`);
