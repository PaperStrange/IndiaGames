// 打开每个游戏的开场画面，输出可读文字、控件和字数
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const base = 'http://127.0.0.1:8131/development/';
const games = {
  'small-hours': 'small-hours/0.3.1/',
  'keepers-frame': 'keepers-frame/0.3.1/',
  'thirteenth-bell': 'thirteenth-bell/0.4.0/',
  'toms-notebook': 'toms-notebook/0.2.1/',
};
const langs = ['en', 'ja', 'zh-Hans'];
(async () => {
  const browser = await chromium.launch();
  for (const [id, path] of Object.entries(games)) {
    for (const lang of langs) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: lang === 'zh-Hans' ? 'zh-CN' : lang });
      const page = await ctx.newPage();
      const errs = [];
      page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', e => errs.push('pageerror ' + e.message));
      const t0 = Date.now();
      await page.goto(`${base}${path}?lang=${lang}`, { waitUntil: 'load' });
      await page.waitForTimeout(1500);
      const info = await page.evaluate(() => {
        const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
        const text = document.body.innerText;
        const ctrls = [...document.querySelectorAll('button,a,input,select,textarea,[role=button],canvas,svg[tabindex]')].filter(vis).map(e => `${e.tagName}${e.id ? '#' + e.id : ''}[${(e.innerText || e.getAttribute('aria-label') || e.value || '').trim().slice(0, 40)}]`);
        return { text, ctrls, lang: document.documentElement.lang, title: document.title };
      });
      console.log(`\n=== ${id} ${lang} lang=${info.lang} title=${info.title} load=${Date.now() - t0}ms errs=${errs.length}`);
      console.log(info.text);
      console.log('CTRLS:', info.ctrls.join(' | '));
      await ctx.close();
    }
  }
  await browser.close();
})();
