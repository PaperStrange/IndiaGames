/* Feedback regression for the cards TB-35 to TB-39. Real pointer input, no game-state injection.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_BIN=/path/to/chromium node tests/feedback-browser.mjs
 * BELL_FEEDBACK_EVIDENCE sets the report directory. Motion settings are emulated; the look needs the owner's eye.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const evidence = path.resolve(process.env.BELL_FEEDBACK_EVIDENCE || path.join(root, 'tests/.tmp/feedback-browser'));
fs.mkdirSync(evidence, { recursive: true });

const report = {
  kind: 'automated-feedback',
  human: false,
  physical_device: false,
  source: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  uncommitted_changes: execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean),
  cases: [],
};

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const target = path.resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!target.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(target, (err, bytes) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' })[path.extname(target)] || 'application/octet-stream');
    res.end(bytes);
  });
});
let browser;

async function openContrast(motion) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US', reducedMotion: motion });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure().errorText));
  // 记录每个开始播放的 CSS 动画名称，以及每个 status 区域文字的变化
  await context.addInitScript(() => {
    window.__animations = [];
    window.__statusTexts = [];
    addEventListener('animationstart', (event) => window.__animations.push(event.animationName), true);
    addEventListener('DOMContentLoaded', () => {
      new MutationObserver(() => {
        for (const region of document.querySelectorAll('[role="status"]')) {
          const text = region.textContent.trim();
          if (text && !window.__statusTexts.includes(text)) window.__statusTexts.push(text);
        }
      }).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/?mode=contrast');
  return { context, page, errors };
}

async function commit(page, place, action) {
  await page.locator(place).click();
  await page.locator(action).click();
  await page.evaluate(() => { window.__animations = []; window.__statusTexts = []; });
  await page.locator('#continueBtn').click();
  await page.waitForTimeout(300);
}

// TB-35：Fracture 到 4 时播放一个不同于 chimeWave 的动画，并且一个 status 区域换了文字；reduce 时没有动画，文字相同
async function checkCatastrophe(motion) {
  const { context, page, errors } = await openContrast(motion);
  await page.locator('#startBtn').click();
  await commit(page, '#followMina', '[data-action="square-flowers"]');
  await page.locator('#batchContinue').click();
  await commit(page, '[data-place="north-gate"]', '[data-action="world-0-gate-0"]');
  await page.locator('#batchContinue').click();
  await commit(page, '[data-place="glassworks"]', '[data-action="world-0-glassworks-0"]');
  const fracture = await page.locator('#fractureTrack').getAttribute('aria-label');
  const animations = await page.evaluate(() => window.__animations);
  const statusTexts = await page.evaluate(() => window.__statusTexts);
  // 宣告破局的 status 文字：与对话框里说明破局的那句话相同
  const catastropheText = (await page.locator('#batchIntro').textContent()).trim();
  assert.equal(fracture, 'Fracture 4 of 4');
  assert.deepEqual(errors, []);
  const announced = statusTexts.some((text) => text.includes(catastropheText));
  const distinct = animations.filter((name) => name !== 'chimeWave');
  const pass = announced && (motion === 'reduce' ? animations.length === 0 : distinct.length > 0);
  report.cases.push({ card: 'TB-35', motion, fracture, catastropheText, announced, animations, statusTexts, pass });
  await context.close();
}

(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', args: ['--no-sandbox'] });
  report.browser = browser.version();
  for (const motion of ['no-preference', 'reduce']) await checkCatastrophe(motion);
  const byMotion = Object.fromEntries(report.cases.filter((entry) => entry.card === 'TB-35').map((entry) => [entry.motion, entry.statusTexts]));
  report.sameStatusTextBothMotions = JSON.stringify(byMotion['no-preference']) === JSON.stringify(byMotion.reduce);
  const failed = report.cases.filter((entry) => !entry.pass);
  report.status = failed.length || !report.sameStatusTextBothMotions ? 'fail' : 'pass';
  assert.deepEqual(failed, [], 'feedback checks');
  assert.ok(report.sameStatusTextBothMotions, 'the catastrophe status text is the same with and without reduced motion');
  console.log('PASS: ' + report.cases.length + ' feedback cases.');
})().catch((error) => { report.failure = String(error.stack || error); console.error(error); process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close();
  server.close();
  fs.writeFileSync(path.join(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
});
