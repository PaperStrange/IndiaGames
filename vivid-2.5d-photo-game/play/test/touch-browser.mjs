// Agent touch and phone-layout check on a built artifact (KF-45 to KF-48); automated engineering evidence, no human/device claims.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const build = path.resolve(process.env.TOUCH_BUILD || fileURLToPath(new URL('../dist', import.meta.url)));
const evidence = process.env.TOUCH_EVIDENCE;
assert.ok(evidence, 'TOUCH_EVIDENCE must name a new evidence folder');
assert.ok(!fs.existsSync(evidence), `${evidence} already exists; each run takes a new folder`);
fs.mkdirSync(evidence, {recursive: true});

const FORMS = [['portrait', {width: 390, height: 844}], ['landscape', {width: 844, height: 390}], ['tablet', {width: 820, height: 1180}]];
const MIN_TEXT_PX = 14;
const MIN_TARGET_PX = 44;
const report = {scope: 'Known-route Chromium touch emulation at emulated dimensions; not a physical phone.', build, cases: [], errors: []};

// 量出当前屏幕上所有可见文字的字号、所有控件的尺寸和横向溢出
const measureScreen = page => page.evaluate(({MIN_TEXT_PX, MIN_TARGET_PX}) => {
  const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[aria-hidden="true"]');
  const smallText = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim(), el = node.parentElement;
    if (!text || !visible(el)) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < MIN_TEXT_PX) smallText.push({text: text.slice(0, 60), size, element: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : '')});
  }
  const smallTargets = [...document.querySelectorAll('button, a[href], input, select, summary, [role="button"]')]
    .filter(visible)
    .map(el => { const r = el.getBoundingClientRect(); return {target: el.id || el.dataset.action || el.dataset.tableau || el.dataset.destination || el.textContent.trim().slice(0, 40), width: Math.round(r.width), height: Math.round(r.height)}; })
    .filter(t => Math.min(t.width, t.height) < MIN_TARGET_PX);
  return {smallText, smallTargets, overflowPx: document.documentElement.scrollWidth - innerWidth};
}, {MIN_TEXT_PX, MIN_TARGET_PX});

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

  for (const lang of ['en', 'ja', 'zh-Hans']) for (const [form, viewport] of FORMS) {
    const id = `${lang}-${form}`, result = {id, lang, viewport, screens: []};
    const context = await browser.newContext({viewport, hasTouch: true, isMobile: true});
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => report.errors.push({id, type: 'pageerror', message: error.message}));
    const tap = async selector => { const el = page.locator(selector); await el.waitFor({state: 'visible'}); await el.tap(); };
    const press = action => tap(`[data-action="${action}"]`);
    const record = async name => result.screens.push({name, ...await measureScreen(page)});
    try {
      // KF-45：沿 Iona 全程与 Mara 到开房，每一屏都量
      await page.goto(`${base}?lang=${lang}`);
      await page.locator('[data-story="iona"]').waitFor();
      await tap('#settings-toggle');
      await record('collection-settings');
      await tap('#settings-toggle');
      await tap('[data-story="iona"]');
      await record('iona-intro');
      for (const action of ['start', 'view--1', 'ledger', 'view-1', 'plate', 'bearing-east', 'rhythm-lsl', 'signal', 'rhythm-sls', 'signal', 'recollect', 'brace']) { await press(action); await record(`iona-${action}`); }
      await press('wedge'); await tap('[data-destination="wedge"]'); await record('iona-wedge-placed');
      for (const action of ['present', 'read-offered-letter', 'private', 'return']) { await press(action); await record(`iona-${action}`); }
      await press('place-memory'); await tap('[data-destination="place-memory"]');
      await tap('#transcript summary'); await record('iona-return-transcript');
      await tap('#back');
      await tap('[data-story="mara"]');
      await press('start'); await record('mara-start');
      for (const action of ['postcard', 'sketches', 'timetable']) await press(action);
      for (let i = 0; i < 3; i++) await press('align-plus');
      await record('mara-align');
      await press('reveal'); await record('mara-workshop');
      for (const action of ['select-table', 'move-window', 'select-tea', 'move-shelf', 'preview-room', 'open-room']) await press(action);
      await record('mara-opened');
      await page.screenshot({path: path.join(evidence, `${id}-mara-opened.png`)});

      const smallText = [...new Map(result.screens.flatMap(s => s.smallText).map(t => [`${t.element}|${t.text}`, t])).values()];
      const smallTargets = [...new Map(result.screens.flatMap(s => s.smallTargets).map(t => [t.target, t])).values()];
      result.summary = {smallTextStrings: smallText.length, smallestTextPx: Math.min(Infinity, ...smallText.map(t => t.size)), smallTargets, maxOverflowPx: Math.max(...result.screens.map(s => s.overflowPx))};
      result.smallText = smallText;
      result.checks = {text: smallText.length === 0, targets: smallTargets.length === 0, overflow: result.summary.maxOverflowPx <= 0};
      result.status = Object.values(result.checks).every(Boolean) ? 'PASS' : 'FAIL';
    } catch (error) {
      result.status = 'FAIL'; result.error = error.stack;
    } finally {
      report.cases.push(result);
      await context.close();
      console.log(`${id}: ${result.status} ${JSON.stringify(result.summary ?? result.error?.split('\n')[0])}`);
    }
  }
  report.result = report.cases.every(c => c.status === 'PASS') && report.errors.length === 0 ? 'PASS' : 'FAIL';
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({result: report.result, cases: report.cases.length, errors: report.errors.length, evidence}));
  if (report.result !== 'PASS') process.exitCode = 1;
}
