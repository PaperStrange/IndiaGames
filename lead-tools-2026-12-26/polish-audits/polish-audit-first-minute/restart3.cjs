// Bell 重载后的状态，Notebook 的重载与 Restore this page
const { chromium, open, bodyText } = require('./lib.cjs');
const lang = 'en';
const inputs = page => page.evaluate(() => window.__inputs);
(async () => {
  const browser = await chromium.launch();
  {
    const { page } = await open(browser, 'thirteenth-bell/0.4.0/', lang);
    await page.locator('#startBtn').click();
    await page.locator('.place:not(.known)').nth(0).click();
    await page.locator('.choice').nth(0).click();
    await page.waitForTimeout(300);
    const visits = async () => (await bodyText(page)).match(/(\d+)\s*\n?\s*VISITS/i)?.[1];
    console.log('BELL mid-run visits', await visits(), '| mode buttons enabled', await page.locator('#contrastMode').isEnabled(), await page.locator('#originalMode').isEnabled());
    await page.reload(); await page.waitForTimeout(500);
    console.log('BELL after reload: startBtn visible', await page.locator('#startBtn').isVisible(), '| visits', await visits(), '| localStorage', JSON.stringify(await page.evaluate(() => Object.keys(localStorage))), '| sessionStorage', JSON.stringify(await page.evaluate(() => Object.keys(sessionStorage))));
  }
  {
    const { page } = await open(browser, 'toms-notebook/0.2.1/', lang);
    const r2 = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y }; });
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
