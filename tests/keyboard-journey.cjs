/* Native keyboard regression: Original receipt/return focus plus unchanged Contrast.
 * PLAYWRIGHT_MODULE=/path/to/playwright node tests/keyboard-journey.cjs
 * BELL_KEYBOARD_EVIDENCE sets the report directory; BELL_URL optionally tests an export.
 * No game-state injection, synthetic click() or programmatic focus.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const evidence = process.env.BELL_KEYBOARD_EVIDENCE || path.join(__dirname, '.tmp/keyboard-journey');
fs.mkdirSync(evidence, {recursive: true});
const inventory = () => ['index.html', 'css/main.css', ...fs.readdirSync(path.join(root, 'js')).filter(x => x.endsWith('.js')).map(x => 'js/' + x)].map(file => ({file, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex')}));
const report = {kind: 'automated-native-keyboard-regression', human: false, physical_device: false, screen_reader_tested: false, source: execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim(), source_files: inventory(), cases: []};
let server, browser;
async function serve() {
  server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const target = path.resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
    if (!target.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(target, (err, bytes) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.setHeader('Content-Type', ({'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json'})[path.extname(target)] || 'application/octet-stream');
      res.end(bytes);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return 'http://127.0.0.1:' + server.address().port + '/';
}
(async () => {
  const base = process.env.BELL_URL || await serve();
  report.url = base;
  browser = await chromium.launch({executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', headless: true, args: ['--no-sandbox']});
  report.browser = browser.version();
  for (const mode of ['original', 'contrast']) for (const locale of ['en', 'ja', 'zh-Hans']) {
    const context = await browser.newContext({viewport: {width: 1280, height: 900}, reducedMotion: 'reduce'});
    const page = await context.newPage();
    const result = {mode, locale, steps: [], errors: []};
    report.cases.push(result);
    page.on('pageerror', e => result.errors.push(String(e)));
    page.on('requestfailed', request => result.errors.push(request.url() + ': ' + request.failure().errorText));
    const number = async sel => Number(await page.locator(sel).innerText());
    const phase = () => page.locator('.phase.active').getAttribute('data-phase');
    async function focused(selector) {
      assert.equal(await page.locator(selector).evaluate(el => el === document.activeElement && !!el.getClientRects().length), true, 'visible focus at ' + selector);
    }
    async function key(selector, expected) {
      if (selector.startsWith('#predictionChoices') && await page.locator('#forecastDisclosure').count() && !await page.locator('#forecastDisclosure').evaluate(el => el.open)) await key('#forecastSummary');
      const control = page.locator(selector);
      assert.equal(await control.isVisible(), true, selector + ' visible');
      assert.equal(await control.isEnabled(), true, selector + ' enabled');
      let tabs = 0;
      while (!await control.evaluate(el => el === document.activeElement)) {
        assert.ok(tabs++ < 120, 'reachable by Tab: ' + selector);
        await page.keyboard.press('Tab');
      }
      await page.keyboard.press('Enter');
      if (expected) await focused(expected);
      const focus = await page.evaluate(() => ({id: document.activeElement.id, action: document.activeElement.dataset.action, place: document.activeElement.dataset.place, tag: document.activeElement.tagName, visible: !!document.activeElement.getClientRects().length}));
      assert.notEqual(focus.tag, 'BODY', 'activation must retain meaningful focus');
      assert.equal(focus.visible, true, 'activation focus must stay visible');
      result.steps.push({control: selector, tabs, focus, phase: await phase(), actions: await number('#actionMetric'), continue_label: await page.locator('#continueBtn').textContent(), batch_label: await page.locator('#batchContinue').textContent()});
    }
    async function boot() {
      const url = new URL(base); url.searchParams.set('mode', mode); url.searchParams.set('lang', locale);
      await page.goto(url.href);
      await key('#startBtn', '#objectiveTitle');
    }
    async function act(place, action, nextPhase) {
      const before = await number('#actionMetric');
      await key('.place[data-place="' + place + '"]', '#eventTitle');
      await key('[data-action="' + action + '"]', mode === 'original' ? '#resultText' : undefined);
      if (mode === 'contrast') {
        assert.equal(await number('#actionMetric'), before, 'draft is free');
        await key('#continueBtn', '#batchLabel');
      }
      assert.equal(await number('#actionMetric'), before + 1, 'one committed visit');
      await key(mode === 'contrast' ? '#batchContinue' : '#continueBtn', nextPhase === 3 ? '#bondOptions button:first-child' : '.place[data-place="' + place + '"]');
      assert.equal(await phase(), String(nextPhase));
    }
    async function wake() {
      await key('#bondOptions button:first-child');
      await key('#objectOptions button:first-child');
      await key('#wakeBtn', mode === 'contrast' ? '#objectiveTitle' : '#forecastTitle');
      assert.equal(await phase(), '0');
    }
    try {
      await boot();
      await key('#predictionChoices button:first-child', '#forecastState');
      await act('bell-square', mode === 'contrast' ? 'square-deliveries' : 'world-0-square-0', 1);
      assert.equal(await number('#momentum'), 1);
      await act('flooded-archive', 'world-0-floodedArchive-0', 2);
      await act('glassworks', 'world-0-glassworks-1', 3);
      await wake();
      if (mode === 'original') {
        const actions = await number('#actionMetric'), momentum = await number('#momentum');
        await key('.place[data-place="bell-square-1"]', '#eventTitle');
        await key('#skipScene', '#resultText');
        assert.equal(await number('#actionMetric'), actions + 1);
        assert.equal(await number('#momentum'), momentum - 1);
        await key('#continueBtn', '.place[data-place="bell-square-1"]');
        assert.equal(await phase(), '1');
      } else {
        await act('bell-square-1', 'prepare-mina-route', 1);
        assert.equal(await page.locator('#squareStatus').getAttribute('data-status'), 'safe');
      }
      await act('bell-square-1', mode === 'contrast' ? 'square-thread' : 'world-1-square-0', 2);
      await act('bell-square-1', mode === 'contrast' ? 'square-thread' : 'world-1-square-0', 3);
      await wake();
      // With these deliberately incomplete anchors, the third midnight ends the run.
      for (let visit = 0; visit < 3; visit++) {
        await key('.place[data-place="bell-square-2"]', '#eventTitle');
        await key('[data-action="' + (mode === 'contrast' ? 'square-memories' : 'world-2-square-0') + '"]', mode === 'original' ? '#resultText' : undefined);
        if (mode === 'contrast') await key('#continueBtn', '#batchLabel');
        await key(mode === 'contrast' ? '#batchContinue' : '#continueBtn', visit === 2 ? '#wakeBtn' : '.place[data-place="bell-square-2"]');
      }
      await key('#wakeBtn', '#objectiveTitle');
      assert.equal(await number('#loopMetric'), 1);
      assert.equal(await number('#actionMetric'), 0);
      await boot();
      await act('glassworks', 'world-0-glassworks-0', 1);
      await act('glassworks', 'world-0-glassworks-0', 3);
      await wake();
      assert.deepEqual(result.errors, []);
      result.status = 'pass';
    } catch (error) {
      result.status = 'fail'; result.failure = error.stack;
      await page.screenshot({path: path.join(evidence, mode + '-' + locale + '-failure.png'), fullPage: true});
      throw error;
    } finally {
      await context.close();
      fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    }
  }
  assert.deepEqual(inventory(), report.source_files, 'source must stay frozen during run');
  report.status = 'pass';
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log('PASS: six native-keyboard locale/mode journeys, including skip, early midnight and terminal restart.');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => { if (browser) await browser.close(); if (server) await new Promise(resolve => server.close(resolve)); });
