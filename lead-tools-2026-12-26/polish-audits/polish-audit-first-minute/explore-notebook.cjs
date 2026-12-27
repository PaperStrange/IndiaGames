// Tom's Notebook 冷玩探索：按命令行给出的动作依次操作，每一步输出状态
// 用法：node explore-notebook.cjs <desktop|phone> <en|ja|zh-Hans> <动作>...
// 动作：line:x1,y1,x2,y2,...（canvas 内部坐标）  css:<选择器>  key:<键名>  focus:（焦点放到 canvas）  wait:<毫秒>
//       reload:  svg:（输出当前页的插图形状）  text:（输出当前页的说明文字）
const { chromium, openPage, inputStats } = require('./audit-lib.cjs');
const { drawLine, notebookState } = require('./notebook-input.cjs');

const [viewportName, lang, ...actions] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const { page, issues } = await openPage(browser, 'http://127.0.0.1:8134/', { viewportName, lang });
  await page.waitForTimeout(600);
  for (const action of actions) {
    const at = action.indexOf(':');
    const kind = action.slice(0, at);
    const arg = action.slice(at + 1);
    if (kind === 'line') {
      const n = arg.split(',').map(Number);
      const points = [];
      for (let i = 0; i < n.length; i += 2) points.push([n[i], n[i + 1]]);
      await drawLine(page, viewportName, points);
    } else if (kind === 'css') {
      const target = page.locator(arg).first();
      if (viewportName === 'phone') await target.tap(); else await target.click();
    } else if (kind === 'key') await page.keyboard.press(arg);
    else if (kind === 'focus') await page.locator('#ink').focus();
    else if (kind === 'wait') await page.waitForTimeout(Number(arg));
    else if (kind === 'reload') await page.reload({ waitUntil: 'load' });
    else if (kind === 'svg') console.log('SVG', await page.evaluate(() => document.querySelector('svg.illustration').innerHTML.replace(/\s+/g, ' ').replace(/<circle[^>]*r="[123]"[^>]*><\/circle>/g, '')));
    else if (kind === 'text') console.log('TEXT', await page.evaluate(() => [...document.querySelectorAll('main h2, main h3, main p, main summary, main label')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.innerText.replace(/\s+/g, ' '))));
    else throw new Error(`unknown action ${action}`);
    await page.waitForTimeout(350);
    const state = await notebookState(page);
    const stats = await inputStats(page);
    console.log(`\n=== after ${action} | inputs=${stats.inputCount} domResponseMs=${stats.domResponseMs}\n${JSON.stringify(state)}`);
  }
  if (issues.length) console.log('ISSUES', issues);
  await browser.close();
})();
