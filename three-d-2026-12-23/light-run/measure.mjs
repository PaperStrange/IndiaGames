// 量出"低灯"做法在这台机器上的时间与几何误差。用法:node measure.mjs <结果的 JSON 文件>
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const FILES = { '/': ['index.html', 'text/html'], '/light.js': ['light.js', 'text/javascript'] };
const SIZES = { laptop: [1280, 800, 630, 390], phone: [390, 844, 354, 253] };
const ROUNDS = 3;
const FRAMES = 60;
const quantile = (values, share) => values.toSorted((a, b) => a - b)[Math.floor(values.length * share)];
const summarise = (values) => ({ median: +quantile(values, 0.5).toFixed(1), p95: +quantile(values, 0.95).toFixed(1) });

const server = createServer((request, response) => {
  const entry = FILES[request.url];
  if (!entry) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'content-type': entry[1] }).end(readFileSync(join(import.meta.dirname, entry[0])));
}).listen(8437, '127.0.0.1');
const browser = await chromium.launch();
const timings = [];
let geometry;
for (let round = 1; round <= ROUNDS; round += 1) for (const [name, [width, height, paperWidth, paperHeight]] of Object.entries(SIZES)) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (error) => { throw error; });
  await page.goto('http://127.0.0.1:8437/');
  await page.waitForFunction(() => window.isReady);
  await page.evaluate(([w, h]) => window.setSize(w, h), [paperWidth, paperHeight]);
  const run = (moving) => page.evaluate(([count, isMoving]) => window.timeDrawing(count, isMoving), [FRAMES, moving]);
  await run(true);
  const row = { round, name, still: summarise(await run(false)), moving: summarise(await run(true)), gap: summarise(await page.evaluate((count) => window.timeAnimation(count), FRAMES)), load: +loadavg()[0].toFixed(1) };
  timings.push(row);
  console.log(JSON.stringify(row));
  geometry = await page.evaluate(() => ({
    pointerErrorUnits: [0, 12, 18, 25].map((lean) => [lean, window.pointerError(lean)]),
    sweep: [70, 45, 30].map((lamp) => [lamp, window.sweepWidth(lamp)]),
    litPixelsByGap: [0, 10, 20, 30, 50].map((gap) => [gap, window.litShare(gap)]),
  }));
  await page.close();
}
console.log(JSON.stringify(geometry, null, 1));
writeFileSync(process.argv[2], `${JSON.stringify({ chromium: browser.version(), timings, geometry }, null, 2)}\n`);
await browser.close();
server.close();
