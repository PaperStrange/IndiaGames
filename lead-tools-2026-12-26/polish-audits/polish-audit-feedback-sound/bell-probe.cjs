const { open, snap, measure, idleProbe } = require('./lib.cjs');
(async () => {
  const { browser, page, logs } = await open('thirteenth-bell');
  const T = (n) => page.getByText(n, { exact: false }).first();
  console.log('idle title', JSON.stringify(await idleProbe(page, 3000)));
  await T('Begin Original run').click(); await page.waitForTimeout(800);
  console.log('idle play', JSON.stringify(await idleProbe(page, 3000)));
  const dump = () => page.evaluate(() => { const g = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 250) : null; }; return { ids: [...document.querySelectorAll('[id]')].map((e) => e.id).slice(0, 80), main: document.body.innerText.length }; });
  console.log(JSON.stringify(await dump()));
  await browser.close();
})();
