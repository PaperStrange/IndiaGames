// 补充测量（模拟 390×844 触摸手机）：
// 1. Keeper's Frame：再点一次已选中的 Worktable 能否取消选择（键盘用 Escape 取消）；减少动态时 #motion 的默认值。
// 2. The Thirteenth Bell：语言选择框 title 提示的文字是否在页面上另有可见的出处。
// 3. Tom's Notebook：第 1 页与第 3 页的按钮列表（键盘 d/e 切换工具、Enter 测试，触摸是否有对应按钮）。
// 4. Keeper's Frame：桌面帧间隔超过 50 ms 的时刻与当时的动作。
const { startServer, launch, newSession } = require('./lib.cjs');

const BUILDS = '/home/user/IndiaGames/.scratch/main-builds/development';

async function keepersFrame(browser) {
  const server = await startServer(`${BUILDS}/keepers-frame/0.3.1`, 8152);
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const { page, context } = await newSession(browser, { device: 'phonePortrait', reducedMotion });
    await page.goto('http://127.0.0.1:8152/#mara');
    await page.waitForTimeout(800);
    console.log('KF', reducedMotion, 'motion checkbox', await page.locator('#motion').isChecked(), 'hint', await page.locator('#motion-hint').textContent());
    if (reducedMotion === 'reduce') { await context.close(); continue; }
    for (const action of ['look', 'timetable', 'postcard', 'sketches', 'align-plus', 'align-plus', 'align-plus', 'reveal']) {
      const target = action === 'look' ? page.locator('#actions button').first() : page.locator(`#actions [data-action="${action}"]`);
      await target.tap();
      await page.waitForTimeout(400);
    }
    const pressed = () => page.locator('#actions [data-action="select-table"]').getAttribute('aria-pressed');
    const before = await pressed();
    await page.locator('#actions [data-action="select-table"]').tap();
    await page.waitForTimeout(300);
    const afterRetap = await pressed();
    console.log('KF worktable aria-pressed: on arrival', before, 'after tapping it again', afterRetap, 'status', JSON.stringify(await page.locator('#interaction-status').textContent()));
    await context.close();
  }
  // 桌面帧间隔：记录每个超过 50 ms 的间隔及其时间
  const { page, context } = await newSession(browser, { device: 'desktop' });
  await page.goto('http://127.0.0.1:8152/');
  await page.evaluate(() => { window.__touchAudit.sampling = true; });
  const marks = [];
  const mark = async label => marks.push({ label, t: await page.evaluate(() => performance.now()) });
  await page.waitForTimeout(1000);
  await mark('tap Iona card');
  await page.locator('#story-cards button, #story-cards a').first().click();
  await page.waitForTimeout(2500);
  await mark('step closer');
  await page.locator('#actions button').first().click();
  await page.waitForTimeout(2500);
  await mark('end');
  const gaps = await page.evaluate(() => {
    const times = window.__touchAudit.frameTimes;
    return times.slice(1).map((time, index) => ({ t: Math.round(times[index]), gap: Math.round((time - times[index]) * 10) / 10 })).filter(item => item.gap > 50);
  });
  console.log('KF desktop marks', JSON.stringify(marks.map(item => ({ ...item, t: Math.round(item.t) }))), 'gaps>50ms', JSON.stringify(gaps));
  await context.close();
  server.kill();
}

async function thirteenthBell(browser) {
  const server = await startServer(`${BUILDS}/thirteenth-bell/0.4.0`, 8153);
  const { page, context } = await newSession(browser, { device: 'phonePortrait' });
  await page.goto('http://127.0.0.1:8153/?mode=contrast');
  const title = await page.locator('select.locale-choice').getAttribute('title');
  const visibleElsewhere = await page.evaluate(text => [...document.querySelectorAll('body *')].some(node => node.children.length === 0 && node.checkVisibility() && node.textContent.includes(text)), title);
  console.log('Bell select title', JSON.stringify(title), 'same text visible on the page:', visibleElsewhere);
  await page.locator('#startBtn').tap();
  await page.waitForTimeout(800);
  const visibleOnMap = await page.evaluate(text => [...document.querySelectorAll('body *')].some(node => node.children.length === 0 && node.checkVisibility() && node.textContent.includes(text)), title);
  console.log('Bell same text visible on the town map:', visibleOnMap, 'select visible on map:', await page.locator('select.locale-choice').isVisible());
  await context.close();
  server.kill();
}

async function tomsNotebook(browser) {
  const server = await startServer(`${BUILDS}/toms-notebook/0.2.1`, 8154);
  const { page, context } = await newSession(browser, { device: 'phonePortrait' });
  await page.goto('http://127.0.0.1:8154/');
  const buttons = () => page.locator('button').evaluateAll(nodes => nodes.filter(node => node.checkVisibility()).map(node => `${node.textContent.replace(/\s+/g, ' ').trim()}${node.getAttribute('aria-pressed') ? ' pressed=' + node.getAttribute('aria-pressed') : ''}${node.disabled ? ' [disabled]' : ''}`));
  console.log('Notebook folio 1 buttons', JSON.stringify(await buttons()));
  console.log('Notebook keyboard summary', JSON.stringify(await page.locator('#keyboard-summary').textContent()));
  await context.close();
  server.kill();
}

async function main() {
  const browser = await launch();
  await keepersFrame(browser);
  await thirteenthBell(browser);
  await tomsNotebook(browser);
  await browser.close();
}

main().catch(error => { console.error(error); process.exit(1); });
