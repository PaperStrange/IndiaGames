// Tom's Notebook：状态文字变长后画布是否移动，移动多少 CSS px
const { chromium, open } = require('./lib.cjs');
(async () => {
  const browser = await chromium.launch();
  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const { page, ctx } = await open(browser, 'toms-notebook/0.2.1/', lang);
    const top = () => page.evaluate(() => document.querySelector('#ink').getBoundingClientRect().top);
    const t0 = await top();
    await page.locator('[data-action="run"]').click();
    await page.waitForTimeout(400);
    const t1 = await top();
    const msg = await page.evaluate(() => document.querySelector('.result').innerText.replace(/\n/g, ' '));
    console.log(lang, 'canvas top before', t0.toFixed(1), 'after empty release', t1.toFixed(1), 'shift', (t1 - t0).toFixed(1), '|', msg);
    await ctx.close();
  }
  await browser.close();
})();
