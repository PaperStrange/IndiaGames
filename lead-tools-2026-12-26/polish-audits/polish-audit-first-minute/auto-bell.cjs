// The Thirteenth Bell：自动选择第一个可用选项，走完第一天并进入第二轮，记录每步输入数
const { chromium, open, mutationsSince, bodyText, words } = require('./lib.cjs');
const lang = process.argv[2] || 'en';
const mode = process.argv[3] || 'original';
(async () => {
  const browser = await chromium.launch();
  const { page, log } = await open(browser, 'thirteenth-bell/0.4.0/', lang);
  if (mode !== 'original') { await page.goto(`http://127.0.0.1:8131/development/thirteenth-bell/0.4.0/?mode=${mode}&lang=${lang}`); await page.waitForTimeout(800); await page.evaluate(() => { window.__inputs = 0; for (const t of ['keydown', 'pointerdown']) addEventListener(t, () => window.__inputs++, true); window.__mut = []; new MutationObserver(() => window.__mut.push({ t: performance.now() })).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true }); }); }
  let prev = (await bodyText(page)).split('\n');
  const dump = async (label, before) => {
    await page.waitForTimeout(300);
    const m = await mutationsSince(page, before);
    const txt = await bodyText(page);
    const lines = txt.split('\n');
    const added = lines.filter(l => l.trim() && !prev.includes(l));
    console.log(`\n--- ${label} | inputs=${m.inputs} firstChange=${m.first === null ? 'none' : (m.first / 1000).toFixed(2) + 's'} words=${words(txt, lang)}`);
    console.log('ADDED:', added.join(' // ').slice(0, 700));
    prev = lines;
  };
  const clickable = async () => page.evaluate(() => {
    const ok = b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.disabled; };
    const all = [...document.querySelectorAll('button')].filter(ok);
    const byId = id => all.find(b => b.id === id);
    const out = { cont: !!byId('continueBtn'), start: !!byId('startBtn'), close: !!byId('closeEncounter') };
    out.labels = all.map(b => (b.id ? '#' + b.id : '') + ':' + b.innerText.trim().replace(/\n/g, ' ').slice(0, 30));
    return out;
  });
  const clickIdx = async (pred, nth = 0) => {
    const handles = await page.$$('button');
    const cands = [];
    for (const h of handles) { const info = await h.evaluate(b => { const r = b.getBoundingClientRect(); return { ok: r.width > 0 && r.height > 0 && !b.disabled, id: b.id, cls: b.className, text: b.innerText.trim().replace(/\n/g, ' '), parent: b.parentElement && (b.parentElement.id || b.parentElement.className) }; }); if (info.ok && pred(info)) cands.push({ h, info }); }
    if (!cands[nth]) return null;
    await cands[nth].h.click();
    return cands[nth].info;
  };
  for (let i = 0; i < 30; i++) {
    const c = await clickable();
    const before = await page.evaluate(() => performance.now());
    let did = null;
    if (c.start) did = await clickIdx(i => i.id === 'startBtn');
    else if (c.cont) did = await clickIdx(i => i.id === 'continueBtn');
    else if (c.close) did = await clickIdx(i => /\+\d? ?Fracture|Fracture|亀裂|裂痕|裂隙/.test(i.text) && i.id !== 'closeEncounter');
    if (!did) {
      console.log('\nSTUCK? buttons:', c.labels.join(' | '));
      // 午夜选择与未访问地区：打印后退出，由人工路线补全
      break;
    }
    await dump('click ' + (did.id || did.text.slice(0, 30)), before);
  }
  console.log('FINAL TEXT:\n' + (await bodyText(page)));
  console.log('ERRORS', log.errors);
  await browser.close();
})();
