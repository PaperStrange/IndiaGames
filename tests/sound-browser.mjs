/* Sound regression for the card TB-40. Real pointer input, no game-state injection.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_BIN=/path/to/chromium node tests/sound-browser.mjs
 * BELL_SOUND_EVIDENCE sets the report directory. It counts the audio sources the page starts;
 * whether any sound is pleasant, audible or fitting is for the owner to judge by ear.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const evidence = path.resolve(process.env.BELL_SOUND_EVIDENCE || path.join(root, 'tests/.tmp/sound-browser'));
fs.mkdirSync(evidence, { recursive: true });

const report = {
  kind: 'automated-sound',
  human: false,
  physical_device: false,
  limitation: 'Automated demo QA: counts audio sources the page starts. Nothing was heard.',
  source: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  uncommitted_changes: execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean),
  cases: [],
};

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const target = path.resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!target.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(target, (err, bytes) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' })[path.extname(target)] || 'application/octet-stream');
    res.end(bytes);
  });
});
let browser;

// 与审计相同的计数方式:页面脚本之前包装 AudioContext 构造、source 的 start 与 media play,并记下第一次可信的用户手势。
// Chromium 的 AudioBufferSourceNode 有自己的 start,噪声声音从那里开始,所以两处都包装
function instrument() {
  const log = window.__sound = { starts: [], contexts: 0, firstGestureAt: null, played: [] };
  for (const name of ['AudioContext', 'webkitAudioContext']) {
    const Original = window[name];
    if (!Original) continue;
    window[name] = class extends Original { constructor(...a) { super(...a); log.contexts++; } };
  }
  for (const proto of [AudioScheduledSourceNode.prototype, AudioBufferSourceNode.prototype]) {
    if (!Object.hasOwn(proto, 'start')) continue;
    const start = proto.start;
    proto.start = function (...a) { log.starts.push({ t: performance.now(), kind: this.constructor.name }); return start.apply(this, a); };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { log.starts.push({ t: performance.now(), kind: 'media' }); return play.apply(this, a); };
  for (const type of ['pointerdown', 'keydown', 'mousedown', 'touchstart']) {
    addEventListener(type, (event) => { if (event.isTrusted && log.firstGestureAt === null) log.firstGestureAt = performance.now(); }, true);
  }
  // 记下游戏请求的声音 id;调用照常传给 TTB_SOUND.play
  addEventListener('DOMContentLoaded', () => {
    const original = window.TTB_SOUND.play;
    window.TTB_SOUND.play = (id, detail) => { log.played.push(id); return original(id, detail); };
  });
}

async function open(context) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure().errorText));
  await page.addInitScript(instrument);
  await page.goto('http://127.0.0.1:' + server.address().port + '/?mode=contrast');
  return { page, errors };
}

// 审计的路线:一个预测、三次访问、Fracture 4 的午夜、定下 anchor、醒来。每一步记下开始的 source 数量和请求的声音。
// PolySynth 用 setTimeout 安排之后的音符,最晚的约在 2 s 之后,所以每步等待 2500 ms
async function route(page) {
  const steps = [];
  const step = async (id, action) => {
    const [startsBefore, playedBefore] = await page.evaluate(() => [window.__sound.starts.length, window.__sound.played.length]);
    await action();
    await page.waitForTimeout(2500);
    const [startsAfter, played] = await page.evaluate((n) => [window.__sound.starts.length, window.__sound.played.slice(n)], playedBefore);
    steps.push({ id, sources: startsAfter - startsBefore, played });
  };
  const click = (selector) => () => page.locator(selector).first().click();
  await step('begin', click('#startBtn'));
  await step('forecast-open', click('#forecastSummary'));
  await step('forecast', click('#predictionChoices button'));
  await step('visit-square', click('#followMina'));
  await step('draft', click('[data-action="square-flowers"]'));
  await step('commit-noon', click('#continueBtn'));
  await step('enter-noon', click('#batchContinue'));
  await step('visit-gate', click('[data-place="north-gate"]'));
  await step('draft-gate', click('[data-action="world-0-gate-0"]'));
  await step('commit-dusk', click('#continueBtn'));
  await step('enter-dusk', click('#batchContinue'));
  await step('visit-glassworks', click('[data-place="glassworks"]'));
  await step('draft-glassworks', click('[data-action="world-0-glassworks-0"]'));
  await step('commit-catastrophe', click('#continueBtn'));
  await step('face-thirteenth', click('#batchContinue'));
  await step('choose-bond', click('#bondOptions .anchor-option'));
  await step('choose-object', click('#objectOptions .anchor-option'));
  await step('wake', click('#wakeBtn'));
  return steps;
}

// 审计发现 6 列出的事件,对应声音表里的 id
const FINDING_6 = ['run-begin', 'forecast-lock', 'encounter-open', 'plan-draft', 'commit', 'bell-noon', 'bell-dusk', 'forecast-fulfilled', 'forecast-interrupted', 'momentum-gain', 'memory-anchor', 'fracture-lit', 'catastrophe', 'thirteenth-bell', 'anchor-choose', 'wake', 'mina-crossing', 'objective-new'];
// 打开预测下拉、关闭收据进入下一阶段:这两种按钮不在发现 6 的事件里,没有声音
const SILENT_STEPS = ['forecast-open', 'enter-noon', 'enter-dusk'];

async function checkRoute() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
  const { page, errors } = await open(context);
  await page.waitForTimeout(1500);
  const onLoad = await page.evaluate(() => ({ starts: window.__sound.starts.length, contexts: window.__sound.contexts }));
  const steps = await route(page);
  const early = await page.evaluate(() => window.__sound.starts.filter((s) => window.__sound.firstGestureAt === null || s.t < window.__sound.firstGestureAt).length);
  const played = new Set(steps.flatMap((s) => s.played));
  const sounds = await page.evaluate(() => Object.keys(window.TTB_SOUND.SOUNDS));
  const missing = FINDING_6.filter((id) => !played.has(id) || !sounds.includes(id));
  const quiet = steps.filter((s) => !SILENT_STEPS.includes(s.id) && s.sources < 1).map((s) => s.id);
  const fracture = await page.locator('#fractureTrack').getAttribute('aria-label');
  const pass = onLoad.starts === 0 && onLoad.contexts === 0 && early === 0 && missing.length === 0 && quiet.length === 0 && errors.length === 0;
  report.cases.push({ id: 'sound-route', onLoad, startedBeforeFirstGesture: early, missing, quiet, fractureAfterWake: fracture, steps, errors, pass });
  await context.close();
}

// 静音按钮在开始对话框和地图上;选择在重新载入之后保留;静音时整条路线 0 个 source
async function checkMute() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
  const { page, errors } = await open(context);
  const startMute = page.locator('#startModal .sound-toggle');
  const m = { inStartDialog: await startMute.count() };
  if (m.inStartDialog) {
    const box = await startMute.boundingBox();
    m.startSize = [Math.round(box.width), Math.round(box.height)];
    await startMute.click();
    m.pressedAfterClick = await startMute.getAttribute('aria-pressed');
    await page.reload();
    m.pressedAfterReload = await page.locator('#startModal .sound-toggle').getAttribute('aria-pressed');
    const mapMute = page.locator('.map-head .sound-toggle');
    m.onMap = await mapMute.count();
    m.mapPressedAfterReload = m.onMap ? await mapMute.getAttribute('aria-pressed') : null;
    const steps = await route(page);
    m.sourcesWhileMuted = steps.reduce((sum, s) => sum + s.sources, 0);
    m.contextsWhileMuted = await page.evaluate(() => window.__sound.contexts);
    if (m.onMap) {
      const mapBox = await mapMute.boundingBox();
      m.mapSize = [Math.round(mapBox.width), Math.round(mapBox.height)];
      // 地图上取消静音,第二个循环里再访问 Bell Square 时发出声音
      await mapMute.click();
      m.mapPressedAfterClick = await mapMute.getAttribute('aria-pressed');
      const before = await page.evaluate(() => window.__sound.starts.length);
      await page.locator('#followMina').click();
      await page.waitForTimeout(800);
      m.sourcesAfterUnmute = (await page.evaluate(() => window.__sound.starts.length)) - before;
    }
  }
  const pass = m.inStartDialog === 1 && m.onMap === 1 && m.startSize[1] >= 44 && m.mapSize[1] >= 44 && m.pressedAfterClick === 'true' && m.pressedAfterReload === 'true' && m.mapPressedAfterReload === 'true' && m.sourcesWhileMuted === 0 && m.contextsWhileMuted === 0 && m.mapPressedAfterClick === 'false' && m.sourcesAfterUnmute >= 1 && errors.length === 0;
  report.cases.push({ id: 'sound-mute', ...m, errors, pass });
  await context.close();
}

// 共用 air 这个 NoiseSynth 的四个事件在同一个 task 里连续触发,每轮之间只隔一帧;
// 第一次可信手势(开始按钮)之后直接调用 TTB_SOUND.play,任何 page error 都算失败
const BURST_ROUNDS = 40;
async function checkBurst() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
  const { page, errors } = await open(context);
  await page.locator('#startBtn').click();
  const before = await page.evaluate(() => window.__sound.starts.length);
  await page.evaluate(async (rounds) => {
    const ids = ['encounter-open', 'fracture-lit', 'catastrophe', 'mina-crossing', 'encounter-open', 'fracture-lit'];
    for (let r = 0; r < rounds; r++) {
      for (const id of ids) window.TTB_SOUND.play(id, r % 2 === 0);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }, BURST_ROUNDS);
  // PolySynth 用 setTimeout 安排之后的音符,等它们全部开始
  await page.waitForTimeout(2500);
  const sources = (await page.evaluate(() => window.__sound.starts.length)) - before;
  const pass = sources > 0 && errors.length === 0;
  report.cases.push({ id: 'sound-burst', rounds: BURST_ROUNDS, sources, errors, pass });
  await context.close();
}

try {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ headless: true, ...(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {}) });
  report.browser_version = browser.version();
  await checkRoute();
  await checkMute();
  await checkBurst();
} finally {
  if (browser) await browser.close();
  server.close();
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
}
const failed = report.cases.filter((c) => !c.pass);
for (const c of failed) console.error(JSON.stringify(c, null, 2));
assert.equal(report.cases.length, 3);
assert.deepEqual(failed.map((c) => c.id), []);
console.log(`sound-browser: ${report.cases.length} cases passed; report ${path.join(evidence, 'report.json')}`);
