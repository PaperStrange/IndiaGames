// 快速检查（先运行 npm run build）：从 file:// 地址打开 dist/index.html，两个 bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：一局能够开始、暂停、继续、结束并重新开始，每个玩家的按键同时起作用，途中没有任何错误。
// 用法：node tests/quick.mjs [seed ...]，没有写 seed 时用 1。同一个 seed 每次都得到同样的得分。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TUNING } from '../src/tuning.js';
import { ACT_COOLDOWN_SECONDS, createBots, readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, CHECKED_MODE, createKeyHolder, isSceneActive, playToEnd, startRound } from './play.mjs';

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

  // 全部玩家在同一步里按自己的动作键，每个玩家的动作都发生
  for (let time = 1; time <= ACTS_TOGETHER; time += 1) {
    await page.waitForTimeout(SOUND_END_MILLISECONDS);
    const before = await readRound(page);
    await pressTogether(page, CHECKED_KEYS.map((keys) => keys.act));
    await step();
    const after = await readRound(page);
    for (const index of playerIndexes) {
      assert.equal(after.players[index].actCount, before.players[index].actCount + 1, `time ${time}: player ${index + 1} acts together with the others`);
    }
    await step(Math.ceil((ACT_COOLDOWN_SECONDS + 0.05) * 60));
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

  await playToEnd(page, step, createBots(Number(seed)));
  const { players } = await readResult(page);
  const scores = players.map((player) => player.score);
  for (const [index, { score, hung, snatched }] of players.entries()) {
    assert.ok(score > 0 && hung > 0 && snatched > 0, `player ${index + 1} hangs, snatches and scores (${hung}, ${snatched} and ${score})`);
  }
  assert.ok(players.some(({ caught }) => caught > 0), 'a thief is caught');

  // 结算画面停留之后，一次新的按下开始下一局，得分从 0 开始
  await step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  assert.ok(await isSceneActive(page, 'over'), 'the result screen stays until a new press');
  await page.keyboard.press(CHECKED_KEYS.at(-1).act);
  await waitForScene('play');
  await stepUntil('the next round runs', 1, (seconds) => window.describeRound().secondsLeft < seconds, TUNING.roundSeconds);
  assert.deepEqual((await readRound(page)).players.map((player) => player.score), scores.map(() => 0), 'the next round starts with no score');
  await page.close();
  return scores;
}

const browser = await chromium.launch();
try {
  for (const seed of seeds) {
    const scores = await checkRound(browser, seed);
    console.log(`ok   seed ${seed}: a round with ${CHECKED_MODE} from start to restart, scores ${scores.join('/')}`);
  }
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
}
