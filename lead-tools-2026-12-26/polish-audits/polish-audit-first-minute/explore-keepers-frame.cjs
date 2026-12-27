// Keeper's Frame 冷玩探索：按命令行给出的选择器依次按下控件，每一步输出状态行、对白和当前可按的控件
// 用法：node explore-keepers-frame.cjs <desktop|phone> <en|ja|zh-Hans> <选择器>...
const { chromium, openPage, inputStats } = require('./audit-lib.cjs');

const [viewportName, lang, ...selectors] = process.argv.slice(2);

async function describe(page) {
  return page.evaluate(() => {
    const shown = (e) => e.getBoundingClientRect().width > 0;
    const clean = (e) => (e.innerText || '').replace(/\s+/g, ' ').trim();
    const main = document.querySelector('main');
    return {
      paragraphs: [...main.querySelectorAll('p')].filter(shown).map(clean),
      buttons: [...main.querySelectorAll('button')].filter(shown).map((b) => {
        const data = Object.entries(b.dataset).map(([k, v]) => `${k}=${v}`).join(',');
        return `${b.id ? `#${b.id}` : ''}[${data}] "${clean(b).slice(0, 50)}"${b.disabled ? ' disabled' : ''}${b.getAttribute('aria-pressed') === 'true' ? ' pressed' : ''} y=${Math.round(b.getBoundingClientRect().top)}`;
      }),
      storage: Object.keys(localStorage),
      scrollY: Math.round(scrollY),
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  const { page } = await openPage(browser, 'http://127.0.0.1:8132/', { viewportName, lang });
  await page.waitForTimeout(600);
  for (const selector of selectors) {
    const target = page.locator(selector).first();
    if (viewportName === 'phone') await target.tap(); else await target.click();
    await page.waitForTimeout(400);
    const state = await describe(page);
    const stats = await inputStats(page);
    console.log(`\n=== after ${selector} | inputs=${stats.inputCount} domResponseMs=${stats.domResponseMs} scrollY=${state.scrollY} storage=${state.storage}`);
    console.log('P:', state.paragraphs.join(' / '));
    console.log('B:', state.buttons.join(' ; '));
  }
  await browser.close();
})();
