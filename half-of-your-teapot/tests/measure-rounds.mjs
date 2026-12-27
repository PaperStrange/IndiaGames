// 用 src/rules.js 与两个 "Act" bot 量出 pitch 里的两个数值，每个数值 1000 局，不需要浏览器：
//   N2  第 15 秒之前有一次三滴蜜的 bump 撞到对手的局，界限是 90%；以及这样的撞击在一局里有几次
//   E2  最后十秒里领先者改变，并且改变来自落后者的一次按键的局，界限是 1000 局里 100 局（docs/ggj-2027/sheets/pitch-table-questions.md）
// 它量的是 bot（agent model），证明不了人也这样玩。用法：node tests/measure-rounds.mjs [局数]
import { fileURLToPath } from 'node:url';
import { createActBot } from '../src/bots.js';
import { advanceRound, createRoundState, elapsedSeconds, leaderOf } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';
import { describeField } from './field.mjs';

const N2_SECONDS = 15;
const N2_SMALLEST_SHARE = 0.9;
const E2_SECONDS = 10;
const E2_SMALLEST_SHARE = 0.1;
// 两组局使用不同的 seed，与 game master 的模型相同
const N2_FIRST_SEED = 300000;
const E2_FIRST_SEED = 200000;

const LAST_SECONDS_STEP = (TUNING.roundSeconds - E2_SECONDS) * STEPS_PER_SECOND;

// 两个 bot 玩完一局。mutedPlayer 从还剩 E2_SECONDS 秒起不再按动作键，继续转向。
// 返回 { leader, leaderBefore, bigBumpSeconds }：结束时与还剩 E2_SECONDS 秒时的领先者，每一次三滴蜜的撞击的时刻
export function playRound(seed, mutedPlayer = null) {
  const bots = [createActBot(seed * 2 + 1), createActBot(seed * 2 + 2)];
  let round = createRoundState('duo', seed, TUNING);
  let leaderBefore = null;
  const bigBumpSeconds = [];
  while (!round.finished) {
    if (round.stepCount === LAST_SECONDS_STEP) leaderBefore = leaderOf(round);
    const field = describeField(round);
    const orders = bots.map((bot, index) => {
      const { x, y, act } = bot(field, index);
      return { x, y, press: act && !(index === mutedPlayer && round.stepCount >= LAST_SECONDS_STEP) };
    });
    const startedAt = elapsedSeconds(round);
    const step = advanceRound(round, orders, TUNING);
    round = step.round;
    for (const { id, drops, origins } of step.happenings) {
      if (id === 'hit' && drops === TUNING.honey.fullDrops) bigBumpSeconds.push({ at: startedAt, pieces: origins.length });
    }
  }
  return { leader: leaderOf(round), leaderBefore, bigBumpSeconds };
}

export function measureN2(roundCount) {
  let inTime = 0;
  let bigBumpCount = 0;
  let fullBumpCount = 0;
  const firstSeconds = [];
  for (let index = 0; index < roundCount; index += 1) {
    const { bigBumpSeconds } = playRound(N2_FIRST_SEED + index);
    // 对手剩下的碎片少于八块时，三滴蜜的 bump 带走的也少于八块
    const fullBumps = bigBumpSeconds.filter(({ pieces }) => pieces === TUNING.bump.piecesByDrops.at(-1));
    const firstAt = fullBumps[0]?.at ?? Infinity;
    bigBumpCount += bigBumpSeconds.length;
    fullBumpCount += fullBumps.length;
    firstSeconds.push(firstAt);
    if (firstAt <= N2_SECONDS) inTime += 1;
  }
  const middleFirstSeconds = firstSeconds.toSorted((one, other) => one - other)[Math.floor(roundCount / 2)];
  return { share: inTime / roundCount, bigBumpsPerRound: bigBumpCount / roundCount, fullBumpsPerRound: fullBumpCount / roundCount, middleFirstSeconds };
}

export function measureE2(roundCount) {
  let turned = 0;
  let draws = 0;
  for (let index = 0; index < roundCount; index += 1) {
    const seed = E2_FIRST_SEED + index;
    const { leader, leaderBefore } = playRound(seed);
    if (leader === null) draws += 1;
    if (leaderBefore === null || leader === leaderBefore) continue;
    if (playRound(seed, 1 - leaderBefore).leader === leaderBefore) turned += 1;
  }
  return { turned, draws };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const startedAt = performance.now();
  const roundCount = Number(process.argv[2] ?? 1000);
  const n2 = measureN2(roundCount);
  const share = (n2.share * 100).toFixed(1);
  console.log(`N2 ${n2.share >= N2_SMALLEST_SHARE ? 'within' : 'misses'} its limit: a bump of three drops takes eight pieces by second ${N2_SECONDS} in ${share}% of ${roundCount} rounds (limit ${N2_SMALLEST_SHARE * 100}%), ${n2.bigBumpsPerRound.toFixed(1)} bumps of three drops hit in a round, ${n2.fullBumpsPerRound.toFixed(1)} of them take eight pieces, the first in the middle case at second ${n2.middleFirstSeconds.toFixed(1)}`);
  const e2 = measureE2(roundCount);
  console.log(`E2 ${e2.turned >= roundCount * E2_SMALLEST_SHARE ? 'within' : 'misses'} its limit: a press turned ${e2.turned} of ${roundCount} rounds in the last ${E2_SECONDS} seconds (limit ${roundCount * E2_SMALLEST_SHARE}), ${e2.draws} draws`);
  console.log(`measured in ${((performance.now() - startedAt) / 1000).toFixed(1)} s (bots against bots, agent model)`);
}
