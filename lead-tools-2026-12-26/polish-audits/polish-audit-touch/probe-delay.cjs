// 长于 1 秒的动画是否推迟下一个输入：在触发动画的那一下之后立即开始计时，测下一个控件变为可见、可用且在其中心点可被点中所需的毫秒数。
// 三处：Small Hours 测试发明（invention-journey 1800 ms）、The Thirteenth Bell 第二个黎明确认（minaCrossing 1100 ms）、
// Tom's Notebook 第一页放水成功（flow 1800 ms 无限循环）。桌面 1280×800，鼠标；两种 reducedMotion 设置各一次。
const { startServer, launch, newSession } = require('./lib.cjs');

const BUILDS = '/home/user/IndiaGames/.scratch/main-builds/development';
const POLL_MS = 20;

// 从 t0 起轮询，直到 selector 的第一个元素可见、可用且中心点命中它自身
async function timeUntilUsable(page, selector, t0) {
  for (;;) {
    const ready = await page.evaluate(css => {
      const node = [...document.querySelectorAll(css)].find(item => item.checkVisibility());
      if (!node || node.disabled) return false;
      const rect = node.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) node.scrollIntoView({ block: 'center' });
      const box = node.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return Boolean(top && (top === node || node.contains(top)));
    }, selector);
    if (ready) return Date.now() - t0;
    if (Date.now() - t0 > 15000) return 'not usable within 15000 ms';
    await page.waitForTimeout(POLL_MS);
  }
}

const animationsNow = page => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running').map(animation => `${animation.animationName ?? animation.transitionProperty} ${animation.effect.getTiming().duration}ms`));

async function smallHours(browser, reducedMotion) {
  const { page, context } = await newSession(browser, { device: 'desktop', reducedMotion });
  await page.goto('http://127.0.0.1:8151/');
  await page.locator('[data-action="start-pair"]').click();
  await page.locator('[data-action="start-scene"]').click();
  await page.locator('#object-name').fill('a paper kite');
  await page.locator('[data-action="contribute"]').click();
  await page.locator('[data-action="ready-build-b"]').click();
  await page.locator('[data-action="example-object"]').click();
  await page.locator('[data-action="contribute"]').click();
  await page.locator('.drop-spot[data-position="beside"]').click();
  const t0 = Date.now();
  await page.locator('[data-action="test-invention"]').click();
  const running = await animationsNow(page);
  const result = { running, sealUsableMs: await timeUntilUsable(page, '[data-action="seal-invention"]', t0) };
  await context.close();
  return result;
}

async function thirteenthBell(browser, reducedMotion) {
  const { page, context } = await newSession(browser, { device: 'desktop', reducedMotion });
  await page.goto('http://127.0.0.1:8153/?mode=contrast');
  const choice = name => page.locator('#choices').getByRole('button', { name }).first().click();
  const place = name => page.locator('#mapPlaces').getByRole('button', { name }).first().click();
  await page.locator('#startBtn').click();
  await page.locator('#followMina').click();
  await choice('Help Mina sort the crate');
  await page.locator('#continueBtn').click();
  await page.locator('#batchContinue').click();
  await place('North Gate');
  await choice('Wait beside the traveler');
  await page.locator('#continueBtn').click();
  await page.locator('#batchContinue').click();
  await place('Glassworks');
  await choice('Release the ember moth');
  await page.locator('#continueBtn').click();
  await page.locator('#batchContinue').click();
  await page.locator('#bondOptions button').first().click();
  await page.locator('#objectOptions button').first().click();
  await page.locator('#wakeBtn').click();
  await page.locator('#followMina').click();
  await choice('Prepare the side passage');
  const t0 = Date.now();
  await page.locator('#continueBtn').click();
  const running = await animationsNow(page);
  const result = { running, continueUsableMs: await timeUntilUsable(page, '#batchContinue', t0) };
  await page.waitForTimeout(300);
  result.runningAt300ms = await animationsNow(page);
  await context.close();
  return result;
}

async function tomsNotebook(browser, reducedMotion) {
  const { page, context } = await newSession(browser, { device: 'desktop', reducedMotion });
  await page.goto('http://127.0.0.1:8154/');
  const canvas = page.locator('canvas#ink');
  const box = await canvas.boundingBox();
  const at = (x, y) => [box.x + x * box.width / 840, box.y + y * box.height / 520];
  await page.mouse.move(...at(80, 260));
  await page.mouse.down();
  for (const [x, y] of [[80, 110], [750, 110], [750, 260]]) await page.mouse.move(...at(x, y), { steps: 15 });
  await page.mouse.up();
  const t0 = Date.now();
  await page.getByRole('button', { name: 'Release water' }).click();
  const running = await animationsNow(page);
  // 翻页按钮按名称查找
  const turnUsableMs = await (async () => {
    for (;;) {
      const button = page.getByRole('button', { name: 'Turn the page' });
      if (await button.count() && await button.first().isEnabled() && await button.first().isVisible()) return Date.now() - t0;
      if (Date.now() - t0 > 15000) return 'not usable within 15000 ms';
      await page.waitForTimeout(POLL_MS);
    }
  })();
  await page.waitForTimeout(4000);
  const result = { running, turnUsableMs, runningAfter4s: await animationsNow(page) };
  await context.close();
  return result;
}

async function main() {
  const servers = [
    await startServer(`${BUILDS}/small-hours/0.3.1`, 8151),
    await startServer(`${BUILDS}/thirteenth-bell/0.4.0`, 8153),
    await startServer(`${BUILDS}/toms-notebook/0.2.1`, 8154),
  ];
  const browser = await launch();
  for (const reducedMotion of ['no-preference', 'reduce']) {
    console.log(reducedMotion, 'small-hours', JSON.stringify(await smallHours(browser, reducedMotion)));
    console.log(reducedMotion, 'thirteenth-bell', JSON.stringify(await thirteenthBell(browser, reducedMotion)));
    console.log(reducedMotion, 'toms-notebook', JSON.stringify(await tomsNotebook(browser, reducedMotion)));
  }
  await browser.close();
  for (const server of servers) server.kill();
}

main().catch(error => { console.error(error); process.exit(1); });
