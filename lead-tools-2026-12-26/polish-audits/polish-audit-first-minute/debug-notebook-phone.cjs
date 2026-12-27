// 调试：在模拟手机上走到第三页，擦出缺口之后隔一段时间再按放飞按钮，记录按钮收到的事件和结果
// 用法：node debug-notebook-phone.cjs <擦除之后等待的毫秒数> [press-eraser]
const { chromium, openPage } = require('./audit-lib.cjs');
const { press } = require('./audit-actions.cjs');
const { drawLine, notebookState } = require('./notebook-input.cjs');

const waitAfterStrokeMs = Number(process.argv[2]);
const pressEraser = process.argv[3] === 'press-eraser';

(async () => {
  const browser = await chromium.launch();
  const { page } = await openPage(browser, 'http://127.0.0.1:8134/', { viewportName: 'phone', lang: 'en' });
  await page.waitForTimeout(500);
  await drawLine(page, 'phone', [[80, 260], [300, 120], [560, 120], [750, 260]]);
  await press(page, 'phone', '[data-action=run]');
  await page.waitForTimeout(1500);
  await press(page, 'phone', '[data-action=next]');
  await drawLine(page, 'phone', [[280, 150], [560, 150], [560, 380], [280, 380], [280, 150]]);
  await press(page, 'phone', '[data-action=run]');
  await page.waitForTimeout(1500);
  await press(page, 'phone', '[data-action=next]');
  if (pressEraser) await press(page, 'phone', '[data-action=erase]');
  // 记录放飞按钮和整个页面收到的指针和点击事件
  await page.evaluate(() => {
    window.__events = [];
    for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchend', 'touchcancel', 'click']) {
      addEventListener(type, (e) => window.__events.push(`${type}@${e.target.tagName}${e.target.dataset && e.target.dataset.action ? `[${e.target.dataset.action}]` : ''}#${e.target.id || ''} y=${Math.round(scrollY)}`), true);
    }
  });
  await drawLine(page, 'phone', [[120, 240], [700, 240]]);
  await page.waitForTimeout(waitAfterStrokeMs);
  const before = await notebookState(page);
  await page.evaluate(() => window.__events.push('--- before run tap'));
  await page.locator('[data-action=run]').tap();
  await page.waitForTimeout(1500);
  const after = await notebookState(page);
  console.log(`wait ${waitAfterStrokeMs} ms, pressEraser=${pressEraser}`);
  console.log(`  before: ${before.status} | ${before.marks} | scrollY=${before.scrollY}`);
  console.log(`  after:  ${after.status} | scrollY=${after.scrollY}`);
  console.log(`  events: ${(await page.evaluate(() => window.__events)).join(' , ')}`);
  await browser.close();
})();
