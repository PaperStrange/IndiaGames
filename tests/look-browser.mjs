/* Look check for the card TB-46: Contrast wears Leaded Glass (thirteenth-bell-b); Original keeps the colours of df66f15.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_BIN=/path/to/chromium node tests/look-browser.mjs
 * BELL_LOOK_EVIDENCE sets the report and capture directory. Viewports are emulated; the owner's eye judges the look.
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
const evidence = path.resolve(process.env.BELL_LOOK_EVIDENCE || path.join(root, 'tests/.tmp/look-browser'));
fs.mkdirSync(evidence, { recursive: true });

// Original 的颜色以这个提交为准
const ORIGINAL_BASELINE = 'df66f15';
// Leaded Glass 唯一承载文字的颜色组合(docs/LOOK-TB-46.md);紫、绿、红只用于标记和形状
const TEXT_PAIRS = [['#e6a21a', '#0c0c10'], ['#0c0c10', '#e6a21a']];
const VIEWPORTS = {
  '390x844': { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  '844x390': { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
  '1280x800': { viewport: { width: 1280, height: 800 } },
};
const BROWSER_LOCALES = { en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN' };
const MIN_TEXT_PX = 14, MIN_TARGET_PX = 44, MIN_CONTRAST = 4.5;

const report = {
  kind: 'automated-look-floors',
  human: false,
  physical_device: false,
  source: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  uncommitted_changes: execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean),
  limitation: 'Automated demo QA of the floors of card A-4 for the look thirteenth-bell-b; viewport emulation is emulation, and the owner judges the look.',
  cases: [],
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
// /baseline/ 下的地址读取 df66f15 提交里的文件,其余地址读取当前工作目录
const server = http.createServer((req, res) => {
  let pathname = new URL(req.url, 'http://localhost').pathname;
  const baseline = pathname.startsWith('/baseline/');
  if (baseline) pathname = pathname.slice('/baseline'.length);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const target = path.resolve(root, '.' + pathname);
  if (!target.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
  res.setHeader('Content-Type', TYPES[path.extname(target)] || 'application/octet-stream');
  if (baseline) {
    res.end(execFileSync('git', ['show', ORIGINAL_BASELINE + ':' + path.relative(root, target)], { cwd: root, maxBuffer: 1 << 26 }));
    return;
  }
  fs.readFile(target, (err, bytes) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.end(bytes);
  });
});
let browser;

const luminance = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// 在页面内读取每个可见文字元素的字号、文字颜色和最近的不透明背景色,以及每个可操作控件的尺寸
function measureScreen() {
  const hex = (value) => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (p.length === 4 && p[3] === 0) return null;
    return '#' + p.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  };
  const ground = (el) => {
    for (let n = el; n; n = n.parentElement) {
      if (n instanceof SVGElement) continue;
      const c = hex(getComputedStyle(n).backgroundColor);
      if (c) return c;
    }
    return '#ffffff';
  };
  const texts = [], targets = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    const s = getComputedStyle(el);
    if (own && parseFloat(s.fontSize) > 0) {
      // SVG 文字的颜色是 fill
      const color = el instanceof SVGElement ? hex(s.fill) : hex(s.color);
      texts.push({ tag: el.tagName.toLowerCase(), id: el.id, text: own.slice(0, 40), fontPx: parseFloat(s.fontSize), color, ground: ground(el), opacity: Number(s.opacity) });
    }
    if (el.matches('button:not([disabled]),a[href],select,input:not([type=hidden]),summary,[role=button]')) {
      targets.push({ tag: el.tagName.toLowerCase(), id: el.id || el.dataset.action || el.dataset.place || el.textContent.trim().slice(0, 20), width: r.width, height: r.height });
    }
  }
  return { texts, targets, overflowX: document.documentElement.scrollWidth > innerWidth };
}

// 元素是否整个落在视口的宽度之内,并且滚到它时它的上下边缘落在视口之内
async function insideViewport(page, selector) {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  return target.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, inside: r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight };
  });
}

async function press(page, touch, selector) {
  const target = page.locator(selector).first();
  if (touch) await target.tap(); else await target.click();
  await page.waitForTimeout(400);
}

const failures = [];
function judge(where, screen) {
  const small = screen.texts.filter((t) => t.fontPx < MIN_TEXT_PX);
  const tiny = screen.targets.filter((t) => t.width < MIN_TARGET_PX || t.height < MIN_TARGET_PX);
  const dim = screen.texts.filter((t) => !t.color || contrast(t.color, t.ground) < MIN_CONTRAST || t.opacity < 1);
  const offPair = screen.texts.filter((t) => !TEXT_PAIRS.some(([c, g]) => c === t.color && g === t.ground));
  const checks = [[small, 'text under 14 CSS px'], [tiny, 'target under 44 x 44 CSS px'], [dim, 'text contrast under 4.5 to 1'], [offPair, 'text colour outside the one text pair']];
  for (const [items, label] of checks) if (items.length) failures.push(`${where}: ${label} (${items.length}) ${JSON.stringify(items.slice(0, 3))}`);
  if (screen.overflowX) failures.push(`${where}: horizontal overflow`);
  report.cases.push({
    id: where,
    smallestTextPx: Math.min(...screen.texts.map((t) => t.fontPx)),
    smallestTargetPx: Math.min(...screen.targets.map((t) => Math.min(t.width, t.height))),
    lowestContrast: Math.min(...screen.texts.filter((t) => t.color).map((t) => contrast(t.color, t.ground))),
    texts: screen.texts.length, targets: screen.targets.length, overflowX: screen.overflowX,
    pass: !failures.some((f) => f.startsWith(where + ':')),
  });
}

// Contrast 路线:开场、地图、Mina 的场景、草拟计划、提交后的结果、继续到 Noon 的地图、第二次草拟、玩法说明
async function contrastRoute(locale, viewportName) {
  const touch = viewportName !== '1280x800';
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: BROWSER_LOCALES[locale], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure().errorText));
  await page.goto('http://127.0.0.1:' + server.address().port + '/?mode=contrast');
  assert.equal(await page.locator('html').getAttribute('lang'), locale);
  const stem = `${locale}-${viewportName}`;
  const screen = async (name) => {
    judge(`${stem} ${name}`, await page.evaluate(measureScreen));
    await page.screenshot({ path: path.join(evidence, `${stem}-${name}.png`), fullPage: true });
  };
  await screen('start');
  await press(page, touch, '#startBtn');
  await screen('map-dawn');
  await press(page, touch, '#followMina');
  await screen('scene');
  await press(page, touch, '[data-action="square-flowers"]');
  await screen('plan');
  // 390 px 宽时计划条整个落在视口之内
  if (viewportName === '390x844') {
    const plan = await insideViewport(page, '#planDock');
    report.cases.push({ id: `${stem} plan strip inside viewport`, ...plan, pass: plan.inside });
    if (!plan.inside) failures.push(`${stem}: plan strip outside the viewport ${JSON.stringify(plan)}`);
  }
  await press(page, touch, '#continueBtn');
  await screen('result');
  await press(page, touch, '#batchContinue');
  await screen('map-noon');
  // Fracture 至少为 1 时窗上有一道裂纹;390 px 宽时它落在视口之内
  const lit = await page.locator('.window-crack.on').count();
  if (lit < 1) failures.push(`${stem}: no Fracture crack after a paid action`);
  if (viewportName === '390x844' && lit > 0) {
    const crack = await insideViewport(page, '.window-crack.on');
    report.cases.push({ id: `${stem} Fracture crack inside viewport`, ...crack, pass: crack.inside });
    if (!crack.inside) failures.push(`${stem}: Fracture crack outside the viewport ${JSON.stringify(crack)}`);
  }
  await press(page, touch, '#rulesBtn');
  await screen('rules');
  assert.deepEqual(errors, [], `${stem} page errors`);
  await context.close();
}

// Original 开场和地图上每个可见元素的计算颜色
async function originalColours(prefix, locale, viewportName) {
  const touch = viewportName !== '1280x800';
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: BROWSER_LOCALES[locale], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:' + server.address().port + prefix);
  const read = () => page.evaluate(() => {
    const out = {};
    const key = (el) => {
      const parts = [];
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        const index = [...n.parentElement.children].filter((c) => c.tagName === n.tagName).indexOf(n);
        parts.unshift(n.id ? '#' + n.id : n.tagName.toLowerCase() + ':' + index);
        if (n.id) break;
      }
      return parts.join('>');
    };
    for (const el of document.body.querySelectorAll('*')) {
      if (!el.checkVisibility()) continue;
      const s = getComputedStyle(el);
      out[key(el)] = [s.color, s.backgroundColor, s.borderTopColor, s.fill, s.stroke, s.backgroundImage].join(' | ');
    }
    return out;
  });
  const start = await read();
  await press(page, touch, '#startBtn');
  const map = await read();
  await context.close();
  return { start, map };
}

try {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN || undefined });
  report.browser_version = browser.version();
  for (const locale of Object.keys(BROWSER_LOCALES)) for (const viewportName of Object.keys(VIEWPORTS)) await contrastRoute(locale, viewportName);
  for (const viewportName of ['390x844', '1280x800']) {
    const now = await originalColours('/', 'en', viewportName), before = await originalColours('/baseline/', 'en', viewportName);
    for (const screenName of ['start', 'map']) {
      const changed = Object.keys(before[screenName]).filter((k) => before[screenName][k] !== now[screenName][k]);
      const added = Object.keys(now[screenName]).filter((k) => !(k in before[screenName]));
      const where = `original ${viewportName} ${screenName}`;
      report.cases.push({ id: where + ' colours unchanged from ' + ORIGINAL_BASELINE, elements: Object.keys(before[screenName]).length, changed: changed.length, added: added.length, pass: !changed.length && !added.length });
      if (changed.length || added.length) failures.push(`${where}: computed colours differ from ${ORIGINAL_BASELINE}: ${JSON.stringify([...changed, ...added].slice(0, 5))}`);
    }
  }
  report.failures = failures;
  assert.deepEqual(failures, [], 'A-4 floors, the one text pair and Original colours');
  console.log(`look-browser: ${report.cases.length} cases passed; evidence ${evidence}`);
} finally {
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  if (browser) await browser.close();
  server.close();
}
