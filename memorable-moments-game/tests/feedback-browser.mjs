import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { LOCALES, message } from '../play/locales.js';
import { scenesFor } from '../play/content.js';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH);
const target = new URL(process.env.PLAY_URL);
assert.equal(target.protocol, 'http:', 'Use a supported HTTP artifact');
const out = path.resolve(process.env.EVIDENCE_DIR); await mkdir(out);
const report = { started_at:new Date().toISOString(), method:'Automated feedback checks with real mouse events at 1280 × 800 and touch taps on an emulated 390 × 844 phone. Times are measured inside the page from the pointerdown of the press. No human session.', cases:[], checks:0, errors:[] };
const VIEWPORTS = [
  { name:'desktop', viewport:{width:1280,height:800}, hasTouch:false, isMobile:false, deviceScaleFactor:1 },
  { name:'phone', viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:3 }
];
const BROWSER_LANGUAGE = { en:'en-US', ja:'ja-JP', 'zh-Hans':'zh-CN' };
let browser;
const check = (value, label) => { assert(value, label); report.checks++; };
// 在页面里记录：按下的 pointerdown 时刻，以及之后第一次有 status 区域写入文字的时刻与文字
function watchStatus() {
  const watch = { pressedAt:null, firstText:null, firstAt:null };
  window.__statusWatch = watch;
  document.addEventListener('pointerdown', () => { watch.pressedAt = performance.now(); }, { capture:true, once:true });
  new MutationObserver(() => {
    if (watch.pressedAt === null || watch.firstAt !== null) return;
    const region = [...document.querySelectorAll('[role="status"], [aria-live]')].find(node => node.textContent.trim());
    if (region) { watch.firstAt = performance.now(); watch.firstText = region.textContent.trim(); }
  }).observe(document.body, { subtree:true, childList:true, characterData:true });
}
// 记录 pointerdown 时刻，以及之后 selector 的可见文字第一次包含 expected 的时刻
function watchText({selector, expected}) {
  const watch = { pressedAt:null, seenAt:null };
  window.__textWatch = watch;
  document.addEventListener('pointerdown', () => { watch.pressedAt = performance.now(); }, { capture:true, once:true });
  new MutationObserver(() => {
    const node = document.querySelector(selector);
    if (watch.pressedAt !== null && watch.seenAt === null && node?.checkVisibility() && node.innerText.includes(expected)) watch.seenAt = performance.now();
  }).observe(document.body, { subtree:true, childList:true, characterData:true });
}
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH, headless:true, args:['--no-sandbox']});
  report.browser_version = browser.version();
  for (const device of VIEWPORTS) for (const locale of LOCALES) {
    const row = {device:device.name, ...device.viewport, locale, presses:[]}; report.cases.push(row);
    const context = await browser.newContext({viewport:device.viewport, hasTouch:device.hasTouch, isMobile:device.isMobile, deviceScaleFactor:device.deviceScaleFactor, locale:BROWSER_LANGUAGE[locale]});
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
    const press = (selector, options = {}) => device.hasTouch ? page.locator(selector).tap(options) : page.locator(selector).click(options);
    // SH-35：强制按下灰色按钮，300 ms 内 status 区域写出缺少的那一步
    const forcedPress = async (name, selector, expected) => {
      await page.evaluate(watchStatus);
      await press(selector, {force:true});
      await page.waitForTimeout(300);
      const watch = await page.evaluate(() => window.__statusWatch);
      row.presses.push({name, expected, text:watch.firstText, delayMs:watch.firstAt === null ? null : Math.round(watch.firstAt - watch.pressedAt)});
    };
    // SH-37：选场景、选项与猜测后，300 ms 内出现说出所选内容的可见文字
    row.choices = [];
    const choiceNamed = async (name, selector, readSelector, expected) => {
      await page.evaluate(watchText, {selector:readSelector, expected});
      await press(selector);
      await page.waitForTimeout(300);
      const watch = await page.evaluate(() => window.__textWatch);
      row.choices.push({name, expected, text:await page.locator(readSelector).count() ? await page.locator(readSelector).innerText() : null, delayMs:watch.seenAt === null ? null : Math.round(watch.seenAt - watch.pressedAt)});
    };
    const scenes = scenesFor(locale), choices = scenes[0].choices;
    try {
      await page.goto(target.href);
      await press('[data-action="start-pair"]');
      await choiceNamed('scene card', '[data-action="scene"][data-index="2"]', '#choice-status', message(locale, 'scene.chosen', {scene:scenes[2].title}));
      await press('[data-action="scene"][data-index="0"]');
      await press('[data-action="start-scene"]');
      await forcedPress('Add with a blank name', '[data-action="contribute"]', message(locale, 'status.object.missing'));
      await press('[data-action="example-object"]'); await press('[data-action="contribute"]');
      await press('[data-action="ready-build-b"]'); await press('[data-action="example-object"]'); await press('[data-action="contribute"]');
      await press('.drop-spot[data-position="beside"]'); await press('[data-action="test-invention"]'); await press('[data-action="seal-invention"]');
      await press('[data-action="start-mystery"]'); await press('[data-action="ready-a"]');
      await forcedPress('Seal with nothing chosen', '[data-action="seal"]', message(locale, 'status.choice.both', {person:'B'}));
      await choiceNamed('option', `[data-action="choose"][data-id="${choices[1].id}"]`, '#choice-summary', message(locale, 'choice.chosen.own', {choice:choices[1].label}));
      await choiceNamed('guess', `[data-action="guess"][data-id="${choices[2].id}"]`, '#choice-summary', message(locale, 'choice.chosen.guess', {person:'B', choice:choices[2].label}));
    } finally { await context.close(); }
  }
  // SH-36：1280 × 800，键盘移动 B、揭晓、"Agree and keep" 与计时到 0:00 各自开始动画；reduce 时一个也没有
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const row = {device:'desktop-motion', reducedMotion, moments:{}}; report.cases.push(row);
    const context = await browser.newContext({viewport:{width:1280,height:800}, reducedMotion, locale:'en-US'});
    // 记录每一个开始的 CSS animation 与 CSS transition，以及它的目标和时长
    await context.addInitScript(() => {
      window.__motion = [];
      const record = event => window.__motion.push({type:event.type, name:event.animationName ?? event.propertyName, target:event.target.id || event.target.className?.baseVal || event.target.className, durationMs:Math.round(parseFloat(getComputedStyle(event.target)[event.type === 'animationstart' ? 'animationDuration' : 'transitionDuration'].split(',')[0]) * 1000)});
      window.addEventListener('animationstart', record, true);
      window.addEventListener('transitionrun', record, true);
    });
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
    const click = selector => page.locator(selector).first().click();
    const during = async (name, act) => {
      const mark = await page.evaluate(() => window.__motion.length);
      await act(); await page.waitForTimeout(400);
      row.moments[name] = await page.evaluate(start => window.__motion.slice(start), mark);
    };
    await page.goto(target.href);
    for (const selector of ['[data-action="start-pair"]','[data-action="start-scene"]','[data-action="example-object"]','[data-action="contribute"]','[data-action="ready-build-b"]','[data-action="example-object"]','[data-action="contribute"]']) await click(selector);
    await during('drag', async () => {
      const from = await page.locator('#moving-object').boundingBox(), to = await page.locator('.drop-spot[data-position="beside"]').boundingBox();
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2); await page.mouse.down();
      for (let step = 1; step <= 8; step++) await page.mouse.move(from.x + from.width / 2 + (to.x + to.width / 2 - from.x - from.width / 2) * step / 8, from.y + from.height / 2 + (to.y + to.height / 2 - from.y - from.height / 2) * step / 8);
      await page.mouse.up();
    });
    await page.locator('#moving-object').focus();
    await during('arrow', () => page.keyboard.press('ArrowDown'));
    await click('[data-action="test-invention"]'); await page.waitForTimeout(400);
    await during('agree', () => click('[data-action="seal-invention"]'));
    for (const selector of ['[data-action="start-mystery"]','[data-action="ready-a"]','[data-action="choose"]','[data-action="guess"]','[data-action="seal"]','[data-action="ready-b"]','[data-action="choose"]','[data-action="guess"]','[data-action="seal"]']) await click(selector);
    await during('reveal', () => click('[data-action="reveal"]'));
    await click('[data-action="action"]');
    await page.clock.install();
    await click('[data-action="timer"]');
    await during('timer 0:00', () => page.clock.fastForward(46000));
    row.timerText = await page.locator('#timer').textContent();
    await context.close();
  }
  for (const row of report.cases.filter(item => item.device === 'desktop-motion')) {
    const label = `1280x800 ${row.reducedMotion}: SH-36`;
    const tokenMoves = moment => row.moments[moment].filter(item => item.type === 'transitionrun' && item.target === 'moving-object');
    const animations = moment => row.moments[moment].filter(item => item.type === 'animationstart');
    row.summary = Object.fromEntries(Object.keys(row.moments).map(moment => [moment, {tokenTransitions:tokenMoves(moment).map(item => `${item.name} ${item.durationMs} ms`), animations:animations(moment).map(item => `${item.name} ${item.durationMs} ms`), all:row.moments[moment].length}]));
    check(row.timerText === '0:00', `${label} timer reached 0:00`);
    if (row.reducedMotion === 'no-preference') {
      const dragMove = tokenMoves('drag').find(item => item.durationMs === 180);
      check(dragMove, `${label} drag moves B with a 180 ms transition (${JSON.stringify(row.summary.drag.tokenTransitions)})`);
      check(tokenMoves('arrow').some(item => item.name === dragMove.name && item.durationMs === 180), `${label} ArrowDown starts the drag's transition (${JSON.stringify(row.summary.arrow.tokenTransitions)})`);
      for (const moment of ['reveal', 'agree', 'timer 0:00']) check(animations(moment).length >= 1, `${label} ${moment} starts an animation (${animations(moment).length})`);
    } else {
      for (const moment of ['arrow', 'reveal', 'agree', 'timer 0:00']) check(row.moments[moment].length === 0, `${label} ${moment} starts no animation or transition (${row.moments[moment].length})`);
    }
  }
  // SH-38：1280 × 800，结果 status 元素在移动与测试前后是同一个元素；计时期间焦点不落在 body；0:00 时计时元素改变一个状态属性
  {
    const row = {device:'desktop-status', steps:[]}; report.cases.push(row);
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:'en-US'});
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
    const click = selector => page.locator(selector).first().click();
    await page.goto(target.href);
    for (const selector of ['[data-action="start-pair"]','[data-action="start-scene"]','[data-action="example-object"]','[data-action="contribute"]','[data-action="ready-build-b"]','[data-action="example-object"]','[data-action="contribute"]']) await click(selector);
    await page.evaluate(() => { window.__resultNode = document.querySelector('#invention-result'); });
    const step = async (name, act) => {
      const before = await page.locator('#invention-result').innerText();
      await act();
      row.steps.push({name, sameElement:await page.evaluate(() => document.querySelector('#invention-result') === window.__resultNode), before, after:await page.locator('#invention-result').innerText()});
    };
    await step('tap the beside spot', () => click('.drop-spot[data-position="beside"]'));
    await step('test', () => click('[data-action="test-invention"]'));
    await page.locator('#moving-object').focus();
    await step('ArrowDown', () => page.keyboard.press('ArrowDown'));
    await step('test again', () => click('[data-action="test-invention"]'));
    await click('[data-action="seal-invention"]');
    // 计时：在每次 #timer 文字变化与每次 focusout 时记下焦点所在
    await page.clock.install();
    await page.evaluate(() => {
      const describe = node => node === document.body ? 'body' : `${node.tagName.toLowerCase()}#${node.id}${node.dataset.action ? `[${node.dataset.action}]` : ''}`;
      window.__focusSamples = [];
      new MutationObserver(() => window.__focusSamples.push(describe(document.activeElement))).observe(document.querySelector('#timer'), {childList:true, characterData:true, subtree:true});
      document.addEventListener('focusout', event => { if (!event.relatedTarget) queueMicrotask(() => window.__focusSamples.push(describe(document.activeElement))); }, true);
      window.__timerAttributes = () => Object.fromEntries([...document.querySelector('#timer').attributes].filter(item => !['class', 'style'].includes(item.name)).map(item => [item.name, item.value]));
    });
    await click('[data-action="timer"]');
    row.focusAfterStart = await page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.id || document.activeElement.tagName);
    row.timerAttributesAtStart = await page.evaluate(() => window.__timerAttributes());
    await page.clock.fastForward(46000);
    row.timerText = await page.locator('#timer').textContent();
    row.timerAttributesAtEnd = await page.evaluate(() => window.__timerAttributes());
    row.focusSamples = await page.evaluate(() => window.__focusSamples);
    await context.close();
    for (const item of row.steps) check(item.sameElement && item.before !== item.after, `SH-38 ${item.name}: #invention-result is the same element with its text changed in place (same ${item.sameElement}, ${JSON.stringify(item.before)} → ${JSON.stringify(item.after)})`);
    check(row.timerText === '0:00', 'SH-38 timer reached 0:00');
    const onBody = [row.focusAfterStart, ...row.focusSamples].filter(item => item === 'body').length;
    check(onBody === 0, `SH-38 focus rests on body ${onBody} times from the timer's start to 0:00 (after start: ${row.focusAfterStart}, ${row.focusSamples.length} samples)`);
    check(JSON.stringify(row.timerAttributesAtStart) !== JSON.stringify(row.timerAttributesAtEnd), `SH-38 timer element changes a state attribute at 0:00 (${JSON.stringify(row.timerAttributesAtStart)} → ${JSON.stringify(row.timerAttributesAtEnd)})`);
  }
  for (const row of report.cases.filter(item => item.choices)) for (const item of row.choices) {
    const label = `${row.device} ${row.locale}: SH-37 ${item.name}`;
    check(item.delayMs !== null && item.delayMs <= 300, `${label} names the choice “${item.expected}” within 300 ms (${item.delayMs} ms, text ${JSON.stringify(item.text)})`);
  }
  for (const row of report.cases.filter(item => item.presses)) for (const item of row.presses) {
    const label = `${row.device} ${row.locale}: SH-35 ${item.name}`;
    check(item.text === item.expected, `${label} writes “${item.expected}” (wrote ${JSON.stringify(item.text)})`);
    check(item.delayMs <= 300, `${label} within 300 ms (${item.delayMs} ms)`);
  }
  assert.deepEqual(report.errors, []); report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, checks:report.checks, evidence:out, failure:report.failure?.split('\n')[0]})); }
