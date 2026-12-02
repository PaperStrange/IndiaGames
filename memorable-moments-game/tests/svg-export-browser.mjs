import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {LOCALES, message} from '../play/locales.js';

const require = createRequire(import.meta.url);
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require(process.env.PLAYWRIGHT_PATH)); }
const target = new URL(process.env.PLAY_URL);
assert.equal(target.protocol, 'http:', 'Use the locally served exact artifact');
const out = path.resolve(process.env.EVIDENCE_DIR);
await mkdir(out); // Never overwrite retained evidence.
const report = {
  method: 'One-agent scripted actual-download regression with synthetic clipboard boundaries. Local Chromium, not human-pair, physical-device, OS-viewer or fluent-language evidence.',
  cases: [], checks: 0, errors: [],
};
const savedFiles = new Map();
const check = (value, label) => { assert(value, label); report.checks++; };
let browser, server;
try {
  server = createServer((request, response) => {
    const bytes = savedFiles.get(request.url);
    if (!bytes) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, {'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store'});
    response.end(bytes);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless:true, args:['--no-sandbox']});
  report.browser = browser.version();
  for (const locale of LOCALES) {
    const context = await browser.newContext({viewport:{width:390,height:844}, acceptDownloads:true});
    try {
      const page = await context.newPage(); page.setDefaultTimeout(8000);
      page.on('pageerror', error => report.errors.push(error.message));
      const click = action => page.locator(`[data-action="${action}"]`).click();
      await page.goto(target.href); await page.locator('#language').selectOption(locale);
      await click('start-solo'); await click('start-scene');
      const objectA = '纸船 👩🏽‍🚀\uFFFE', objectB = 'か\u3099 <&>\uFFFF';
      await page.locator('#object-name').fill(objectA);
      check(await page.locator('#object-name').inputValue() === objectA, 'synthetic invalid object code point reaches the real input');
      await click('contribute'); await click('ready-build-b');
      await page.locator('#object-name').fill(objectB); await click('contribute');
      await page.locator('.drop-spot[data-position="beside"]').click();
      await click('test-invention'); await click('seal-invention');
      await click('write'); await click('ready-write-a');
      const memory = 'A\u0001\u000B\uFFFE\uFFFF\uD800X\uDC00B \u{10000} 👨‍👩‍👧‍👦';
      await page.locator('#memory').fill(memory);
      // DOM transport may normalize lone surrogates; record the accepted input.
      const acceptedMemory = await page.locator('#memory').inputValue();
      check(acceptedMemory.includes('\uFFFE'), 'invalid memory code point reaches the real input');
      await click('seal-line'); await click('ready-write-b'); await click('seal-line');
      check((await page.locator('.keepsake-card').innerText()).includes(objectA), 'export filtering does not alter the visible object');
      const pending = page.waitForEvent('download'); await click('download');
      const download = await pending, filename = `${locale}-xml-safe.svg`;
      await download.saveAs(path.join(out, filename));
      const bytes = await readFile(path.join(out, filename));
      savedFiles.set(`/${filename}`, bytes);
      const reopened = await context.newPage();
      await reopened.goto(`http://127.0.0.1:${server.address().port}/${filename}`);
      check(await reopened.locator('parsererror').count() === 0, 'actual downloaded artifact reopens without XML parser errors');
      check(await reopened.locator('svg').count() === 1, 'reopened document contains the SVG');
      const text = await reopened.locator('svg').textContent();
      check(text.includes('纸船 👩🏽‍🚀') && text.includes('か\u3099 <&>'), 'valid CJK, combined text, emoji and literal markup survive serialization');
      check(text.includes('\u{10000}') && text.includes('👨‍👩‍👧‍👦'), 'valid astral and ZWJ characters survive');
      check(!text.includes('\uFFFE') && !text.includes('\uFFFF') && !text.includes('\u0001') && !text.includes('\u000B'), 'invalid XML characters are absent');
      check(text.includes(message(locale, 'write.fallback')), 'optional blank memory retains its localized fallback');
      check(await page.evaluate(() => Object.keys(localStorage).every(key => key === 'small-hours.locale.v1')), 'writing remains outside persistent storage');
      report.cases.push({locale, status:'pass', filename, bytes:bytes.length, acceptedMemoryCodepoints:Array.from(acceptedMemory, char=>char.codePointAt(0).toString(16)), reopened:'Actual downloaded bytes served as SVG over same-machine HTTP'});
    } finally { await context.close(); }
  }
  assert.deepEqual(report.errors, []); report.status = 'pass';
} catch (error) { report.status = 'fail'; report.failure = error.stack; process.exitCode = 1; }
finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({status:report.status, checks:report.checks, cases:report.cases.length, evidence:out, failure:report.failure}));
}
