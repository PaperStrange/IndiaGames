// Agent sound check on a built artifact (KF-44); automated demo QA: counts the audio sources the page starts, no claim about how anything sounds.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const build = path.resolve(process.env.SOUND_BUILD || fileURLToPath(new URL('../dist', import.meta.url)));
const evidence = process.env.SOUND_EVIDENCE;
assert.ok(evidence, 'SOUND_EVIDENCE must name a new evidence folder');
assert.ok(!fs.existsSync(evidence), `${evidence} already exists; each run takes a new folder`);
fs.mkdirSync(evidence, {recursive: true});

const DESKTOP = {width: 1280, height: 800};
const report = {scope: 'Known-route Chromium audio-source counts at 1280 x 800, headless; the owner judges every sound by ear.', build, cases: [], errors: []};

// 与审计的 instrument.js 相同的计数方式：页面脚本之前包装 AudioContext、source start 与 media play，另记第一次可信的用户手势
const instrument = () => {
  const log = window.__sound = {starts: [], contexts: 0, firstGestureAt: null};
  for (const name of ['AudioContext', 'webkitAudioContext']) {
    const Original = window[name];
    if (!Original) continue;
    window[name] = class extends Original { constructor(...args) { super(...args); log.contexts++; } };
  }
  // Chromium 的 AudioBufferSourceNode 有自己的 start，不经过 AudioScheduledSourceNode.prototype.start，所以两处都包装
  for (const proto of [AudioScheduledSourceNode.prototype, AudioBufferSourceNode.prototype]) {
    if (!Object.hasOwn(proto, 'start')) continue;
    const start = proto.start;
    proto.start = function (...args) { log.starts.push({t: performance.now(), kind: this.constructor.name}); return start.apply(this, args); };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) { log.starts.push({t: performance.now(), kind: 'media'}); return play.apply(this, args); };
  for (const type of ['pointerdown', 'keydown', 'mousedown', 'touchstart'])
    window.addEventListener(type, event => { if (event.isTrusted && log.firstGestureAt === null) log.firstGestureAt = performance.now(); }, true);
};
const starts = page => page.evaluate(() => window.__sound.starts.length);

// 审计脚本 keepers-frame.cjs 的步骤号、输入和审计第 6 条列出的事件；没有事件名的步骤只是换页
const ROUTE = [
  [2, '[data-story="iona"]'], [4, '[data-action="start"]', 'step closer'], [5, '[data-action="signal"]', 'signal before the marks'],
  [6, '[data-tableau="ledger"]', 'mark found'], [7, '[data-tableau="plate"]', 'mark found'], [8, '[data-action="view--1"]', 'view change'],
  [9, '[data-action="bearing-west"]', 'aim west'], [10, '[data-action="rhythm-sss"]', 'rhythm chosen'], [11, '[data-action="signal"]', 'signal: shoals'],
  [12, '[data-tableau="east"]', 'aim east'], [13, '[data-action="signal"]', 'signal: buoy'], [14, '[data-action="rhythm-sls"]', 'rhythm chosen'],
  [15, '[data-action="signal"]', 'signal: home'], [16, '[data-action="recollect"]', 'recollection begun'], [17, '[data-action="brace"]', 'shade braced'],
  [18, '[data-action="wedge"]', 'wedge selected'], [19, '[data-destination="wedge"]', 'wedge placed'], [20, '[data-action="present"]', 'return to the present'],
  [21, '[data-action="read-offered-letter"]', 'letter read'], [22, '[data-action="private"]', 'letter decision'], [23, '[data-action="return"]', 'another evening'],
  [24, '[data-action="place-memory"]', 'letter selected'], [25, '[data-destination="place-memory"]', 'letter placed (Iona ending)'], [27, '#back'],
  [28, '[data-story="mara"]'], [29, '[data-action="start"]', 'look at the workbench'], [31, '[data-action="timetable"]', 'object examined'],
  [32, '[data-action="postcard"]', 'object examined'], [33, '[data-action="sketches"]', 'object examined'], [34, '[data-action="align-plus"]', 'alignment step'],
  [35, '[data-action="align-plus"]', 'alignment step'], [36, '[data-action="align-plus"]', 'alignment reached'], [37, '[data-action="reveal"]', 'picture revealed'],
  [38, '[data-action="select-table"]', 'piece selected'], [39, '[data-action="move-door"]', 'piece moved to where it stands'], [40, '[data-action="preview-room"]', 'rehearsal blocked'],
  [42, '[data-action="select-table"]', 'piece selected'], [43, '[data-action="move-window"]', 'plan changed'], [44, '[data-action="preview-room"]', 'rehearsal succeeds'],
  [45, '[data-action="open-room"]', 'room opened'],
];

const newPage = async (browser, id) => {
  const context = await browser.newContext({viewport: DESKTOP});
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => report.errors.push({id, type: 'pageerror', message: error.message}));
  page.on('console', message => { if (message.type() === 'error') report.errors.push({id, type: 'console', message: message.text()}); });
  await page.addInitScript(instrument);
  return {context, page};
};
const finish = async (context, result, detail) => {
  report.cases.push(result);
  await context.close();
  console.log(`${result.id}: ${result.status} ${JSON.stringify(result.error ? result.error.split('\n')[0] : detail())}`);
};
// 每一步点一次，等 900 ms 让延后的音符开始（最晚的一个在 0.6 s 之后），记下这一步开始的 source 数量
const walk = async page => {
  const steps = [];
  for (const [step, selector, event] of ROUTE) {
    const before = await starts(page);
    await page.locator(selector).click();
    await page.waitForTimeout(900);
    steps.push({step, event: event || null, sources: await starts(page) - before});
  }
  return steps;
};
const openSettings = async page => {
  if (await page.locator('#settings').isHidden()) await page.locator('#settings-toggle').click();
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
  await new Promise(resolve => server.listen(Number(process.env.SOUND_PORT || 0), '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  report.browser = browser.version();

  // 第一次手势之前 0 个 source；审计路线上每个事件至少开始一个 source
  {
    const id = 'route-sounds', result = {id};
    const {context, page} = await newPage(browser, id);
    try {
      await page.goto(base);
      await page.waitForTimeout(1500);
      result.beforeGesture = await starts(page);
      result.steps = await walk(page);
      result.startedBeforeFirstGesture = await page.evaluate(() => window.__sound.starts.filter(s => window.__sound.firstGestureAt === null || s.t < window.__sound.firstGestureAt).length);
      result.silentEvents = result.steps.filter(s => s.event && s.sources < 1).map(s => `${s.step} ${s.event}`);
      result.checks = {
        silentBeforeGesture: result.beforeGesture === 0 && result.startedBeforeFirstGesture === 0,
        everyEventSounds: result.silentEvents.length === 0,
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, beforeGesture: result.beforeGesture, silentEvents: result.silentEvents}));
    }
  }
  // "Reading & motion" 里的静音开关：重新载入后仍然勾选；静音时整条路线 0 个 source，也不创建 AudioContext
  {
    const id = 'mute-kept', result = {id};
    const {context, page} = await newPage(browser, id);
    try {
      await page.goto(base);
      await openSettings(page);
      result.inPanel = await page.locator('#settings #mute').count();
      result.defaultChecked = await page.locator('#mute').isChecked();
      await page.locator('#mute').check();
      await page.reload();
      await openSettings(page);
      result.checkedAfterReload = await page.locator('#mute').isChecked();
      await page.locator('#settings-toggle').click();
      result.sourcesWhileMuted = (await walk(page)).reduce((sum, s) => sum + s.sources, 0);
      result.contextsWhileMuted = await page.evaluate(() => window.__sound.contexts);
      await openSettings(page);
      await page.locator('#mute').uncheck();
      await page.reload();
      result.uncheckedAfterReload = !(await page.locator('#mute').isChecked());
      result.checks = {
        inPanel: result.inPanel === 1, soundOnByDefault: !result.defaultChecked, keptAcrossReload: result.checkedAfterReload,
        silentWhileMuted: result.sourcesWhileMuted === 0 && result.contextsWhileMuted === 0, unmuteKept: result.uncheckedAfterReload,
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, sourcesWhileMuted: result.sourcesWhileMuted}));
    }
  }
  // 面板的文字写出静音开关的名字，不再说不需要声音
  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const id = `panel-text-${lang}`, result = {id, lang};
    const {context, page} = await newPage(browser, id);
    try {
      await page.goto(`${base}?lang=${lang}`);
      await openSettings(page);
      result.label = (await page.locator('label:has(#mute)').innerText()).trim();
      result.hint = (await page.locator('#settings [data-i18n="settingsHint"]').innerText()).trim();
      const oldLines = ['No sound is needed', '音がなくても遊べます', '无需声音即可游玩'];
      result.checks = {
        labelShown: result.label.length > 0,
        hintNamesMute: result.hint.includes(result.label),
        oldLineGone: oldLines.every(line => !result.hint.includes(line)),
      };
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, label: result.label, hint: result.hint}));
    }
  }
  // 同一帧里触发多个声音：Tone.js 要求同一个 source 的开始时间严格递增，出错时页面报 pageerror
  {
    const id = 'same-frame', result = {id};
    const {context, page} = await newPage(browser, id);
    const press = action => page.locator(`[data-action="${action}"]`).click();
    const burst = selectors => page.evaluate(list => {
      for (const selector of list) document.querySelector(selector).click();
    }, selectors);
    try {
      const errorsBefore = report.errors.length;
      await page.goto(`${base}#iona`);
      for (const action of ['start', 'view--1', 'ledger', 'view-1', 'plate']) await press(action);
      const before = await starts(page);
      await burst(['[data-action="view-0"]', '[data-action="view-1"]', '[data-action="view-0"]',
        '[data-action="rhythm-sss"]', '[data-action="rhythm-sls"]', '[data-action="rhythm-lsl"]', '[data-action="rhythm-sls"]',
        '[data-action="bearing-west"]', '[data-action="signal"]', '[data-action="bearing-east"]', '[data-action="signal"]']);
      await page.waitForTimeout(1200);
      result.ionaSources = await starts(page) - before;
      await page.locator('#back').click();
      await page.locator('[data-story="mara"]').click();
      for (const action of ['start', 'postcard', 'sketches', 'timetable', 'align-plus', 'align-plus', 'align-plus', 'reveal']) await press(action);
      const beforeMara = await starts(page);
      await burst(['[data-action="select-table"]', '[data-action="select-table"]', '[data-action="move-door"]', '[data-action="preview-room"]',
        '[data-action="move-window"]', '[data-action="select-tea"]', '[data-action="move-door"]', '[data-action="move-wall"]',
        '[data-action="preview-room"]', '[data-action="open-room"]']);
      await page.waitForTimeout(1200);
      result.maraSources = await starts(page) - beforeMara;
      result.pageErrors = report.errors.slice(errorsBefore).map(e => e.message);
      result.checks = {noPageError: result.pageErrors.length === 0, ionaSounds: result.ionaSources > 0, maraSounds: result.maraSources > 0};
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      await finish(context, result, () => ({checks: result.checks, ionaSources: result.ionaSources, maraSources: result.maraSources, pageErrors: result.pageErrors}));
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
