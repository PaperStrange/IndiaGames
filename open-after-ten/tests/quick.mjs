// 快速检查（先运行 npm run build）：从 file:// 地址打开 dist/index.html，bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：一夜能够开始、暂停、继续、结束，三种按下各有自己的结果，下一夜从早上开始，招牌与工具能够选择，途中没有任何错误。
// 用法：node tests/quick.mjs [seed ...]，没有写 seed 时用 1。同一个 seed 每次都得到同样的结果。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TUNING } from '../src/tuning.js';
import { readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, CHECKED_MODE, isSceneActive, playToEnd, startNextRound, startRound } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const seeds = process.argv.length > 2 ? process.argv.slice(2) : ['1'];
const [{ act: CUT_KEY, right: SEALED_KEY, down: NEXT_TOOL_KEY }] = CHECKED_KEYS;

const press = async (page, step, key) => {
  await page.keyboard.press(key);
  await step();
  return readRound(page);
};

async function checkRound(browser, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  const { step, stepUntil, waitForScene } = stepper;
  await startRound(page, stepper);

  // 案板上什么也没有
  const refused = await press(page, step, CUT_KEY);
  assert.ok(refused.knife.refusal.shows, 'a press with a bare board is refused');
  assert.equal(refused.state.dullCuts, 0, 'a refused press is no cut');

  // 光还没有到刀的下面
  await stepUntil('the first neighbour stands at the counter', 2, () => window.describeRound().state.seats[0] !== null);
  const dull = await press(page, step, CUT_KEY);
  assert.deepEqual([dull.state.dullCuts, dull.state.cleanCuts], [1, 0], 'a press before the glow arrives is a dull cut');

  // 光在刀的下面
  await step(Math.round(TUNING.knife.passSeconds * 60) - 4);
  const clean = await press(page, step, CUT_KEY);
  assert.deepEqual([clean.state.dullCuts, clean.state.cleanCuts], [1, 1], 'a press with the glow under the knife is a clean cut');

  // 暂停的时候一局的时间静止，继续之后接着走
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  const paused = await readRound(page);
  await step(60);
  assert.equal((await readRound(page)).secondsLeft, paused.secondsLeft, 'the round clock stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene('play');
  await step(6);
  assert.ok((await readRound(page)).secondsLeft < paused.secondsLeft, 'the round clock goes on after the pause');

  await playToEnd(page, step);
  const { coins, income, reason, servedWays, lostCount } = await readResult(page);
  assert.equal(reason, 'rentPaid', `the bot pays the rent of the first night (it earned ${income})`);

  // 账本停留之后，一次新的按下开始下一夜的早上
  await step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  assert.ok(await isSceneActive(page, 'over'), 'the ledger stays until a new press');
  await startNextRound(page, stepper, CHECKED_MODE);
  await step(6);
  const { morning } = await readRound(page);
  assert.equal(morning.sign, 'wild', 'the sign hangs as it hung the night before');
  const turned = await press(page, step, SEALED_KEY);
  assert.equal(turned.morning.sign, 'sealed', 'Right turns the sign to SEALED');
  assert.ok(morning.toolChoices.includes('basket'), 'the till of the first night buys a basket');
  let toolIndex = 0;
  while (morning.toolChoices[toolIndex] !== 'basket') toolIndex = (await press(page, step, NEXT_TOOL_KEY)).morning.toolIndex;
  const opened = await press(page, step, CUT_KEY);
  assert.equal(opened.isMorning, false, 'Space opens the shop');
  assert.deepEqual([opened.state.coins, opened.rules.sign, opened.rules.tools], [coins - TUNING.tools.basket.price, 'sealed', ['basket']]);
  await playToEnd(page, step);
  assert.equal((await readResult(page)).nightNumber, 2);
  await page.close();
  return `${income} coins earned, ${servedWays.length} served, ${lostCount} left in the dark, and a second night with a basket under SEALED`;
}

const browser = await chromium.launch();
try {
  for (const seed of seeds) console.log(`ok   seed ${seed}: a round from start to restart, ${await checkRound(browser, seed)}`);
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
}
