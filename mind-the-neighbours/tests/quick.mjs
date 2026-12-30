// 快速检查（先运行 npm run build）：从 file:// 地址打开 dist/index.html，bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：一天能够开始、暂停、继续、结束，凿一下让画面上的墙向那一侧去，锤子把墙打倒，账本之后是第二天，途中没有任何错误。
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
const [{ left, right, act }] = CHECKED_KEYS;

const press = async (page, step, key) => {
  await page.keyboard.press(key);
  await step();
  return readRound(page);
};

async function checkRound(browser, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  const { step, waitForScene } = stepper;
  await startRound(page, stepper);
  const before = await readRound(page);
  assert.equal(before.secondsLeft, TUNING.roundSeconds, 'the clock waits for the first press');

  // 松动的砖还不够三块
  const refused = await press(page, step, act);
  assert.ok(refused.refusal.shows, 'the hammer with no loose brick is refused');
  assert.equal(refused.state.phase, 'stand');

  // 凿在倾斜的反面，墙在画面上向那一侧回去
  const against = before.state.wall.lean > 0 ? left : right;
  const chipped = await press(page, step, against);
  assert.deepEqual([chipped.state.wall.chips.left + chipped.state.wall.chips.right, chipped.hammer], [1, '1/3'], 'a chip loosens one brick, and the hammer shows how many it needs');
  await step(20);
  const swayed = await readRound(page);
  assert.ok(Math.abs(swayed.wallAngle) < Math.abs(before.wallAngle), `the drawn wall comes back from ${before.wallAngle} to ${swayed.wallAngle} degrees`);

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
  const { bricks, wallCount, roofCount, fullCount, reason, keepsake } = await readResult(page);
  assert.equal(reason, 'crewPaid', `the bot pays the crew of the first day (it holds ${bricks} bricks)`);
  assert.ok(wallCount > 0, 'the bot brings walls down');

  // 账本停留之后，一次新的按下开始第二天
  await step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  assert.ok(await isSceneActive(page, 'over'), 'the ledger stays until a new press');
  await startNextRound(page, stepper, CHECKED_MODE);
  const second = await readRound(page);
  assert.deepEqual([second.state.dayNumber, second.state.bricks], [2, bricks], 'the second day starts with the bricks of the ledger');
  await playToEnd(page, step);
  assert.equal((await readResult(page)).dayNumber, 2);
  await page.close();
  return `${wallCount} walls down, ${fullCount} of them with all eight loose, ${roofCount} roofs, ${bricks} bricks, found ${keepsake}, and a second day`;
}

const browser = await chromium.launch();
try {
  for (const seed of seeds) console.log(`ok   seed ${seed}: a round from start to restart, ${await checkRound(browser, seed)}`);
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
}
