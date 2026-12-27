// 四个游戏：怎样从头再来，需要几次输入，重载后状态
const { chromium, open, bodyText } = require('./lib.cjs');
const lang = 'en';
const inputs = page => page.evaluate(() => window.__inputs);
const head = async (page, n = 6) => (await bodyText(page)).split('\n').filter(l => l.trim()).slice(0, n).join(' / ');
(async () => {
  const browser = await chromium.launch();

  // Small Hours：中途按 End & forget（带确认），以及重载
  {
    const { page } = await open(browser, 'small-hours/0.3.1/', lang);
    await page.locator('[data-action="start-solo"]').click();
    await page.locator('[data-action="start-scene"]').click();
    await page.locator('[data-action="example-object"]').click();
    await page.locator('[data-action="contribute"]').click();
    const before = await inputs(page);
    await page.locator('[data-action="end"]').click();
    await page.locator('button', { hasText: 'End & forget' }).last().click();
    await page.waitForTimeout(300);
    console.log('SH mid-run End & forget: inputs used', (await inputs(page)) - before, '| start visible:', await page.locator('[data-action="start-solo"]').isVisible(), '| head:', await head(page, 4));
    await page.locator('[data-action="start-solo"]').click();
    await page.locator('[data-action="start-scene"]').click();
    await page.locator('[data-action="example-object"]').click();
    await page.reload(); await page.waitForTimeout(500);
    console.log('SH after reload mid-run: start visible:', await page.locator('[data-action="start-solo"]').isVisible(), '| localStorage keys:', JSON.stringify(await page.evaluate(() => Object.keys(localStorage))));
  }

  // Vivid：完成 Iona 后的重新开始路径和重载
  {
    const { page } = await open(browser, 'keepers-frame/0.3.1/', lang);
    await page.locator('button').nth(1).click();
    await page.locator('button', { hasText: 'Step closer' }).click();
    await page.locator('button', { hasText: 'Lean left' }).click();
    await page.locator('button', { hasText: 'Read the tucked' }).click();
    await page.locator('button', { hasText: 'Lean right' }).click();
    await page.locator('button', { hasText: 'Read the brass' }).click();
    await page.locator('button', { hasText: 'East —' }).click();
    await page.locator('button', { hasText: 'Short · long · short' }).click();
    await page.locator('button', { hasText: 'Send the signal' }).click();
    await page.waitForTimeout(400);
    console.log('KF finished head:', await head(page, 8));
    console.log('KF localStorage keys:', JSON.stringify(await page.evaluate(() => Object.keys(localStorage))));
    await page.reload(); await page.waitForTimeout(700);
    console.log('KF after reload:', page.url().split('/').pop(), '|', await head(page, 10));
    const before = await inputs(page);
    const dialogs = []; page.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
    await page.locator('#reset').click();
    await page.waitForTimeout(500);
    console.log('KF Forget this story: inputs', (await inputs(page)) - before, 'native dialogs', JSON.stringify(dialogs), '| now:', await head(page, 12));
    console.log('KF buttons now:', JSON.stringify(await page.$$eval('button', bs => bs.filter(b => b.getBoundingClientRect().width).map(b => b.innerText.trim().replace(/\n/g, ' ').slice(0, 30)))));
  }

  // Bell：中途点模式按钮，再重载
  {
    const { page } = await open(browser, 'thirteenth-bell/0.4.0/', lang);
    await page.locator('#startBtn').click();
    await page.locator('.place:not(.known)').nth(0).click();
    await page.locator('.choice').nth(0).click();
    await page.waitForTimeout(300);
    const before = await inputs(page);
    const visits = async () => (await bodyText(page)).match(/(\d+)\s*\n?\s*VISITS/i)?.[1];
    console.log('BELL before mode click: visits', await visits());
    await page.locator('#originalMode').click();
    await page.waitForTimeout(400);
    console.log('BELL click Original mid-run: inputs', (await inputs(page)) - before, '| visits', await visits(), '| startBtn visible:', await page.locator('#startBtn').isVisible(), '| head:', await head(page, 3));
    await page.reload(); await page.waitForTimeout(500);
    console.log('BELL after reload: startBtn visible', await page.locator('#startBtn').isVisible(), '| localStorage', JSON.stringify(await page.evaluate(() => Object.keys(localStorage))), '| sessionStorage', JSON.stringify(await page.evaluate(() => Object.keys(sessionStorage))));
  }

  // Notebook：完成第一页后重载、Restore this page
  {
    const { page } = await open(browser, 'toms-notebook/0.2.1/', lang);
    const rect = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const P = (x, y) => [rect.x + x * rect.w / 840, rect.y + y * rect.h / 520];
    const via = [[80, 260], [300, 220], [420, 150], [540, 220], [750, 260]];
    const [sx, sy] = P(...via[0]); await page.mouse.move(sx, sy); await page.mouse.down();
    for (let i = 1; i < via.length; i++) { const [ax, ay] = P(...via[i - 1]); const [bx, by] = P(...via[i]); for (let k = 1; k <= 12; k++) await page.mouse.move(ax + (bx - ax) * k / 12, ay + (by - ay) * k / 12); }
    await page.mouse.up();
    await page.locator('[data-action="run"]').click();
    await page.waitForTimeout(600);
    console.log('TN solved:', (await page.evaluate(() => document.querySelector('.result').innerText)).replace(/\n/g, ' '));
    console.log('TN buttons after solve:', JSON.stringify(await page.$$eval('button', bs => bs.filter(b => b.getBoundingClientRect().width).map(b => (b.disabled ? '(x)' : '') + b.innerText.trim().replace(/\n/g, ' ').slice(0, 30)))));
    await page.reload(); await page.waitForTimeout(600);
    console.log('TN after reload (save box default):', await page.evaluate(() => document.querySelector('#nib').innerText), '| save checked', await page.locator('#save').isChecked());
    // 在页面上画一笔后点 Restore this page
    const r2 = await page.evaluate(() => { const r = document.querySelector('#ink').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    await page.mouse.move(r2.x + 100, r2.y + 100); await page.mouse.down(); await page.mouse.move(r2.x + 200, r2.y + 140, { steps: 5 }); await page.mouse.up();
    await page.waitForTimeout(200);
    const before = await inputs(page);
    await page.locator('[data-action="reset"]').click();
    await page.waitForTimeout(300);
    console.log('TN Restore this page: inputs', (await inputs(page)) - before, '| marks', (await bodyText(page)).match(/\d+ marks/)?.[0], '| nib', await page.evaluate(() => document.querySelector('#nib').innerText));
  }
  await browser.close();
})();
