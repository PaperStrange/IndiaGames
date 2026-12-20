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
const report = {scope: 'Known-route Chromium feedback at 1280 x 800 (and 390 x 844 with emulated touch for the plan drag) in headless software WebGL; not a physical display or a screen reader.', build, cases: [], errors: []};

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
  // KF-42：用鼠标或手指把工作台拖回它原来的位置（入口），300 ms 内状态行有一句回应
  for (const lang of ['en', 'ja', 'zh-Hans']) for (const [form, options] of [['desktop-mouse', {viewport: DESKTOP}], ['phone-touch', {viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true}]]) {
    const id = `mara-drag-same-place-${lang}-${form}`, result = {id, lang, form};
    const {context, page} = await newPage(browser, id, options);
    const press = action => options.hasTouch ? page.locator(`[data-action="${action}"]`).tap() : page.locator(`[data-action="${action}"]`).click();
    try {
      await page.goto(`${base}?lang=${lang}#mara`);
      for (const action of ['start', 'postcard', 'sketches', 'timetable', 'align-plus', 'align-plus', 'align-plus', 'reveal']) await press(action);
      const piece = page.locator('[data-tableau="piece-table"]'), zone = page.locator('[data-tableau="zone-door"]');
      // 平面图的高度由 ResizeObserver 在渲染后调整，等两帧后滚进视口，起点和落点都在屏幕上
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await page.locator('.tableau-board').evaluate(board => board.scrollIntoView({block: 'end', behavior: 'instant'}));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const from = await piece.boundingBox(), to = await zone.boundingBox();
      const [fx, fy, tx, ty] = [from.x + from.width / 2, from.y + from.height / 2, to.x + to.width / 2, to.y + to.height / 2];
      const before = await page.locator('#interaction-status').innerText();
      if (options.hasTouch) {
        const cdp = await context.newCDPSession(page);
        const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y, id: 1}]});
        await touch('touchStart', fx, fy);
        for (let part = 1; part <= 20; part++) await touch('touchMove', fx + (tx - fx) * part / 20, fy + (ty - fy) * part / 20);
        await touch('touchEnd');
      } else {
        await page.mouse.move(fx, fy);
        await page.mouse.down();
        await page.mouse.move(tx, ty, {steps: 20});
        await page.mouse.up();
      }
      await page.waitForTimeout(300);
      result.before = before;
      result.sentence = await page.locator('#interaction-status').innerText();
      result.pieceStyle = await piece.getAttribute('style');
      result.checks = {
        samePlace: result.pieceStyle.includes('left: 30%'),
        answers: result.sentence.trim().length > 0 && result.sentence !== before,
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, sentence: result.sentence}));
    }
  }
  // KF-43：沿审计脚本的路线，每一步之后读出所有 live region 的文字
  {
    const id = 'live-regions-en', result = {id, steps: []};
    const {context, page} = await newPage(browser, id);
    const liveTexts = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[aria-live],[role="status"],[role="alert"],[role="log"]')]
      .filter(el => !el.closest('[hidden]')).map(el => [el.id || el.className, el.textContent.trim()])));
    // 审计脚本 keepers-frame.cjs 的步骤号和对应的输入；found 是发现或检查一个物件，outcome 是一个结果
    const route = [
      [2, '[data-story="iona"]'], [4, '[data-action="start"]'], [5, '[data-action="signal"]'],
      [6, '[data-tableau="ledger"]'], [7, '[data-tableau="plate"]', 'found'], [8, '[data-action="view--1"]'],
      [9, '[data-action="bearing-west"]'], [10, '[data-action="rhythm-sss"]'], [11, '[data-action="signal"]', 'outcome'],
      [12, '[data-tableau="east"]'], [13, '[data-action="signal"]', 'outcome'], [14, '[data-action="rhythm-sls"]'],
      [15, '[data-action="signal"]', 'outcome'], [16, '[data-action="recollect"]'], [17, '[data-action="brace"]', 'outcome'],
      [18, '[data-action="wedge"]'], [19, '[data-destination="wedge"]', 'outcome'], [20, '[data-action="present"]'],
      [21, '[data-action="read-offered-letter"]', 'found'], [22, '[data-action="private"]'], [23, '[data-action="return"]'],
      [24, '[data-action="place-memory"]'], [25, '[data-destination="place-memory"]'], [27, '#back'],
      [28, '[data-story="mara"]'], [29, '[data-action="start"]'], [31, '[data-action="timetable"]', 'found'],
      [32, '[data-action="postcard"]', 'found'], [33, '[data-action="sketches"]'], [34, '[data-action="align-plus"]', 'found'],
      [35, '[data-action="align-plus"]', 'found'], [36, '[data-action="align-plus"]'], [37, '[data-action="reveal"]'],
      [38, '[data-action="select-table"]'], [39, '[data-action="move-door"]'], [40, '[data-action="preview-room"]', 'outcome'],
      [42, '[data-action="select-table"]'], [43, '[data-action="move-window"]'], [44, '[data-action="preview-room"]', 'outcome'],
      [45, '[data-action="open-room"]', 'outcome'],
    ];
    try {
      await page.goto(base);
      for (const [step, selector, kind] of route) {
        const before = await liveTexts();
        await page.locator(selector).click();
        await page.waitForTimeout(300);
        const after = await liveTexts();
        const entry = {step, kind: kind || 'move'};
        if (kind === 'found') entry.changed = Object.keys(after).filter(key => after[key] !== before[key] && after[key]);
        if (kind === 'outcome') {
          const sentence = await page.locator('#narration').textContent();
          entry.sentence = sentence;
          entry.regions = Object.keys(after).filter(key => after[key] && (sentence.includes(after[key]) || after[key].includes(sentence)));
        }
        result.steps.push(entry);
      }
      result.checks = {
        foundOnce: result.steps.filter(s => s.kind === 'found').every(s => s.changed.length === 1),
        outcomeOnce: result.steps.filter(s => s.kind === 'outcome').every(s => s.regions.length === 1),
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, steps: result.steps.filter(s => s.kind !== 'move').map(s => ({step: s.step, changed: s.changed, regions: s.regions}))}));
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
