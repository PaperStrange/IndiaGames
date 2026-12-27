// 审计脚本共用的输入动作：按下控件、数 Tab 次数、读取控件位置
const { inputStats } = require('./audit-lib.cjs');

// 按下一个控件；手机视口用触摸，桌面视口用鼠标。返回按下之前该控件是否有一部分在视口之外
async function press(page, viewportName, selector) {
  const target = page.locator(selector).first();
  const box = await target.boundingBox();
  const viewport = page.viewportSize();
  const neededScroll = box.y + box.height > viewport.height || box.y < 0;
  if (viewportName === 'phone') await target.tap(); else await target.click();
  await page.waitForTimeout(300);
  return neededScroll;
}

// 只用键盘：从当前焦点开始按 Tab，直到焦点停在符合选择器的元素上，返回按键次数；超过上限返回 null
async function tabsUntil(page, selector, limit = 40) {
  for (let count = 1; count <= limit; count += 1) {
    await page.keyboard.press('Tab');
    if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return count;
  }
  return null;
}

// 一组元素的文字和位置
async function boxesOf(page, selector) {
  return page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
    const r = e.getBoundingClientRect();
    return { text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], disabled: e.disabled === true };
  }), selector);
}

async function inputCount(page) {
  return (await inputStats(page)).inputCount;
}

module.exports = { press, tabsUntil, boxesOf, inputCount };
