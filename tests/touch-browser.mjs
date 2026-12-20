/* Touch-size and hint regression for the cards TB-41 and TB-42. Real pointer and touch input, no game-state injection.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_BIN=/path/to/chromium node tests/touch-browser.mjs
 * BELL_TOUCH_EVIDENCE sets the report directory. Viewports and touch are emulated, not physical devices.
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
const evidence = path.resolve(process.env.BELL_TOUCH_EVIDENCE || path.join(root, 'tests/.tmp/touch-browser'));
fs.mkdirSync(evidence, { recursive: true });

const VIEWPORTS = {
  'phone-portrait': { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 },
  'phone-landscape': { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 },
  tablet: { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1280, height: 800 } },
};
const BROWSER_LOCALES = { en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN' };

// TB-41：四个控件的较短边至少 44 CSS px；审计找到的十段文字至少 14 CSS px
const CONTROLS = ['#originalMode', '#contrastMode', '#rulesBtn', '#understandBtn'];
const SMALL_TEXTS = ['#forecastLabel', '#originalMode', '#contrastMode', '#closeEncounter', '.anchor-option', '#toast', '#borrowCopy', '.topline .locale-field > span', '#planInstruction', '#runLabel'];
const MIN_CONTROL_PX = 44;
const MIN_TEXT_PX = 14;

// 审计的路线：Contrast 第一个循环看到 Mina 被挡住，第二个黎明准备侧面通道
const ROUTE = ['#startBtn', '#forecastSummary', '#predictionChoices button', '#followMina', '[data-action="square-flowers"]', '#continueBtn', '#batchContinue',
  '[data-place="north-gate"]', '[data-action="world-0-gate-0"]', '#continueBtn', '#batchContinue',
  '[data-place="glassworks"]', '[data-action="world-0-glassworks-0"]', '#continueBtn', '#batchContinue',
  '#bondOptions button', '#objectOptions button', '#wakeBtn',
  '#followMina', '[data-action="prepare-mina-route"]', '#continueBtn', '#batchContinue', '#rulesBtn', '#closeRules'];

const report = {
  kind: 'automated-touch-size-and-hints',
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

async function openGame(query, viewportName, locale) {
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: BROWSER_LOCALES[locale] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure().errorText));
  await page.goto('http://127.0.0.1:' + server.address().port + '/' + query);
  assert.equal(await page.locator('html').getAttribute('lang'), locale);
  return { context, page, errors };
}

// 触摸视口用触摸，桌面视口用鼠标
async function press(page, viewportName, selector) {
  const target = page.locator(selector).first();
  if (VIEWPORTS[viewportName].hasTouch) await target.tap(); else await target.click();
}

// 当前画面上显示着的控件尺寸和文字字号；每个选择器保留路线上的最小值
async function measure(page, seen) {
  const now = await page.evaluate(([controls, texts]) => {
    const shown = (el) => el.checkVisibility() && el.getBoundingClientRect().width > 0 && el.textContent.trim();
    const sizes = {};
    for (const selector of controls) for (const el of document.querySelectorAll(selector)) if (shown(el)) {
      const r = el.getBoundingClientRect();
      sizes[selector] = Math.min(sizes[selector] ?? Infinity, Math.min(r.width, r.height));
    }
    const fonts = {};
    for (const selector of texts) for (const el of document.querySelectorAll(selector)) if (shown(el)) fonts[selector] = Math.min(fonts[selector] ?? Infinity, parseFloat(getComputedStyle(el).fontSize));
    return { sizes, fonts };
  }, [CONTROLS, SMALL_TEXTS]);
  for (const [kind, values] of Object.entries(now)) for (const [selector, value] of Object.entries(values)) seen[kind][selector] = Math.min(seen[kind][selector] ?? Infinity, Math.round(value * 100) / 100);
}

async function checkSizes(viewportName, locale) {
  const { context, page, errors } = await openGame('?mode=contrast', viewportName, locale);
  const seen = { sizes: {}, fonts: {} };
  await measure(page, seen);
  for (const selector of ROUTE) {
    await press(page, viewportName, selector);
    await page.waitForTimeout(150);
    await measure(page, seen);
  }
  assert.equal(await page.locator('#squareStatus').getAttribute('data-status'), 'safe', 'the route ends with Mina at the well');
  assert.deepEqual(errors, []);
  const missing = [...CONTROLS.filter((s) => !(s in seen.sizes)), ...SMALL_TEXTS.filter((s) => !(s in seen.fonts))];
  const smallControls = Object.entries(seen.sizes).filter(([, px]) => px < MIN_CONTROL_PX);
  const smallTexts = Object.entries(seen.fonts).filter(([, px]) => px < MIN_TEXT_PX);
  report.cases.push({ card: 'TB-41', viewport: viewportName, locale, pass: !missing.length && !smallControls.length && !smallTexts.length, missing, smallControls, smallTexts, seen });
  await context.close();
}

// TB-42：语言菜单 title 里的那句话也写在开场对话框和地图的可见文字里；没有只存在于 title 的提示
async function titleOnlyHints(page) {
  return page.evaluate(() => {
    const text = document.body.innerText;
    return [...new Set([...document.querySelectorAll('[title]')].map((el) => el.title))].filter((title) => !text.includes(title));
  });
}
async function checkLanguageHint(query, locale) {
  const { context, page, errors } = await openGame(query, 'phone-portrait', locale);
  const hint = await page.locator('.locale-choice').first().getAttribute('title');
  const inDialog = (await page.locator('#startModal').innerText()).includes(hint);
  const titleOnlyAtOpening = await titleOnlyHints(page);
  await press(page, 'phone-portrait', '#startBtn');
  await page.waitForTimeout(300);
  const onMap = (await page.locator('main').innerText()).includes(hint);
  const titleOnlyOnMap = await titleOnlyHints(page);
  assert.deepEqual(errors, []);
  report.cases.push({ card: 'TB-42', viewport: 'phone-portrait', locale, address: query || 'plain', hint, inDialog, onMap, titleOnlyAtOpening, titleOnlyOnMap, pass: inDialog && onMap && !titleOnlyAtOpening.length && !titleOnlyOnMap.length, missing: [], smallControls: [], smallTexts: [] });
  await context.close();
}

(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] });
  report.browser = browser.version();
  for (const viewportName of Object.keys(VIEWPORTS)) for (const locale of Object.keys(BROWSER_LOCALES)) await checkSizes(viewportName, locale);
  for (const query of ['', '?mode=contrast']) for (const locale of Object.keys(BROWSER_LOCALES)) await checkLanguageHint(query, locale);
  const failed = report.cases.filter((entry) => !entry.pass);
  report.status = failed.length ? 'fail' : 'pass';
  assert.deepEqual(failed, [], 'touch checks');
  console.log('PASS: ' + report.cases.length + ' touch cases.');
})().catch((error) => { report.failure = String(error.stack || error); console.error(error); process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close();
  server.close();
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
});
