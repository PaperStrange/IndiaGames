// 1280x720 下主要控件相对首屏的位置（y 和底边，单位 CSS px）
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const base = 'http://127.0.0.1:8131/development/';
const items = [
  ['small-hours/0.3.1/', 'start-pair', '[data-action="start-pair"]'],
  ['small-hours/0.3.1/', 'start-solo', '[data-action="start-solo"]'],
  ['keepers-frame/0.3.1/', 'card Iona', 'button:not(#settings-toggle) >> nth=0'],
  ['keepers-frame/0.3.1/', 'card Mara', 'button:not(#settings-toggle) >> nth=1'],
  ['thirteenth-bell/0.4.0/', 'Begin Original run', '#startBtn'],
  ['toms-notebook/0.2.1/', 'ink canvas', '#ink'],
  ['toms-notebook/0.2.1/', 'Release water', '[data-action="run"]'],
  ['toms-notebook/0.2.1/', 'task text', '#task'],
];
(async () => {
  const browser = await chromium.launch();
  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: lang === 'zh-Hans' ? 'zh-CN' : lang });
    const page = await ctx.newPage();
    let cur = '';
    for (const [path, name, sel] of items) {
      if (cur !== path) { await page.goto(`${base}${path}?lang=${lang}`); await page.waitForTimeout(500); cur = path; }
      const b = await page.locator(sel).boundingBox();
      console.log(lang.padEnd(8), path.split('/')[0].padEnd(16), name.padEnd(20), b ? `top=${Math.round(b.y)} bottom=${Math.round(b.y + b.height)} ${b.y + b.height <= 720 ? 'inside first screen' : (b.y < 720 ? 'partly below the fold' : 'below the fold')}` : 'not found');
    }
    await ctx.close();
  }
  await browser.close();
})();
