// Tom's Notebook：读取画布尺寸、DOM 状态和可访问性描述
const { chromium, open, bodyText } = require('./lib.cjs');
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'toms-notebook/0.2.1/', 'en');
  const info = await page.evaluate(() => {
    const c = document.querySelector('#ink');
    const r = c.getBoundingClientRect();
    const near = [...document.querySelectorAll('[data-role],[aria-live],[role=status],[id]')].map(e => `${e.tagName}#${e.id}.${e.className}|${e.getAttribute('role') || ''}|${(e.innerText || '').slice(0, 50).replace(/\n/g, ' ')}`).slice(0, 60);
    return { rect: [r.x, r.y, r.width, r.height], attrs: [c.width, c.height], aria: c.getAttribute('aria-label'), near, keys: Object.keys(window).filter(k => /game|ink|garden|state/i.test(k)) };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
