// 读取已构建的 0.3.0:操作行剩余宽度、纸页层序、第 1 页水迹有多少像素露在粉线外面
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const BUILD = join(import.meta.dirname, '../notebook-run/game/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
const server = createServer((request, response) => {
  const name = new URL(request.url, 'http://localhost').pathname.slice(1) || 'index.html';
  response.writeHead(200, { 'content-type': MIME[extname(name)] ?? 'application/octet-stream' }).end(readFileSync(join(BUILD, name)));
}).listen(8441, '127.0.0.1');
const browser = await chromium.launch();
const ROUTE = [[80, 260], [160, 260], [240, 120], [630, 120], [750, 260]];

for (const [width, height] of [[1280, 800], [390, 844], [844, 390], [820, 1180]]) for (const locale of ['en', 'ja', 'zh-Hans']) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(`http://127.0.0.1:8441/?lang=${locale}`);
  const box = await page.locator('#ink').boundingBox();
  const at = ([x, y]) => [box.x + (x * box.width) / 840, box.y + (y * box.height) / 520];
  await page.mouse.move(...at(ROUTE[0]));
  await page.mouse.down();
  for (const corner of ROUTE.slice(1)) await page.mouse.move(...at(corner), { steps: 12 });
  await page.mouse.up();
  await page.locator('[data-action="run"]').click();
  const row = await page.evaluate(() => {
    const actions = document.querySelector('.page-actions');
    const area = actions.getBoundingClientRect();
    const items = [...actions.children].map((item) => ({ name: item.dataset.action ?? item.tagName, left: Math.round(item.getBoundingClientRect().left - area.left), top: Math.round(item.getBoundingClientRect().top - area.top), width: Math.round(item.getBoundingClientRect().width) }));
    const result = document.querySelector('.result').getBoundingClientRect();
    const text = document.querySelector('.result p').getBoundingClientRect();
    return { rowWidth: Math.round(area.width), rowBottom: Math.round(area.bottom), items, result: [Math.round(result.width), Math.round(result.height)], resultText: Math.round(text.width), layers: [...document.querySelector('.paper').children].map((node) => node.id || node.getAttribute('class')) };
  });
  console.log(JSON.stringify({ width, height, locale, ...row }));
  if (width === 1280 && locale === 'en') {
    const hidden = await page.evaluate(() => {
      const ink = document.querySelector('#ink').getContext('2d');
      const path = document.querySelector('#water .flow');
      const length = path.getTotalLength();
      let covered = 0;
      const samples = 400;
      for (let i = 0; i < samples; i += 1) {
        const spot = path.getPointAtLength((length * i) / (samples - 1));
        if (ink.getImageData(Math.round(spot.x), Math.round(spot.y), 1, 1).data[3] === 255) covered += 1;
      }
      return covered / samples;
    });
    console.log(JSON.stringify({ shareOfWaterTrailUnderOpaqueInk: hidden }));
  }
  await page.close();
}
await browser.close();
server.close();
