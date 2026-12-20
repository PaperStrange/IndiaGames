// Agent first-minute geometry check on a built artifact (KF-39, KF-40); automated engineering evidence, no human/device claims.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const build = path.resolve(process.env.FIRST_MINUTE_BUILD || fileURLToPath(new URL('../dist', import.meta.url)));
const evidence = process.env.FIRST_MINUTE_EVIDENCE;
assert.ok(evidence, 'FIRST_MINUTE_EVIDENCE must name a new evidence folder');
assert.ok(!fs.existsSync(evidence), `${evidence} already exists; each run takes a new folder`);
fs.mkdirSync(evidence, {recursive: true});

const PHONE = {width: 390, height: 844};
const DESKTOP = {width: 1280, height: 800};
const report = {scope: 'Known-route Chromium geometry at emulated dimensions; not a physical phone.', build, cases: [], errors: []};

// 读取元素在 viewport 中的位置，四舍五入到整数 px
const box = locator => locator.evaluate(el => {
  const r = el.getBoundingClientRect();
  return {top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right)};
});
const inView = (measured, viewport) => measured.right > measured.left && measured.bottom > measured.top
  && measured.top >= 0 && measured.bottom <= viewport.height && measured.left >= 0 && measured.right <= viewport.width;

let server, browser;
try {
  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    const file = path.resolve(build, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(build + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
    const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary'};
    res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store'});
    res.end(fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(Number(process.env.FIRST_MINUTE_PORT || 0), '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  report.browser = browser.version();

  for (const lang of ['en', 'ja', 'zh-Hans']) for (const [form, viewport] of [['phone', PHONE], ['desktop', DESKTOP]]) {
    const id = `${lang}-${form}`, result = {id, lang, viewport};
    const phone = form === 'phone';
    const context = await browser.newContext({viewport, hasTouch: phone, isMobile: phone});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => report.errors.push({id, type: 'pageerror', message: error.message}));
    page.on('console', message => { if (message.type() === 'error') report.errors.push({id, type: 'console', message: message.text()}); });
    const press = selector => phone ? page.locator(selector).tap() : page.locator(selector).click();
    try {
      await page.goto(`${base}?lang=${lang}`);
      await page.locator('[data-story="iona"] p').waitFor();

      // KF-40：故事集第一屏能读到每个故事要玩家做什么
      result.storyPromises = {iona: await box(page.locator('[data-story="iona"] p')), mara: await box(page.locator('[data-story="mara"] p'))};

      // KF-39：打开故事后的第一屏与开始之后
      await press('[data-story="iona"]');
      await page.locator('[data-action="start"]').waitFor();
      result.arrival = {start: await box(page.locator('[data-action="start"]')), task: await box(page.locator('.tableau-status'))};
      await press('[data-action="start"]');
      await page.locator('[data-action="signal"]').waitFor();
      result.play = {
        scene: await box(page.locator('#world')),
        progress: await box(page.locator('#story-progress')),
        task: await box(page.locator('.tableau-status')),
        signal: await box(page.locator('[data-action="signal"]')),
      };
      await page.screenshot({path: path.join(evidence, `${id}-play.png`)});

      result.checks = phone ? {
        ionaPromise: inView(result.storyPromises.iona, viewport),
        startOnArrival: inView(result.arrival.start, viewport),
        sceneInPlay: inView(result.play.scene, viewport),
        progressInPlay: inView(result.play.progress, viewport),
      } : {
        ionaPromise: inView(result.storyPromises.iona, viewport),
        maraPromise: inView(result.storyPromises.mara, viewport),
        taskOnArrival: inView(result.arrival.task, viewport),
        taskInPlay: inView(result.play.task, viewport),
        signalInPlay: inView(result.play.signal, viewport),
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      report.cases.push(result);
      await context.close();
      console.log(`${id}: ${result.status} ${JSON.stringify({checks: result.checks, promises: result.storyPromises, arrival: result.arrival, play: result.play})}`);
    }
  }
  report.result = report.cases.every(c => c.status === 'PASS') && report.errors.length === 0 ? 'PASS' : 'FAIL';
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({result: report.result, cases: report.cases.length, errors: report.errors.length, evidence}));
  if (report.result !== 'PASS') process.exitCode = 1;
}
