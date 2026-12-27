// 用法: node kf-audit.cjs 1   (故事一 + 首页)   |   node kf-audit.cjs 2   (故事二)
const fs = require('fs');
const crypto = require('crypto');
const { open, snap, measure, idleProbe } = require('./lib.cjs');
(async () => {
  const which = process.argv[2];
  const { browser, page, logs } = await open('keepers-frame');
  const R = [];
  const T = (name) => page.getByText(name, { exact: false }).first();
  // 对画布区域截图后取哈希，只比较字节是否变化
  const canvasSig = async () => {
    const c = page.locator('canvas').first();
    if (!(await c.count()) || !(await c.isVisible())) return null;
    const buf = await c.screenshot();
    return crypto.createHash('md5').update(buf).digest('hex').slice(0, 8);
  };
  const act = async (label, fn, wait, extra) => {
    const c0 = await canvasSig();
    const m = await measure(page, label, fn, wait);
    const c1 = await canvasSig();
    m.canvasChanged = c0 === null && c1 === null ? 'n/a' : c0 !== c1; m.canvasSigs = [c0, c1];
    if (extra) m.extra = await extra();
    R.push(m);
    console.log(label, '|first', m.firstMutMs, 'last', m.lastMutMs, 'snd', m.src + m.osc + m.play, 'anim', m.animStart, 'trans', m.transRun, 'canvas', m.canvasChanged, '|', m.added.slice(0, 110), m.extra ? JSON.stringify(m.extra) : '');
  };
  const pressed = (name) => () => page.evaluate((n) => { const b = [...document.querySelectorAll('button')].find((x) => x.innerText.includes(n)); return b ? { ap: b.getAttribute('aria-pressed'), cls: b.className, dis: b.disabled } : null; }, name);
  const notch = () => page.evaluate(() => ({ range: document.querySelector('input[type=range]').value, header: (document.body.innerText.match(/registration notch \d/i) || [''])[0] }));
  if (which === '1') {
    const idle0 = await idleProbe(page, 3000); R.push({ label: 'IDLE landing 3s', ...idle0 }); console.log('idle', JSON.stringify(idle0));
    await act('open Reading & motion panel', () => page.locator('#settings-toggle').click());
    const set = await snap(page); R.push({ label: 'settings panel text', text: set.text.slice(0, 700), ctrls: set.ctrls.map((c) => c.tag + ':' + c.text) });
    await act('close Reading & motion panel', () => page.locator('#settings-toggle').click());
    await act('language select via keyboard -> next', async () => { await page.locator('#language').focus(); await page.keyboard.press('ArrowDown'); });
    await act('language select via keyboard -> back', async () => { await page.keyboard.press('ArrowUp'); });
    await act('open story 1 card (click)', () => T('A Place for the Promise').click(), 1200);
    const idle1 = await idleProbe(page, 3000); R.push({ label: 'IDLE inside story 1, 3s, no input', ...idle1 }); console.log('idle in story', JSON.stringify(idle1));
    await act('Step closer to the frame', () => T('Step closer to the frame').click());
    await act('diagram button via keyboard (focus + Enter): West shoals', async () => { await page.locator('button', { hasText: 'West · shoals' }).focus(); await page.keyboard.press('Enter'); }, 900);
    await act('drag on 3D canvas (mouse, 120px)', async () => { const b = await page.locator('canvas').first().boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 120, b.y + b.height / 2, { steps: 10 }); await page.mouse.up(); }, 900);
    await act('Lean left', () => T('Lean left').click(), 900);
    await act('Look straight ahead', () => T('Look straight ahead').click(), 900);
    await act('Notice the worn notch (clue, text only)', () => T('Notice the worn notch').click());
    await act('Lean right', () => T('Lean right').click(), 900);
    await act('Read the brass plate (mark 1)', () => T('Read the brass plate').click());
    await act('Send the signal with 1/2 marks (premature)', () => T('Send the signal').click());
    await act('Lean left', () => T('Lean left').click(), 900);
    await act('Read the tucked page (mark 2)', () => T('Read the tucked page').click());
    await act('choose lamp bearing West (wrong)', () => T('West — outer channel').click(), 900, pressed('West — outer'));
    await act('choose flash pattern Short-short-short (wrong)', () => T('Short · short · short').click(), 900, pressed('Short · short · short'));
    await act('Send the signal (wrong settings)', () => T('Send the signal').click(), 1800);
    const wrong = await snap(page); R.push({ label: 'state after wrong signal', text: wrong.text.slice(0, 900), ctrls: wrong.ctrls.map((c) => c.tag + ':' + c.text) });
    await act('choose lamp bearing East', () => T('East — old breakwater').click(), 900, pressed('East — old'));
    await act('choose pattern Short-long-short', () => T('Short · long · short').click(), 900, pressed('Short · long · short'));
    await act('Send the signal (correct)', () => T('Send the signal').click(), 1800);
    const end1 = await snap(page); R.push({ label: 'story 1 end text', text: end1.text.slice(0, 600), ctrls: end1.ctrls.map((c) => c.tag + ':' + c.text) });
    await act('Remember an earlier watch (ending action)', () => T('Remember an earlier watch').click());
    await act('back: All stories', () => T('All stories').click(), 900);
  } else {
    await act('open story 2 card', () => T('The Unfinished Postcard').click(), 1200);
    await act('Look at the workbench', () => T('Look at the workbench').click());
    await act('Examine timetable', () => T('The cancelled timetable').click());
    await act('Examine postcard', () => T('A postcard with paint').click());
    await act('Examine sketches', () => T('Two architectural sketches').click());
    const plus = page.locator('button').filter({ hasText: /^\s*\+\s*$/ });
    await act('align + button (notch step)', () => plus.click(), 900, notch);
    await act('align + button again', () => plus.click(), 900, notch);
    await act('align via slider keyboard ArrowRight', async () => { await page.locator('input[type=range]').focus(); await page.keyboard.press('ArrowRight'); }, 900, notch);
    await act('align via slider keyboard ArrowRight (to notch 3)', async () => { await page.keyboard.press('ArrowRight'); }, 900, notch);
    await act('Read the completed picture', () => T('Read the completed picture').click(), 1200);
    const end2 = await snap(page); R.push({ label: 'story 2 after read', text: end2.text.slice(0, 700), ctrls: end2.ctrls.map((c) => c.tag + ':' + c.text) });
  }
  const fin = await page.evaluate(() => ({ ctx: window.__audit.ctxCreated, src: window.__audit.sources, osc: window.__audit.oscillators, play: window.__audit.play, speech: window.__audit.speech, vib: window.__audit.vibrate }));
  R.push({ label: 'session totals', ...fin });
  console.log('totals', JSON.stringify(fin), logs.filter((l) => !/GPU stall/.test(l)));
  fs.writeFileSync('out/keepers-frame-' + which + '.json', JSON.stringify({ R, logs }, null, 1));
  await browser.close();
})();
