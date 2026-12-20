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
  report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally { await browser?.close(); report.completed_at = new Date().toISOString(); await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); console.log(JSON.stringify({status:report.status, checks:report.checks, evidence:out, failure:report.failure?.split('\n')[0]})); }
