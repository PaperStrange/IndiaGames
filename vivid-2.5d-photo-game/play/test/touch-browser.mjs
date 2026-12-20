// Agent touch and phone-layout check on a built artifact (KF-45 to KF-48); automated engineering evidence, no human/device claims.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const build = path.resolve(process.env.TOUCH_BUILD || fileURLToPath(new URL('../dist', import.meta.url)));
const evidence = process.env.TOUCH_EVIDENCE;
assert.ok(evidence, 'TOUCH_EVIDENCE must name a new evidence folder');
assert.ok(!fs.existsSync(evidence), `${evidence} already exists; each run takes a new folder`);
fs.mkdirSync(evidence, {recursive: true});

const FORMS = [['portrait', {width: 390, height: 844}], ['landscape', {width: 844, height: 390}], ['tablet', {width: 820, height: 1180}]];
const MIN_TEXT_PX = 14;
const MIN_TARGET_PX = 44;
const report = {scope: 'Known-route Chromium touch emulation at emulated dimensions; not a physical phone.', build, cases: [], errors: []};

// 量出当前屏幕上所有可见文字的字号、所有控件的尺寸和横向溢出
const measureScreen = page => page.evaluate(({MIN_TEXT_PX, MIN_TARGET_PX}) => {
  const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[aria-hidden="true"]');
  const smallText = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim(), el = node.parentElement;
    if (!text || !visible(el)) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < MIN_TEXT_PX) smallText.push({text: text.slice(0, 60), size, element: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : '')});
  }
  const smallTargets = [...document.querySelectorAll('button, a[href], input, select, summary, [role="button"]')]
    .filter(visible)
    .map(el => { const r = el.getBoundingClientRect(); return {target: el.id || el.dataset.action || el.dataset.tableau || el.dataset.destination || el.textContent.trim().slice(0, 40), width: Math.round(r.width), height: Math.round(r.height)}; })
    .filter(t => Math.min(t.width, t.height) < MIN_TARGET_PX);
  return {smallText, smallTargets, overflowPx: document.documentElement.scrollWidth - innerWidth};
}, {MIN_TEXT_PX, MIN_TARGET_PX});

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
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  report.browser = browser.version();

  for (const lang of ['en', 'ja', 'zh-Hans']) for (const [form, viewport] of FORMS) {
    const id = `${lang}-${form}`, result = {id, lang, viewport, screens: []};
    const context = await browser.newContext({viewport, hasTouch: true, isMobile: true});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => report.errors.push({id, type: 'pageerror', message: error.message}));
    const tap = async selector => { const el = page.locator(selector); await el.waitFor({state: 'visible'}); await el.tap(); };
    const press = action => tap(`[data-action="${action}"]`);
    const record = async name => result.screens.push({name, ...await measureScreen(page)});
    try {
      // KF-45：沿 Iona 全程与 Mara 到开房，每一屏都量
      await page.goto(`${base}?lang=${lang}`);
      await page.locator('[data-story="iona"]').waitFor();
      await tap('#settings-toggle');
      await record('collection-settings');
      await tap('#settings-toggle');
      await tap('[data-story="iona"]');
      await record('iona-intro');
      for (const action of ['start', 'view--1', 'ledger', 'view-1', 'plate', 'bearing-east', 'rhythm-lsl', 'signal', 'rhythm-sls', 'signal', 'recollect', 'brace']) { await press(action); await record(`iona-${action}`); }
      await press('wedge'); await tap('[data-destination="wedge"]'); await record('iona-wedge-placed');
      for (const action of ['present', 'read-offered-letter', 'private', 'return']) { await press(action); await record(`iona-${action}`); }
      await press('place-memory'); await tap('[data-destination="place-memory"]');
      await tap('#transcript summary'); await record('iona-return-transcript');
      await tap('#back');
      await tap('[data-story="mara"]');
      await press('start'); await record('mara-start');
      for (const action of ['postcard', 'sketches', 'timetable']) await press(action);
      for (let i = 0; i < 3; i++) await press('align-plus');
      await record('mara-align');
      await press('reveal'); await record('mara-workshop');
      for (const action of ['select-table', 'move-window', 'select-tea', 'move-shelf', 'preview-room', 'open-room']) await press(action);
      await record('mara-opened');
      await page.screenshot({path: path.join(evidence, `${id}-mara-opened.png`)});

      const smallText = [...new Map(result.screens.flatMap(s => s.smallText).map(t => [`${t.element}|${t.text}`, t])).values()];
      const smallTargets = [...new Map(result.screens.flatMap(s => s.smallTargets).map(t => [t.target, t])).values()];
      result.summary = {smallTextStrings: smallText.length, smallestTextPx: Math.min(Infinity, ...smallText.map(t => t.size)), smallTargets, maxOverflowPx: Math.max(...result.screens.map(s => s.overflowPx))};
      result.smallText = smallText;
      result.checks = {text: smallText.length === 0, targets: smallTargets.length === 0, overflow: result.summary.maxOverflowPx <= 0};
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      report.cases.push(result);
      await context.close();
      console.log(`${id}: ${result.status} ${JSON.stringify(result.summary ?? result.error?.split('\n')[0])}`);
    }
  }
  // KF-46：在 Mara 的平面图上用手指拖动工作台，再点一次已选中的工作台把它放下
  for (const lang of ['en', 'ja', 'zh-Hans']) for (const [form, viewport] of FORMS.slice(0, 2)) {
    const id = `${lang}-${form}-plan`, result = {id, lang, viewport};
    const context = await browser.newContext({viewport, hasTouch: true, isMobile: true});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => report.errors.push({id, type: 'pageerror', message: error.message}));
    const tap = async selector => { const el = page.locator(selector); await el.waitFor({state: 'visible'}); await el.tap(); };
    try {
      await page.goto(`${base}?lang=${lang}#mara`);
      for (const action of ['start', 'postcard', 'sketches', 'timetable', 'align-plus', 'align-plus', 'align-plus', 'reveal']) await tap(`[data-action="${action}"]`);
      const piece = page.locator('[data-tableau="piece-table"]'), zone = page.locator('[data-tableau="zone-window"]');
      // 先把整个平面图滚进视口，手指的起点与落点都在屏幕上
      // 平面图的高度由 ResizeObserver 在渲染后调整，等两帧后再滚动
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await page.locator('.tableau-board').evaluate(board => board.scrollIntoView({block: 'end', behavior: 'instant'}));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const board = await page.locator('.tableau-board').evaluate(el => { const r = el.getBoundingClientRect(); return {top: Math.round(r.top), bottom: Math.round(r.bottom), viewport: innerHeight}; });
      assert.ok(board.top >= 0 && board.bottom <= board.viewport, `${id}: the plan must fit the viewport ${JSON.stringify(board)}`);
      await page.evaluate(() => { window.pointerCancels = 0; document.addEventListener('pointercancel', () => window.pointerCancels++, true); });
      const from = await piece.boundingBox(), to = await zone.boundingBox();
      const scrollBefore = await page.evaluate(() => scrollY);
      const cdp = await context.newCDPSession(page);
      const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y, id: 1}]});
      const [fx, fy, tx, ty] = [from.x + from.width / 2, from.y + from.height / 2, to.x + to.width / 2, to.y + to.height / 2];
      await touch('touchStart', fx, fy);
      for (let part = 1; part <= 20; part++) await touch('touchMove', fx + (tx - fx) * part / 20, fy + (ty - fy) * part / 20);
      await touch('touchEnd');
      await page.waitForTimeout(200);
      result.drag = {
        scrollPx: await page.evaluate(() => scrollY) - scrollBefore,
        pointerCancels: await page.evaluate(() => window.pointerCancels),
        pieceStyle: await piece.getAttribute('style'),
        zoneStyle: await zone.getAttribute('style'),
      };
      await tap('[data-tableau="piece-tea"]');
      await piece.tap();
      const pressedAfterFirstTap = await piece.getAttribute('aria-pressed');
      await piece.tap();
      result.secondTap = {pressedAfterFirstTap, pressed: await piece.getAttribute('aria-pressed'), status: (await page.locator('#interaction-status').innerText()).trim()};
      result.checks = {
        movedUnderFinger: result.drag.pieceStyle === 'left: 80%; top: 42%;',
        noScroll: result.drag.scrollPx === 0,
        noPointerCancel: result.drag.pointerCancels === 0,
        secondTapReleases: result.secondTap.pressedAfterFirstTap === 'true' && result.secondTap.pressed === 'false',
        secondTapAnswers: result.secondTap.status.length > 0,
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      report.cases.push(result);
      await context.close();
      console.log(`${id}: ${result.status} ${JSON.stringify({drag: result.drag, secondTap: result.secondTap, error: result.error?.split('\n')[0]})}`);
    }
  }
  // KF-47：在 Iona 读完两个标记后把手机横过来再竖回去
  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const id = `${lang}-rotation`, result = {id, lang, turns: []};
    const context = await browser.newContext({viewport: FORMS[0][1], hasTouch: true, isMobile: true});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.addInitScript(() => { window.windowErrors = []; window.addEventListener('error', event => window.windowErrors.push(event.message)); });
    const settle = () => page.evaluate(() => new Promise(resolve => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 300)));
    const focusedInView = () => page.evaluate(() => {
      const el = document.activeElement, r = el.getBoundingClientRect();
      return {action: el.dataset.action ?? null, top: Math.round(r.top), bottom: Math.round(r.bottom), scrollY: Math.round(scrollY), inView: r.top >= 0 && r.bottom <= innerHeight && r.height > 0};
    });
    try {
      await page.goto(`${base}?lang=${lang}`);
      await page.locator('[data-story="iona"]').tap();
      for (const action of ['start', 'view--1', 'ledger', 'view-1', 'plate']) await page.locator(`[data-action="${action}"]`).tap();
      await settle();
      result.before = await focusedInView();
      for (const [, viewport] of [FORMS[1], FORMS[0]]) {
        await page.setViewportSize(viewport);
        await settle();
        result.turns.push({viewport, ...await focusedInView()});
      }
      result.windowErrors = await page.evaluate(() => window.windowErrors);
      result.checks = {
        noWindowError: result.windowErrors.length === 0,
        focusKept: result.turns.every(turn => turn.action !== null && turn.action === result.before.action),
        focusInView: result.turns.every(turn => turn.inView),
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      report.cases.push(result);
      await context.close();
      console.log(`${id}: ${result.status} ${JSON.stringify({before: result.before, turns: result.turns, windowErrors: result.windowErrors, error: result.error?.split('\n')[0]})}`);
    }
  }
  // KF-48：桌面上点开 Iona 后 2 秒内的最长帧间隔，两种动态设置
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const id = `desktop-open-${reducedMotion}`, result = {id, reducedMotion};
    const context = await browser.newContext({viewport: {width: 1280, height: 800}, reducedMotion});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const stallWarnings = [];
    page.on('console', message => { if (message.text().includes('GPU stall due to ReadPixels')) stallWarnings.push(message.text()); });
    // 连续记录每一帧的时间戳
    await page.addInitScript(() => { window.frameTimes = []; const tick = time => { window.frameTimes.push(time); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    try {
      await page.goto(base);
      await page.locator('[data-story="iona"]').waitFor();
      await page.waitForTimeout(1000);
      const tappedAt = await page.evaluate(() => performance.now());
      await page.locator('[data-story="iona"]').click();
      await page.waitForTimeout(2200);
      const times = await page.evaluate(([from]) => window.frameTimes.filter(time => time >= from && time <= from + 2000), [tappedAt]);
      const gaps = times.slice(1).map((time, index) => time - times[index]);
      result.frames = times.length;
      result.longestGapMs = Math.round(Math.max(...gaps) * 10) / 10;
      result.stallWarnings = stallWarnings.length;
      // 卡片的目标是 50 ms，要在实体 GPU 上读取；无头的软件 WebGL 还会加上合成器读回画布和着色器编译，
      // 所以这台机器上只断言每次都能做到的 200 ms
      result.checks = {gap: result.longestGapMs <= 200, noStall: stallWarnings.length === 0};
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      report.cases.push(result);
      await context.close();
      console.log(`${id}: ${result.status} ${JSON.stringify({frames: result.frames, longestGapMs: result.longestGapMs, stallWarnings: result.stallWarnings, error: result.error?.split('\n')[0]})}`);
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
