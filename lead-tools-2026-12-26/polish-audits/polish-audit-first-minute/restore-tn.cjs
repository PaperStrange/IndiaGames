// Tom's Notebook：Restore this page 与 Forget 是否使用原生确认框，确认后的效果
const { chromium, open } = require('./lib.cjs');
(async () => {
  const browser = await chromium.launch();
  const { page } = await open(browser, 'toms-notebook/0.2.1/', 'en');
  const dialogs = [];
  page.on('dialog', async d => { dialogs.push(d.type() + ': ' + d.message()); await d.accept(); });
  const snap = async l => console.log(l, JSON.stringify(await page.evaluate(() => ({ marks: document.body.innerText.match(/\d+ marks?/)?.[0], result: document.querySelector('.result').innerText.replace(/\n/g, ' '), nib: document.querySelector('#nib').innerText }))));
  const r = await page.evaluate(() => { const b = document.querySelector('#ink').getBoundingClientRect(); return { x: b.x, y: b.y }; });
  await page.mouse.move(r.x + 100, r.y + 100); await page.mouse.down(); await page.mouse.move(r.x + 200, r.y + 140, { steps: 5 }); await page.mouse.up();
  await page.waitForTimeout(200);
  await snap('after stroke');
  await page.locator('[data-action="reset"]').click();
  await page.waitForTimeout(400);
  await snap('after Restore (dialog accepted)');
  console.log('dialogs', JSON.stringify(dialogs));
  await browser.close();
})();
