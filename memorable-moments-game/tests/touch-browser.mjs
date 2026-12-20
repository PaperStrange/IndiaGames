import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH);
const target = new URL(process.env.PLAY_URL);
assert.equal(target.protocol, 'http:', 'Use a supported HTTP artifact');
const out = path.resolve(process.env.EVIDENCE_DIR); await mkdir(out);
const report = { started_at:new Date().toISOString(), method:'Automated touch, frame and console checks on emulated viewports. No physical device or human session.', cases:[], checks:0 };
let browser;
const check = (value, label) => { assert(value, label); report.checks++; };
const BROWSER_LANGUAGE = { en:'en-US', ja:'ja-JP', 'zh-Hans':'zh-CN' };
const PHONES = [{width:390,height:844},{width:844,height:390}];
// 装饰性文字：标签式小字、手写批注、页脚、纪念卡画面；其余可见文字都是玩家据以行动的功能文字
const DECORATIVE = '.eyebrow, .edition, .tiny-label, .handwritten, .little-note, .site-footer, .keepsake-card, .curtain-emblem, .brand-mark, .scene-illustration, .live-dot';
const CONTROLS = 'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not([tabindex="-1"])';
// 在当前画面读取：小于 14 px 的功能文字、短边小于 44 px 的控件、水平溢出
function measureScreen({decorative, controls}) {
  const visible = node => node.checkVisibility({opacityProperty:true, visibilityProperty:true}) && node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0;
  const smallText = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const content = node.textContent.replace(/\s+/g, ' ').trim(), parent = node.parentElement;
    if (!content || !visible(parent) || parent.closest(decorative) || parent.closest('svg')) continue;
    const fontPx = parseFloat(getComputedStyle(parent).fontSize);
    if (fontPx < 14) smallText.push({fontPx, text:content.slice(0, 40), where:`${parent.tagName.toLowerCase()}.${[...parent.classList].join('.')}#${parent.id}`});
  }
  const smallControls = [...document.querySelectorAll(controls)].filter(visible).map(node => { const box = node.getBoundingClientRect(); return {minSide:Math.round(Math.min(box.width, box.height) * 10) / 10, label:(node.getAttribute('aria-label') || node.textContent).replace(/\s+/g, ' ').trim().slice(0, 40)}; }).filter(item => item.minSide < 44);
  return {smallText, smallControls, overflowPx:document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth};
}
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH, headless:true, args:['--no-sandbox']});
  report.browser_version = browser.version();
  // SH-41：1280 × 800 直接加载，控制台 0 个 error，0 个失败请求，页面声明图标
  {
    const context = await browser.newContext({viewport:{width:1280,height:800}});
    const page = await context.newPage();
    const row = {case:'direct-load', consoleErrors:[], failedRequests:[]}; report.cases.push(row);
    page.on('console', msg => { if (msg.type() === 'error') row.consoleErrors.push({message:msg.text(), url:msg.location().url}); });
    page.on('pageerror', error => row.consoleErrors.push({message:error.message}));
    page.on('requestfailed', req => row.failedRequests.push({url:req.url(), error:req.failure()?.errorText}));
    page.on('response', res => { if (res.status() >= 400) row.failedRequests.push({url:res.url(), status:res.status()}); });
    await page.goto(target.href, {waitUntil:'networkidle'});
    row.iconLinks = await page.locator('link[rel~="icon"]').count();
    await context.close();
    check(row.consoleErrors.length === 0, `SH-41 console errors on direct load: ${row.consoleErrors.length}`);
    check(row.failedRequests.length === 0, `SH-41 failed requests on direct load: ${row.failedRequests.length}`);
    check(row.iconLinks >= 1, `SH-41 icon declarations: ${row.iconLinks}`);
  }
  // SH-40：手机竖放与横放、三种语言，沿审计路线逐屏读取功能文字字号、控件短边与水平溢出
  for (const viewport of PHONES) for (const locale of Object.keys(BROWSER_LANGUAGE)) {
    const context = await browser.newContext({viewport, isMobile:true, hasTouch:true, deviceScaleFactor:3, locale:BROWSER_LANGUAGE[locale]});
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    const row = {case:'route', ...viewport, locale, screens:[]}; report.cases.push(row);
    const measure = async name => row.screens.push({name, ...await page.evaluate(measureScreen, {decorative:DECORATIVE, controls:CONTROLS})});
    const tap = selector => page.locator(selector).first().tap();
    await page.goto(target.href); await measure('home');
    await tap('#about-button'); await measure('about'); await tap('#about form[method=dialog] button.primary');
    await tap('[data-action="start-pair"]'); await measure('scene');
    await tap('[data-action="scene"][data-index="1"]'); await tap('[data-action="start-scene"]'); await measure('build-a');
    await tap('#object-name'); await page.keyboard.type('a paper kite'); await measure('build-a typed');
    await tap('[data-action="contribute"]'); await measure('pass-build-b');
    await tap('[data-action="ready-build-b"]'); await tap('[data-action="example-object"]'); await measure('build-b');
    await tap('[data-action="contribute"]'); await measure('assemble');
    await tap('.drop-spot[data-position="beside"]'); await tap('[data-action="test-invention"]'); await measure('assemble tested');
    await tap('[data-action="seal-invention"]'); await measure('action');
    await tap('[data-action="start-mystery"]'); await measure('pass-a');
    await tap('[data-action="ready-a"]'); await tap('[data-action="choose"]'); await tap('[data-action="guess"]'); await measure('choose-a');
    await tap('[data-action="seal"]'); await tap('[data-action="ready-b"]'); await page.locator('[data-action="choose"]').nth(1).tap(); await tap('[data-action="guess"]'); await tap('[data-action="seal"]'); await measure('together');
    await tap('[data-action="reveal"]'); await measure('reveal');
    await tap('[data-action="action"]'); await tap('[data-action="timer"]'); await measure('action with timer');
    await tap('[data-action="write"]'); await measure('pass-write-a');
    await tap('[data-action="ready-write-a"]'); await tap('#memory'); await page.keyboard.type('The kite string tangled twice.'); await measure('write-a');
    await tap('[data-action="seal-line"]'); await tap('[data-action="ready-write-b"]'); await tap('[data-action="seal-line"]'); await measure('keepsake');
    await tap('[data-action="end"]'); await measure('end dialog');
    await context.close();
  }
  for (const row of report.cases.filter(item => item.case === 'route')) {
    const smallText = row.screens.flatMap(screen => screen.smallText.map(item => `${screen.name}: ${item.fontPx}px ${item.where} “${item.text}”`));
    const smallControls = row.screens.flatMap(screen => screen.smallControls.map(item => `${screen.name}: ${item.minSide}px “${item.label}”`));
    row.findings = {smallText:[...new Set(smallText)], smallControls:[...new Set(smallControls)]};
    row.summary = {smallText:smallText.length, smallestTextPx:Math.min(...row.screens.flatMap(screen => screen.smallText.map(item => item.fontPx)), 14), smallControls:smallControls.length, smallestControlPx:Math.min(...row.screens.flatMap(screen => screen.smallControls.map(item => item.minSide)), 44), maxOverflowPx:Math.max(...row.screens.map(screen => screen.overflowPx))};
  }
  for (const row of report.cases.filter(item => item.case === 'route')) {
    const label = `${row.width}x${row.height} ${row.locale}`;
    check(row.summary.smallText === 0, `${label}: SH-40 functional text under 14 px: ${row.summary.smallText} (smallest ${row.summary.smallestTextPx} px)`);
    check(row.summary.smallControls === 0, `${label}: SH-40 controls under 44 px: ${row.summary.smallControls} (smallest ${row.summary.smallestControlPx} px)`);
    check(row.summary.maxOverflowPx === 0, `${label}: SH-40 horizontal overflow ${row.summary.maxOverflowPx} px`);
  }
  report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, checks:report.checks, evidence:out, failure:report.failure?.split('\n')[0]})); }
