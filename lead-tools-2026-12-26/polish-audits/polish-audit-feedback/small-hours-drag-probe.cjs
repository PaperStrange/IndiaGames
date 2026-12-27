// Small Hours 0.3.1：检查拖动 B 的位置、可见区域，以及鼠标和触摸拖动是否改变排列。
const { startServer, openPage } = require('./harness.cjs');

const BUILD_ROOT = '/home/user/IndiaGames/.scratch/main-builds/development/small-hours/0.3.1';
const PORT = 8141;

async function reachAssemble(page) {
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await page.locator('[data-action="start-pair"]').click();
  await page.locator('[data-action="start-scene"]').click();
  await page.locator('#object-name').fill('a paper kite');
  await page.locator('[data-action="contribute"]').click();
  await page.locator('[data-action="ready-build-b"]').click();
  await page.locator('[data-action="example-object"]').click();
  await page.locator('[data-action="contribute"]').click();
}

// 报告关键元素相对 1280×800 视口的位置
const layout = page => page.evaluate(() => {
  const box = selector => {
    const node = document.querySelector(selector);
    if (!node) return null;
    const r = node.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), scrollY: Math.round(window.scrollY) };
  };
  return {
    stage: box('.workshop-layout svg') ?? box('.workshop-layout > div'),
    token: box('#moving-object'), spotBeside: box('.drop-spot[data-position="beside"]'),
    testButton: box('[data-action="test-invention"]'), result: box('#invention-result'),
    traveler: box('.stage-traveler'), viewportHeight: window.innerHeight,
  };
});

async function main() {
  const server = await startServer(BUILD_ROOT, PORT);
  for (const variant of ['mouse', 'touch']) {
    const session = await openPage({ hasTouch: variant === 'touch' });
    const { page } = session;
    await reachAssemble(page);
    console.log(variant, 'layout after the workshop renders', JSON.stringify(await layout(page)));
    await page.locator('#moving-object').scrollIntoViewIfNeeded();
    const from = await page.locator('#moving-object').boundingBox();
    const to = await page.locator('.drop-spot[data-position="beside"]').boundingBox();
    const fx = from.x + from.width / 2, fy = from.y + from.height / 2;
    const tx = to.x + to.width / 2, ty = to.y + to.height / 2;
    const before = await page.locator('#invention-title').textContent();
    if (variant === 'mouse') {
      await page.mouse.move(fx, fy);
      await page.mouse.down();
      await page.mouse.move(tx, ty, { steps: 12 });
      await page.mouse.up();
    } else {
      // CDP 触摸事件：按下、分步移动、抬起
      const cdp = await page.context().newCDPSession(page);
      const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await touch('touchStart', fx, fy);
      for (let i = 1; i <= 12; i += 1) {
        await touch('touchMove', fx + (tx - fx) * i / 12, fy + (ty - fy) * i / 12);
        await page.waitForTimeout(16);
      }
      await touch('touchEnd', tx, ty);
    }
    await page.waitForTimeout(400);
    const after = await page.locator('#invention-title').textContent();
    console.log(variant, 'title before', JSON.stringify(before), 'after drag', JSON.stringify(after));
    await page.locator('[data-action="test-invention"]').click();
    await page.waitForTimeout(100);
    console.log(variant, 'layout just after test', JSON.stringify(await layout(page)));
    await session.browser.close();
  }
  server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
