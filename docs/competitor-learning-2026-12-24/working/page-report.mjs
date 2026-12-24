// 用法: node page-report.mjs <url> <输出 JSON>
// 只读取页面以文字报告的内容（可见文字、title、aria-label），不截图。
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const [url, outputPath] = process.argv.slice(2);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
const consoleErrors = [];
const failedRequests = [];
page.on('pageerror', (error) => consoleErrors.push(String(error)));
page.on('requestfailed', (request) => failedRequests.push(`${request.url()} ${request.failure()?.errorText}`));

const response = await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(8000);

const report = await page.evaluate(() => {
  const labelled = [];
  for (const element of document.querySelectorAll('[title], [aria-label], button, [role="button"]')) {
    labelled.push({
      tag: element.tagName.toLowerCase(),
      title: element.getAttribute('title'),
      ariaLabel: element.getAttribute('aria-label'),
      text: (element.textContent || '').trim().slice(0, 120),
    });
  }
  return {
    documentTitle: document.title,
    visibleText: document.body.innerText,
    labelled,
    canvasCount: document.querySelectorAll('canvas').length,
    svgCount: document.querySelectorAll('svg').length,
  };
});

writeFileSync(outputPath, JSON.stringify({ url, status: response?.status(), report, consoleErrors, failedRequests }, null, 2));
await browser.close();
console.log(`${url} status=${response?.status()} labelled=${report.labelled.length} textLength=${report.visibleText.length}`);
