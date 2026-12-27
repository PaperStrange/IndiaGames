// Vivid：从目录进入故事，逐步点击主按钮，记录文字、控件、耗时和输入数
const { chromium, open, mutationsSince, bodyText, words } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const story = process.argv[3] || '0'; // 目录里第几张卡片
const maxSteps = Number(process.argv[4] || 3);
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'keepers-frame/0.3.1/', lang);
  const ctrls = () => page.$$eval('button, a[href], [role=button], canvas, input, textarea, select', bs => bs.filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map(b => `${b.tagName}${b.id ? '#' + b.id : ''}${b.disabled ? '(disabled)' : ''}:${(b.innerText || b.getAttribute('aria-label') || b.value || '').trim().replace(/\n/g, ' ').slice(0, 40)}`));
  const step = async (label, fn) => {
    const before = await page.evaluate(() => performance.now());
    await fn();
    await page.waitForTimeout(500);
    const m = await mutationsSince(page, before);
    const txt = await bodyText(page);
    console.log(`\n--- ${label} | inputs=${m.inputs} firstChangeAtPageClock=${m.first === null ? 'none' : (m.first / 1000).toFixed(2) + 's'} latency=${m.first === null ? '-' : (m.first - before).toFixed(0) + 'ms'} words=${words(txt, lang)} hash=${page.url().split('#')[1] || ''}`);
    console.log(txt);
    console.log('CTRLS:', (await ctrls()).join(' | '));
  };
  await step('open story card', () => page.locator('button').nth(Number(story) + 1).click());
  for (let i = 0; i < maxSteps; i++) {
    const skip = /^(settings-toggle|back|reset)$/;
    const names = await page.$$eval('main button, #app button, button', bs => bs.filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && !b.disabled; }).map(b => b.id || b.innerText.trim()));
    const target = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return r.width > 0 && !b.disabled && !['settings-toggle', 'back', 'reset'].includes(b.id) && !/transcript|Forget|忘れる|清除/.test(b.innerText); }));
    const el = target.asElement();
    if (!el) break;
    const lbl = (await el.innerText()).trim().slice(0, 30);
    await step('click: ' + lbl, () => el.click());
  }
  console.log('ERRORS', log.errors);
  await browser.close();
})();
