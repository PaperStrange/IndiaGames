// Vivid：按文字点击按钮的路线，只打印每步文字差异，记录输入数和耗时
const { chromium, open, mutationsSince, bodyText, words } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const hash = process.argv[3] || 'iona';
const clicks = process.argv.slice(4); // 按钮文字片段，依次点击
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'keepers-frame/0.3.1/', lang);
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
    prev = lines;
  };
  await step('open ' + hash, () => page.locator('button').nth(hash === 'iona' ? 1 : 2).click());
  for (const c of clicks) {
    await step('click ' + c, () => page.locator('button', { hasText: c }).first().click());
  }
  console.log('FINAL TEXT:\n' + (await bodyText(page)));
  console.log('ERRORS', log.errors);
  await browser.close();
})();
