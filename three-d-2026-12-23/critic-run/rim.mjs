// 量两件事：线两侧对比不低于 3 的暗带有多宽；光照不含倾斜的原型能否通过 "Light" 检查。用法：node rim.mjs <原型目录>
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const probe = path.resolve(process.argv[2]);
const threeBuild = path.join(import.meta.dirname, '../engines-run/node_modules/three/build');
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = pathname.startsWith('/three/') ? path.join(threeBuild, path.basename(pathname)) : path.join(probe, pathname === '/' ? 'index.html' : path.basename(pathname));
  response.writeHead(200, { 'Content-Type': file.endsWith('.html') ? 'text/html' : 'text/javascript' });
  response.end(await readFile(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch();

const SAMPLE_STEP_UNITS = 0.5;
const PAGE_WIDTH_UNITS = 840;
const luminance = (rgb) => rgb.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, channel) => sum + value * [0.2126, 0.7152, 0.0722][channel], 0);
const PAPER_LUMINANCE = luminance([231, 229, 222]);
const isPaper = (rgb) => Math.abs(rgb[0] - rgb[1]) < 6;
const contrast = (rgb) => (PAPER_LUMINANCE + 0.05) / (luminance(rgb) + 0.05);

for (const [width, height] of [[630, 390], [354, 253]]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`http://127.0.0.1:${server.address().port}/?width=${width}&height=${height}&ratio=2`);
  await page.waitForFunction(() => window.isReady);
  for (let degrees = 0; degrees < 180; degrees += 15) {
    const angle = (degrees * Math.PI) / 180;
    const [dx, dy] = [Math.cos(angle) * 150, Math.sin(angle) * 150];
    await page.evaluate(() => window.clearPage());
    await page.evaluate((marks) => window.layMarks(marks), [{ tool: 'draw', points: [{ x: 420 - dx, y: 260 - dy }, { x: 420 + dx, y: 260 + dy }] }]);
    const readings = {};
    for (const tilt of [0, 25]) {
      await page.evaluate((given) => window.pose(given), { tilt, curl: 520, front: 0 });
      readings[tilt] = await page.evaluate((given) => window.readAcross(420, 260, given), angle);
    }
    const bandCssPx = (side) => {
      const dark = readings[0].filter(({ offset, rgb }) => Math.sign(offset) === side && isPaper(rgb) && contrast(rgb) >= 3).length;
      return ((dark * SAMPLE_STEP_UNITS * width) / PAGE_WIDTH_UNITS).toFixed(2);
    };
    const changed = readings[0].filter(({ rgb }, index) => isPaper(rgb) && isPaper(readings[25][index].rgb) && rgb[0] !== readings[25][index].rgb[0]).length;
    console.log(`${width} px, ${degrees} degrees: band ${bandCssPx(-1)} / ${bandCssPx(1)} CSS px; paper samples that differ between tilt 0 and 25: ${changed}`);
  }
  await page.close();
}
await browser.close();
server.close();
