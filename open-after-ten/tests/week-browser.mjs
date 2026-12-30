// 一整个星期（先运行 npm run build）：bot 用真实的按键玩完七夜，回答两个故事的客人，买两件工具，然后开始第二个星期。
// 通过说明：每一夜的账本多一行，最后一行等于钱箱里的钱；两个故事说完，留下的东西在店里；最好的一个星期留到下一个星期。
// 用法：node tests/week-browser.mjs [seed ...]，没有写 seed 时用 1 与 2，两个 seed 同时进行。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TUNING } from '../src/tuning.js';
import { readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, CHECKED_MODE, playToEnd, startNextRound, startRound } from './play.mjs';

const STEPS_PER_DECISION = 5;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
const [keys] = CHECKED_KEYS;
// 每一夜的招牌，与早上买的工具
const SIGNS = [null, 'sealed', 'wild', 'sealed', 'sealed', 'wild', 'wild'];
const TOOLS = [null, 'basket', 'maker', null, null, null, null];

const readLedger = (page) => page.evaluate(() => window.game.registry.get('ledger'));

async function openNight(page, step, night) {
  const press = async (code) => {
    await page.keyboard.press(code);
    await step(2);
    return readRound(page);
  };
  let { morning } = await press(SIGNS[night] === 'wild' ? keys.left : keys.right);
  assert.equal(morning.sign, SIGNS[night]);
  while (morning.toolChoices[morning.toolIndex] !== TOOLS[night]) ({ morning } = await press(keys.down));
  const { isMorning, rules } = await press(keys.act);
  assert.equal(isMorning, false);
  return rules;
}

async function checkWeek(browser, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `week, seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  const { step } = stepper;
  await startRound(page, stepper);
  let rules;
  for (let night = 0; night < SIGNS.length; night += 1) {
    if (night > 0) {
      await step(6);
      rules = await openNight(page, step, night);
    }
    await playToEnd(page, step, { stepsPerDecision: STEPS_PER_DECISION });
    const result = await readResult(page);
    const { lines, week } = await readLedger(page);
    assert.equal(result.reason, 'rentPaid', `seed ${seed}: the rent of night ${night + 1} is paid`);
    if (night === 0) {
      const guest = await page.evaluate(() => window.game.scene.getScene('over').guest?.getData('person') ?? null);
      assert.equal(guest, 'baker', `seed ${seed}: the person who will be back stands behind the counter`);
    }
    assert.equal(lines.length, night + 1);
    assert.equal(lines.at(-1).coins, week.coins, 'the last sum of the ledger is the till');
    await step(RESULT_HOLD_STEPS);
    if (night < SIGNS.length - 1) await startNextRound(page, stepper, CHECKED_MODE);
  }
  assert.deepEqual(rules.gifts, ['roof-box', 'warning-bell'], 'both neighbours left their gifts before the last night');
  assert.deepEqual(rules.tools, ['basket', 'maker']);

  const { week, bestCoins, endings } = await readLedger(page);
  assert.equal(bestCoins, week.coins);
  assert.equal(endings.length, 2);
  await startNextRound(page, stepper, CHECKED_MODE);
  await step(6);
  const next = await readLedger(page);
  assert.deepEqual([next.week.number, next.week.nightNumber, next.lines.length, next.bestCoins], [2, 1, 0, bestCoins]);
  await page.close();
  return bestCoins;
}

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const seeds = process.argv.length > 2 ? process.argv.slice(2) : ['1', '2'];
const browser = await chromium.launch();
try {
  await Promise.all(seeds.map(async (seed) => console.log(`ok   seed ${seed}: seven nights, two stories, two tools, ${await checkWeek(browser, seed)} coins at the end, and a second week`)));
  console.log(`week check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s`);
} finally {
  await browser.close();
}
