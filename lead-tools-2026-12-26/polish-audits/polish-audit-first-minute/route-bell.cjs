// The Thirteenth Bell：按按钮文字依次点击，打印每步文字差异、输入数和耗时
const { chromium, open, mutationsSince, bodyText, words } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const mode = process.argv[3] || 'original';
const clicks = process.argv.slice(4); // 选择器：以 # 开头为 id，否则按文字
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'thirteenth-bell/0.4.0/', lang, {});
  if (mode !== 'original') { await page.goto(`http://127.0.0.1:8131/development/thirteenth-bell/0.4.0/?mode=${mode}&lang=${lang}`); await page.waitForTimeout(800); }
  let prev = (await bodyText(page)).split('\n');
  const step = async (label, fn) => {
    const before = await page.evaluate(() => performance.now());
    await fn();
    await page.waitForTimeout(450);
    const m = await mutationsSince(page, before);
    const txt = await bodyText(page);
    const lines = txt.split('\n');
    const added = lines.filter(l => l.trim() && !prev.includes(l));
    const removed = prev.filter(l => l.trim() && !lines.includes(l));
    console.log(`\n--- ${label} | inputs=${m.inputs} firstChange=${m.first === null ? 'none' : (m.first / 1000).toFixed(2) + 's'} latency=${m.first === null ? '-' : (m.first - before).toFixed(0) + 'ms'} words=${words(txt, lang)}`);
    console.log('ADDED:', added.join(' // '));
    console.log('REMOVED:', removed.join(' // '));
    const vis = await page.$$eval('button:not([disabled])', bs => bs.filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map(b => (b.id ? '#' + b.id : '') + ':' + b.innerText.trim().replace(/\n/g, ' ').slice(0, 28)));
    console.log('ENABLED BUTTONS:', vis.join(' | '));
    prev = lines;
  };
  for (const c of clicks) {
    await step('click ' + c, () => (c.startsWith('#') ? page.locator(c) : page.locator('button', { hasText: c }).first()).click());
  }
  console.log('FINAL TEXT:\n' + (await bodyText(page)));
  console.log('ERRORS', log.errors);
  await browser.close();
})();
