// 打开一个游戏的开场画面并输出可见文字、控件、语言切换线索和页面公开的全局对象
// 用法：node probe-first-screen.cjs <port> <desktop|phone> <en|ja|zh-Hans> [query]
const { chromium, openPage, readScreen, findOverflow } = require('./audit-lib.cjs');

const [port, viewportName, lang, query = ''] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const { page, issues, navigation } = await openPage(browser, `http://127.0.0.1:${port}/${query}`, { viewportName, lang });
  await page.waitForTimeout(1500);
  const screen = await readScreen(page);
  const overflow = await findOverflow(page);
  const extras = await page.evaluate(() => {
    const frame = document.createElement('iframe');
    document.body.appendChild(frame);
    const clean = new Set(Object.getOwnPropertyNames(frame.contentWindow));
    frame.remove();
    const globals = Object.getOwnPropertyNames(window).filter((k) => !clean.has(k) && !k.startsWith('__'));
    return {
      globals,
      storageKeys: Object.keys(localStorage),
      selects: [...document.querySelectorAll('select')].map((s) => ({ id: s.id, name: s.name, value: s.value, options: [...s.options].map((o) => `${o.value}=${o.textContent.trim()}`) })),
      langAttributes: [...document.querySelectorAll('[lang],[data-lang],[data-locale]')].map((e) => `${e.tagName.toLowerCase()}#${e.id} lang=${e.getAttribute('lang')} data-lang=${e.getAttribute('data-lang')} data-locale=${e.getAttribute('data-locale')}`).slice(0, 20),
      canvases: [...document.querySelectorAll('canvas')].map((c) => `${c.id} ${c.width}x${c.height} aria-label=${c.getAttribute('aria-label')}`),
    };
  });
  console.log(JSON.stringify({ navigation, issues, screen, overflow, extras }, null, 1));
  await browser.close();
})();
