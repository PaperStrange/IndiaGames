// Vivid 的忘记确认、Bell 的重载与模式切换、Notebook 的重载与 Restore this page
const { chromium, open, bodyText } = require('./lib.cjs');
const lang = 'en';
const inputs = page => page.evaluate(() => window.__inputs);
const head = async (page, n = 6) => (await bodyText(page)).split('\n').filter(l => l.trim()).slice(0, n).join(' / ');
(async () => {
  const browser = await chromium.launch();
  {
    const { page } = await open(browser, 'keepers-frame/0.3.1/', lang);
    await page.locator('button').nth(1).click();
    for (const t of ['Step closer', 'Lean left', 'Read the tucked', 'Lean right', 'Read the brass', 'East —', 'Short · long · short', 'Send the signal']) await page.locator('button', { hasText: t }).click();
    await page.waitForTimeout(300);
    const before = await inputs(page);
    await page.locator('#reset').click();
    await page.waitForTimeout(300);
    console.log('KF after first click on Forget: buttons', JSON.stringify(await page.$$eval('button', bs => bs.filter(b => b.getBoundingClientRect().width).map(b => b.innerText.trim().replace(/\n/g, ' ').slice(0, 34)))));
    await page.locator('button', { hasText: 'Confirm: forget' }).click();
    await page.waitForTimeout(500);
    console.log('KF after confirm: inputs since finish', (await inputs(page)) - before, '| head', await head(page, 14));
    console.log('KF localStorage keys now', JSON.stringify(await page.evaluate(() => Object.keys(localStorage))));
    console.log('KF buttons', JSON.stringify(await page.$$eval('button', bs => bs.filter(b => b.getBoundingClientRect().width).map(b => b.innerText.trim().replace(/\n/g, ' ').slice(0, 34)))));
  }
  {
    const { page } = await open(browser, 'thirteenth-bell/0.4.0/', lang);
    await page.locator('#startBtn').click();
    await page.locator('.place:not(.known)').nth(0).click();
    await page.locator('.choice').nth(0).click();
    await page.waitForTimeout(300);
    const visits = async () => (await bodyText(page)).match(/(\d+)\s*\n?\s*VISITS/i)?.[1];
    console.log('BELL mid-run visits', await visits(), '| contrast button enabled', await page.locator('#contrastMode').isEnabled());
    const before = await inputs(page);
    await page.locator('#contrastMode').click();
    await page.waitForTimeout(500);
    console.log('BELL click Contrast mid-run: inputs', (await inputs(page)) - before, '| url', page.url().split('/').pop(), '| visits', await visits(), '| startBtn visible', await page.locator('#startBtn').isVisible());
    await page.goto('http://127.0.0.1:8131/development/thirteenth-bell/0.4.0/?lang=en'); await page.waitForTimeout(500);
    console.log('BELL fresh load: startBtn visible', await page.locator('#startBtn').isVisible(), '| localStorage', JSON.stringify(await page.evaluate(() => Object.keys(localStorage))), '| sessionStorage', JSON.stringify(await page.evaluate(() => Object.keys(sessionStorage))));
  }
  {
    const { page } = await open(browser, 'toms-notebook/0.2.1/', lang);
    const r2 = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    await page.mouse.move(r2.x + 100, r2.y + 100); await page.mouse.down(); await page.mouse.move(r2.x + 200, r2.y + 140, { steps: 5 }); await page.mouse.up();
    await page.waitForTimeout(200);
    console.log('TN marks after one stroke', (await bodyText(page)).match(/\d+ marks?/)?.[0], '| save box checked', await page.locator('#save').isChecked());
    await page.reload(); await page.waitForTimeout(600);
    console.log('TN after reload (save unchecked):', (await bodyText(page)).match(/\d+ marks?/)?.[0], '| nib', await page.evaluate(() => document.querySelector('#nib').innerText));
    await page.evaluate(() => { window.__inputs = 0; for (const t of ['keydown', 'pointerdown']) addEventListener(t, () => window.__inputs++, true); });
    const r3 = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y }; });
    await page.mouse.move(r3.x + 100, r3.y + 100); await page.mouse.down(); await page.mouse.move(r3.x + 200, r3.y + 140, { steps: 5 }); await page.mouse.up();
    const before = await inputs(page);
    await page.locator('[data-action="reset"]').click();
    await page.waitForTimeout(300);
    console.log('TN Restore this page: inputs', (await inputs(page)) - before, '| marks', (await bodyText(page)).match(/\d+ marks?/)?.[0], '| result text', await page.evaluate(() => document.querySelector('.result').innerText.replace(/\n/g, ' ')));
  }
  await browser.close();
})();
