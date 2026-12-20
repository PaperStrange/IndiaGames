// Agent feedback check on a built artifact (KF-41, KF-42, KF-43); automated engineering evidence, no human/device claims.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const build = path.resolve(process.env.FEEDBACK_BUILD || fileURLToPath(new URL('../dist', import.meta.url)));
const evidence = process.env.FEEDBACK_EVIDENCE;
assert.ok(evidence, 'FEEDBACK_EVIDENCE must name a new evidence folder');
assert.ok(!fs.existsSync(evidence), `${evidence} already exists; each run takes a new folder`);
fs.mkdirSync(evidence, {recursive: true});

const DESKTOP = {width: 1280, height: 800};
const report = {scope: 'Known-route Chromium feedback at 1280 x 800 in headless software WebGL; not a physical display or a screen reader.', build, cases: [], errors: []};

// 记录每一次 WebGL draw call 的时间；同一次重绘的 draw call 相隔不到 8 ms
const recordDraws = () => {
  window.drawTimes = [];
  for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = proto[name];
      if (!original) continue;
      proto[name] = function (...args) { window.drawTimes.push(performance.now()); return original.apply(this, args); };
    }
  }
};
const redraws = times => times.filter((time, index) => index === 0 || time - times[index - 1] > 8).length;

const newPage = async (browser, id, options = {}) => {
  const context = await browser.newContext({viewport: DESKTOP, ...options});
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => report.errors.push({id, type: 'pageerror', message: error.message}));
  page.on('console', message => { if (message.type() === 'error') report.errors.push({id, type: 'console', message: message.text()}); });
  return {context, page};
};
const finish = async (context, result, detail) => {
  report.cases.push(result);
  await context.close();
  console.log(`${result.id}: ${result.status} ${JSON.stringify(result.error ? result.error.split('\n')[0] : detail())}`);
};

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
  await new Promise(resolve => server.listen(Number(process.env.FEEDBACK_PORT || 0), '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  report.browser = browser.version();

  // KF-41：三种信号结果各自在 3D 视图里画多久；reduce 时只重绘一次并写出句子
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const id = `signal-${reducedMotion}`, result = {id, reducedMotion, outcomes: {}};
    const {context, page} = await newPage(browser, id, {reducedMotion});
    await page.addInitScript(recordDraws);
    const press = action => page.locator(`[data-action="${action}"]`).click();
    try {
      await page.goto(base);
      await page.locator('[data-story="iona"]').click();
      await page.locator('#world.has-three').waitFor({state: 'attached'});
      for (const action of ['start', 'view--1', 'ledger', 'view-1', 'plate']) await press(action);
      for (const [outcome, choices] of [['shoals', ['bearing-west', 'rhythm-sss']], ['buoy', ['bearing-east']], ['home', ['rhythm-sls']]]) {
        for (const action of choices) await press(action);
        await page.waitForTimeout(1500);
        const before = await page.locator('#narration').textContent();
        const sentAt = await page.evaluate(() => performance.now());
        await press('signal');
        await page.waitForTimeout(1500);
        const times = await page.evaluate(from => window.drawTimes.filter(time => time >= from), sentAt);
        result.outcomes[outcome] = {
          drawSpanMs: times.length ? Math.round(times.at(-1) - sentAt) : 0,
          redraws: redraws(times),
          sentence: await page.locator('#narration').textContent(),
          sentenceChanged: (await page.locator('#narration').textContent()) !== before,
        };
      }
      const wrong = [result.outcomes.shoals, result.outcomes.buoy];
      result.checks = reducedMotion === 'no-preference'
        ? {wrongSignalsMove: wrong.every(o => o.drawSpanMs >= 500), homeMoves: result.outcomes.home.drawSpanMs >= 500, sentences: wrong.every(o => o.sentenceChanged)}
        : {oneRedraw: wrong.every(o => o.redraws === 1), sentences: wrong.every(o => o.sentenceChanged)};
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, outcomes: Object.fromEntries(Object.entries(result.outcomes).map(([k, o]) => [k, {drawSpanMs: o.drawSpanMs, redraws: o.redraws}]))}));
    }
  }
  // KF-42：Mara 的平面图写出每件家具现在的位置；选中家具和移到原位都有一句回应
  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const id = `mara-plan-${lang}`, result = {id, lang};
    const {context, page} = await newPage(browser, id);
    const press = action => page.locator(`[data-action="${action}"]`).click();
    const text = selector => page.locator(selector).innerText();
    try {
      await page.goto(`${base}?lang=${lang}#mara`);
      for (const action of ['start', 'postcard', 'sketches', 'timetable', 'align-plus', 'align-plus', 'align-plus', 'reveal']) await press(action);
      await page.locator('[data-action="select-table"]').waitFor();
      // 开始时工作台在入口，茶几靠墙；地点的名字取自移动按钮，与语言无关
      result.arrival = {
        table: await text('[data-action="select-table"]'), tea: await text('[data-action="select-tea"]'),
        door: await text('[data-action="move-door"]'), wall: await text('[data-action="move-wall"]'),
      };
      await press('select-table');
      await page.waitForTimeout(300);
      result.selected = await text('#interaction-status');
      await press('move-door');
      await page.waitForTimeout(300);
      result.samePlace = await text('#interaction-status');
      result.checks = {
        placesNamed: result.arrival.table.includes(result.arrival.door) && result.arrival.tea.includes(result.arrival.wall),
        selectAnswers: result.selected.trim().length > 0,
        samePlaceAnswers: result.samePlace.trim().length > 0 && result.samePlace !== result.selected,
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, selected: result.selected, samePlace: result.samePlace}));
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
