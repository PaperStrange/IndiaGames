// Tom's Notebook：自然的错误尝试（直线穿过墨点），记录文字与恢复路径；参数 2 为 early 时先点一次放水
const { chromium, open, bodyText } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const early = process.argv[3] === 'early';
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'toms-notebook/0.2.1/', lang);
  const rect = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const P = (x, y) => [rect.x + x * rect.w / 840, rect.y + y * rect.h / 520];
  const status = () => page.evaluate(() => [document.querySelector('#task').innerText, document.querySelector('.result').innerText, document.querySelector('#nib').innerText, [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width).map(b => (b.disabled ? '(x)' : '') + b.innerText.trim().replace(/\n/g, ' ')).join(' | ')].join('\n'));
  const release = page.locator('[data-action="test"], [data-action="release"]').first();
  const acts = await page.$$eval('button[data-action]', bs => bs.map(b => b.dataset.action + ':' + b.innerText.trim()));
  console.log('ACTIONS', acts.join(' | '));
  console.log('A) before any mark:\n' + await status());
  if (early) {
    await page.locator('button', { hasText: /Release water/ }).click();
    await page.waitForTimeout(400);
    console.log('B) release with no line:\n' + await status());
  }
  const [sx, sy] = P(80, 260); const [ex] = P(750, 260);
  await page.mouse.move(sx, sy); await page.mouse.down();
  for (let k = 1; k <= 30; k++) await page.mouse.move(sx + (ex - sx) * k / 30, sy);
  await page.mouse.up();
  await page.waitForTimeout(300);
  console.log('C) after straight line:\n' + await status());
  await page.locator('button[data-action]').filter({ hasText: /Release water|水を流す/ }).first().click();
  await page.waitForTimeout(600);
  console.log('D) release straight line:\n' + await status());
  console.log('ERRORS', log.errors);
  await browser.close();
})();
