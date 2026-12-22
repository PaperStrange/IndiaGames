// 快速检查（先运行 npm run build）：两个 bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：一局能够开始、暂停、继续、结束并重新开始，每个玩家的按键同时起作用，途中没有任何错误。
// 用法：node tests/quick.mjs [seed ...]，没有写 seed 时用 1。同一个 seed 每次都得到同样的得分。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { BOTS, PLAYER_KEYS, readResultScores, readRound } from './game.mjs';
import { openStepped, stopOnPageProblems } from './page.mjs';

const startedAt = performance.now();
const seeds = process.argv.length > 2 ? process.argv.slice(2) : ['1'];

// 提供两个玩家的 mode 时检查它，否则检查提供的那一个
const mode = OFFERED_MODES.toSorted((first, second) => MODE_PLAYER_COUNTS[second] - MODE_PLAYER_COUNTS[first])[0];
const playerKeys = PLAYER_KEYS[mode];
const playerIndexes = playerKeys.map((keys, index) => index);

// bot 每 3 步（50 毫秒的游戏时间）决定一次操作
const STEPS_PER_DECISION = 3;
// 全部玩家在同一步里按动作键的次数
const ACTS_TOGETHER = 5;
const BUSY_MILLISECONDS = 50;
// 声音按实际时间播放，推进的时间走在它前面。一个动作的声音在这段时间里结束
const SOUND_END_MILLISECONDS = 250;

// 返回的函数让按住的键正好等于 wanted
function createKeyHolder(page) {
  const held = new Set();
  return async (wanted) => {
    for (const code of held.difference(wanted)) {
      await page.keyboard.up(code);
      held.delete(code);
    }
    for (const code of wanted.difference(held)) {
      await page.keyboard.down(code);
      held.add(code);
    }
  };
}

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

function directionKeys(keys, { x, y }) {
  const codes = [];
  if (x !== 0) codes.push(x > 0 ? keys.right : keys.left);
  if (y !== 0) codes.push(y > 0 ? keys.down : keys.up);
  return codes;
}

async function checkRound(browser, url, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  stopOnPageProblems(page, `seed ${seed}`);
  const { step, stepUntil, waitForScene } = await openStepped(page, `${url}?lang=en&seed=${encodeURIComponent(seed)}`);
  const hold = createKeyHolder(page);

  if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${OFFERED_MODES.indexOf(mode) + 1}`);
  // 每个玩家都按下自己的动作键，一局才开始
  for (const index of playerIndexes) {
    if (index > 0) {
      await step(30);
      assert.ok(await page.evaluate(() => window.game.scene.isActive('title')), `the title screen stays until player ${index + 1} presses`);
    }
    await page.keyboard.press(playerKeys[index].act);
  }
  await waitForScene('play');

  // 全部玩家同时按住自己的方向键，每个玩家都移动
  const start = await readRound(page);
  assert.equal(start.players.length, playerKeys.length, `a round with ${mode} has ${playerKeys.length} players`);
  await hold(new Set(playerKeys.map((keys, index) => (index === 0 ? keys.right : keys.left))));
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
    await pressTogether(page, playerKeys.map((keys) => keys.act));
    await step();
    const after = await readRound(page);
    for (const index of playerIndexes) {
      assert.equal(after.players[index].actCount, before.players[index].actCount + 1, `time ${time}: player ${index + 1} acts together with the others`);
    }
    await step(Math.ceil((TUNING.dash.cooldownSeconds + 0.05) * 60));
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

  // bot 玩到这一局结束
  const isOver = () => page.evaluate(() => window.game.scene.isActive('over'));
  let roundSteps = 0;
  while (!(await isOver())) {
    assert.ok(roundSteps <= (TUNING.roundSeconds + 2) * 60, 'the round ends within its time');
    const round = await readRound(page);
    const wanted = new Set();
    for (const index of playerIndexes) {
      const decision = BOTS[index](round, index);
      for (const code of directionKeys(playerKeys[index], decision)) wanted.add(code);
      if (decision.act) await page.keyboard.press(playerKeys[index].act);
    }
    await hold(wanted);
    await step(STEPS_PER_DECISION);
    roundSteps += STEPS_PER_DECISION;
  }
  await hold(new Set());
  const scores = await readResultScores(page);
  for (const index of playerIndexes) assert.ok(scores[index] > 0, `player ${index + 1} scores (${scores.join(' and ')})`);

  // 结算画面停留之后，一次新的按下开始下一局，得分从 0 开始
  await step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  assert.ok(await isOver(), 'the result screen stays until a new press');
  await page.keyboard.press(playerKeys.at(-1).act);
  await waitForScene('play');
  await stepUntil('the next round runs', 1, (seconds) => window.game.scene.getScene('play').state.secondsLeft < seconds, TUNING.roundSeconds);
  assert.deepEqual((await readRound(page)).players.map((player) => player.score), scores.map(() => 0), 'the next round starts with no score');
  await page.close();
  return scores;
}

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const browser = await chromium.launch();
try {
  for (const seed of seeds) {
    const scores = await checkRound(browser, server.resolvedUrls.local[0], seed);
    console.log(`ok   seed ${seed}: a round with ${mode} from start to restart, scores ${scores.join('/')}`);
  }
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
  await server.close();
}
