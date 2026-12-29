// 快速检查（先运行 npm run build）：从 file:// 地址打开 dist/index.html，两个 bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：一局能够开始、暂停、继续、结束并重新开始，每个玩家的按键同时起作用，途中没有任何错误。
// 用法：node tests/quick.mjs [seed ...]，没有写 seed 时用 1。seed 决定两个 bot 的眼睛与手，同一个 seed 每次都得到同样的一局。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TUNING } from '../src/tuning.js';
import { describeTally, OPENING_SECONDS, readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  CHECKED_MODE,
  createKeyHolder,
  isSceneActive,
  playToEnd,
  startRound,
  stepUntilAllCanAct,
} from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const seeds = process.argv.length > 2 ? process.argv.slice(2) : ['1'];
const playerIndexes = CHECKED_KEYS.map((keys, index) => index);

// 全部玩家在同一步里按动作键的次数
const ACTS_TOGETHER = 5;
const BUSY_MILLISECONDS = 50;
// 声音按实际时间播放，推进的时间走在它前面。一个动作的声音在这段时间里结束
const SOUND_END_MILLISECONDS = 250;

// 几个玩家在同一刻按下各自的键。页面先忙 BUSY_MILLISECONDS，真实的按键事件在这段时间里排队，然后一个紧接一个地送达
async function pressTogether(page, codes) {
  await Promise.all([
    page.evaluate((busyMilliseconds) => {
      const busyUntil = performance.now() + busyMilliseconds;
      while (performance.now() < busyUntil);
    }, BUSY_MILLISECONDS),
    ...codes.map((code) => page.keyboard.down(code)),
  ]);
  for (const code of codes) await page.keyboard.up(code);
}

async function checkRound(browser, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  const { step, stepUntil, waitForScene } = stepper;
  await startRound(page, stepper);

  // 全部玩家同时按住自己的方向键，每个玩家都移动
  const hold = createKeyHolder(page);
  const start = await readRound(page);
  assert.equal(start.players.length, CHECKED_KEYS.length, `a round with ${CHECKED_MODE} has ${CHECKED_KEYS.length} players`);
  await hold(new Set(CHECKED_KEYS.map((keys, index) => (index === 0 ? keys.right : keys.left))));
  await step(12);
  const moved = await readRound(page);
  for (const index of playerIndexes) {
    const travel = (moved.players[index].x - start.players[index].x) * (index === 0 ? 1 : -1);
    assert.ok(travel > 0, `player ${index + 1} moves while every player holds a key (${travel} world px)`);
  }
  await hold(new Set());

  // 全部玩家在同一步里按自己的动作键。返回这之后每个玩家的动作次数
  const actTogether = async () => {
    await page.waitForTimeout(SOUND_END_MILLISECONDS);
    await pressTogether(page, CHECKED_KEYS.map((keys) => keys.act));
    await step();
    return (await readRound(page)).players.map((player) => player.actCount);
  };

  // 每个玩家的动作都发生
  for (let time = 1; time <= ACTS_TOGETHER; time += 1) {
    await stepUntilAllCanAct(stepper);
    assert.deepEqual(await actTogether(), playerIndexes.map(() => time), `time ${time}: every player acts together with the others`);
  }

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

  // 一个玩家按住动作键直到脸变红再松开，长的冲撞发生；这是游戏的动词
  await stepUntilAllCanAct(stepper);
  const [firstKeys] = CHECKED_KEYS;
  await page.keyboard.down(firstKeys.act);
  await stepUntil('the run-up of player 1 is full', 2, (seconds) => window.describeRound().players[0].runUpSeconds >= seconds, TUNING.runUp.fullSeconds);
  await page.keyboard.up(firstKeys.act);
  await step();
  assert.equal((await readRound(page)).players[0].fullDashes, 1, 'player 1 dashes far after a full run-up');

  await playToEnd(page, step, { seed: Number(seed) });
  const { players } = await readResult(page);
  const warmSeconds = players.map((player) => player.warmSeconds);
  for (const index of playerIndexes) assert.ok(warmSeconds[index] > 0, `player ${index + 1} gets warm (${warmSeconds.join(' and ')} seconds)`);
  assert.ok(players.some(({ throws }) => throws > 0), 'a player throws the other out');

  // 结算画面停留之后，一次新的按下开始下一局，温暖的时间从 0 开始
  await step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  assert.ok(await isSceneActive(page, 'over'), 'the result screen stays until a new press');
  await page.keyboard.press(CHECKED_KEYS.at(-1).act);
  await waitForScene('play');
  await stepUntil('the next round runs', 1, (seconds) => window.describeRound().secondsLeft < seconds, TUNING.roundSeconds);
  assert.deepEqual((await readRound(page)).players.map((player) => player.warmSeconds), playerIndexes.map(() => 0), 'the next round starts with no warm seconds');

  // 玩家在结算画面上一前一后地按下时，后一次按下已经属于新的一局，它不会变成动作；这段时间过去之后，按下有作用
  if (OPENING_SECONDS > 0) {
    assert.deepEqual(await actTogether(), playerIndexes.map(() => 0), 'a press right after the restart is no action of the next round');
    await stepUntilAllCanAct(stepper);
    assert.deepEqual(await actTogether(), playerIndexes.map(() => 1), 'every player acts once the opening of the next round is over');
  }
  await page.close();
  return players.map(describeTally);
}

const browser = await chromium.launch();
try {
  for (const seed of seeds) {
    const tallies = await checkRound(browser, seed);
    console.log(`ok   seed ${seed}: a round with ${CHECKED_MODE} from start to restart: ${tallies.join(' / ')}`);
  }
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
}
