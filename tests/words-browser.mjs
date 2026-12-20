/* Words regression for the cards TB-43 to TB-45 and the shown version. Real pointer input, no game-state injection.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_BIN=/path/to/chromium node tests/words-browser.mjs
 * BELL_WORDS_EVIDENCE sets the report directory. Counts measure length only; understanding needs a human session.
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
const evidence = path.resolve(process.env.BELL_WORDS_EVIDENCE || path.join(root, 'tests/.tmp/words-browser'));
fs.mkdirSync(evidence, { recursive: true });

const BROWSER_LOCALES = { en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN' };
// TB-43 的上限：英文按空白分词，日文和中文按非空白字符计数
const DIALOG_LIMITS = { en: 70, ja: 200, 'zh-Hans': 150 };
// 审计 TB-F5 列出的十个游戏术语，以及它们在日文和中文里的写法
const GAME_TERMS = {
  en: ['fracture', 'catastrophe', 'momentum', 'bond', 'object', 'scar', 'forecast', 'visit', 'receipt', 'anchor'],
  ja: ['亀裂', '破局', '機運', '絆', '品', '傷痕', '予測', '訪問', '結果', '定着'],
  'zh-Hans': ['裂痕', '灾变', '势能', '羁绊', '物品', '伤痕', '预测', '拜访', '结果', '锚定'],
};
const MAX_TERMS = 4;
// 同一件事的几种叫法：同一语言里只能出现其中一种
const FORECAST_NAMES = {
  en: [/predict/i, /forecast/i, /foresight/i],
  ja: [/予測/, /予報/, /予想/, /予見/],
  'zh-Hans': [/预测/, /预判/, /预报/, /预见/],
};

const report = {
  kind: 'automated-words',
  human: false,
  fluent_review: 'pending',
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

async function openGame(query, locale) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: BROWSER_LOCALES[locale] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:' + server.address().port + '/' + query);
  assert.equal(await page.locator('html').getAttribute('lang'), locale);
  return { context, page, errors };
}

function countWords(text, locale) {
  return locale === 'en' ? text.split(/\s+/).filter(Boolean).length : text.replace(/\s+/g, '').length;
}

// 开场对话框里没有被遮住、落在卡片可见区域和视口之内的文字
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

// TB-43：Original 开场对话框的长度和术语；对话框、地图、旅行日志和 Contrast 里预测只用一个名字
async function checkOriginalDialog(locale) {
  const original = await openGame('', locale);
  const inView = await uncoveredDialogText(original.page);
  const words = countWords(inView, locale);
  const lower = inView.toLowerCase();
  const terms = GAME_TERMS[locale].filter((term) => lower.includes(term));
  const surfaces = [await original.page.locator('#startModal').innerText()];
  await original.page.locator('#startBtn').click();
  surfaces.push(await original.page.locator('main').innerText());
  await original.page.locator('[data-place="bell-square"]').click();
  await original.page.locator('#choices .choice').first().click();
  await original.page.locator('#continueBtn').click();
  surfaces.push(await original.page.locator('#journal').innerText());
  assert.deepEqual(original.errors, []);
  await original.context.close();
  const contrast = await openGame('?mode=contrast', locale);
  surfaces.push(await contrast.page.locator('#startModal').innerText());
  await contrast.page.locator('#startBtn').click();
  await contrast.page.locator('#forecastSummary').click();
  await contrast.page.locator('#predictionChoices button').first().click();
  surfaces.push(await contrast.page.locator('main').innerText(), await contrast.page.locator('#toast').innerText());
  await contrast.page.locator('#followMina').click();
  await contrast.page.locator('[data-action="square-flowers"]').click();
  await contrast.page.locator('#continueBtn').click();
  surfaces.push(await contrast.page.locator('#batchModal').innerText());
  await contrast.page.locator('#batchContinue').click();
  surfaces.push(await contrast.page.locator('main').innerText());
  assert.deepEqual(contrast.errors, []);
  await contrast.context.close();
  const allText = surfaces.join('\n');
  const forecastNames = FORECAST_NAMES[locale].filter((name) => name.test(allText)).map(String);
  const receipt = /receipt/i.test(inView);
  const pass = words <= DIALOG_LIMITS[locale] && terms.length <= MAX_TERMS && !receipt && forecastNames.length === 1;
  report.cases.push({ card: 'TB-43', locale, words, limit: DIALOG_LIMITS[locale], terms, receipt, forecastNames, inView, pass });
}

// TB-44：版本切换按钮和两个开场对话框的标题都写出这个版本改变了什么；没有 "Try GameJam"；地址和版本 id 不变
const MODE_PHRASES = {
  en: { original: 'act now', contrast: 'plan first' },
  ja: { original: 'すぐ行動', contrast: '先に計画' },
  'zh-Hans': { original: '立即行动', contrast: '先计划' },
};
async function checkModeNames(locale) {
  const phrases = MODE_PHRASES[locale];
  const result = { card: 'TB-44', locale };
  for (const [mode, query] of [['original', ''], ['contrast', '?mode=contrast']]) {
    const { context, page, errors } = await openGame(query, locale);
    result[mode] = {
      bodyMode: await page.locator('body').getAttribute('data-mode'),
      pressed: await page.locator('#' + mode + 'Mode').getAttribute('aria-pressed'),
      // 标签用 CSS 改成大写，比较时一律用小写
      originalSwitch: (await page.locator('#originalMode').innerText()).trim().toLowerCase(),
      contrastSwitch: (await page.locator('#contrastMode').innerText()).trim().toLowerCase(),
      heading: (await page.locator('#startLabel').innerText()).trim().toLowerCase(),
      tryGameJam: /Try GameJam|GameJam/.test(await page.locator('body').innerText()),
    };
    assert.deepEqual(errors, []);
    await context.close();
  }
  const o = result.original, c = result.contrast;
  result.pass = o.bodyMode === 'original' && c.bodyMode === 'contrast' && o.pressed === 'true' && c.pressed === 'true'
    && o.originalSwitch.includes(phrases.original) && o.contrastSwitch.includes(phrases.contrast)
    && o.heading.includes(phrases.original) && c.heading.includes(phrases.contrast) && !o.tryGameJam && !c.tryGameJam;
  report.cases.push(result);
}

// TB-45："I know how to play" 按下之前的标签，或按下后 300 ms 内出现的可见句子，说出它记录的是什么
const RECORD_PHRASES = { en: 'learning time', ja: '理解までの時間', 'zh-Hans': '理解规则所用时间' };
async function checkUnderstandButton(locale) {
  const { context, page, errors } = await openGame('', locale);
  await page.locator('#startBtn').click();
  const phrase = RECORD_PHRASES[locale];
  const labelBefore = (await page.locator('#understandBtn').innerText()).trim();
  await page.locator('#understandBtn').click();
  await page.waitForTimeout(300);
  // 300 ms 时可见的文字：显示着、不透明度大于 0 的元素
  const visibleAfter = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => el.children.length === 0 && el.checkVisibility({ opacityProperty: true }) && parseFloat(getComputedStyle(el).opacity) > 0 && el.getBoundingClientRect().width > 0).map((el) => el.textContent.trim()).filter(Boolean).join(' | '));
  const labelAfter = (await page.locator('#understandBtn').innerText()).trim();
  assert.deepEqual(errors, []);
  const namedBefore = labelBefore.toLowerCase().includes(phrase);
  const namedAfter = visibleAfter.toLowerCase().includes(phrase);
  report.cases.push({ card: 'TB-45', locale, phrase, labelBefore, labelAfter, namedBefore, namedAfter, pass: namedBefore || namedAfter });
  await context.close();
}

// 版本号：页面的 meta game-version 和开发版标签都写出 GAME_VERSION
const GAME_VERSION = '0.5.0';
async function checkShownVersion(locale) {
  const { context, page, errors } = await openGame('?mode=contrast', locale);
  const meta = await page.locator('meta[name="game-version"]').getAttribute('content');
  const label = (await page.locator('.development-label').innerText()).trim();
  assert.deepEqual(errors, []);
  report.cases.push({ card: 'version', locale, meta, label, pass: meta === GAME_VERSION + '-development' && label.endsWith(' ' + GAME_VERSION) });
  await context.close();
}

(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] });
  report.browser = browser.version();
  for (const locale of Object.keys(BROWSER_LOCALES)) await checkOriginalDialog(locale);
  for (const locale of Object.keys(BROWSER_LOCALES)) await checkModeNames(locale);
  for (const locale of Object.keys(BROWSER_LOCALES)) await checkUnderstandButton(locale);
  for (const locale of Object.keys(BROWSER_LOCALES)) await checkShownVersion(locale);
  const failed = report.cases.filter((entry) => !entry.pass);
  report.status = failed.length ? 'fail' : 'pass';
  assert.deepEqual(failed, [], 'words checks');
  console.log('PASS: ' + report.cases.length + ' words cases.');
})().catch((error) => { report.failure = String(error.stack || error); console.error(error); process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close();
  server.close();
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
});
