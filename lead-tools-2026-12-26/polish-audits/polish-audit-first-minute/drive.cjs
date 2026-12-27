// 冷玩探索工具：按命令行给出的动作依次操作页面，每一步之后输出可见文字和控件
// 用法：node drive.cjs <port> <desktop|phone> <en|ja|zh-Hans> <query> <action>...
// 动作：click:<按钮文字>  text:<文字>  css:<选择器>  key:<键名>  type:<文字>  fill:<选择器>=<文字>  select:<选择器>=<值>
//       xy:<x>,<y>  drag:<x1>,<y1>,<x2>,<y2>,...  wait:<毫秒>  eval:<表达式>  reload:
//       full:（之后输出控件位置）  quiet:（之后只输出 eval 结果）  loud:（恢复输出）
const { chromium, openPage, readScreen, inputStats } = require('./audit-lib.cjs');

const [port, viewportName, lang, query, ...actions] = process.argv.slice(2);

async function act(page, action, isTouch) {
  const at = action.indexOf(':');
  const kind = action.slice(0, at);
  const arg = action.slice(at + 1);
  const press = (locator) => (isTouch ? locator.tap() : locator.click());
  if (kind === 'click') return press(page.getByRole('button', { name: arg, exact: false }).first());
  if (kind === 'text') return press(page.getByText(arg, { exact: false }).first());
  if (kind === 'css') return press(page.locator(arg).first());
  if (kind === 'key') return page.keyboard.press(arg);
  if (kind === 'type') return page.keyboard.type(arg);
  if (kind === 'fill') { const eq = arg.indexOf('='); return page.locator(arg.slice(0, eq)).first().fill(arg.slice(eq + 1)); }
  if (kind === 'select') { const eq = arg.indexOf('='); return page.locator(arg.slice(0, eq)).first().selectOption(arg.slice(eq + 1)); }
  if (kind === 'xy') { const [x, y] = arg.split(',').map(Number); return isTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y); }
  if (kind === 'drag') {
    // 用鼠标沿给出的各点画一条连续的线
    const n = arg.split(',').map(Number);
    await page.mouse.move(n[0], n[1]);
    await page.mouse.down();
    for (let i = 2; i < n.length; i += 2) await page.mouse.move(n[i], n[i + 1], { steps: 12 });
    return page.mouse.up();
  }
  if (kind === 'wait') return page.waitForTimeout(Number(arg));
  if (kind === 'reload') return page.reload({ waitUntil: 'load' });
  if (kind === 'eval') { console.log('eval =>', JSON.stringify(await page.evaluate(arg))); return undefined; }
  throw new Error(`unknown action ${action}`);
}

(async () => {
  const browser = await chromium.launch();
  const { page, issues } = await openPage(browser, `http://127.0.0.1:${port}/${query === '-' ? '' : query}`, { viewportName, lang });
  await page.waitForTimeout(800);
  let showFull = false;
  let quiet = false;
  const show = async (label) => {
    if (quiet) return;
    const s = await readScreen(page);
    const stats = await inputStats(page);
    console.log(`\n=== after ${label} | focus=${s.focus} inputs=${stats.inputCount} domResponseMs=${stats.domResponseMs} scrollH=${s.scrollHeight}`);
    console.log('IN VIEW:', s.inViewText);
    if (s.coveredText) console.log('COVERED:', s.coveredText);
    if (s.outOfViewText) console.log('OUT OF VIEW:', s.outOfViewText);
    console.log('CONTROLS:', s.controls.map((c) => `${c.tag}[${c.label}]${c.disabled ? '(disabled)' : ''}${c.covered ? '(covered)' : ''}${showFull ? JSON.stringify(c.box) : ''}`).join(' ; '));
  };
  await show('load');
  for (const action of actions) {
    if (action === 'full:') { showFull = true; continue; }
    if (action === 'quiet:') { quiet = true; continue; }
    if (action === 'loud:') { quiet = false; continue; }
    await act(page, action, viewportName === 'phone');
    await page.waitForTimeout(350);
    await show(action);
  }
  if (issues.length) console.log('\nISSUES:', issues);
  await browser.close();
})();
