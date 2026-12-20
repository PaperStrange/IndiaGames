import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const SOUND_KEY = 'small-hours.sound.v1';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH);
const target = new URL(process.env.PLAY_URL);
assert.equal(target.protocol, 'http:', 'Use a supported HTTP artifact');
const out = path.resolve(process.env.EVIDENCE_DIR); await mkdir(out);
const report = { started_at:new Date().toISOString(), method:'Automated demo QA at 1280 × 800 with real mouse and key events: counts the audio sources the page starts per event. Whether a sound is pleasant, audible or fitting is for the owner to judge by ear. No human session.', cases:[], checks:0, errors:[] };
let browser;
const check = (value, label) => { assert(value, label); report.checks++; };
// 页面脚本运行之前包装 AudioContext、source 的 start 与 media play，并记下第一次可信的用户手势。
// Chromium 的 AudioBufferSourceNode 有自己的 start，噪声声音从那里开始，所以两处都包装
function instrument() {
  const log = window.__sound = { starts:[], contexts:0, firstGestureAt:null };
  for (const name of ['AudioContext', 'webkitAudioContext']) { const Original = window[name]; if (!Original) continue; window[name] = class extends Original { constructor(...a) { super(...a); log.contexts++; } }; }
  for (const proto of [AudioScheduledSourceNode.prototype, AudioBufferSourceNode.prototype]) {
    if (!Object.hasOwn(proto, 'start')) continue;
    const start = proto.start;
    proto.start = function (...a) { log.starts.push({t:performance.now(), kind:this.constructor.name}); return start.apply(this, a); };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { log.starts.push({t:performance.now(), kind:'media'}); return play.apply(this, a); };
  for (const type of ['pointerdown', 'keydown', 'mousedown', 'touchstart']) window.addEventListener(type, event => { if (event.isTrusted && log.firstGestureAt === null) log.firstGestureAt = performance.now(); }, true);
}
const starts = page => page.evaluate(() => window.__sound.starts.length);
const muteButton = page => page.locator('header #sound-button');
async function open(context) {
  const page = await context.newPage(); page.setDefaultTimeout(8000);
  page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
  await page.addInitScript(instrument);
  await page.goto(target.href, {waitUntil:'networkidle'});
  return page;
}
// 审计的路线（finding 7 的 Small Hours 事件）。每一步记下这一步开始的 source 数量与静音按钮是否在页头可见。
// PolySynth 用 context 的 setTimeout 安排后面的音符，最晚的在 0.5 s 之后，所以每步等待 800 ms
async function route(page) {
  const steps = [];
  const click = selector => page.locator(selector).first().click();
  const step = async (id, action, wait = 800) => {
    const before = await starts(page);
    await action(); await page.waitForTimeout(wait);
    steps.push({id, sources:await starts(page) - before, muteVisible:await muteButton(page).isVisible()});
  };
  const quiet = async selector => { await click(selector); await page.waitForTimeout(100); };
  await step('start of play', () => click('[data-action="start-pair"]'));
  await quiet('[data-action="start-scene"]');
  await quiet('[data-action="example-object"]');
  await step('object added (A)', () => click('[data-action="contribute"]'));
  await quiet('[data-action="ready-build-b"]');
  await quiet('[data-action="example-object"]');
  await step('object added (B)', () => click('[data-action="contribute"]'));
  await step('piece moved (beside)', () => click('.drop-spot[data-position="beside"]'));
  await step('invention tested (beside)', () => click('[data-action="test-invention"]'));
  await page.locator('#moving-object').focus();
  await step('test invalidated (ArrowDown)', () => page.keyboard.press('ArrowDown'));
  await step('invention tested (under)', () => click('[data-action="test-invention"]'));
  await step('piece moved (over)', () => click('.drop-spot[data-position="over"]'));
  await step('invention tested (over)', () => click('[data-action="test-invention"]'));
  await step('invention kept', () => click('[data-action="seal-invention"]'));
  await quiet('[data-action="start-mystery"]');
  await quiet('[data-action="ready-a"]');
  await quiet('[data-action="choose"]'); await quiet('[data-action="guess"]');
  await step('choice and guess sealed (A)', () => click('[data-action="seal"]'));
  await quiet('[data-action="ready-b"]');
  await quiet('[data-action="choose"]'); await quiet('[data-action="guess"]');
  await step('choice and guess sealed (B)', () => click('[data-action="seal"]'));
  await step('reveal', () => click('[data-action="reveal"]'));
  await quiet('[data-action="action"]');
  await step('timer started', () => click('[data-action="timer"]'));
  // 45 s 的倒数：只快进页面的计时器；Tone.js 的 ticker 在 Worker 里，不受影响
  await page.clock.install();
  await step('timer end', () => page.clock.fastForward(46000));
  check(await page.locator('#timer').textContent() === '0:00', 'timer reached 0:00');
  await quiet('[data-action="write"]');
  await quiet('[data-action="ready-write-a"]');
  await page.locator('#memory').fill('The kettle sang first.');
  await step('memory line sealed (A)', () => click('[data-action="seal-line"]'));
  await quiet('[data-action="ready-write-b"]');
  await page.locator('#memory').fill('We both laughed.');
  await step('keepsake made', () => click('[data-action="seal-line"]'));
  await step('download started', () => click('[data-action="download"]'));
  await step('new round', () => click('[data-action="again"]'));
  await quiet('[data-action="end"]');
  await step('end of session', () => click('dialog [data-confirm]'));
  return steps;
}
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH, headless:true, args:['--no-sandbox']});
  report.browser_version = browser.version();
  // 第一次手势之前 0 个 source；路线上每个事件至少开始一个 source；每个画面页头都有静音按钮
  {
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:'en-US'}), page = await open(context);
    await page.waitForTimeout(1500);
    const row = {id:'route', homeMuteVisible:await muteButton(page).isVisible(), beforeGesture:await starts(page)};
    row.steps = await route(page);
    row.startedBeforeFirstGesture = await page.evaluate(() => window.__sound.starts.filter(s => window.__sound.firstGestureAt === null || s.t < window.__sound.firstGestureAt).length);
    report.cases.push(row); await context.close();
    check(row.beforeGesture === 0 && row.startedBeforeFirstGesture === 0, `sources before the first gesture: ${row.beforeGesture} on load, ${row.startedBeforeFirstGesture} in all`);
    check(row.homeMuteVisible, 'mute control visible on the home screen');
    for (const item of row.steps) {
      check(item.sources >= 1, `${item.id}: ${item.sources} sources started`);
      check(item.muteVisible, `${item.id}: mute control visible`);
    }
  }
  // 静音：键盘可以按下，aria-pressed 跟随；整条路线 0 个 source；重新载入后选择仍在
  {
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:'en-US'}), page = await open(context);
    const row = {id:'mute'};
    const box = await muteButton(page).boundingBox(); row.size = [Math.round(box.width), Math.round(box.height)];
    await muteButton(page).focus(); await page.keyboard.press('Enter');
    row.pressedAfterKey = await muteButton(page).getAttribute('aria-pressed');
    row.labelMuted = await muteButton(page).innerText();
    await page.reload({waitUntil:'networkidle'});
    row.pressedAfterReload = await muteButton(page).getAttribute('aria-pressed');
    row.stored = await page.evaluate(key => localStorage.getItem(key), SOUND_KEY);
    row.sourcesWhileMuted = (await route(page)).reduce((sum, item) => sum + item.sources, 0);
    row.totalStarts = await starts(page);
    await muteButton(page).click();
    row.pressedAfterUnmute = await muteButton(page).getAttribute('aria-pressed');
    report.cases.push(row); await context.close();
    check(row.size[0] >= 44 && row.size[1] >= 44, `mute control ${row.size.join(' × ')} CSS px`);
    check(row.pressedAfterKey === 'true', `mute by key: aria-pressed ${row.pressedAfterKey}`);
    check(row.pressedAfterReload === 'true' && row.stored === 'muted', `mute kept across a reload: aria-pressed ${row.pressedAfterReload}, stored ${row.stored}`);
    check(row.sourcesWhileMuted === 0 && row.totalStarts === 0, `sources while muted: ${row.sourcesWhileMuted} on the route, ${row.totalStarts} in all`);
    check(row.pressedAfterUnmute === 'false', `unmute by click: aria-pressed ${row.pressedAfterUnmute}`);
  }
  // 共用 tick 这个 NoiseSynth 的四个事件(move、invalidated、timer-start、line)在同一个 task 里连续触发,每轮之间只隔一帧。
  // 先用真实点按开始一局,再从页面 import 同一个 sounds.js 模块调用 playSound;任何 page error 都算失败
  {
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:'en-US'}), page = await open(context);
    await page.locator('[data-action="start-pair"]').click(); await page.waitForTimeout(800);
    const errorsBefore = report.errors.length, before = await starts(page);
    const rounds = await page.evaluate(async rounds => {
      const { playSound } = await import(new URL('sounds.js', location.href).href);
      for (let r = 0; r < rounds; r++) {
        playSound('move', 'over'); playSound('move', 'under'); playSound('invalidated', 'beside');
        playSound('timer-start'); playSound('line'); playSound('move', 'beside');
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
      return rounds;
    }, 40);
    await page.waitForTimeout(800);
    const row = {id:'burst', rounds, sources:await starts(page) - before, pageErrors:report.errors.length - errorsBefore};
    report.cases.push(row); await context.close();
    check(row.pageErrors === 0 && row.sources > 0, `same-frame bursts: ${row.rounds} rounds, ${row.sources} sources, ${row.pageErrors} page errors`);
  }
  // 页面自己的 tickAt 在一个 task 里对同一个时间触发两次，中间没有 await；一对在将来，一对在过去（Tone 把过去的时间推到 currentTime）。
  // 与 playSound 一样在 .then 里触发，抛出的错误成为 unhandled rejection，也就是 page error
  {
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:'en-US'}), page = await open(context);
    await page.locator('[data-action="start-pair"]').click(); await page.waitForTimeout(800);
    const errorsBefore = report.errors.length, before = await starts(page);
    const rounds = await page.evaluate(async rounds => {
      const { instrumentsReady, tickAt } = await import(new URL('sounds.js', location.href).href);
      await instrumentsReady();
      for (let r = 0; r < rounds; r++) {
        instrumentsReady().then(s => {
          const future = s.Tone.now() + 0.01, past = s.Tone.now() - 1;
          tickAt(s, future, 2200); tickAt(s, future, 2800);
          tickAt(s, past, 1600); tickAt(s, past, 1600);
        });
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
      return rounds;
    }, 20);
    await page.waitForTimeout(800);
    const row = {id:'same-time', rounds, sources:await starts(page) - before, pageErrors:report.errors.length - errorsBefore};
    report.cases.push(row); await context.close();
    check(row.pageErrors === 0 && row.sources > 0, `same-time ticks: ${row.rounds} rounds, ${row.sources} sources, ${row.pageErrors} page errors`);
  }
  assert.deepEqual(report.errors, []); report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, checks:report.checks, evidence:out, failure:report.failure?.split('\n')[0]})); }
