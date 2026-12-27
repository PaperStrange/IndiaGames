// Small Hours：单人排练完整路线，逐步记录文字、耗时和输入数（最小等待）
const { chromium, open, mutationsSince, bodyText, words } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const verbose = process.argv[3] !== 'quiet';
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'small-hours/0.3.1/', lang);
  const rows = [];
  const step = async (label, fn) => {
    const before = await page.evaluate(() => performance.now());
    await fn();
    await page.waitForTimeout(150);
    const m = await mutationsSince(page, before);
    const txt = await bodyText(page);
    const btns = await page.$$eval('button', bs => bs.filter(b => b.getBoundingClientRect().width > 0).map(b => `${b.dataset.action || b.id || ''}${b.disabled ? '(disabled)' : ''}:${(b.innerText || '').trim().replace(/\n/g, ' ').slice(0, 30)}`));
    rows.push({ label, inputs: m.inputs, s: m.first === null ? null : +(m.first / 1000).toFixed(2), words: words(txt, lang) });
    console.log(`\n--- ${label} | inputs=${m.inputs} firstChangeAtPageClock=${m.first === null ? 'none' : (m.first / 1000).toFixed(2) + 's'} latency=${m.first === null ? '-' : (m.first - before).toFixed(0) + 'ms'} words=${words(txt, lang)}`);
    if (verbose) console.log(txt);
    console.log('BUTTONS:', btns.join(' | '));
  };
  const act = a => () => page.locator(`[data-action="${a}"]`).first().click();
  await step('start-solo', act('start-solo'));
  await step('start-scene', act('start-scene'));
  await step('example-object', act('example-object'));
  await step('contribute', act('contribute'));
  await step('ready-build-b', act('ready-build-b'));
  await step('example-object B', act('example-object'));
  await step('contribute B', act('contribute'));
  await step('arrange first spot', () => page.locator('[data-action="arrange"]').first().click());
  await step('test-invention', act('test-invention'));
  await step('seal-invention', act('seal-invention'));
  for (let i = 0; i < 8; i++) {
    const acts = await page.$$eval('button[data-action]:not([disabled])', bs => bs.map(b => b.dataset.action));
    console.log('NEXT ACTIONS', acts);
    const next = acts.find(a => !['end', 'revise-invention', 'edit-object', 'arrange', 'start-mystery', 'timer', 'swap', 'download', 'example-object'].includes(a));
    if (!next) break;
    await step(next, act(next));
  }
  console.log('ERRORS', log.errors);
  console.log(JSON.stringify(rows));
  await browser.close();
})();
