// Small Hours：中途按 End & forget 之后的画面与按钮
const { chromium, open, bodyText } = require('./lib.cjs');
(async () => {
  const browser = await chromium.launch();
  const { page } = await open(browser, 'small-hours/0.3.1/', 'en');
  await page.locator('[data-action="start-solo"]').click();
  await page.locator('[data-action="start-scene"]').click();
  await page.locator('[data-action="example-object"]').click();
  await page.locator('[data-action="contribute"]').click();
  await page.locator('[data-action="end"]').click();
  await page.waitForTimeout(400);
  console.log(await bodyText(page));
  console.log(JSON.stringify(await page.$$eval('button', bs => bs.map(b => `${b.dataset.action || b.id}:${b.innerText.trim().slice(0, 30)}:${b.getBoundingClientRect().width > 0}`))));
  await browser.close();
})();
