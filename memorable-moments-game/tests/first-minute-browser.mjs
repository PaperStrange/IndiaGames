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
const report = { started_at:new Date().toISOString(), method:'Automated first-minute layout journeys with real mouse events at 1280 × 800 and touch taps on an emulated 390 × 844 phone. Positions come from getBoundingClientRect() at the scroll position each screen opens with. No physical device, fluent review or human session.', cases:[], checks:0, errors:[], knownDiagnostics:[] };
const VIEWPORTS = [
  { name:'desktop', viewport:{width:1280,height:800}, hasTouch:false, isMobile:false, deviceScaleFactor:1 },
  { name:'phone', viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:3 }
];
// 浏览器语言与游戏的 locale 一一对应：游戏按 navigator.languages 选择语言
const BROWSER_LANGUAGE = { en:'en-US', ja:'ja-JP', 'zh-Hans':'zh-CN' };
// SH-34：第 01 屏目标句（hero.intro）点名的每一样东西
const GOAL_THINGS = { en:['ordinary object','pocket museum','impossible postcard','weather for two'], ja:['普通の物','ポケット博物館','ありえない絵はがき','ふたりの天気'], 'zh-Hans':['普通物品','口袋博物馆','不可能的明信片','两个人的天气'] };
let browser;
const check = (value, label) => { assert(value, label); report.checks++; };
function observe(page) {
  page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
  page.on('requestfailed', req => report.errors.push({type:'requestfailed', url:req.url(), error:req.failure()?.errorText}));
  page.on('console', msg => { if (msg.type() === 'error') { const row = {type:'console', message:msg.text(), url:msg.location().url}; (row.url?.endsWith('/favicon.ico') ? report.knownDiagnostics : report.errors).push(row); } });
  page.on('response', res => { if (res.status() >= 400) (new URL(res.url()).pathname === '/favicon.ico' ? report.knownDiagnostics : report.errors).push({type:'http', url:res.url(), status:res.status()}); });
}
// 读取元素在当前滚动位置的 bottom 与视口高度
const bottomOf = (page, selector) => page.locator(selector).evaluate(element => ({ bottom:Math.round(element.getBoundingClientRect().bottom), viewportHeight:innerHeight, scrollY }));
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH, headless:true, args:['--no-sandbox']});
  report.browser_version = browser.version();
  for (const device of VIEWPORTS) for (const locale of LOCALES) {
    const row = {device:device.name, ...device.viewport, locale}; report.cases.push(row);
    const context = await browser.newContext({viewport:device.viewport, hasTouch:device.hasTouch, isMobile:device.isMobile, deviceScaleFactor:device.deviceScaleFactor, locale:BROWSER_LANGUAGE[locale]});
    const page = await context.newPage(); page.setDefaultTimeout(8000); observe(page);
    // 桌面用真实鼠标点击，手机用真实触摸 tap
    const press = selector => device.hasTouch ? page.locator(selector).tap() : page.locator(selector).click();
    try {
      await page.goto(target.href);
      check(await page.locator('html').getAttribute('lang') === locale, `${device.name} ${locale}: browser language selects the locale`);
      const goalLine = await page.locator('.hero .lede').innerText();
      // SH-32：进入场景选择时，"Let’s play" 的 bottom 在视口内
      await press('[data-action="start-pair"]');
      row.sceneChooser = { letsPlay:await bottomOf(page, '[data-action="start-scene"]') };
      const sceneText = (await page.locator('#app').innerText()).toLowerCase();
      row.goal = { line:goalLine, things:GOAL_THINGS[locale].map(thing => ({ thing, inGoalLine:goalLine.toLowerCase().includes(thing), onSceneChooser:sceneText.includes(thing) })) };
      // SH-33：两件物品放好后进入工作台，B 的物品、放置说明和测试按钮的 bottom 在视口内
      for (const action of ['start-scene','example-object','contribute','ready-build-b','example-object','contribute']) await press(`[data-action="${action}"]`);
      check(await page.locator('#moving-object').count() === 1, `${device.name} ${locale}: arrange screen opens`);
      row.arrange = { token:await bottomOf(page, '#moving-object'), placing:await bottomOf(page, '#move-help'), test:await bottomOf(page, '[data-action="test-invention"]') };
    } finally { await context.close(); }
  }
  for (const row of report.cases) {
    const label = `${row.device} ${row.locale}`;
    const { letsPlay } = row.sceneChooser;
    check(letsPlay.scrollY === 0, `${label}: scene chooser opens at scroll 0`);
    check(letsPlay.bottom <= letsPlay.viewportHeight, `${label}: SH-32 bottom of “Let’s play” ${letsPlay.bottom} px is at or above ${letsPlay.viewportHeight} px`);
    for (const { thing, inGoalLine, onSceneChooser } of row.goal.things) {
      check(inGoalLine, `${label}: the goal line of screen 01 names “${thing}”`);
      check(onSceneChooser, `${label}: SH-34 “${thing}”, named by the goal line of screen 01, is in the text of screen 02`);
    }
    for (const [name, box] of Object.entries(row.arrange)) {
      check(box.scrollY === 0, `${label}: arrange screen opens at scroll 0`);
      check(box.bottom <= box.viewportHeight, `${label}: SH-33 bottom of ${name} ${box.bottom} px is at or above ${box.viewportHeight} px`);
    }
  }
  assert.deepEqual(report.errors, []); report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, checks:report.checks, evidence:out, failure:report.failure?.split('\n')[0]})); }
