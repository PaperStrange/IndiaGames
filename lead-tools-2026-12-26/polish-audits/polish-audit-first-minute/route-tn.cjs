// Tom's Notebook：用真实鼠标画第一页的水线，记录文字差异、输入数和耗时
const { chromium, open, mutationsSince, bodyText, words } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const touch = process.argv[3] === 'touch';
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'toms-notebook/0.2.1/', lang);
  const rect = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const P = (x, y) => [rect.x + x * rect.w / 840, rect.y + y * rect.h / 520];
  let prev = (await bodyText(page)).split('\n');
  const step = async (label, fn) => {
    const before = await page.evaluate(() => performance.now());
    await fn();
    await page.waitForTimeout(500);
    const m = await mutationsSince(page, before);
    const txt = await bodyText(page);
    const lines = txt.split('\n');
    const added = lines.filter(l => l.trim() && !prev.includes(l));
    const removed = prev.filter(l => l.trim() && !lines.includes(l));
    console.log(`\n--- ${label} | inputs=${m.inputs} firstChange=${m.first === null ? 'none' : (m.first / 1000).toFixed(2) + 's'} latency=${m.first === null ? '-' : (m.first - before).toFixed(0) + 'ms'} words=${words(txt, lang)}`);
    console.log('ADDED:', added.join(' // '));
    console.log('REMOVED:', removed.join(' // '));
    prev = lines;
  };
  const via = [[80, 260], [300, 220], [420, 150], [540, 220], [750, 260]];
  await step('draw line start->seed around blot', async () => {
    const [sx, sy] = P(...via[0]);
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    for (let i = 1; i < via.length; i++) {
      const [ax, ay] = P(...via[i - 1]); const [bx, by] = P(...via[i]);
      for (let k = 1; k <= 12; k++) await page.mouse.move(ax + (bx - ax) * k / 12, ay + (by - ay) * k / 12);
    }
    await page.mouse.up();
  });
  await step('release water', () => page.locator('button').filter({ hasText: /Release water|水を流す|释放水流|放水|让水流动/ }).first().click().catch(async () => { const bs = await page.$$('button'); console.log('buttons', await Promise.all(bs.map(b => b.innerText()))); }));
  console.log('FINAL TEXT:\n' + (await bodyText(page)));
  console.log('ERRORS', log.errors);
  await browser.close();
})();
