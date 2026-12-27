const { open, snap } = require('./lib.cjs');
(async () => {
  const g = process.argv[2];
  const { browser, page, logs } = await open(g);
  const s = await snap(page);
  console.log(JSON.stringify(s, null, 1));
  const a = await page.evaluate(() => ({ ...window.__audit, muts: window.__audit.muts.length, log: window.__audit.log.length }));
  console.log('audit idle', JSON.stringify(a), 'anims', await page.evaluate(() => document.getAnimations().length));
  console.log(logs);
  await browser.close();
})();
