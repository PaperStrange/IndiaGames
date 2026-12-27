// The Thirteenth Bell 冷玩探索：按命令行给出的选择器依次按下控件，每一步输出没有被遮住的文字和可按的控件
// 用法：node explore-bell.cjs <desktop|phone> <en|ja|zh-Hans> <query，没有时写 -> <选择器>...
const { chromium, openPage, inputStats, readScreen } = require('./audit-lib.cjs');

const [viewportName, lang, query, ...selectors] = process.argv.slice(2);

async function describe(page) {
  const screen = await readScreen(page);
  const extra = await page.evaluate(() => {
    const shown = (e) => e.getBoundingClientRect().width > 0 && e.checkVisibility();
    const isOnTop = (e) => {
      const r = e.getBoundingClientRect();
      const top = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1), Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1));
      return top && (e.contains(top) || top.contains(e));
    };
    return {
      dialogs: [...document.querySelectorAll('[role=dialog],dialog')].filter(shown).map((d) => `#${d.id}`),
      buttons: [...document.querySelectorAll('button')].filter(shown).filter((b) => {
        const r = b.getBoundingClientRect();
        return r.top > innerHeight || r.bottom < 0 || isOnTop(b);
      }).map((b) => {
        const cls = typeof b.className === 'string' ? b.className.trim().split(/\s+/).join('.') : '';
        const data = Object.entries(b.dataset).filter(([k]) => k !== 'currentLabel').map(([k, v]) => `${k}=${v}`).join(',');
        return `${b.id ? `#${b.id}` : ''}${cls ? `.${cls}` : ''}${data ? `[${data}]` : ''} "${(b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60)}"${b.disabled ? ' disabled' : ''}${b.getAttribute('aria-pressed') === 'true' ? ' pressed' : ''} y=${Math.round(b.getBoundingClientRect().top)}`;
      }),
      scrollY: Math.round(scrollY),
    };
  });
  return { screen, extra };
}

(async () => {
  const browser = await chromium.launch();
  const { page, issues } = await openPage(browser, `http://127.0.0.1:8133/${query === '-' ? '' : query}`, { viewportName, lang });
  await page.waitForTimeout(600);
  const show = async (label) => {
    const { screen, extra } = await describe(page);
    const stats = await inputStats(page);
    console.log(`\n=== after ${label} | inputs=${stats.inputCount} domResponseMs=${stats.domResponseMs} scrollY=${extra.scrollY} dialogs=${extra.dialogs} focus=${screen.focus}`);
    console.log('IN VIEW:', screen.inViewText);
    console.log('OUT:', screen.outOfViewText.slice(0, 1200));
    console.log('B:', extra.buttons.join(' ; '));
  };
  await show('load');
  for (const selector of selectors) {
    const target = page.locator(selector).first();
    if (viewportName === 'phone') await target.tap(); else await target.click();
    await page.waitForTimeout(700);
    await show(selector);
  }
  if (issues.length) console.log('ISSUES', issues);
  await browser.close();
})();
