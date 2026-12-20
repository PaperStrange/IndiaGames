import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { LOCALES } from '../play/locales.js';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH);
const target = new URL(process.env.PLAY_URL);
assert.equal(target.protocol, 'http:', 'Use a supported HTTP artifact');
const out = path.resolve(process.env.EVIDENCE_DIR); await mkdir(out);
const report = { started_at:new Date().toISOString(), method:'Automated demo QA of the floors of card A-4 and the look small-hours-c on the 13 screens of the route, the about dialog and the arranging screen after a move, three viewports, three languages, real mouse events. Viewport emulation is emulation; the owner judges the look.', measurements:[], cases:[], checks:0, errors:[] };
const BROWSER_LANGUAGE = { en:'en-US', ja:'ja-JP', 'zh-Hans':'zh-CN' };
const VIEWPORTS = [{width:390,height:844},{width:844,height:390},{width:1280,height:800}];
// 与 words-browser.mjs 相同的 13 个画面,另加开场页上打开的说明对话框和测试后移动木偶的工作台
const ROUTE = [
  ['00-about', ['@about-open']],
  ['01-opening', ['@about-close']],
  ['02-scene-chooser', ['start-pair']],
  ['03-person-a-object', ['start-scene']],
  ['04-pass-to-b', ['example-object', 'contribute']],
  ['05-person-b-object', ['ready-build-b']],
  ['06-arrange', ['example-object', 'contribute']],
  ['07-arrange-tested', ['@beside', 'test-invention']],
  ['07b-arrange-moved', ['@under']],
  ['08-act-it-out', ['@beside', 'test-invention', 'seal-invention']],
  ['09-curtain-a', ['write']],
  ['10-detail-a', ['ready-write-a']],
  ['11-curtain-b', ['seal-line']],
  ['12-detail-b', ['ready-write-b']],
  ['13-keepsake', ['seal-line']],
];
// small-hours-c 可承载文字的四组颜色(docs/LOOK-SH-45.md)
const TEXT_PAIRS = [['#1e120b','#f0b23e'],['#fff1c9','#1e120b'],['#fff1c9','#1f5f58'],['#fff1c9','#a5281b']];
// small-hours-c 的五种颜色;::before、::after 与对话框的 ::backdrop 只能用这些颜色画
const PALETTE = ['#1e120b', '#f0b23e', '#fff1c9', '#1f5f58', '#a5281b'];
const MIN_TEXT_PX = 14, MIN_TARGET_PX = 44, MIN_CONTRAST = 4.5;
const luminance = hex => { const c = [1,3,5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// 在页面内读取:可见文字的字号、颜色与最近的不透明背景;可操作控件的尺寸;渐变与发光;未试位置的标记与木杆
function measureScreen() {
  const hex = rgb => { const m = rgb.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); if (p.length === 4 && p[3] === 0) return null; return '#' + p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
  const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0; };
  const ground = el => { for (let n = el; n; n = n.parentElement) { const c = hex(getComputedStyle(n).backgroundColor); if (c) return c; } return '#ffffff'; };
  const texts = [], targets = [], glows = [], pseudoColors = [];
  // 伪元素的颜色:文字色、背景色、可见边框与轮廓的颜色;content 为 none 的伪元素不绘制,跳过。
  // 半透明的颜色会与下层混出调色板以外的颜色,记为带 alpha 的值,检查时不在调色板内
  const readPseudo = (el, pseudo) => {
    const p = getComputedStyle(el, pseudo);
    if (pseudo !== '::backdrop' && (p.content === 'none' || p.content === 'normal' || p.display === 'none')) return;
    const cls = typeof el.className === 'string' ? el.className : '';
    const add = (property, value) => { const c = hex(value); if (!c) return; const alpha = value.match(/rgba?\([^)]*[,/]\s*([\d.]+)\s*\)/); pseudoColors.push({tag:el.tagName.toLowerCase(), cls, pseudo, property, color:alpha && Number(alpha[1]) < 1 ? `${c} alpha ${alpha[1]}` : c}); };
    add('color', p.color);
    add('background-color', p.backgroundColor);
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(p[`border${side}Width`]) > 0 && p[`border${side}Style`] !== 'none') add(`border-${side.toLowerCase()}-color`, p[`border${side}Color`]);
    if (parseFloat(p.outlineWidth) > 0 && p.outlineStyle !== 'none') add('outline-color', p.outlineColor);
    if (p.backgroundImage.includes('gradient') || p.filter !== 'none' || p.boxShadow !== 'none' || p.textShadow !== 'none') glows.push({tag:el.tagName.toLowerCase(), cls, pseudo, backgroundImage:p.backgroundImage, filter:p.filter, boxShadow:p.boxShadow, textShadow:p.textShadow});
  };
  for (const el of document.body.querySelectorAll('*')) {
    if (!visible(el)) continue;
    readPseudo(el, '::before'); readPseudo(el, '::after');
    if (el.matches('dialog:modal')) readPseudo(el, '::backdrop');
    const s = getComputedStyle(el);
    if (s.backgroundImage.includes('gradient') || s.filter !== 'none' || s.backdropFilter !== 'none' || s.boxShadow !== 'none' || s.textShadow !== 'none') glows.push({tag:el.tagName.toLowerCase(), cls:typeof el.className === 'string' ? el.className : '', backgroundImage:s.backgroundImage, filter:s.filter, boxShadow:s.boxShadow, textShadow:s.textShadow});
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim();
    if (own && !el.closest('[aria-hidden=true]') && parseFloat(s.fontSize) > 0 && !(el.closest('svg'))) texts.push({tag:el.tagName.toLowerCase(), cls:typeof el.className === 'string' ? el.className : '', text:own.slice(0, 40), fontPx:parseFloat(s.fontSize), color:hex(s.color), ground:ground(el)});
    if (el.matches('button,a[href],select,input:not([type=hidden]),textarea,summary,[role=button],[tabindex]:not([tabindex="-1"])')) { const box = el.getBoundingClientRect(); targets.push({tag:el.tagName.toLowerCase(), id:el.id || el.getAttribute('data-action') || '', width:box.width, height:box.height}); }
  }
  const svgEffects = document.querySelectorAll('#app linearGradient, #app radialGradient, #app filter').length;
  const spots = [...document.querySelectorAll('.drop-spot')].map(el => ({position:el.dataset.position, untried:el.classList.contains('untried'), borderStyle:getComputedStyle(el).borderTopStyle, mark:Boolean(el.querySelector('.place-mark'))}));
  const rods = [...document.querySelectorAll('.object-token')].map(el => Boolean(el.querySelector('.puppet-rod')));
  return {texts, targets, glows, pseudoColors, svgEffects, spots, rods, overflowX:document.documentElement.scrollWidth > window.innerWidth};
}

let browser;
const failures = [];
const check = (value, label) => { report.checks++; if (!value) failures.push(label); };
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH, headless:true, args:['--no-sandbox']});
  report.browser_version = browser.version();
  for (const locale of LOCALES) for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({viewport, locale:BROWSER_LANGUAGE[locale], reducedMotion:'reduce'});
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
    await page.goto(target.href);
    for (const [name, actions] of ROUTE) {
      const selectors = {'@beside':'.drop-spot[data-position="beside"]', '@under':'.drop-spot[data-position="under"]', '@about-open':'#about-button', '@about-close':'#about .close'};
      for (const action of actions) await page.locator(selectors[action] ?? `[data-action="${action}"]`).click();
      const s = await page.evaluate(measureScreen);
      await page.screenshot({path:path.join(out, `${locale}-${viewport.width}x${viewport.height}-${name}.png`), fullPage:true});
      const where = `${locale} ${viewport.width}x${viewport.height} ${name}`;
      const small = s.texts.filter(t => t.fontPx < MIN_TEXT_PX);
      const tiny = s.targets.filter(t => t.width < MIN_TARGET_PX || t.height < MIN_TARGET_PX);
      const dim = s.texts.filter(t => !t.color || contrast(t.color, t.ground) < MIN_CONTRAST);
      const offPair = s.texts.filter(t => !TEXT_PAIRS.some(([c, g]) => c === t.color && g === t.ground));
      const offPalette = s.pseudoColors.filter(p => !PALETTE.includes(p.color));
      report.measurements.push({where, smallestText:Math.min(...s.texts.map(t => t.fontPx)), smallestTarget:Math.min(...s.targets.map(t => Math.min(t.width, t.height))), lowestContrast:Math.min(...s.texts.filter(t => t.color).map(t => contrast(t.color, t.ground))), overflowX:s.overflowX, small, tiny, dim, offPair:offPair.map(t => ({text:t.text, cls:t.cls, color:t.color, ground:t.ground})), pseudoColorsRead:s.pseudoColors.length, offPalette, glows:s.glows, svgEffects:s.svgEffects, spots:s.spots, rods:s.rods});
      const before = failures.length;
      check(small.length === 0, `${where}: text under 14 CSS px ${JSON.stringify(small.slice(0, 3))}`);
      check(tiny.length === 0, `${where}: target under 44 x 44 CSS px ${JSON.stringify(tiny.slice(0, 3))}`);
      check(dim.length === 0, `${where}: text contrast under 4.5 to 1 ${JSON.stringify(dim.slice(0, 3))}`);
      check(offPair.length === 0, `${where}: text colour outside the text pairs (${offPair.length}) ${JSON.stringify(offPair.slice(0, 3))}`);
      check(offPalette.length === 0, `${where}: ::before or ::after colour outside the palette (${offPalette.length}) ${JSON.stringify(offPalette.slice(0, 3))}`);
      check(s.glows.length === 0 && s.svgEffects === 0, `${where}: gradient or glow (${s.glows.length} styles, ${s.svgEffects} SVG effects) ${JSON.stringify(s.glows.slice(0, 2))}`);
      check(!s.overflowX, `${where}: horizontal overflow`);
      if (name === '06-arrange') check(s.spots.length === 3 && s.spots.every(p => p.untried && p.mark && p.borderStyle === 'dashed'), `${where}: every open place carries the untried mark ${JSON.stringify(s.spots)}`);
      if (name === '07-arrange-tested') check(s.spots.length === 3 && s.spots.every(p => p.untried === (p.position !== 'beside') && p.mark && p.borderStyle === (p.untried ? 'dashed' : 'solid')), `${where}: only the tested place loses the untried mark ${JSON.stringify(s.spots)}`);
      // 测试过的位置在木偶移走后仍保持“已试”:实心圆环、实线框
      if (name === '07b-arrange-moved') check(s.spots.length === 3 && s.spots.every(p => p.untried === (p.position !== 'beside') && p.mark && p.borderStyle === (p.untried ? 'dashed' : 'solid')), `${where}: a place tested before a move keeps its tried mark ${JSON.stringify(s.spots)}`);
      if (['06-arrange', '07-arrange-tested', '07b-arrange-moved'].includes(name)) check(s.rods.length === 2 && s.rods.every(Boolean), `${where}: each object puppet hangs on a rod ${JSON.stringify(s.rods)}`);
      report.cases.push({id:where, status:failures.length === before ? 'passed' : 'failed'});
    }
    await context.close();
  }
  check(report.errors.length === 0, `Page errors: ${JSON.stringify(report.errors)}`);
  assert.deepEqual(failures, [], `A-4 floors and the look small-hours-c:\n${failures.slice(0, 40).join('\n')}`);
  report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); report.failures = failures; await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, cases:report.cases.length, checks:report.checks, failures:failures.length, evidence:out})); }
