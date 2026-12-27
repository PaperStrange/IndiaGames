// 四个游戏的开场画面：字数、首屏内可见字数、主控件位置、加载耗时、字号下限
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const base = 'http://127.0.0.1:8131/development/';
const games = {
  'small-hours': { path: 'small-hours/0.3.1/', primary: '[data-action="start-pair"]' },
  'keepers-frame': { path: 'keepers-frame/0.3.1/', primary: 'button:not(#settings-toggle)' },
  'thirteenth-bell': { path: 'thirteenth-bell/0.4.0/', primary: '#startBtn' },
  'toms-notebook': { path: 'toms-notebook/0.2.1/', primary: 'canvas#ink' },
};
const words = (t, lang) => (lang === 'en' ? t.split(/\s+/).filter(Boolean).length : t.replace(/\s+/g, '').length);
(async () => {
  const browser = await chromium.launch();
  for (const [id, g] of Object.entries(games)) {
    for (const lang of ['en', 'ja', 'zh-Hans']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: lang === 'zh-Hans' ? 'zh-CN' : lang });
      const page = await ctx.newPage();
      const errs = [];
      page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
      page.on('pageerror', e => errs.push('pageerror ' + e.message));
      page.on('requestfailed', r => errs.push('requestfailed ' + r.url()));
      await page.goto(`${base}${g.path}?lang=${lang}`, { waitUntil: 'load' });
      await page.waitForTimeout(600);
      const r = await page.evaluate(({ primary }) => {
        const nav = performance.getEntriesByType('navigation')[0];
        const all = document.body.innerText;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let inView = '', below = '';
        let minFont = 999, minFontText = '';
        while (walker.nextNode()) {
          const n = walker.currentNode; const t = n.textContent.trim(); if (!t) continue;
          const el = n.parentElement; const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          if (['SCRIPT', 'STYLE', 'OPTION'].includes(el.tagName)) continue;
          const rg = document.createRange(); rg.selectNodeContents(n); const b = rg.getBoundingClientRect();
          if (b.width === 0 || b.height === 0) continue;
          if (b.top < innerHeight && b.bottom > 0) inView += t + ' '; else below += t + ' ';
          const fs = parseFloat(cs.fontSize); if (fs < minFont) { minFont = fs; minFontText = t.slice(0, 30); }
        }
        const p = document.querySelector(primary);
        const pr = p ? p.getBoundingClientRect() : null;
        return { all, inView, below, minFont, minFontText, primary: pr && [Math.round(pr.x), Math.round(pr.y), Math.round(pr.width), Math.round(pr.height)], scrollH: document.documentElement.scrollHeight, domContentLoaded: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), transfer: performance.getEntriesByType('resource').reduce((s, e) => s + (e.transferSize || 0), 0) + nav.transferSize };
      }, { primary: g.primary });
      console.log(JSON.stringify({ id, lang, words: words(r.all, lang), wordsInFirstScreen: words(r.inView, lang), wordsBelowFold: words(r.below, lang), minFontPx: r.minFont, minFontText: r.minFontText, primary_xywh: r.primary, scrollHeight: r.scrollH, dcl_ms: r.domContentLoaded, load_ms: r.load, bytes: r.transfer, issues: errs }));
      await ctx.close();
    }
  }
  await browser.close();
})();
