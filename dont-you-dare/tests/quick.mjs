// 快速检查（先运行 npm run build）：从 file:// 地址打开 dist/index.html，两个 bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：一局能够开始、暂停、继续、结束并重新开始，两个玩家的按键同时起作用，途中没有任何错误。
// 用法：node tests/quick.mjs [seed ...]，没有写 seed 时用 1。同一个 seed 每次都得到同样的一局。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';
import { readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  CHECKED_MODE,
  createKeyHolder,
  isSceneActive,
  playToEnd,
  startNextRound,
  startRound,
  stepUntilAllCanAct,
  stepUntilPrompt,
} from './play.mjs';

// 一件事需要这么多秒的时候，等待的步数，另外多等几步
const stepsOf = (seconds) => Math.round(seconds * STEPS_PER_SECOND) + 6;

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const seeds = process.argv.length > 2 ? process.argv.slice(2) : ['1'];

async function checkRound(browser, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  const { step, waitForScene } = stepper;
  await startRound(page, stepper);

  // 名字的时间过去之后，两个玩家同时按住自己的方向键，两个都移动
  await stepUntilAllCanAct(stepper);
  const hold = createKeyHolder(page);
  const start = await readRound(page);
  assert.deepEqual(start.players.map(({ role }) => role), ['cat', 'butler'], 'player 1 is the cat in the first round');
  await hold(new Set([CHECKED_KEYS[0].right, CHECKED_KEYS[1].left]));
  await step(12);
  const moved = await readRound(page);
  assert.ok(moved.players[0].x > start.players[0].x, 'player 1 moves right while player 2 holds a key');
  assert.ok(moved.players[1].x < start.players[1].x, 'player 2 moves left while player 1 holds a key');

  // 猫回到第一件瓷器，管家站到它下面。猫推到它摇晃，管家把它扶稳，猫的手停在别处
  await hold(new Set([CHECKED_KEYS[0].left, CHECKED_KEYS[1].left]));
  await step(90);
  await hold(new Set([CHECKED_KEYS[0].act]));
  await step(stepsOf(TUNING.push.rockSeconds));
  assert.equal((await readRound(page)).china[0].state, 'rocking', 'a held push makes the china rock');
  await hold(new Set([CHECKED_KEYS[1].act]));
  await step(stepsOf(TUNING.putBackSeconds));
  const steadied = await readRound(page);
  assert.equal(steadied.china[0].state, 'standing', 'the butler puts it back');
  assert.equal(steadied.saved, 1);
  await hold(new Set());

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
  const result = await readResult(page);
  assert.ok(result.broken > 0 && result.saved > 0, `china breaks and china is saved (${JSON.stringify(result)})`);

  // 结算画面停留之后，一次新的按下开始下一局，两个玩家交换角色
  await stepUntilPrompt(stepper);
  assert.ok(await isSceneActive(page, 'over'), 'the result screen stays until a new press');
  await startNextRound(page, stepper, CHECKED_MODE);
  await step(6);
  const next = await readRound(page);
  assert.deepEqual(next.players.map(({ role }) => role), ['butler', 'cat'], 'the two players change roles');
  assert.deepEqual([next.broken, next.saved], [0, 0], 'the next round starts with nothing broken');
  await page.close();
  return result;
}

const browser = await chromium.launch();
try {
  for (const seed of seeds) {
    const { winnerRole, broken, saved } = await checkRound(browser, seed);
    console.log(`ok   seed ${seed}: a round with ${CHECKED_MODE} from start to restart, the ${winnerRole} wins, ${broken} broken, ${saved} saved`);
  }
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
}
