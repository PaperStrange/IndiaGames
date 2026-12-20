/* First-minute layout regression for the cards TB-31 to TB-34. Real pointer and touch input, no game-state injection.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_BIN=/path/to/chromium node tests/first-minute-browser.mjs
 * BELL_FIRST_MINUTE_EVIDENCE sets the report directory. Viewports and touch are emulated, not physical devices.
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
const evidence = path.resolve(process.env.BELL_FIRST_MINUTE_EVIDENCE || path.join(root, 'tests/.tmp/first-minute-browser'));
fs.mkdirSync(evidence, { recursive: true });

const VIEWPORTS = {
  desktop: { viewport: { width: 1280, height: 800 } },
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 },
};
// 语言由浏览器的 locale 决定，两个地址保持原样：不带参数的地址和 ?mode=contrast
const BROWSER_LOCALES = { en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN' };
const ADDRESSES = { original: '', contrast: '?mode=contrast' };

const report = {
  kind: 'automated-first-minute-layout',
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

async function openGame(mode, viewportName, locale) {
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: BROWSER_LOCALES[locale] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure().errorText));
  await page.goto('http://127.0.0.1:' + server.address().port + '/' + ADDRESSES[mode]);
  assert.equal(await page.locator('html').getAttribute('lang'), locale);
  assert.equal(await page.locator('#originalMode').getAttribute('aria-pressed'), String(mode === 'original'));
  return { context, page, errors };
}

// 手机视口用触摸，桌面视口用鼠标
async function press(page, viewportName, selector) {
  const target = page.locator(selector).first();
  if (viewportName === 'phone') await target.tap(); else await target.click();
}

// 元素的 getBoundingClientRect() 以及它是否整个落在视口之内
async function box(page, selector) {
  return page.locator(selector).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    const inside = r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
    // 中心点上最上层的元素属于这个控件，说明控件没有被别的元素盖住
    const hit = inside ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
    return { text: el.innerText.replace(/\s+/g, ' ').trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), viewportHeight: innerHeight, inside, uncovered: !!hit && el.contains(hit) };
  });
}

function record(card, mode, viewportName, locale, numbers, pass) {
  report.cases.push({ card, mode, viewport: viewportName, locale, pass, ...numbers });
}

// TB-31：手机上，开场对话框还在第一个滚动位置时，开始按钮的下边缘在 844 px 以内
async function checkStartButton(mode, locale) {
  const { context, page, errors } = await openGame(mode, 'phone', locale);
  const dialogScrollTop = await page.locator('#startModal .event-card').evaluate((el) => el.scrollTop);
  const start = await box(page, '#startBtn');
  await press(page, 'phone', '#startBtn');
  assert.equal(await page.locator('#startModal').evaluate((el) => el.classList.contains('show')), false, 'start button begins the run');
  assert.deepEqual(errors, []);
  record('TB-31', mode, 'phone', locale, { dialogScrollTop, startButton: start }, dialogScrollTop === 0 && start.inside && start.uncovered);
  await context.close();
}

// 第一次付出代价的行动：Original 在场景里选第一项行动，Contrast 从 Mina 的按钮进入并提交计划
const FIRST_PAID_ACTION = {
  original: { inputs: ['#startBtn', '[data-place="bell-square"]', '[data-action="world-0-square-0"]'], forward: '#continueBtn' },
  contrast: { inputs: ['#startBtn', '#followMina', '[data-action="square-flowers"]', '#continueBtn'], forward: '#batchContinue' },
};

// TB-32：第一次付出代价之后，唯一让一天继续的按钮落在视口之内
async function checkForwardButton(mode, viewportName, locale) {
  const { context, page, errors } = await openGame(mode, viewportName, locale);
  const route = FIRST_PAID_ACTION[mode];
  for (const selector of route.inputs) {
    await press(page, viewportName, selector);
    // 进入场景时页面会平滑滚动，等它停下再按下一个控件
    await page.waitForTimeout(800);
  }
  assert.equal(await page.locator('#actionMetric').innerText(), '1', 'one paid action');
  const forward = await box(page, route.forward);
  // 此刻还能按的其他游戏控件：地点、预测和场景行动都应当已经停用
  const otherEnabled = await page.evaluate((forwardSelector) => [...document.querySelectorAll('.place, .prediction, #choices .choice')].filter((el) => !el.disabled && el.checkVisibility() && !el.matches(forwardSelector)).length, route.forward);
  await press(page, viewportName, route.forward);
  assert.equal(await page.locator('.phase.active').getAttribute('data-phase'), '1', 'the forward button moves the day to Noon');
  assert.deepEqual(errors, []);
  record('TB-32', mode, viewportName, locale, { forwardButton: forward, otherEnabledControls: otherEnabled }, forward.inside && forward.uncovered && otherEnabled === 0);
  await context.close();
}

// TB-33：按下开始按钮之后，要去的地点在视口之内
// Original 桌面：六个地点都在；Original 手机：Bell Square 在；Contrast 桌面：Visit Bell Square 按钮在
const MAP_TARGETS = {
  'original desktop': '.place',
  'original phone': '[data-place="bell-square"]',
  'contrast desktop': '#followMina',
};
async function checkMapTargets(mode, viewportName, locale) {
  const { context, page, errors } = await openGame(mode, viewportName, locale);
  await press(page, viewportName, '#startBtn');
  await page.waitForTimeout(300);
  const selector = MAP_TARGETS[mode + ' ' + viewportName];
  const count = await page.locator(selector).count();
  const targets = [];
  for (let index = 0; index < count; index++) targets.push(await box(page, selector + ' >> nth=' + index));
  assert.deepEqual(errors, []);
  // 目标文字的位置只作记录
  const objective = await box(page, '#objectiveTitle');
  record('TB-33', mode, viewportName, locale, { targets, objective },count > 0 && targets.every((target) => target.inside && target.uncovered));
  await context.close();
}

// 开场对话框里没有被遮住的文字：文字节点的每一行都落在卡片可见区域和视口之内，而且中心点上没有别的元素
async function uncoveredDialogText(page) {
  return page.locator('#startModal .event-card').evaluate((card) => {
    const visible = card.getBoundingClientRect();
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    const parts = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim() || !node.parentElement.checkVisibility()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()].filter((r) => r.width > 0);
      const shown = lines.length > 0 && lines.every((r) => {
        const top = Math.max(visible.top, 0), bottom = Math.min(visible.bottom, innerHeight);
        if (r.top < top || r.bottom > bottom || r.left < visible.left || r.right > visible.right) return false;
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!hit && node.parentElement.contains(hit);
      });
      if (shown) parts.push(node.textContent.trim());
    }
    return parts.join(' ');
  });
}

// TB-34：Original 开场对话框没有被遮住的文字里写着目标和地图上一个地点的名字；开始之后那个地点的按钮在视口之内
async function checkOriginalGoal(viewportName, locale) {
  const { context, page, errors } = await openGame('original', viewportName, locale);
  const text = await uncoveredDialogText(page);
  const objective = (await page.locator('#objectiveTitle').textContent()).trim();
  const places = await page.locator('.place').evaluateAll((els) => els.map((el) => ({ id: el.dataset.place, name: el.querySelector('b').textContent.trim() })));
  const named = places.find((place) => text.includes(place.name));
  await press(page, viewportName, '#startBtn');
  await page.waitForTimeout(300);
  const control = named ? await box(page, '[data-place="' + named.id + '"]') : null;
  assert.deepEqual(errors, []);
  record('TB-34', 'original', viewportName, locale, { objective, objectiveInDialog: text.includes(objective), placeInDialog: named ? named.name : null, placeControl: control, uncoveredDialogText: text }, text.includes(objective) && !!control && control.inside && control.uncovered);
  await context.close();
}

(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] });
  report.browser = browser.version();
  for (const mode of Object.keys(ADDRESSES)) for (const locale of Object.keys(BROWSER_LOCALES)) await checkStartButton(mode, locale);
  for (const mode of Object.keys(ADDRESSES)) for (const viewportName of Object.keys(VIEWPORTS)) for (const locale of Object.keys(BROWSER_LOCALES)) await checkForwardButton(mode, viewportName, locale);
  for (const target of Object.keys(MAP_TARGETS)) for (const locale of Object.keys(BROWSER_LOCALES)) await checkMapTargets(...target.split(' '), locale);
  for (const viewportName of Object.keys(VIEWPORTS)) for (const locale of Object.keys(BROWSER_LOCALES)) await checkOriginalGoal(viewportName, locale);
  const failed = report.cases.filter((entry) => !entry.pass);
  report.status = failed.length ? 'fail' : 'pass';
  assert.deepEqual(failed, [], 'first-minute layout checks');
  console.log('PASS: ' + report.cases.length + ' first-minute layout cases.');
})().catch((error) => { report.failure = String(error.stack || error); console.error(error); process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close();
  server.close();
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
});
