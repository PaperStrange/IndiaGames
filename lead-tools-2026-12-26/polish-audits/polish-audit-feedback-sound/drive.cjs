// 用法: node drive.cjs <game> <query> <step>...
// step: "k:Key" 按键；"t:text" 键入文本；"f:text" 点击第一个输入框后键入；"c:css" 点击 CSS 选择器；其余按可见文字点击
const { open, snap, measure } = require('./lib.cjs');
(async () => {
  const [game, q, ...steps] = process.argv.slice(2);
  const { browser, page, logs } = await open(game, { q: q === '-' ? '' : q });
  for (const st of steps) {
    let m;
    if (st.startsWith('k:')) m = await measure(page, st, () => page.keyboard.press(st.slice(2)));
    else if (st.startsWith('t:')) m = await measure(page, st, () => page.keyboard.type(st.slice(2)));
    else if (st.startsWith('f:')) m = await measure(page, st, async () => { await page.locator('input[type=text],input:not([type]),textarea').first().click(); await page.keyboard.type(st.slice(2)); });
    else if (st.startsWith('c:')) m = await measure(page, st, () => page.locator(st.slice(2)).first().click());
    else m = await measure(page, st, () => page.getByText(st, { exact: false }).first().click());
    console.log('>>', m.label, '| first', m.firstMutMs, 'last', m.lastMutMs, 'muts', m.mutCount, 'snd', m.src + m.osc + m.play, 'anim', m.animStart, 'trans', m.transRun, '| +', m.added.slice(0, 200), '| -', m.removed.slice(0, 100));
  }
  const s = await snap(page);
  console.log('TEXT', s.text.slice(0, 1300));
  console.log('CTRLS', JSON.stringify(s.ctrls.map((c) => c.tag[0] + ':' + c.text + (c.dis ? '(dis)' : ''))));
  console.log(logs.filter((l) => !/GPU stall/.test(l)));
  await browser.close();
})();
