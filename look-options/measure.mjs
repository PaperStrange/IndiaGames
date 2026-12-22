import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const source = await readFile(process.argv[2], 'utf8');
const skeleton = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font-size:14px}[hidden]{display:none!important}</style></head><body>${source}</body></html>`;
const server = createServer((request, response) => {
  if (request.url !== '/') { response.writeHead(request.url === '/favicon.ico' ? 204 : 404); response.end(); return; }
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); response.end(skeleton);
});
await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
const address = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const failures = [];
const lines = [];

async function openPage(width, colorScheme, reducedMotion) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme, reducedMotion });
  const page = await context.newPage();
  const label = `${width} ${colorScheme} ${reducedMotion}`;
  page.on('console', (message) => { if (message.type() === 'error') failures.push(`${label}: console error ${message.text()}`); });
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  page.on('request', (request) => { if (!request.url().startsWith(address)) failures.push(`${label}: request to ${request.url()}`); });
  await page.goto(address, { waitUntil: 'load' });
  return { page, label, context };
}

// 在页面内执行：画面文字的对比度、外框重叠与尺寸
function measureCanvases(width) {
  const toLinear = (v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; };
  const luminance = ([r, g, b]) => .2126 * toLinear(r) + .7152 * toLinear(g) + .0722 * toLinear(b);
  const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const api = window.lookSamples, report = [];
  for (let index = 0; index < api.count; index += 1) {
    let lowest = 99, smallest = 999, problem = [];
    const colourSets = [];
    for (const time of [0, 1.4, 2.6, 3.3, 4.6, 5.5, api.still, 7.2, 8.4]) {
      const texts = api.renderAt(index, time), canvas = api.canvas(index), scale = canvas.width / 640, context = canvas.getContext('2d');
      const css = canvas.clientWidth / 640;
      texts.forEach((text, i) => {
        const ink = [1, 3, 5].map((at) => parseInt(text.ink.slice(at, at + 2), 16));
        // 外框向外留 4 个设备像素，最外两圈采样，避开字形自身的边缘
        const left = Math.floor(text.left * scale) - 4, top = Math.floor(text.top * scale) - 4, w = Math.ceil(text.right * scale) + 4 - left, h = Math.ceil(text.bottom * scale) + 4 - top;
        const { data } = context.getImageData(left, top, w, h), counts = new Map(); let ring = 0;
        // 外框四周一圈像素就是文字的底色；占比 3% 以上的颜色都计入
        for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) continue;
          const at = (y * w + x) * 4, key = `${data[at]},${data[at + 1]},${data[at + 2]}`; counts.set(key, (counts.get(key) ?? 0) + 1); ring += 1;
        }
        for (const [key, count] of counts) if (count / ring > .03) lowest = Math.min(lowest, contrast(ink, key.split(',').map(Number)));
        smallest = Math.min(smallest, text.size * css);
        if (text.left < 0 || text.right > 640 || text.top < 0 || text.bottom > 360) problem.push(`${text.text} leaves the picture at ${time}`);
        texts.slice(i + 1).forEach((other) => { if (text.left < other.right && other.left < text.right && text.top < other.bottom && other.top < text.bottom) problem.push(`${text.text} meets ${other.text} at ${time}`); });
      });
      if (texts.length !== 3) problem.push(`${texts.length} texts at ${time}`);
      const all = context.getImageData(0, 0, canvas.width, canvas.height).data, seen = new Set();
      for (let at = 0; at < all.length; at += 4 * 37) seen.add((all[at] << 16) | (all[at + 1] << 8) | all[at + 2]);
      colourSets.push(seen.size);
    }
    const canvas = api.canvas(index), context = canvas.getContext('2d');
    const light = contrast(...api.pairs[index].map((ink) => [1, 3, 5].map((at) => parseInt(ink.slice(at, at + 2), 16))));
    const began = performance.now(); let worst = 0;
    const frames = width === 1280 ? 60 : 12;
    for (let k = 0; k < frames; k += 1) { const from = performance.now(); api.renderAt(index, k * .15); context.getImageData(0, 0, 1, 1); worst = Math.max(worst, performance.now() - from); }
    report.push({ index: index + 1, name: api.names[index], lowest, smallest, problem, colours: Math.min(...colourSets), light, mean: (performance.now() - began) / frames, worst });
  }
  return report;
}

// 在页面内执行：页面文字的对比度、尺寸、重叠、溢出与触摸目标
function measurePage() {
  document.querySelectorAll('details').forEach((node) => { node.open = true; });
  const parse = (text) => text.match(/[\d.]+/g).map(Number);
  const toLinear = (v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; };
  const luminance = ([r, g, b]) => .2126 * toLinear(r) + .7152 * toLinear(g) + .0722 * toLinear(b);
  const ground = (node) => { for (let at = node; at; at = at.parentElement) { const colour = parse(getComputedStyle(at).backgroundColor); if (colour.length === 3 || colour[3] > 0) return colour; } return [255, 255, 255]; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), boxes = []; let lowest = 99, smallest = 99, where = '';
  while (walker.nextNode()) {
    const node = walker.currentNode, parent = node.parentElement;
    if (!node.textContent.trim() || ['SCRIPT', 'STYLE', 'TITLE'].includes(parent.tagName)) continue;
    const style = getComputedStyle(parent), [a, b] = [luminance(parse(style.color)), luminance(ground(parent))].sort((x, y) => y - x), ratio = (a + .05) / (b + .05);
    if (ratio < lowest) { lowest = ratio; where = node.textContent.trim().slice(0, 40); }
    smallest = Math.min(smallest, parseFloat(style.fontSize));
    if (parent.closest('.answer')) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    for (const rect of range.getClientRects()) boxes.push({ rect, text: node.textContent.trim().slice(0, 30) });
  }
  const overlaps = [];
  boxes.forEach((first, i) => boxes.slice(i + 1).forEach((second) => {
    const wide = Math.min(first.rect.right, second.rect.right) - Math.max(first.rect.left, second.rect.left), high = Math.min(first.rect.bottom, second.rect.bottom) - Math.max(first.rect.top, second.rect.top);
    if (wide > 1 && high > 6) overlaps.push(`${first.text} / ${second.text}`);
  }));
  const targets = [...document.querySelectorAll('button,summary')].map((node) => node.getBoundingClientRect().height);
  return { lowest, where, smallest, overlaps, overflow: document.documentElement.scrollWidth - innerWidth, target: Math.min(...targets) };
}

async function checkWidth(width, colorScheme, withCanvases) {
  const { page, label, context } = await openPage(width, colorScheme, 'no-preference');
  await page.waitForTimeout(400);
  const page1 = await page.evaluate(measurePage);
  lines.push(`PAGE ${label}: lowest contrast ${page1.lowest.toFixed(2)} (${page1.where}), smallest text ${page1.smallest}px, smallest target ${page1.target.toFixed(1)}px, sideways overflow ${page1.overflow}px, overlapping texts ${page1.overlaps.length}`);
  if (page1.lowest < 4.5 || page1.smallest < 14 || page1.target < 44 || page1.overflow > 0 || page1.overlaps.length) failures.push(`${label}: page ${JSON.stringify(page1).slice(0, 400)}`);
  if (withCanvases) {
    await page.click('#motion');
    if (!await page.evaluate(() => window.lookSamples.cellarReady)) failures.push(`${label}: WebGL sample did not start`);
    for (const row of await page.evaluate(measureCanvases, width)) {
      lines.push(`SAMPLE ${width} ${String(row.index).padStart(2)} ${row.name}: text contrast ${row.lowest.toFixed(2)}, smallest font size ${row.smallest.toFixed(1)}px, player inks ${row.light.toFixed(2)} to 1, colours ${row.colours}, frame ${row.mean.toFixed(1)} ms mean ${row.worst.toFixed(1)} ms worst`);
      if (row.lowest < 4.5 || row.smallest < 14 || row.problem.length) failures.push(`${width} sample ${row.index} ${row.name}: contrast ${row.lowest.toFixed(2)}, height ${row.smallest.toFixed(1)}, ${[...new Set(row.problem)].slice(0, 4).join('; ')}`);
    }
  }
  await context.close();
}

async function checkMotion(reducedMotion) {
  const { page, label, context } = await openPage(1280, 'light', reducedMotion);
  const prints = () => page.evaluate(() => Array.from({ length: window.lookSamples.count }, (_, i) => { const canvas = window.lookSamples.canvas(i), { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height); let sum = 0; for (let at = 0; at < data.length; at += 4) sum = (sum * 31 + data[at] + data[at + 1] * 3 + data[at + 2] * 7) % 1000000007; return sum; }));
  let moved = 0;
  for (let index = 0; index < 12; index += 1) {
    await page.locator(`#look-${index + 1} canvas`).scrollIntoViewIfNeeded(); await page.waitForTimeout(80);
    const before = await prints(); await page.waitForTimeout(350); const after = await prints();
    if (before[index] !== after[index]) moved += 1;
  }
  lines.push(`MOTION ${label}: ${moved} of 12 samples change over 350 ms`);
  if (moved !== (reducedMotion === 'reduce' ? 0 : 12)) failures.push(`${label}: ${moved} samples moved`);
  await page.click('#pick-6'); await page.click('#pick-1');
  const answer = await page.locator('#code').textContent();
  lines.push(`PICK ${label}: "${answer}"`); if (answer !== 'Your answer: 1, 6') failures.push(`answer reads ${answer}`);
  await context.close();
}

await Promise.all([checkWidth(1280, 'dark', false), checkWidth(360, 'light', false), checkWidth(700, 'light', false), checkMotion('reduce')]);
await Promise.all([checkMotion('no-preference'), checkWidth(360, 'dark', true)]);
await checkWidth(1280, 'light', true); // 单独运行，帧时间不受其他页面影响
await browser.close(); server.close();
console.log(lines.join('\n'));
console.log(failures.length ? `\nFAILURES ${failures.length}\n${failures.join('\n')}` : '\nFAILURES 0');
process.exitCode = failures.length ? 1 : 0;
