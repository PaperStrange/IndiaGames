// Keeper's Frame 0.3.1：Iona 的楔子步骤提示“也可以拖动”。用鼠标与触摸分别把 Wooden wedge 拖到 Worn notch，
// 记录拖动中页面滚动、pointercancel、状态文字，以及放下后是否出现下一步的按钮。
const { startServer, launch, newSession } = require('./lib.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/keepers-frame/0.3.1';
const PORT = 8152;
// 与 route-keepers-frame.cjs 相同的已知路线，到楔子步骤为止
const ROUTE_TO_WEDGE = ['Step closer to the frame', 'Route mark', 'Signal plate', 'West — outer channel', 'Short · short · short', 'Send the signal', 'East · channel', 'Send the signal', 'Short · long · short', 'Send the signal', 'Remember an earlier watch', 'Brace the lamp shade'];

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  const browser = await launch();
  for (const device of ['desktop', 'phonePortrait', 'phoneLandscape']) {
    const touch = device !== 'desktop';
    const { page } = await newSession(browser, { device });
    await page.goto(`http://127.0.0.1:${PORT}/#iona`);
    for (const name of ROUTE_TO_WEDGE) {
      await page.getByRole('button', { name }).first().click();
      await page.waitForTimeout(name === 'Send the signal' || name.startsWith('Remember') ? 1800 : 700);
    }
    const info = await page.evaluate(() => ({
      help: [...document.querySelectorAll('#actions p')].map(node => node.textContent.trim()),
      buttons: [...document.querySelectorAll('#actions button')].map(node => `${node.textContent.trim()} [${node.className}] touch-action=${getComputedStyle(node).touchAction}`),
    }));
    const wedge = page.locator('#actions button', { hasText: 'Wooden wedge' }).first();
    const notch = page.locator('#actions button', { hasText: 'Worn notch' }).first();
    await wedge.scrollIntoViewIfNeeded();
    const from = await wedge.boundingBox(), to = await notch.boundingBox();
    const fx = from.x + from.width / 2, fy = from.y + from.height / 2, tx = to.x + to.width / 2, ty = to.y + to.height / 2;
    await page.evaluate(() => {
      window.__wedge = { pointerCancel: 0, scrollEvents: 0 };
      window.addEventListener('pointercancel', () => { window.__wedge.pointerCancel += 1; }, true);
      window.addEventListener('scroll', () => { window.__wedge.scrollEvents += 1; }, true);
    });
    const scrollBefore = await page.evaluate(() => Math.round(scrollY));
    if (touch) {
      const cdp = await page.context().newCDPSession(page);
      const send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
      await send('touchStart', fx, fy);
      for (let part = 1; part <= 20; part += 1) {
        await send('touchMove', fx + (tx - fx) * part / 20, fy + (ty - fy) * part / 20);
        await page.waitForTimeout(16);
      }
      await send('touchEnd', tx, ty);
    } else {
      await page.mouse.move(fx, fy);
      await page.mouse.down();
      await page.mouse.move(tx, ty, { steps: 20 });
      await page.mouse.up();
    }
    await page.waitForTimeout(1200);
    const result = await page.evaluate(() => ({
      status: document.querySelector('#interaction-status').textContent,
      scrollY: Math.round(scrollY),
      probe: window.__wedge,
      nextButtons: [...document.querySelectorAll('#actions button')].map(node => node.textContent.trim()).slice(0, 6),
    }));
    console.log(device, JSON.stringify({ info, from: `${Math.round(fx)},${Math.round(fy)}`, to: `${Math.round(tx)},${Math.round(ty)}`, scrollBefore, result }, null, 1));
    await page.context().close();
  }
  await browser.close();
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
