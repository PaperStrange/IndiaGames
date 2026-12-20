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
// SH-44：期望的版本号来自 build 本身。导出的 build 以 development/small-hours/<version>/ 的文件夹名为准，
// 源码以 README.md 标题行里的版本为准；manifest 的 version 与文件夹名相同
async function expectedVersion() {
  const folder = target.pathname.match(/\/development\/small-hours\/(\d+\.\d+\.\d+)\/$/);
  if (folder) return {version:folder[1], source:'build folder'};
  const response = await fetch(new URL('README.md', target));
  assert.equal(response.status, 200, 'README.md of the build is served');
  const heading = (await response.text()).match(/^# Small Hours · development (\d+\.\d+\.\d+)$/m);
  assert(heading, 'README.md names the development version in its heading');
  return {version:heading[1], source:'README.md heading'};
}
try {
  report.expectedVersion = await expectedVersion();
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
        languageControls:await page.locator('select#language').count(),
        footer:(await page.locator('.site-footer').innerText()).replace(/\s+/g, ' ').trim(),
        metaVersion:await page.locator('meta[name="game-version"]').getAttribute('content'),
      });
    }
    await context.close();
  }
  // SH-43：英语浏览器打开 ?lang=ja 与 ?lang=zh-Hans；游戏进行中切换语言，保留当前画面与已写的内容
  report.addressCases = [];
  for (const locale of ['ja', 'zh-Hans']) {
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:'en-US'});
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
    const url = new URL(target.href); url.searchParams.set('lang', locale);
    await page.goto(url.href);
    const row = {locale, documentLang:await page.locator('html').getAttribute('lang')}; report.addressCases.push(row);
    await page.locator('[data-action="start-pair"]').click(); await page.locator('[data-action="start-scene"]').click();
    await page.locator('#object-name').click(); await page.keyboard.type('a paper kite');
    row.before = {heading:await page.locator('h1').innerText(), object:await page.locator('#object-name').inputValue()};
    row.controlDuringMoment = await page.locator('select#language').count();
    if (row.controlDuringMoment === 1) {
      await page.locator('select#language').selectOption('en');
      row.after = {documentLang:await page.locator('html').getAttribute('lang'), objectField:await page.locator('#object-name').count(), object:await page.locator('#object-name').count() ? await page.locator('#object-name').inputValue() : null, heading:await page.locator('h1').innerText()};
    }
    await context.close();
  }
  // SH-43：计时进行中切换语言，剩余时间保持并继续倒数
  {
    const context = await browser.newContext({viewport:{width:1280,height:800}, locale:'en-US'});
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push({type:'pageerror', message:error.message}));
    await page.goto(target.href);
    for (const [, actions] of ROUTE.slice(0, 8)) for (const action of actions) await page.locator(action === '@beside' ? '.drop-spot[data-position="beside"]' : `[data-action="${action}"]`).click();
    await page.locator('[data-action="timer"]').click();
    await page.waitForTimeout(3500);
    const seconds = text => { const [minutes, rest] = text.trim().split(':').map(Number); return minutes * 60 + rest; };
    const before = seconds(await page.locator('#timer').innerText());
    await page.locator('select#language').selectOption('ja');
    const after = seconds(await page.locator('#timer').innerText());
    await page.waitForTimeout(2200);
    const later = seconds(await page.locator('#timer').innerText());
    report.timerCase = {before, after, later, documentLang:await page.locator('html').getAttribute('lang'), timerState:await page.locator('#timer').getAttribute('data-state')};
    await context.close();
    const row = report.timerCase;
    check(row.documentLang === 'ja' && Math.abs(row.after - row.before) <= 1 && row.after < 45, `SH-43 a language change while the timer runs keeps the remaining time (${JSON.stringify(row)})`);
    check(row.timerState === 'running' && row.later < row.after, `SH-43 the timer keeps counting after a language change (${JSON.stringify(row)})`);
  }
  for (const row of report.addressCases) {
    check(row.documentLang === row.locale, `SH-43 ?lang=${row.locale} with an English browser opens in ${row.locale} (opened ${row.documentLang})`);
    check(row.controlDuringMoment === 1 && row.after.documentLang === 'en' && row.after.objectField === 1 && row.after.object === row.before.object, `SH-43 ?lang=${row.locale}: a change to en during a moment keeps the object screen and “${row.before.object}” (${JSON.stringify(row.after ?? {controls:row.controlDuringMoment})})`);
  }
  for (const row of report.cases) for (const screen of row.screens) check(screen.languageControls === 1, `${row.locale} ${screen.name}: SH-43 language controls ${screen.languageControls}`);
  // SH-44：每个画面的页脚写出的版本号只有一个，并且等于 build 的版本
  const { version } = report.expectedVersion;
  for (const row of report.cases) for (const screen of row.screens) {
    const shown = [...screen.footer.matchAll(/\d+\.\d+\.\d+/g)].map(match => match[0]);
    check(shown.length === 1 && shown[0] === version, `${row.locale} ${screen.name}: SH-44 the footer “${screen.footer}” shows version ${version} of the ${report.expectedVersion.source}`);
    check(screen.metaVersion === version, `${row.locale} ${screen.name}: SH-44 meta game-version ${screen.metaVersion} equals ${version}`);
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
