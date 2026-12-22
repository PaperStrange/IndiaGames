import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const source = await readFile(process.argv[2], 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
page.on('pageerror', (error) => { throw error; });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">${source}</body></html>`);

// 三维样本的亮度分布，以及每个物体移走后变化最大的区域中心
const rows = await page.evaluate(() => {
  const toLinear = (v) => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; };
  const api = window.lookSamples, INDEX = 3, report = [];
  const read = (time, change) => {
    api.renderAt(INDEX, time, change); const canvas = api.canvas(INDEX), { width, height } = canvas;
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height), light = new Float32Array(width * height);
    for (let i = 0; i < light.length; i += 1) light[i] = .2126 * toLinear(data[i * 4]) + .7152 * toLinear(data[i * 4 + 1]) + .0722 * toLinear(data[i * 4 + 2]);
    // 暖色与冷色像素的比例：3×3 个源像素取平均，抵消抖动图案
    let warm = 0, cold = 0, cells = 0; const step = Math.round(width / 320) * 3;
    for (let y = Math.round(72 * width / 640); y + step < height; y += step) for (let x = 0; x + step < width; x += step) {
      let r = 0, b = 0; for (let j = 0; j < step; j += 1) for (let i = 0; i < step; i += 1) { const at = ((y + j) * width + x + i) * 4; r += data[at]; b += data[at + 2]; }
      cells += 1; const gap = (r - b) / step ** 2; if (gap > 24) warm += 1; if (gap < -24) cold += 1;
    }
    return { light, width, height, unit: width / 640, warm: warm / cells, cold: cold / cells };
  };
  for (const time of [1, 2.2, 4.6, 6.2, 8]) {
    const shown = read(time), below = [...shown.light].slice(Math.round(72 * shown.unit) * shown.width).sort((a, b) => a - b), at = (share) => below[Math.floor(share * (below.length - 1))].toFixed(3);
    const parts = [`${time} s: luminance 10% ${at(.1)}, 50% ${at(.5)}, 90% ${at(.9)}, 99% ${at(.99)}, warm ${(100 * shown.warm).toFixed(0)}%, cold ${(100 * shown.cold).toFixed(0)}%`];
    for (const key of ['one', 'two', 'item', 'danger']) {
      const gone = read(time, (scene) => ({ ...scene, [key]: { ...scene[key], x: 9000 } })), place = api.sceneAt(time)[key];
      let count = 0, x = 0, y = 0;
      for (let i = 0; i < shown.light.length; i += 1) {
        const [a, b] = [shown.light[i], gone.light[i]].sort((m, n) => n - m);
        if ((a + .05) / (b + .05) < 3) continue;
        count += 1; x += i % shown.width; y += Math.floor(i / shown.width);
      }
      parts.push(`${key} at ${Math.round(place.x)},${Math.round(place.y)} changes ${Math.round(count / shown.unit ** 2)} units² round ${count ? `${Math.round(x / count / shown.unit)},${Math.round(y / count / shown.unit)}` : 'nothing'}`);
    }
    report.push(parts.join('; '));
  }
  return report;
});
await browser.close();
for (const row of rows) console.log(row);
