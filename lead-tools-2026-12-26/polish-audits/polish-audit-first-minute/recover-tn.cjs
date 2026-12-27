// Tom's Notebook：直线穿过墨点（自然的错误），用 Undo 恢复并完成，统计输入数；三种语言
const { chromium, open } = require('./lib.cjs');
(async () => {
  const browser = await chromium.launch();
  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const { page, ctx } = await open(browser, 'toms-notebook/0.2.1/', lang);
    const drag = async pts => {
      await page.locator('#ink').scrollIntoViewIfNeeded();
      const rect = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
      const P = (x, y) => [rect.x + x * rect.w / 840, rect.y + y * rect.h / 520];
      const [sx, sy] = P(...pts[0]); await page.mouse.move(sx, sy); await page.mouse.down();
      for (let i = 1; i < pts.length; i++) { const [ax, ay] = P(...pts[i - 1]); const [bx, by] = P(...pts[i]); for (let k = 1; k <= 12; k++) await page.mouse.move(ax + (bx - ax) * k / 12, ay + (by - ay) * k / 12); }
      await page.mouse.up(); await page.waitForTimeout(150);
    };
    const res = () => page.evaluate(() => document.querySelector('.result').innerText.replace(/\n/g, ' '));
    await drag([[80, 260], [750, 260]]);
    await page.locator('[data-action="run"]').click(); await page.waitForTimeout(500);
    console.log(lang, 'wrong turn message:', await res(), '| inputs', await page.evaluate(() => window.__inputs));
    await page.locator('[data-action="undo"]').click(); await page.waitForTimeout(200);
    console.log(lang, 'after undo:', await res(), '| inputs', await page.evaluate(() => window.__inputs));
    await drag([[80, 260], [300, 220], [420, 150], [540, 220], [750, 260]]);
    await page.locator('[data-action="run"]').click(); await page.waitForTimeout(600);
    console.log(lang, 'solved:', await res(), '| total inputs', await page.evaluate(() => window.__inputs));
    await ctx.close();
  }
  await browser.close();
})();
