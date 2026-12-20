// KF-50 的外观检查：Daymark（keepers-frame-a）在 Iona 和 Mara 整条路线的每个画面上守住卡片 A-4 的三条底线。
// CHROMIUM_PATH=... LOOK_EVIDENCE=<新文件夹> node test/look-browser.mjs；读取 dist/ 里的构建。
// Automated demo QA；viewport 是模拟的，外观由 owner 的眼睛判断。
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const build = path.resolve(process.env.LOOK_BUILD || fileURLToPath(new URL('../dist', import.meta.url)));
const evidence = process.env.LOOK_EVIDENCE;
assert.ok(evidence, 'LOOK_EVIDENCE must name a new evidence folder');
assert.ok(!fs.existsSync(evidence), `${evidence} already exists; each run takes a new folder`);
fs.mkdirSync(evidence, {recursive: true});

// Daymark 的五个颜色和四组可以承载文字的组合（docs/LOOK-KF-50.md）
const PALETTE = ['#1746a2', '#f6f4ec', '#d7261e', '#f2c300', '#111111'];
const RED = '#d7261e';
const TEXT_PAIRS = [['#111111', '#f6f4ec'], ['#111111', '#f2c300'], ['#f6f4ec', '#1746a2'], ['#f6f4ec', RED]];
const VIEWPORTS = {
  '390x844': {viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true},
  '844x390': {viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true},
  '1280x800': {viewport: {width: 1280, height: 800}},
};
const LOCALES = ['en', 'ja', 'zh-Hans'];
const MIN_TEXT_PX = 14, MIN_TARGET_PX = 44, MIN_CONTRAST = 4.5, MIN_RED_TEXT_PX = 18, MIN_RED_TEXT_WEIGHT = 700;
const ART = ['keeper-portrait.svg', 'postcard.svg', 'sketch-overlay.svg', 'sketch-underlay.svg'];

// 两个故事的完整路线（与 feedback-browser 的审计路线相同）；每一步之后量一次画面，name 不为空的画面另存截图
const ROUTE = [
  ['[data-story="iona"]', 'iona-intro'], ['[data-action="start"]', 'iona-explore'], ['[data-action="signal"]'],
  ['[data-tableau="ledger"]'], ['[data-tableau="plate"]', 'iona-surveyed'], ['[data-action="view--1"]'],
  ['[data-action="bearing-west"]'], ['[data-action="rhythm-sss"]'], ['[data-action="signal"]', 'iona-shoals'],
  ['[data-tableau="east"]'], ['[data-action="signal"]', 'iona-holding'], ['[data-action="rhythm-sls"]'],
  ['[data-action="signal"]', 'iona-home'], ['[data-action="recollect"]', 'iona-recollection'], ['[data-action="brace"]'],
  ['[data-action="wedge"]'], ['[data-destination="wedge"]'], ['[data-action="present"]', 'iona-present'],
  ['[data-action="read-offered-letter"]'], ['[data-action="private"]'], ['[data-action="return"]', 'iona-return'],
  ['[data-action="place-memory"]'], ['[data-destination="place-memory"]', 'iona-end'], ['#back', 'shelf'],
  ['[data-story="mara"]', 'mara-intro'], ['[data-action="start"]', 'mara-explore'], ['[data-action="timetable"]'],
  ['[data-action="postcard"]'], ['[data-action="sketches"]'], ['[data-action="align-plus"]'],
  ['[data-action="align-plus"]'], ['[data-action="align-plus"]', 'mara-aligned'], ['[data-action="reveal"]', 'mara-arrange'],
  ['[data-action="select-table"]'], ['[data-action="move-door"]'], ['[data-action="preview-room"]', 'mara-blocked'],
  ['[data-action="select-table"]'], ['[data-action="move-window"]'], ['[data-action="preview-room"]', 'mara-repair'],
  ['[data-action="open-room"]', 'mara-open'],
];

const luminance = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// 在页面内读取每个可见文字元素的字号、字重、文字颜色和最近的不透明背景色，以及每个可操作控件的尺寸
function measureScreen() {
  const hex = value => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (p.length === 4 && p[3] === 0) return null;
    return '#' + p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  };
  const ground = el => {
    for (let n = el; n; n = n.parentElement) {
      if (n instanceof SVGElement) continue;
      const c = hex(getComputedStyle(n).backgroundColor);
      if (c) return c;
    }
    return '#ffffff';
  };
  const texts = [], targets = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (!el.checkVisibility({opacityProperty: true, visibilityProperty: true})) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim();
    const s = getComputedStyle(el);
    if (own && parseFloat(s.fontSize) > 0) {
      const color = el instanceof SVGElement ? hex(s.fill) : hex(s.color);
      texts.push({tag: el.tagName.toLowerCase(), id: el.id || el.className?.baseVal || el.className, text: own.slice(0, 40), fontPx: parseFloat(s.fontSize), weight: Number(s.fontWeight), color, ground: ground(el), opacity: Number(s.opacity)});
    }
    if (el.matches('button:not([disabled]),a[href],select,input:not([type=hidden]),summary,[role=button]')) {
      targets.push({tag: el.tagName.toLowerCase(), id: el.id || el.dataset.action || el.dataset.tableau || el.textContent.trim().slice(0, 20), width: r.width, height: r.height});
    }
  }
  return {texts, targets, overflowX: document.documentElement.scrollWidth > innerWidth};
}

// 把每张 SVG 插进页面，读出每个元素计算后的 fill、stroke、stop-color；渐变、滤镜和不透明度以外的颜色都必须在调色板里
async function artColours(page, base) {
  return page.evaluate(async ({base, names}) => {
    const out = {};
    for (const name of names) {
      const text = await (await fetch(base + 'art/' + name)).text();
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:200px;visibility:hidden';
      host.innerHTML = text;
      document.body.append(host);
      const found = new Set();
      for (const el of host.querySelectorAll('svg *')) {
        const s = getComputedStyle(el);
        // stop-color 的初始值是黑色，只在 <stop> 上有意义
        for (const value of el.tagName === 'stop' ? [s.stopColor] : [s.fill, s.stroke]) {
          if (!value || value === 'none') continue;
          if (value.startsWith('url(')) { found.add('paint server'); continue; }
          const m = value.match(/rgba?\(([^)]+)\)/);
          if (!m) { found.add(value); continue; }
          const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
          if (p.length === 4 && p[3] === 0) continue;
          found.add('#' + p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('') + (p.length === 4 && p[3] < 1 ? ' translucent' : ''));
        }
        if (['filter', 'feGaussianBlur', 'feTurbulence', 'linearGradient', 'radialGradient'].includes(el.tagName)) found.add(el.tagName);
      }
      host.remove();
      out[name] = [...found];
    }
    return out;
  }, {base, names: ART});
}

const report = {kind: 'automated-look-floors', human: false, physical_device: false, build,
  limitation: 'Automated demo QA of the floors of card A-4 for the look keepers-frame-a; viewport emulation is emulation, and the owner judges the look.', cases: [], errors: []};
const failures = [];
function judge(where, screen) {
  const small = screen.texts.filter(t => t.fontPx < MIN_TEXT_PX);
  const tiny = screen.targets.filter(t => t.width < MIN_TARGET_PX || t.height < MIN_TARGET_PX);
  const dim = screen.texts.filter(t => !t.color || contrast(t.color, t.ground) < MIN_CONTRAST || t.opacity < 1);
  const offPair = screen.texts.filter(t => !TEXT_PAIRS.some(([c, g]) => c === t.color && g === t.ground));
  const smallOnRed = screen.texts.filter(t => t.ground === RED && (t.fontPx < MIN_RED_TEXT_PX || t.weight < MIN_RED_TEXT_WEIGHT));
  const checks = [[small, 'text under 14 CSS px'], [tiny, 'target under 44 x 44 CSS px'], [dim, 'text contrast under 4.5 to 1'],
    [offPair, 'text colour outside the text pairs'], [smallOnRed, 'text on red under 18 CSS px bold']];
  const found = [];
  for (const [items, label] of checks) if (items.length) found.push(`${where}: ${label} (${items.length}) ${JSON.stringify(items.slice(0, 3))}`);
  if (screen.overflowX) found.push(`${where}: horizontal overflow`);
  failures.push(...found);
  report.cases.push({id: where,
    smallestTextPx: Math.min(...screen.texts.map(t => t.fontPx)),
    smallestTargetPx: Math.min(...screen.targets.map(t => Math.min(t.width, t.height))),
    lowestContrast: Math.min(...screen.texts.filter(t => t.color).map(t => contrast(t.color, t.ground))),
    texts: screen.texts.length, targets: screen.targets.length, overflowX: screen.overflowX, pass: found.length === 0});
}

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

  for (const lang of LOCALES) for (const [viewportName, options] of Object.entries(VIEWPORTS)) {
    const stem = `${lang}-${viewportName}`;
    const context = await browser.newContext({...options, reducedMotion: 'reduce'});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => report.errors.push({id: stem, message: error.message}));
    page.on('console', message => { if (message.type() === 'error') report.errors.push({id: stem, message: message.text()}); });
    await page.goto(`${base}?lang=${lang}`);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    judge(`${stem} 00 shelf-start`, await page.evaluate(measureScreen));
    await page.screenshot({path: path.join(evidence, `${stem}-00-shelf-start.png`), fullPage: true});
    for (const [index, [selector, name]] of ROUTE.entries()) {
      await page.locator(selector).click();
      await page.waitForTimeout(250);
      const step = String(index + 1).padStart(2, '0');
      judge(`${stem} ${step} ${name || selector}`, await page.evaluate(measureScreen));
      if (name) await page.screenshot({path: path.join(evidence, `${stem}-${step}-${name}.png`), fullPage: true});
      // 3D 场景用到的颜色由 renderer 写在 canvas 的 data-colours 上
      if (name === 'iona-explore' || name === 'mara-explore') {
        const canvas = page.locator('#world canvas.vivid-world-canvas');
        await page.locator('#world.has-three').waitFor({state: 'attached'});
        await page.waitForFunction(() => document.querySelector('#world canvas.vivid-world-canvas')?.dataset.colours);
        const colours = JSON.parse(await canvas.getAttribute('data-colours'));
        const outside = colours.filter(c => !PALETTE.includes(c));
        report.cases.push({id: `${stem} ${name} 3D colours`, colours, pass: outside.length === 0});
        if (outside.length) failures.push(`${stem} ${name}: 3D colours outside the palette ${JSON.stringify(outside)}`);
      }
    }
    await context.close();
  }
  {
    const context = await browser.newContext({viewport: VIEWPORTS['1280x800'].viewport});
    const page = await context.newPage();
    await page.goto(base);
    const art = await artColours(page, base);
    for (const [name, colours] of Object.entries(art)) {
      const outside = colours.filter(c => !PALETTE.includes(c));
      report.cases.push({id: `art ${name}`, colours, pass: outside.length === 0});
      if (outside.length) failures.push(`art ${name}: colours outside the palette ${JSON.stringify(outside)}`);
    }
    await context.close();
  }
  report.failures = failures;
  report.result = failures.length === 0 && report.errors.length === 0 ? 'PASS' : 'FAIL';
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(failures.slice(0, 15).join('\n'));
  console.log(JSON.stringify({result: report.result, cases: report.cases.length, failures: failures.length, errors: report.errors.length, evidence}));
  if (report.result !== 'PASS') process.exitCode = 1;
}
