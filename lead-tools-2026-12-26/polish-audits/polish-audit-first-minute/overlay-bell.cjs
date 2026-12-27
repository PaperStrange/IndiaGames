// Bell 的开场遮罩层字数（包含 Begin 按钮的最近 fixed 或 dialog 祖先）以及遮罩下的地图字数
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch();
  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: lang === 'zh-Hans' ? 'zh-CN' : lang });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:8131/development/thirteenth-bell/0.4.0/?lang=${lang}`);
    await page.waitForTimeout(600);
    const r = await page.evaluate(() => {
      let e = document.querySelector('#startBtn');
      while (e && getComputedStyle(e).position !== 'fixed' && e.tagName !== 'DIALOG') e = e.parentElement;
      const t = e ? e.innerText : '';
      const rect = e ? e.getBoundingClientRect() : null;
      return { text: t, cls: e && (e.id || e.className), rect: rect && [Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height)] };
    });
    const w = lang === 'en' ? r.text.split(/\s+/).filter(Boolean).length : r.text.replace(/\s+/g, '').length;
    console.log(lang, 'overlay', r.cls, JSON.stringify(r.rect), 'words', w);
    if (lang === 'en') console.log(r.text);
    await ctx.close();
  }
  await browser.close();
})();
