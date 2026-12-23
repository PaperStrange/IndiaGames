// 像 claude.ai 那样在 iframe 里打开样张，用真实的指针与按键走完一遍；出现任何错误即停止。用法：node frame-check.mjs
import { createServer } from 'node:http';
import { launch, serve } from './serve.mjs';

const LIBRARY = /^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/0\.186\.1\/three\.(module|core)\.min\.js$/;
const site = await serve(import.meta.dirname);
const HOST_PAGE = `<!DOCTYPE html><title>host</title><link rel="icon" href="data:,"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style>
<iframe sandbox="allow-scripts allow-same-origin allow-forms" allow="autoplay; fullscreen; gamepad" src="${site.address}furrow-sample.html"></iframe>`;
const host = createServer((_, response) => response.writeHead(200, { 'Content-Type': 'text/html' }).end(HOST_PAGE));
await new Promise((resolve) => host.listen(0, '127.0.0.1', resolve));
const hostAddress = `http://127.0.0.1:${host.address().port}/`;
const browser = await launch();
const expect = (passes, message) => {
  if (!passes) throw new Error(message);
};

async function drive(name, viewport) {
  const page = await browser.newPage({ viewport });
  const problems = [];
  const outside = [];
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  page.on('console', (message) => message.type() === 'error' && problems.push(`console error: ${message.text()}`));
  page.on('requestfailed', (request) => problems.push(`failed request: ${request.url()}`));
  page.on('response', (response) => response.status() >= 400 && problems.push(`status ${response.status()}: ${response.url()}`));
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith(site.address) || url.startsWith(hostAddress) || url.startsWith('data:')) return;
    outside.push(url);
    if (!LIBRARY.test(url)) problems.push(`request to another host: ${url}`);
  });
  await page.goto(hostAddress);
  const inside = page.frameLocator('iframe');
  const frame = page.frames()[1];
  const settled = () => frame.waitForFunction(() => window.sample.tweens.size === 0);
  const says = () => inside.locator('#says').textContent();
  const stroke = async (places) => {
    const box = await inside.locator('#stage').boundingBox();
    const at = ([x, y]) => [box.x + (x * box.width) / 840, box.y + (y * box.height) / 520];
    await page.mouse.move(...at(places[0]));
    await page.mouse.down();
    for (const place of places.slice(1)) await page.mouse.move(...at(place), { steps: 6 });
    await page.mouse.up();
  };
  await frame.waitForFunction(() => window.isReady);
  await stroke([[80, 260], [300, 120], [540, 120], [750, 260]]);
  await inside.locator('#showFurrow').click();
  await inside.locator('#test').click();
  await settled();
  expect((await says()).startsWith('Water reaches'), `after the test: ${await says()}`);

  const pull = await inside.locator('#pull').boundingBox();
  const [x, y] = [pull.x + pull.width / 2, pull.y + pull.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 120, { steps: 8 });
  const lifted = await frame.evaluate(() => window.sample.moving.curl);
  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.up();
  await settled();
  expect(lifted < 480, `the page stayed at ${lifted}`);

  await inside.locator('#tip').focus();
  await page.keyboard.press('Home');
  for (let press = 0; press < 12; press += 1) await page.keyboard.press('ArrowRight');
  const tilt = await frame.evaluate(() => window.sample.moving.tilt);
  expect(tilt === 12, `the pad is tipped by ${tilt}`);

  await inside.locator('#pull').focus();
  await page.keyboard.press('Enter');
  await settled();
  await stroke([[300, 230]]);
  await stroke([[550, 230]]);
  await inside.locator('#stage').focus();
  await page.keyboard.press('Enter');
  await settled();
  expect((await says()).startsWith('The moth follows'), `on page 3: ${await says()}`);

  await inside.locator('#answers label').nth(3).click();
  const chosen = await inside.locator('#chosen').textContent();
  expect(chosen.startsWith('You chose D.'), chosen);
  expect(problems.length === 0, problems.join('\n'));
  console.log(`pass  ${name}: line, Furrow, test, page pulled to ${lifted.toFixed(0)}, pad at ${tilt} degrees, page 3, answer D; 0 errors, ${outside.length} requests outside, all three.js from cdnjs`);
  await page.close();
}
await Promise.all([drive('1280 x 800', { width: 1280, height: 800 }), drive('390 x 844', { width: 390, height: 844 })]);
await browser.close();
site.close();
host.close();
