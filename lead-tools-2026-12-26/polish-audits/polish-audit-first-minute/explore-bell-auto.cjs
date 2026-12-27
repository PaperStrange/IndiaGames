// The Thirteenth Bell 冷玩探索：按一条简单的规则自动玩若干个循环，记录每一步的标题、结果和数值，直到出现结局或达到步数上限
// 规则：画面上有引导按钮 #followMina 时按它；否则优先去这一轮还没去过的地点；每个场景选可用行动里排在最后的一项
//       （新出现的行动排在后面）或者代价最低的一项；午夜选第一条 bond 和第一件 object
// 用法：node explore-bell-auto.cjs <desktop|phone> <en|ja|zh-Hans> <query，没有时写 -> <地点优先顺序，逗号分隔的 class 名> <cheapest|last> [步数上限]
const { chromium, openPage, inputStats } = require('./audit-lib.cjs');

const [viewportName, lang, query, placeOrder, choiceRule, maxSteps = '80'] = process.argv.slice(2);
const placeClasses = placeOrder.split(',');

async function snapshot(page) {
  return page.evaluate(() => {
    const shown = (e) => e && e.getBoundingClientRect().width > 0 && e.checkVisibility();
    const text = (sel) => { const e = document.querySelector(sel); return shown(e) ? e.innerText.replace(/\s+/g, ' ').trim() : null; };
    const usable = (sel) => { const e = document.querySelector(sel); return shown(e) && !e.disabled; };
    return {
      header: document.body.innerText.split('\n')[0],
      resetOpen: shown(document.querySelector('#resetModal')),
      batchOpen: shown(document.querySelector('#batchModal')),
      dialogs: [...document.querySelectorAll('[role=dialog]')].filter(shown).map((d) => `#${d.id}: ${d.innerText.replace(/\s+/g, ' ').slice(0, 700)}`),
      continueUsable: usable('#continueBtn'),
      continueLabel: text('#continueBtn'),
      batchLabel: text('#batchContinue'),
      followUsable: usable('#followMina'),
      followLabel: text('#followMina'),
      eventTitle: text('#eventTitle'),
      result: text('#resultText'),
      objective: text('#objectiveTitle'),
      objectiveDetail: text('#objectiveText') || text('#objectiveCopy'),
      choices: [...document.querySelectorAll('.choice')].filter((b) => shown(b) && !b.disabled).map((b) => `${b.innerText.replace(/\s+/g, ' ')}${b.getAttribute('aria-pressed') === 'true' ? ' (pressed)' : ''}`),
      places: [...document.querySelectorAll('.place')].filter((b) => shown(b) && !b.disabled).map((b) => `${b.className} | ${b.getAttribute('aria-label')}`),
      wakeLabel: text('#wakeBtn'),
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  const { page, issues } = await openPage(browser, `http://127.0.0.1:8133/${query === '-' ? '' : query}`, { viewportName, lang });
  await page.waitForTimeout(500);
  const press = async (locator) => { if (viewportName === 'phone') await locator.tap(); else await locator.click(); await page.waitForTimeout(450); };
  await press(page.locator('#startBtn'));
  for (let step = 0; step < Number(maxSteps); step += 1) {
    const s = await snapshot(page);
    const inputs = (await inputStats(page)).inputCount;
    if (s.batchOpen) {
      console.log(`[${inputs}] BELL ${s.dialogs.join(' || ')} | button: ${s.batchLabel}`);
      await press(page.locator('#batchContinue'));
      continue;
    }
    if (s.resetOpen) {
      console.log(`[${inputs}] MIDNIGHT ${s.dialogs.join(' || ')}`);
      const options = page.locator('#resetModal .anchor-option');
      if (await options.count() === 0 || !(await options.first().isVisible())) { console.log(`    ending button: ${s.wakeLabel}`); break; }
      // 两组选项各取第一个
      const firstOfEachGroup = await options.evaluateAll((els) => {
        const firstIndexByParent = new Map();
        els.forEach((e, i) => { if (!firstIndexByParent.has(e.parentElement)) firstIndexByParent.set(e.parentElement, i); });
        return [...firstIndexByParent.values()];
      });
      for (const index of firstOfEachGroup) await press(options.nth(index));
      console.log(`    wake button: ${await page.locator('#wakeBtn').innerText()}`);
      await press(page.locator('#wakeBtn'));
      continue;
    }
    if (s.dialogs.length) {
      console.log(`[${inputs}] DIALOG ${s.dialogs.join(' || ')}`);
      break;
    }
    if (s.continueUsable) {
      console.log(`[${inputs}] CONTINUE "${s.eventTitle}" -> ${s.result} | button: ${s.continueLabel}`);
      await press(page.locator('#continueBtn'));
      continue;
    }
    if (s.choices.length) {
      const cost = (label) => { const m = label.match(/\+(\d+) Fracture/); return m ? Number(m[1]) : 0; };
      const ranked = s.choices.map((label, i) => ({ label, i }));
      const best = choiceRule === 'last' ? ranked[ranked.length - 1] : ranked.sort((a, b) => cost(a.label) - cost(b.label))[0];
      console.log(`[${inputs}] SCENE "${s.eventTitle}" choices: ${s.choices.join(' / ')} -> picking #${best.i}`);
      await press(page.locator('.choice:not([disabled])').nth(best.i));
      continue;
    }
    if (s.followUsable) {
      console.log(`[${inputs}] MAP ${s.header} | objective: ${s.objective} — ${s.objectiveDetail} | guide button: ${s.followLabel}`);
      await press(page.locator('#followMina'));
      continue;
    }
    const candidates = s.places.filter((p) => !p.includes(' known'));
    const pick = placeClasses.map((c) => candidates.find((p) => p.includes(c))).find(Boolean) || candidates[0] || s.places[0];
    console.log(`[${inputs}] MAP ${s.header} | objective: ${s.objective} — ${s.objectiveDetail} | going to: ${pick}`);
    await press(page.locator(`.place.${pick.split(' ')[1]}`));
  }
  const final = await snapshot(page);
  console.log('FINAL', JSON.stringify(final, null, 1).slice(0, 2500));
  if (issues.length) console.log('ISSUES', issues);
  await browser.close();
})();
