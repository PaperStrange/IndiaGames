import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const source = await readFile(process.argv[2], 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
page.on('pageerror', (error) => { throw error; });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">${source}</body></html>`);

// 同一时刻画两次：物体在原位，物体移到画面外。差别达到 3 比 1 的像素就是物体可见的部分
const rows = await page.evaluate(() => {
  const toLinear = (v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; };
  const api = window.lookSamples, report = [];
  if (!api.cellarReady) throw new Error('WebGL did not start, sample 4 cannot be measured');
  const read = (index, time, change) => { api.renderAt(index, time, change); const canvas = api.canvas(index); return { data: canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data, width: canvas.width, height: canvas.height }; };
  for (let index = 0; index < api.count; index += 1) {
    const row = { name: `${index + 1} ${api.names[index]}` };
    for (const key of ['one', 'two', 'item', 'danger']) {
      let least = Infinity, form = '';
      for (const time of [1, 2.2, 4.6]) {
        const away = (scene) => ({ ...scene, [key]: { ...scene[key], x: scene[key].x < 320 ? -3000 : 3000 } });
        const shown = read(index, time), gone = read(index, time, away);
        // 高度场与灯光会改变整个画面，因此只统计物体所在的窗口
        const at = api.sceneAt(time)[key], unit = shown.width / 640;
        let count = 0, left = Infinity, right = 0, top = Infinity, bottom = 0;
        for (let y = 0; y < shown.height; y += 1) for (let x = 0; x < shown.width; x += 1) {
          if (Math.abs(x / unit - at.x) > 70) continue;
          const p = (y * shown.width + x) * 4, light = ({ data }) => .2126 * toLinear(data[p]) + .7152 * toLinear(data[p + 1]) + .0722 * toLinear(data[p + 2]);
          const [a, b] = [light(shown), light(gone)].sort((m, n) => n - m);
          if ((a + .05) / (b + .05) < 3) continue;
          count += 1; left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
        if (count < least) { least = count; form = count ? `${Math.round((right - left) / unit)}x${Math.round((bottom - top) / unit)}` : 'none'; }
      }
      row[key] = `${Math.round(least / (api.canvas(index).width / 640) ** 2)} units² in ${form}`;
    }
    report.push(row);
  }
  return report;
});
await browser.close();
for (const row of rows) console.log(`${row.name}: one ${row.one}; two ${row.two}; prize ${row.item}; danger ${row.danger}`);
