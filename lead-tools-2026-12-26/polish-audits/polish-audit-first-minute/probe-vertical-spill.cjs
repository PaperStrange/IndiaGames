// 在模拟手机上检查文字是否在竖直方向超出自身的框：元素内容高度大于元素高度，而且超出部分没有被裁剪
// 用法：node probe-vertical-spill.cjs <port> <en|ja|zh-Hans> [进入下一画面要按的选择器]...
const { chromium, openPage } = require('./audit-lib.cjs');

const [port, lang, ...selectors] = process.argv.slice(2);

async function scan(page) {
  return page.evaluate(() => {
    const found = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (!el.checkVisibility()) continue;
      const ownText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
      if (!ownText) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'inline') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      // 用 Range 量出文字实际占的框，与元素的框比较
      const range = document.createRange();
      range.selectNodeContents(el);
      const t = range.getBoundingClientRect();
      const over = { top: Math.round(r.top - t.top), bottom: Math.round(t.bottom - r.bottom), left: Math.round(r.left - t.left), right: Math.round(t.right - r.right) };
      if (over.top > 2 || over.bottom > 2 || over.left > 2 || over.right > 2) {
        found.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}.${typeof el.className === 'string' ? el.className : ''} "${ownText.slice(0, 40)}" text exceeds box by ${JSON.stringify(over)} (box ${Math.round(r.width)}x${Math.round(r.height)}, font ${cs.fontSize}, line-height ${cs.lineHeight})`);
      }
    }
    return found;
  });
}

(async () => {
  const browser = await chromium.launch();
  const { page } = await openPage(browser, `http://127.0.0.1:${port}/`, { viewportName: 'phone', lang });
  await page.waitForTimeout(600);
  console.log('opening:', JSON.stringify(await scan(page), null, 1));
  for (const selector of selectors) {
    await page.locator(selector).first().tap();
    await page.waitForTimeout(500);
    console.log(`after ${selector}:`, JSON.stringify(await scan(page), null, 1));
  }
  await browser.close();
})();
