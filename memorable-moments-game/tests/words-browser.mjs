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
const report = { started_at:new Date().toISOString(), method:'Automated word checks on the 13 screens of the route at 1280 × 800 with real mouse and key events. No fluent review or human session.', cases:[], checks:0, errors:[] };
const BROWSER_LANGUAGE = { en:'en-US', ja:'ja-JP', 'zh-Hans':'zh-CN' };
// 审计路线上的 13 个画面，以及从上一个画面到达它的点击
const ROUTE = [
  ['01 opening', []],
  ['02 scene chooser', ['start-pair']],
  ['03 person A object', ['start-scene']],
  ['04 pass to B', ['example-object', 'contribute']],
  ['05 person B object', ['ready-build-b']],
  ['06 arrange', ['example-object', 'contribute']],
  ['07 arrange, tested', ['@beside', 'test-invention']],
  ['08 act it out', ['seal-invention']],
  ['09 curtain A', ['write']],
  ['10 detail A', ['ready-write-a']],
  ['11 curtain B', ['seal-line']],
  ['12 detail B', ['ready-write-b']],
  ['13 keepsake', ['seal-line']],
];
let browser;
const check = (value, label) => { assert(value, label); report.checks++; };
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH, headless:true, args:['--no-sandbox']});
  report.browser_version = browser.version();
  for (const locale of LOCALES) {
    const row = {locale, screens:[]}; report.cases.push(row);
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:BROWSER_LANGUAGE[locale]});
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
    await page.goto(target.href);
    for (const [name, actions] of ROUTE) {
      for (const action of actions) await page.locator(action === '@beside' ? '.drop-spot[data-position="beside"]' : `[data-action="${action}"]`).click();
      row.screens.push({
        name,
        startLabel:await page.locator('[data-action="start-pair"]').count() ? (await page.locator('[data-action="start-pair"]').innerText()).trim() : null,
        stepThree:await page.locator('nav.steps .step').count() ? (await page.locator('nav.steps .step').nth(2).innerText()).replace(/^\s*(✓|03)\s*/, '').trim() : null,
      });
    }
    await context.close();
  }
  for (const row of report.cases) {
    // SH-42：开始按钮的文字与进度条第 03 步的文字不同
    const startLabel = row.screens[0].startLabel;
    check(startLabel, `${row.locale}: screen 01 holds the start button`);
    for (const screen of row.screens.filter(item => item.stepThree !== null)) check(screen.stepThree !== startLabel, `${row.locale} ${screen.name}: SH-42 step 03 “${screen.stepThree}” differs from the start button “${startLabel}”`);
    row.sameLabelScreens = row.screens.filter(item => item.stepThree === startLabel).length;
  }
  assert.deepEqual(report.errors, []); report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, checks:report.checks, evidence:out, failure:report.failure?.split('\n')[0]})); }
