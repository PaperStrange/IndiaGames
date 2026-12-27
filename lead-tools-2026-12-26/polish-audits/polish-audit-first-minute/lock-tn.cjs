// Tom's Notebook：没画线就点放水后，画布多久能再画，以及哪些操作能恢复
const { chromium, open } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'toms-notebook/0.2.1/', lang);
  const rect = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const P = (x, y) => [rect.x + x * rect.w / 840, rect.y + y * rect.h / 520];
  const state = async () => page.evaluate(() => ({ nib: document.querySelector('#nib').innerText, marks: (document.body.innerText.match(/\d+ (marks|mark)/) || [''])[0], busy: document.querySelector('#ink').getAttribute('aria-busy'), cls: document.querySelector('#app').className, canvasCls: document.querySelector('#ink').className, pe: getComputedStyle(document.querySelector('#ink')).pointerEvents }));
  const drag = async (a, b) => { const [ax, ay] = P(...a); const [bx, by] = P(...b); await page.mouse.move(ax, ay); await page.mouse.down(); for (let k = 1; k <= 10; k++) await page.mouse.move(ax + (bx - ax) * k / 10, ay + (by - ay) * k / 10); await page.mouse.up(); await page.waitForTimeout(250); };
  console.log('start', JSON.stringify(await state()));
  await page.locator('[data-action="run"]').click();
  await page.waitForTimeout(300);
  console.log('after early release', JSON.stringify(await state()));
  const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + (e.className.baseVal ?? e.className) : null; }, P(80, 260));
  console.log('element at drop point:', hit);
  for (const wait of [1500, 4000]) {
    await page.waitForTimeout(wait);
    await drag([80, 260], [300, 260]);
    console.log(`drag after +${wait}ms`, JSON.stringify(await state()));
  }
  console.log('ERRORS', log.errors);
  await browser.close();
})();
