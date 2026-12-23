// 量两段网点影在三种屏幕像素比下的绘制时间
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const FILES = { '/': ['print.html', 'text/html'], '/light.js': ['light.js', 'text/javascript'] };
const server = createServer((request, response) => {
  const entry = FILES[request.url];
  if (!entry) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'content-type': entry[1] }).end(readFileSync(join(import.meta.dirname, entry[0])));
}).listen(8442, '127.0.0.1');
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (error) => { throw error; });
await page.goto('http://127.0.0.1:8442/');
await page.waitForFunction(() => window.isReady);
for (let round = 1; round <= 3; round += 1) for (const [width, height, ratio] of [[630, 390, 1], [630, 390, 2], [354, 253, 3]]) {
  const run = () => page.evaluate((size) => window.timePrint(...size, 60), [width, height, ratio]);
  await run();
  console.log(JSON.stringify({ round, width, height, ratio, ...(await run()) }));
}
await browser.close();
server.close();
