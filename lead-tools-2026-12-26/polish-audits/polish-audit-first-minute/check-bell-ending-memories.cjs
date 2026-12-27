// The Thirteenth Bell：沿冷玩时的失败路线走到结局，输出侧栏里三条 anchored memory 各自的状态和结局对话框的文字
const { chromium, openPage } = require('./audit-lib.cjs');
const { press } = require('./audit-actions.cjs');

const CHOICES = [[0, 0, 0], [0, 1, 0], [0, 0, 1]];
const PLACES = ['.place.p-hospice', '.place.p-archive', '.place.p-underbell'];

const memoryRows = () => [...document.querySelectorAll('*')]
  .filter((e) => e.children.length === 0 && /^(Ⅰ|Ⅱ|Ⅲ)$/.test(e.textContent.trim()))
  .map((e) => {
    const row = e.parentElement;
    return `${row.className} | aria-label=${row.getAttribute('aria-label')} | ${row.innerText.replace(/\s+/g, ' ')}`;
  });

(async () => {
  const browser = await chromium.launch();
  const { page } = await openPage(browser, 'http://127.0.0.1:8133/', { viewportName: 'desktop', lang: 'en' });
  await page.waitForTimeout(500);
  await press(page, 'desktop', '#startBtn');
  console.log('start:', await page.evaluate(memoryRows));
  for (let loop = 0; loop < 3; loop += 1) {
    for (let visit = 0; visit < 3; visit += 1) {
      await press(page, 'desktop', PLACES[visit]);
      await page.locator('.choice').nth(CHOICES[loop][visit]).click();
      await page.waitForTimeout(400);
      await press(page, 'desktop', '#continueBtn');
    }
    console.log(`midnight of loop ${loop + 1}:`, await page.evaluate(memoryRows));
    if (loop < 2) {
      const options = page.locator('#resetModal .anchor-option');
      const firstOfEachGroup = await options.evaluateAll((els) => {
        const firstIndexByParent = new Map();
        els.forEach((e, i) => { if (!firstIndexByParent.has(e.parentElement)) firstIndexByParent.set(e.parentElement, i); });
        return [...firstIndexByParent.values()];
      });
      for (const index of firstOfEachGroup) { await options.nth(index).click(); await page.waitForTimeout(200); }
      await press(page, 'desktop', '#wakeBtn');
    }
  }
  console.log('ending dialog:', await page.evaluate(() => document.querySelector('#resetModal').innerText.replace(/\s+/g, ' ')));
  await browser.close();
})();
