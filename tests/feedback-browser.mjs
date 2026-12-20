/* Feedback regression for the cards TB-35 to TB-39. Real pointer input, no game-state injection.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_BIN=/path/to/chromium node tests/feedback-browser.mjs
 * BELL_FEEDBACK_EVIDENCE sets the report directory. Motion settings are emulated; the look needs the owner's eye.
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
const evidence = path.resolve(process.env.BELL_FEEDBACK_EVIDENCE || path.join(root, 'tests/.tmp/feedback-browser'));
fs.mkdirSync(evidence, { recursive: true });

const report = {
  kind: 'automated-feedback',
  human: false,
  physical_device: false,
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

async function openContrast(motion) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US', reducedMotion: motion });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure().errorText));
  // 记录每个开始播放的 CSS 动画名称，以及每个 status 区域文字的变化
  await context.addInitScript(() => {
    window.__animations = [];
    window.__statusTexts = [];
    window.__animationStarts = [];
    addEventListener('animationstart', (event) => {
      window.__animations.push(event.animationName);
      window.__animationStarts.push({ name: event.animationName, target: event.target.id, at: performance.now() });
    }, true);
    addEventListener('DOMContentLoaded', () => {
      new MutationObserver(() => {
        for (const region of document.querySelectorAll('[role="status"]')) {
          const text = region.textContent.trim();
          if (text && !window.__statusTexts.includes(text)) window.__statusTexts.push(text);
        }
      }).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/?mode=contrast');
  return { context, page, errors };
}

async function commit(page, place, action) {
  await page.locator(place).click();
  await page.locator(action).click();
  await page.evaluate(() => { window.__animations = []; window.__statusTexts = []; });
  await page.locator('#continueBtn').click();
  await page.waitForTimeout(300);
}

// TB-35：Fracture 到 4 时播放一个不同于 chimeWave 的动画，并且一个 status 区域换了文字；reduce 时没有动画，文字相同
async function checkCatastrophe(motion) {
  const { context, page, errors } = await openContrast(motion);
  await page.locator('#startBtn').click();
  await commit(page, '#followMina', '[data-action="square-flowers"]');
  await page.locator('#batchContinue').click();
  await commit(page, '[data-place="north-gate"]', '[data-action="world-0-gate-0"]');
  await page.locator('#batchContinue').click();
  await commit(page, '[data-place="glassworks"]', '[data-action="world-0-glassworks-0"]');
  const fracture = await page.locator('#fractureTrack').getAttribute('aria-label');
  const animations = await page.evaluate(() => window.__animations);
  const statusTexts = await page.evaluate(() => window.__statusTexts);
  // 宣告破局的 status 文字：与对话框里说明破局的那句话相同
  const catastropheText = (await page.locator('#batchIntro').textContent()).trim();
  assert.equal(fracture, 'Fracture 4 of 4');
  assert.deepEqual(errors, []);
  const announced = statusTexts.some((text) => text.includes(catastropheText));
  const distinct = animations.filter((name) => name !== 'chimeWave');
  const pass = announced && (motion === 'reduce' ? animations.length === 0 : distinct.length > 0);
  report.cases.push({ card: 'TB-35', motion, fracture, catastropheText, announced, animations, statusTexts, pass });
  await context.close();
}

// TB-37：钟声带来 Momentum 时，300 ms 之内 Momentum 计数上开始一个动画；reduce 时没有动画，数字照样变化
async function checkMomentumGain(motion) {
  const { context, page, errors } = await openContrast(motion);
  await page.locator('#startBtn').click();
  await page.locator('#forecastSummary').click();
  await page.locator('#predictionChoices button').first().click();
  await page.locator('#followMina').click();
  await page.locator('[data-action="square-flowers"]').click();
  const before = await page.locator('#momentum').innerText();
  const pressedAt = await page.evaluate(() => { window.__animationStarts = []; return performance.now(); });
  await page.locator('#continueBtn').click();
  await page.waitForTimeout(400);
  const after = await page.locator('#momentum').innerText();
  const onCounter = (await page.evaluate(() => window.__animationStarts)).filter((start) => start.target === 'momentum').map((start) => ({ name: start.name, afterPressMs: Math.round(start.at - pressedAt) }));
  assert.deepEqual(errors, []);
  const rose = Number(after) > Number(before);
  const pass = rose && (motion === 'reduce' ? onCounter.length === 0 : onCounter.some((start) => start.afterPressMs <= 300));
  report.cases.push({ card: 'TB-37', motion, before, after, onCounter, pass });
  await context.close();
}

const VIEWPORTS = {
  desktop: { viewport: { width: 1280, height: 800 } },
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 },
};
const BROWSER_LOCALES = { en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN' };
async function press(page, viewportName, locator) {
  if (viewportName === 'phone') await locator.tap(); else await locator.click();
}

// TB-36：Original 的失败结局。三个循环都去 hospice、archive、underbell，按审计的选择走，结局时 Hidden route 和 Bell's true song 已找到，Ember lens 没有
const LOSING_CHOICES = [[0, 0, 0], [0, 1, 0], [0, 0, 1]];
const LOSING_PLACES = ['.place.p-hospice', '.place.p-archive', '.place.p-underbell'];
async function checkLosingEnding(viewportName, locale) {
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: BROWSER_LOCALES[locale] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  assert.equal(await page.locator('html').getAttribute('lang'), locale);
  await press(page, viewportName, page.locator('#startBtn'));
  for (let loop = 0; loop < 3; loop++) {
    for (let visit = 0; visit < 3; visit++) {
      await press(page, viewportName, page.locator(LOSING_PLACES[visit]));
      await press(page, viewportName, page.locator('#choices .choice').nth(LOSING_CHOICES[loop][visit]));
      await press(page, viewportName, page.locator('#continueBtn'));
    }
    if (loop < 2) {
      await press(page, viewportName, page.locator('#bondOptions button').first());
      await press(page, viewportName, page.locator('#objectOptions button').first());
      await press(page, viewportName, page.locator('#wakeBtn'));
    }
  }
  assert.equal(await page.locator('#wakeBtn').getAttribute('data-restart'), 'yes', 'the losing ending is shown');
  const endingText = await page.locator('#resetText').innerText();
  // 每条记忆的名字、说明之外的可见文字，以及 aria-label
  const memories = await page.locator('.anchor').evaluateAll((rows) => rows.map((row) => {
    const own = row.querySelector('i').innerText + row.querySelector('span').innerText;
    return { name: row.querySelector('b').innerText, found: row.classList.contains('found'), stateText: row.innerText.replace(/\s+/g, '').replace(own.replace(/\s+/g, ''), ''), accessibleName: row.getAttribute('aria-label') };
  }));
  const missing = memories.filter((memory) => !memory.found), found = memories.filter((memory) => memory.found);
  const missingNamed = missing.every((memory) => endingText.includes(memory.name));
  const statesDiffer = found.length > 0 && missing.length > 0 && found.every((f) => missing.every((m) => f.stateText && m.stateText && f.stateText !== m.stateText && f.accessibleName && m.accessibleName && f.accessibleName.replace(f.name, '') !== m.accessibleName.replace(m.name, '')));
  assert.deepEqual(errors, []);
  report.cases.push({ card: 'TB-36', viewport: viewportName, locale, endingText, memories, missingNamed, statesDiffer, pass: missingNamed && statesDiffer });
  await context.close();
}

// TB-38：Anchor Board。每个选项带 aria-pressed；选中后 300 ms 内有可见文字说出它；强行按下灰色的醒来按钮时，status 区域写出还缺的选择
async function checkAnchorBoard(viewportName, locale) {
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: BROWSER_LOCALES[locale] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  assert.equal(await page.locator('html').getAttribute('lang'), locale);
  await press(page, viewportName, page.locator('#startBtn'));
  for (const place of ['[data-place="bell-square"]', '[data-place="north-gate"]', '[data-place="glassworks"]']) {
    await press(page, viewportName, page.locator(place));
    await press(page, viewportName, page.locator('#choices .choice').first());
    await press(page, viewportName, page.locator('#continueBtn'));
  }
  await page.locator('#resetModal.show').waitFor();
  const pressedStates = () => page.locator('#resetModal .anchor-option').evaluateAll((els) => els.map((el) => el.getAttribute('aria-pressed')));
  const statusText = () => page.evaluate(() => [...document.querySelectorAll('#resetModal [role="status"]')].map((el) => el.innerText.trim()).join(' '));
  const modalText = () => page.locator('#resetModal .event-body').innerText();
  const atOpen = await pressedStates();
  // 强行按下：在灰色按钮上直接发出真实的指针事件
  const forced = async () => { if (viewportName === 'phone') await page.locator('#wakeBtn').tap({ force: true }); else await page.locator('#wakeBtn').click({ force: true }); await page.waitForTimeout(300); };
  await forced();
  const statusAfterEmptyPress = await statusText();
  const bond = page.locator('#bondOptions .anchor-option').first();
  const bondName = (await bond.innerText()).trim();
  const textBeforeBond = await modalText();
  await press(page, viewportName, bond);
  await page.waitForTimeout(300);
  const bondNamed = (await modalText()) !== textBeforeBond && (await modalText()).split(bondName).length > textBeforeBond.split(bondName).length;
  const afterBond = await pressedStates();
  await forced();
  const statusAfterBondPress = await statusText();
  const stillAtMidnight = await page.locator('#resetModal').evaluate((el) => el.classList.contains('show'));
  const object = page.locator('#objectOptions .anchor-option').first();
  const objectName = (await object.innerText()).trim();
  const textBeforeObject = await modalText();
  await press(page, viewportName, object);
  await page.waitForTimeout(300);
  const objectNamed = (await modalText()).split(objectName).length > textBeforeObject.split(objectName).length;
  await press(page, viewportName, page.locator('#wakeBtn'));
  const loop = await page.locator('#loopMetric').innerText();
  assert.deepEqual(errors, []);
  const pressedValid = atOpen.every((value) => value === 'false') && afterBond.filter((value) => value === 'true').length === 1 && !afterBond.includes(null);
  const missingAnnounced = !!statusAfterEmptyPress && !!statusAfterBondPress && statusAfterBondPress !== statusAfterEmptyPress;
  report.cases.push({ card: 'TB-38', viewport: viewportName, locale, atOpen, afterBond, bondName, bondNamed, objectName, objectNamed, statusAfterEmptyPress, statusAfterBondPress, stillAtMidnight, loop, pass: pressedValid && bondNamed && objectNamed && missingAnnounced && stillAtMidnight && loop === '2' });
  await context.close();
}

// TB-39：按 "Revise this plan" 之后，计划面板不再显示起草的行动，提交按钮消失或停用，没有被按下的选项
async function checkRevisePlan() {
  const { context, page, errors } = await openContrast('no-preference');
  await page.locator('#startBtn').click();
  await page.locator('#followMina').click();
  await page.locator('[data-action="square-flowers"]').click();
  const drafted = await page.locator('#planTitle').innerText();
  await page.locator('#revisePlan').click();
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({
    planShown: document.querySelector('#visitPlan').checkVisibility(),
    planTitle: document.querySelector('#planTitle').checkVisibility() ? document.querySelector('#planTitle').innerText : '',
    commitShown: document.querySelector('#continueBtn').checkVisibility(),
    commitDisabled: document.querySelector('#continueBtn').disabled,
    commitLabel: document.querySelector('#continueBtn').innerText,
    pressedChoices: [...document.querySelectorAll('#choices .choice[aria-pressed="true"]')].map((el) => el.dataset.action),
    visits: document.querySelector('#actionMetric').innerText,
  }));
  assert.deepEqual(errors, []);
  const pass = !after.planTitle && (!after.commitShown || after.commitDisabled) && after.pressedChoices.length === 0 && after.visits === '0';
  report.cases.push({ card: 'TB-39', drafted, ...after, pass });
  await context.close();
}

(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] });
  report.browser = browser.version();
  for (const motion of ['no-preference', 'reduce']) await checkCatastrophe(motion);
  for (const viewportName of Object.keys(VIEWPORTS)) for (const locale of Object.keys(BROWSER_LOCALES)) await checkLosingEnding(viewportName, locale);
  for (const motion of ['no-preference', 'reduce']) await checkMomentumGain(motion);
  for (const viewportName of Object.keys(VIEWPORTS)) for (const locale of Object.keys(BROWSER_LOCALES)) await checkAnchorBoard(viewportName, locale);
  await checkRevisePlan();
  // 比较两种动态设置下宣告破局的那段 status 文字
  const byMotion = Object.fromEntries(report.cases.filter((entry) => entry.card === 'TB-35').map((entry) => [entry.motion, entry.statusTexts.filter((text) => text.includes(entry.catastropheText))]));
  report.sameStatusTextBothMotions = JSON.stringify(byMotion['no-preference']) === JSON.stringify(byMotion.reduce);
  const failed = report.cases.filter((entry) => !entry.pass);
  report.status = failed.length || !report.sameStatusTextBothMotions ? 'fail' : 'pass';
  assert.deepEqual(failed, [], 'feedback checks');
  assert.ok(report.sameStatusTextBothMotions, 'the catastrophe status text is the same with and without reduced motion');
  console.log('PASS: ' + report.cases.length + ' feedback cases.');
})().catch((error) => { report.failure = String(error.stack || error); console.error(error); process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close();
  server.close();
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
});
