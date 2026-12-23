// 量出纸簿的耗时、颜色、线边对比与绘制次数。用法：node measure.mjs <结果的 JSON 文件>
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { evaluate, indexAt, raster } from '../../toms-notebook-read/game/src/ink/engine.ts';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const here = import.meta.dirname;
const threeBuild = path.join(here, '../engines-run/node_modules/three/build');
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = pathname.startsWith('/three/') ? path.join(threeBuild, path.basename(pathname)) : path.join(here, pathname === '/' ? 'index.html' : path.basename(pathname));
  response.writeHead(200, { 'Content-Type': file.endsWith('.html') ? 'text/html' : 'text/javascript' });
  response.end(await readFile(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

const curve = Array.from({ length: 240 }, (_, index) => {
  const share = index / 239;
  return { x: 80 + share * 670, y: 260 - 160 * Math.sin(share * Math.PI), pressure: 0.5 };
});
const marks = [{ tool: 'draw', points: curve }];
const grid = [...raster(0, marks)];
const POSES = {
  'drawing, from above': { tilt: 0, curl: 520, front: 0 },
  'after the test, tilt 22': { tilt: 22, curl: 520, front: 0.5 },
  'leaf half turned, tilt 22': { tilt: 22, curl: 280, front: 1 },
};
const SIZES = {
  laptop: { width: 630, height: 390 },
  'laptop at ratio 2': { width: 630, height: 390, ratio: 2 },
  'phone at ratio 2': { width: 354, height: 253, ratio: 2 },
};
const luminance = (rgb) => rgb.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, channel) => sum + value * [0.2126, 0.7152, 0.0722][channel], 0);
const PAPER_LUMINANCE = luminance([231, 229, 222]);
const median = (values) => Math.round(values.toSorted((first, second) => first - second)[Math.floor(values.length / 2)] * 10) / 10;
const browser = await chromium.launch();
const results = { outcome: evaluate(0, marks).reason, load: os.loadavg(), timing: [], edges: [] };
async function openScene(options) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (error) => {
    throw error;
  });
  page.on('console', (message) => {
    if (message.type() === 'error') throw new Error(message.text());
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/?${new URLSearchParams(options)}`);
  await page.waitForFunction(() => window.isReady);
  return page;
}
for (let turn = 1; turn <= 3; turn += 1) {
  for (const [size, options] of Object.entries(SIZES)) {
    const page = await openScene(options);
    await page.evaluate((given) => window.layMarks(given), marks);
    await page.evaluate(([given, start]) => window.flood(given, start), [grid, indexAt(80, 260)]);
    for (const [name, pose] of Object.entries(POSES)) {
      await page.evaluate((given) => window.pose(given), pose);
      await page.evaluate(() => window.timeDrawing(10, false));
      const still = median(await page.evaluate(() => window.timeDrawing(40, false)));
      const drawing = median(await page.evaluate(() => window.timeDrawing(40, true)));
      results.timing.push({ turn, size, name, still, drawing, ...(await page.evaluate(() => window.readColours())) });
    }
    await page.close();
  }
}
for (const [size, options] of Object.entries(SIZES)) {
  const page = await openScene(options);
  for (const tilt of [0, 22]) {
    for (let degrees = 0; degrees < 180; degrees += 15) {
      const angle = (degrees * Math.PI) / 180;
      const [dx, dy] = [Math.cos(angle) * 150, Math.sin(angle) * 150];
      await page.evaluate(() => window.clearPage());
      await page.evaluate((given) => window.layMarks(given), [{ tool: 'draw', points: [{ x: 420 - dx, y: 260 - dy }, { x: 420 + dx, y: 260 + dy }] }]);
      await page.evaluate((given) => window.pose(given), { tilt, curl: 520, front: 0 });
      const across = await page.evaluate((given) => window.readAcross(420, 260, given), angle);
      // 每一侧最暗的 paper 与平整 paper 的对比
      const contrast = (side) => Math.max(...across.filter(({ offset, rgb }) => Math.sign(offset) === side && Math.abs(rgb[0] - rgb[1]) < 6).map(({ rgb }) => (PAPER_LUMINANCE + 0.05) / (luminance(rgb) + 0.05)));
      results.edges.push({ size, tilt, degrees, before: Math.round(contrast(-1) * 100) / 100, after: Math.round(contrast(1) * 100) / 100 });
    }
  }
  await page.close();
}
await writeFile(process.argv[2], `${JSON.stringify(results, null, 1)}\n`);
await browser.close();
server.close();
for (const row of results.timing) console.log(row.turn, row.size, '|', row.name, '|', row.still, row.drawing, JSON.stringify(row.counts), row.darkest.toFixed(2), row.lightest.toFixed(2), row.triangles, row.calls, row.error);
for (const size of Object.keys(SIZES)) for (const tilt of [0, 22]) console.log(size, tilt, results.edges.filter((row) => row.size === size && row.tilt === tilt).map((row) => `${row.degrees}:${row.before}/${row.after}`).join(' '));
