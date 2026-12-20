import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { LOCALES, message } from '../play/locales.js';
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
    try {
      await page.goto(target.href);
      await press('[data-action="start-pair"]'); await press('[data-action="start-scene"]');
      await forcedPress('Add with a blank name', '[data-action="contribute"]', message(locale, 'status.object.missing'));
      await press('[data-action="example-object"]'); await press('[data-action="contribute"]');
      await press('[data-action="ready-build-b"]'); await press('[data-action="example-object"]'); await press('[data-action="contribute"]');
      await press('.drop-spot[data-position="beside"]'); await press('[data-action="test-invention"]'); await press('[data-action="seal-invention"]');
      await press('[data-action="start-mystery"]'); await press('[data-action="ready-a"]');
      await forcedPress('Seal with nothing chosen', '[data-action="seal"]', message(locale, 'status.choice.both', {person:'B'}));
    } finally { await context.close(); }
  }
  for (const row of report.cases) for (const item of row.presses) {
    const label = `${row.device} ${row.locale}: SH-35 ${item.name}`;
    check(item.text === item.expected, `${label} writes “${item.expected}” (wrote ${JSON.stringify(item.text)})`);
    check(item.delayMs <= 300, `${label} within 300 ms (${item.delayMs} ms)`);
  }
  assert.deepEqual(report.errors, []); report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, checks:report.checks, evidence:out, failure:report.failure?.split('\n')[0]})); }
