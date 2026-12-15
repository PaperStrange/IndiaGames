// 设计者对“borrow 是不是一个决定”的检验：两种 policy 的 bot 用真实的键盘事件，各打同一组 seed。
// 每一局打印一行，最后打印每种 policy 的平均值。打的是 build 出来的游戏，npm run bots 会先 build。
// 用法：npm run bots                 三个默认 seed
//       npm run bots -- 11 12 13     命令行给出的 seed
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { TUNING } from '../src/tuning.js';
import { POLICIES, countLivesTaken, playRound, readLivesTaken } from './bot.mjs';

const DEFAULT_SEEDS = ['1', '2', '3'];
// 同时进行的局数。在 4 核的机器上实测：一次一局，游戏时钟与真实时间在一整局里相差不到 0.02 秒；
// 一次两局，个别帧超过 200 毫秒，Phaser 不把这样的帧的全部时间计入游戏时钟，一局下来游戏时钟慢 0.3 秒以上。
// 每一局都核对两件事，不满足就终止：游戏时钟与真实时间相差不超过 CLOCK_TOLERANCE_SECONDS，
// 帧率不低于 MIN_FRAMES_PER_SECOND。核对不通过，说明这台机器同时在运行别的任务，等那些任务结束再运行。
const PARALLEL_ROUNDS = 1;
const CLOCK_TOLERANCE_SECONDS = 0.3;
const CLOCK_SETTLE_SECONDS = 1;
const MIN_FRAMES_PER_SECOND = 45;

const seeds = process.argv.length > 2 ? process.argv.slice(2) : DEFAULT_SEEDS;
const rounds = POLICIES.flatMap((policy) => seeds.map((seed) => ({ policy, seed })));

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

async function playOneRound({ policy, seed }) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto(`${baseUrl}?seed=${encodeURIComponent(seed)}&lang=en`);
  await page.waitForFunction(() => window.game && window.game.scene.isActive('title'));
  // Phaser 启动后的头 panicMax 帧里，每帧的 delta 不超过 1/60 秒；帧率不到 60 时，游戏时钟在这段时间里慢于真实时间。
  // 等这些帧过去再开始这一局。
  await page.waitForFunction(() => window.game.loop.frame >= window.game.loop.panicMax);
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.game.scene.isActive('play'));
  await countLivesTaken(page);
  // 核对时钟用的首尾两次读数。一局开头的 CLOCK_SETTLE_SECONDS 不算在内：
  // Phaser 把每帧的 delta 取成最近几帧的平均值，scene 启动那一帧偏长的 delta 要过几帧才摊完。
  let first = null;
  let last = null;
  await playRound(page, policy, (round) => {
    if (round.state.elapsedSeconds < CLOCK_SETTLE_SECONDS) return;
    first ??= round;
    last = round;
  });
  // play scene 停止以后，它的 state 仍然保留着这一局结束时的数值
  const state = await page.evaluate(() => ({ ...window.game.scene.getScene('play').state }));
  const livesTaken = await readLivesTaken(page);
  await page.close();

  assert.ok(state.finished, `${policy} seed ${seed}: the round finished`);
  assert.equal(
    livesTaken.byMarkedShades + livesTaken.byUnmarkedShades,
    TUNING.player.lives - state.lives,
    `${policy} seed ${seed}: every lost life is counted for one kind of shade`,
  );
  const wallSeconds = (last.wallMilliseconds - first.wallMilliseconds) / 1000;
  const clockDriftSeconds = last.state.elapsedSeconds - first.state.elapsedSeconds - wallSeconds;
  const framesPerSecond = (last.frame - first.frame) / wallSeconds;
  assert.ok(
    Math.abs(clockDriftSeconds) <= CLOCK_TOLERANCE_SECONDS,
    `${policy} seed ${seed}: the game clock differs from real time by ${clockDriftSeconds.toFixed(2)} s; run again when the machine has no other task`,
  );
  assert.ok(
    framesPerSecond >= MIN_FRAMES_PER_SECOND,
    `${policy} seed ${seed}: the game ran at ${framesPerSecond.toFixed(1)} frames per second; run again when the machine has no other task`,
  );
  return {
    policy,
    seed,
    score: state.score,
    motes: state.collected,
    loans: state.loans,
    livesLeft: state.lives,
    livesTakenByMarkedShades: livesTaken.byMarkedShades,
    livesTakenByUnmarkedShades: livesTaken.byUnmarkedShades,
    secondsSurvived: state.elapsedSeconds,
    clockDriftSeconds,
    framesPerSecond,
  };
}

const describe = (result) =>
  [
    `score ${result.score}`,
    `motes ${result.motes}`,
    `loans ${result.loans}`,
    `lives left ${result.livesLeft}`,
    `lives taken by marked shades ${result.livesTakenByMarkedShades}`,
    `lives taken by shades that never lent ${result.livesTakenByUnmarkedShades}`,
    `survived ${result.secondsSurvived} s`,
  ].join('  ');

const COUNTED = ['score', 'motes', 'loans', 'livesLeft', 'livesTakenByMarkedShades', 'livesTakenByUnmarkedShades', 'secondsSurvived'];

function average(results) {
  const averaged = {};
  for (const key of COUNTED) {
    const mean = results.reduce((sum, result) => sum + result[key], 0) / results.length;
    averaged[key] = mean.toFixed(1);
  }
  return averaged;
}

try {
  const results = [];
  for (let start = 0; start < rounds.length; start += PARALLEL_ROUNDS) {
    results.push(...(await Promise.all(rounds.slice(start, start + PARALLEL_ROUNDS).map(playOneRound))));
  }

  for (const result of results) {
    console.log(`${result.policy}  seed ${result.seed}  ${describe({ ...result, secondsSurvived: result.secondsSurvived.toFixed(1) })}`);
  }
  console.log('');
  for (const policy of POLICIES) {
    const ofPolicy = results.filter((result) => result.policy === policy);
    console.log(`${policy}  average of ${ofPolicy.length} seeds  ${describe(average(ofPolicy))}`);
  }

  const clockDrifts = results.map((result) => result.clockDriftSeconds);
  const frameRates = results.map((result) => result.framesPerSecond);
  console.log(
    `\nclock: rounds played at a time ${Math.min(PARALLEL_ROUNDS, rounds.length)}; over a round the game clock differed from real time by ` +
      `${Math.min(...clockDrifts).toFixed(2)} to ${Math.max(...clockDrifts).toFixed(2)} s, ` +
      `at ${Math.round(Math.min(...frameRates))} to ${Math.round(Math.max(...frameRates))} frames per second`,
  );
} finally {
  await browser.close();
  await server.close();
}
