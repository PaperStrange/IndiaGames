// 补充测量（模拟 390×844 触摸手机）：
// 1. The Thirteenth Bell：语言选择框 title 提示的文字是否在页面上另有可见的出处。
// 2. Tom's Notebook：第 1 页的按钮列表（键盘 d/e 切换工具、Enter 测试，触摸是否有对应按钮）与键盘说明文字。
const { startServer, launch, newSession } = require('./lib.cjs');

const BUILDS = '/home/user/IndiaGames/.scratch/main-builds/development';
const textVisible = (page, text) => page.evaluate(value => [...document.querySelectorAll('body *')].some(node => node.children.length === 0 && node.checkVisibility() && node.textContent.includes(value)), text);

async function thirteenthBell(browser) {
  const server = await startServer(`${BUILDS}/thirteenth-bell/0.4.0`, 8153);
  const { page, context } = await newSession(browser, { device: 'phonePortrait' });
  await page.goto('http://127.0.0.1:8153/?mode=contrast');
  const selects = page.locator('select.locale-choice');
  const title = await selects.first().getAttribute('title');
  console.log('Bell selects', await selects.count(), 'visible', JSON.stringify(await selects.evaluateAll(nodes => nodes.map(node => node.checkVisibility()))), 'title', JSON.stringify(title), 'same text visible on the opening screen:', await textVisible(page, title));
  await page.locator('#startBtn').tap();
  await page.waitForTimeout(800);
  console.log('Bell on the town map: select visible', JSON.stringify(await selects.evaluateAll(nodes => nodes.map(node => node.checkVisibility()))), 'same text visible:', await textVisible(page, title));
  await context.close();
  server.kill();
}

async function tomsNotebook(browser) {
  const server = await startServer(`${BUILDS}/toms-notebook/0.2.1`, 8154);
  const { page, context } = await newSession(browser, { device: 'phonePortrait' });
  await page.goto('http://127.0.0.1:8154/');
  const buttons = await page.locator('button').evaluateAll(nodes => nodes.filter(node => node.checkVisibility()).map(node => `${node.textContent.replace(/\s+/g, ' ').trim()}${node.getAttribute('aria-pressed') ? ' pressed=' + node.getAttribute('aria-pressed') : ''}${node.disabled ? ' [disabled]' : ''}`));
  console.log('Notebook folio 1 buttons', JSON.stringify(buttons));
  console.log('Notebook keyboard summary', JSON.stringify(await page.locator('#keyboard-summary').textContent()));
  await context.close();
  server.kill();
}

async function main() {
  const browser = await launch();
  await thirteenthBell(browser);
  await tomsNotebook(browser);
  await browser.close();
}

main().catch(error => { console.error(error); process.exit(1); });
