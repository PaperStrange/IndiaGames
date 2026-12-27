// The Thirteenth Bell：按 CSS 选择器依次点击（格式 选择器|序号），三种语言共用
const { chromium, open, mutationsSince, bodyText, words } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const clicks = process.argv.slice(3);
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'thirteenth-bell/0.4.0/', lang);
  let prev = (await bodyText(page)).split('\n');
  const rows = [];
  for (const c of clicks) {
    const [sel, n] = c.split('|');
    const before = await page.evaluate(() => performance.now());
    await page.locator(sel).nth(Number(n || 0)).click();
    await page.waitForTimeout(300);
    const m = await mutationsSince(page, before);
    const txt = await bodyText(page);
    const lines = txt.split('\n');
    const added = lines.filter(l => l.trim() && !prev.includes(l));
    rows.push({ c, inputs: m.inputs, s: m.first && +(m.first / 1000).toFixed(2), words: words(txt, lang) });
    console.log(`\n--- ${c} | inputs=${m.inputs} firstChange=${m.first === null ? 'none' : (m.first / 1000).toFixed(2) + 's'} latency=${m.first === null ? '-' : (m.first - before).toFixed(0) + 'ms'} words=${words(txt, lang)}`);
    console.log('ADDED:', added.join(' // ').slice(0, 800));
    prev = lines;
  }
  const finalTxt = await bodyText(page);
  console.log('FINAL TEXT:\n' + finalTxt);
  console.log('ERRORS', log.errors);
  await browser.close();
})();
