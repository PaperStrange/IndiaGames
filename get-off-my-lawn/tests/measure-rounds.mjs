// 用 src/rules.js 与两个 "Act" bot 量出 pitch 里的数值，1000 局，不需要浏览器：
//   N2  第 15 秒之前有一个洞在闭合时让至少 8 个格子换主人的局，界限是 90%；以及一局里有几次
//   E2  最后十秒里领先者改变，并且改变来自落后者的一次按键的局，界限是 1000 局里 100 局（docs/ggj-2027/sheets/pitch-table-questions.md）
//   结束时两边相差的格子的中位数，以及一种颜色在结束之前消失的局的比例
// 它量的是 bot（agent model），证明不了人也这样玩。每个处理器核心用一个 worker 玩一部分局，每一局只由 seed 决定。
// 用法：node tests/measure-rounds.mjs [局数] [第一局的 seed]
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { createActBot } from '../src/bots.js';
import { advanceRound, countCells, createRoundState, leaderOf } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';

const N2_SECONDS = 15;
const N2_CELLS = 8;
const N2_SMALLEST_SHARE = 0.9;
const E2_SECONDS = 10;
const E2_SMALLEST_SHARE = 0.1;
// 与 game master 的模型量 E2 时相同的 seed
const FIRST_SEED = 20000;

const LAST_SECONDS_STEP = (TUNING.roundSeconds - E2_SECONDS) * STEPS_PER_SECOND;

// 两个 bot 玩完一局。mutedPlayer 从还剩 E2_SECONDS 秒起不再按动作键，继续转向。
// 返回 { leader, leaderBefore, gap, takenSeconds, wipedAtSeconds, closings }：closings 是让格子换主人的闭合、没有让格子换主人的闭合各有几次，
// 以及有几个洞到时间的时候没有自己的格子；leaderBefore 是还剩 E2_SECONDS 秒时的领先者，
// takenSeconds 是每一次至少 N2_CELLS 个格子换主人的时刻，wipedAtSeconds 是一种颜色第一次消失的时刻
export function playRound(seed, mutedPlayer = null) {
  const bots = [createActBot(seed * 7 + 2), createActBot(seed * 7 + 3)];
  let round = createRoundState('duo', TUNING);
  let leaderBefore = null;
  let wipedAtSeconds = null;
  const takenSeconds = [];
  const closings = { changing: 0, calm: 0 };
  while (!round.finished) {
    if (round.stepCount === LAST_SECONDS_STEP) leaderBefore = leaderOf(round);
    const orders = bots.map((bot, index) => {
      const { x, y, act } = bot(round, index);
      return { x, y, press: act && !(index === mutedPlayer && round.stepCount >= LAST_SECONDS_STEP) };
    });
    const step = advanceRound(round, orders, TUNING);
    round = step.round;
    for (const { id, changedCells } of step.happenings) {
      if (id === 'calm') closings.calm += 1;
      if (id !== 'grow') continue;
      closings.changing += 1;
      const seconds = round.stepCount / STEPS_PER_SECOND;
      if (changedCells.length >= N2_CELLS) takenSeconds.push(seconds);
      if (wipedAtSeconds === null && countCells(round).includes(0)) wipedAtSeconds = seconds;
    }
  }
  const [first, second] = countCells(round);
  closings.empty = round.lastHoleId - round.holes.length - closings.changing - closings.calm;
  return { leader: leaderOf(round), leaderBefore, gap: Math.abs(first - second), takenSeconds, wipedAtSeconds, closings };
}

// 一局的全部数值。isTurned：最后十秒里领先者改变，而落后者不再按动作键的同一局里它没有改变
export function measureRound(seed) {
  const played = playRound(seed);
  const { leader, leaderBefore } = played;
  const isChanged = leaderBefore !== null && leader !== leaderBefore;
  return { ...played, isTurned: isChanged && playRound(seed, 1 - leaderBefore).leader === leaderBefore };
}

const middleOf = (values) => values.toSorted((one, other) => one - other)[Math.floor(values.length / 2)];

function runWorker(seeds) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { seeds } });
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}

async function report(roundCount, firstSeed) {
  const startedAt = performance.now();
  const workerCount = Math.min(roundCount, availableParallelism());
  const seeds = Array.from({ length: roundCount }, (unused, index) => firstSeed + index);
  const parts = Array.from({ length: workerCount }, (unused, part) => seeds.filter((seed) => seed % workerCount === part));
  const rounds = (await Promise.all(parts.map(runWorker))).flat();
  const shareOf = (condition) => rounds.filter(condition).length / roundCount;
  const percent = (share) => `${(share * 100).toFixed(1)}%`;

  const inTime = shareOf(({ takenSeconds }) => takenSeconds.length > 0 && takenSeconds[0] <= N2_SECONDS);
  const timesPerRound = rounds.reduce((sum, { takenSeconds }) => sum + takenSeconds.length, 0) / roundCount;
  console.log(
    `N2 ${inTime >= N2_SMALLEST_SHARE ? 'within' : 'misses'} its limit: a hole that closes turns ${N2_CELLS} cells or more by second ${N2_SECONDS} in ${percent(inTime)} of ${roundCount} rounds (limit ${percent(N2_SMALLEST_SHARE)}), ${timesPerRound.toFixed(1)} times in a round`,
  );
  const turned = rounds.filter(({ isTurned }) => isTurned).length;
  const draws = rounds.filter(({ leader }) => leader === null).length;
  const smallest = roundCount * E2_SMALLEST_SHARE;
  console.log(
    `E2 ${turned >= smallest ? 'within' : 'misses'} its limit: a press turned ${turned} of ${roundCount} rounds in the last ${E2_SECONDS} seconds (limit ${smallest}), ${draws} draws`,
  );
  const wiped = shareOf(({ wipedAtSeconds }) => wipedAtSeconds !== null);
  console.log(`the middle gap at the end is ${middleOf(rounds.map(({ gap }) => gap))} cells, and one colour is gone before the end in ${percent(wiped)} of the rounds`);
  const sumOf = (name) => rounds.reduce((sum, { closings }) => sum + closings[name], 0);
  console.log(`${percent(sumOf('calm') / (sumOf('calm') + sumOf('changing')))} of the holes that close change no cell, and ${(sumOf('empty') / roundCount).toFixed(1)} holes in a round reach their time without a cell of their own`);
  console.log(`measured in ${((performance.now() - startedAt) / 1000).toFixed(1)} s (bots against bots, agent model)`);
}

if (!isMainThread) parentPort.postMessage(workerData.seeds.map(measureRound));
else if (process.argv[1] === fileURLToPath(import.meta.url)) await report(Number(process.argv[2] ?? 1000), Number(process.argv[3] ?? FIRST_SEED));
