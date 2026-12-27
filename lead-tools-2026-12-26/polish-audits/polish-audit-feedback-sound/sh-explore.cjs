const { open, snap } = require('./lib.cjs');
(async () => {
  const { browser, page, logs } = await open('small-hours');
  await page.getByRole('button', { name: 'Try a solo rehearsal' }).click();
  await page.waitForTimeout(600);
  for (let i = 0; i < 8; i++) {
    const s = await snap(page);
    console.log('--- step', i, '\n', s.text.slice(0, 700), '\n', JSON.stringify(s.ctrls.map((c) => c.tag + ':' + c.id + ':' + c.text + (c.dis ? '(dis)' : ''))));
    const b = s.ctrls.filter((c) => c.tag === 'BUTTON' && !c.dis && c.text);
    if (!b.length) break;
    // 推进：优先 primary 类按钮的文字，否则第一个
    const pick = b.find((c) => /next|continue|start|begin|ready|done|keep|add|choose|show|reveal|pass/i.test(c.text)) || b[0];
    console.log('CLICK', pick.text);
    await page.getByRole('button', { name: pick.text, exact: false }).first().click();
    await page.waitForTimeout(500);
  }
  console.log(logs);
  await browser.close();
})();
