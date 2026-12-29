// 量出规则与 bot 的数值，写进 DESIGN.md 的 "Numbers of the build"。用法：node tests/measure-rounds.mjs [一局的数量，没有写时是 1000]
// 两个 "Act" 的 bot 玩许多局，然后一个站着不动、不停按键的玩家对 "Act" 玩 200 局，座位每一局交换。
// 证据的种类：agent 的模型。它证明不了游戏好玩，也证明不了人看得懂。
import { createActBot, createStandAndPressBot } from '../src/bots.js';
import { isWithinWalls, leaderOf } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { playRound } from './simulate.mjs';

const roundCount = Number(process.argv[2] ?? 1000);
const NEWCOMER_ROUNDS = 200;
const FIRST_SEED = 20000;
const HOLE_BY_SECONDS = 15;
const createBots = (seed) => [createActBot(seed), createActBot(seed)];
const share = (count, total) => `${((100 * count) / total).toFixed(1)}%`;
const mean = (values) => (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1);

// 一局 "Act" 对 "Act"：{ holes: 每个洞出现的秒数, throws: 扔人的玩家, warm, winner, leaderAtFinale, misses, reasons }。
// silent 是最后十秒里不再按键的玩家
function measureRound(seed, silent = null) {
  const seen = { holes: [], throws: [], dashes: 0, bigDashes: 0, reasons: {}, leaderAtFinale: null, firstThrow: null, doubleThrows: 0 };
  const last = playRound(createBots(seed), {
    changeDecision: (decision, index, round) => (index === silent && round.secondsLeft <= TUNING.finale.seconds + 1e-6 ? { ...decision, act: false } : decision),
    onStep: ({ round, events }) => {
      for (const { id, player, reason } of events) {
        if (id === 'hole') seen.holes.push(round.elapsedSeconds);
        if (id === 'throw') seen.throws.push(player);
        if (id === 'throw' && seen.firstThrow === null) seen.firstThrow = events.filter((event) => event.id === 'throw').length === 2 ? 'both' : player;
        if (id === 'throw' && player === 0 && events.some((event) => event.id === 'throw' && event.player === 1)) seen.doubleThrows += 1;
        if (id === 'dash') seen.dashes += 1;
        if (id === 'bigDash') seen.bigDashes += 1;
        if (id === 'miss') seen.reasons[reason] = (seen.reasons[reason] ?? 0) + 1;
        if (id === 'finale') seen.leaderAtFinale = leaderOf(round.players, TUNING);
      }
    },
  });
  return { ...seen, warm: last.players.map(({ warmSeconds }) => warmSeconds), winner: leaderOf(last.players, TUNING) };
}

const seeds = Array.from({ length: roundCount }, (unused, index) => FIRST_SEED + index);
const rounds = seeds.map((seed) => measureRound(seed));
const early = rounds.filter(({ holes }) => holes[0] <= HOLE_BY_SECONDS).length;
console.log(`${roundCount} rounds, two bots of "Act"`);
console.log(`N2, a new hole by second ${HOLE_BY_SECONDS}: ${share(early, roundCount)} of rounds; holes in a round ${mean(rounds.map(({ holes }) => holes.length))}`);
console.log(`throws in a round ${mean(rounds.map(({ throws }) => throws.length))}; big dashes ${mean(rounds.map(({ bigDashes }) => bigDashes))}, small dashes ${mean(rounds.map(({ dashes }) => dashes))}`);
console.log(`warm seconds: player 1 ${mean(rounds.map(({ warm }) => warm[0]))}, player 2 ${mean(rounds.map(({ warm }) => warm[1]))}`);
const wins = (winner) => share(rounds.filter((round) => round.winner === winner).length, roundCount);
console.log(`won by player 1 ${wins(0)}, by player 2 ${wins(1)}, draws ${wins(null)}`);

// E2：最后十秒开始时领先的玩家没有赢，并且对手在这十秒里不按键时他会赢
const changed = seeds.filter((seed, index) => rounds[index].leaderAtFinale !== null && rounds[index].winner !== rounds[index].leaderAtFinale);
const turned = changed.filter((seed) => {
  const { leaderAtFinale } = rounds[seeds.indexOf(seed)];
  return measureRound(seed, 1 - leaderAtFinale).winner === leaderAtFinale;
});
console.log(`E2, rounds turned by a press in the last ten seconds: ${turned.length} of ${roundCount} (the leader changed in ${changed.length})`);

const first = (owner) => share(rounds.filter(({ firstThrow }) => firstThrow === owner).length, roundCount);
console.log(`first throw: player 1 ${first(0)}, player 2 ${first(1)}, both at once ${first('both')}, nobody ${first(null)}; double throws in a round ${mean(rounds.map(({ doubleThrows }) => doubleThrows))}`);
const byOne = (list) => list.every((player) => player === list[0]);
console.log(`the first four throws by one player ${share(rounds.filter(({ throws }) => throws.length >= 4 && byOne(throws.slice(0, 4))).length, roundCount)}, every throw by one player ${share(rounds.filter(({ throws }) => throws.length > 0 && byOne(throws)).length, roundCount)}`);
const reasons = {};
for (const round of rounds) for (const [reason, count] of Object.entries(round.reasons)) reasons[reason] = (reasons[reason] ?? 0) + count;
const dashTotal = rounds.reduce((sum, { dashes, bigDashes }) => sum + dashes + bigDashes, 0);
console.log(`dashes that hit nobody, share of all dashes: ${Object.entries(reasons).map(([reason, count]) => `${reason} ${share(count, dashTotal)}`).join(', ')}`);

// 新来的人：每一次按下得到了什么。一次按下得到东西，是它挖了雪、它的冲撞撞到了对手，或者把自己带进了墙里
const newcomer = Array.from({ length: NEWCOMER_ROUNDS }, (unused, index) => {
  const seat = index % 2;
  const seed = FIRST_SEED + roundCount + index;
  const bots = [createActBot(seed), createActBot(seed)];
  bots[seat] = createStandAndPressBot();
  const seen = { presses: 0, digs: 0, hits: 0, entries: 0, reasons: {} };
  let dashStartedInside = false;
  let wasDashing = false;
  const last = playRound(bots, {
    onStep: ({ round, events, inputs }) => {
      const player = round.players[seat];
      if (inputs[seat].isPressed) seen.presses += 1;
      for (const { id, player: owner, reason } of events) {
        if (owner !== seat) continue;
        if (id === 'dig') seen.digs += 1;
        if (id === 'push' || id === 'throw') seen.hits += 1;
        if (id === 'dash' || id === 'bigDash') dashStartedInside = isWithinWalls(player, TUNING);
        if (id === 'miss') seen.reasons[reason] = (seen.reasons[reason] ?? 0) + 1;
      }
      if (wasDashing && player.state === 'standing' && !dashStartedInside && isWithinWalls(player, TUNING)) seen.entries += 1;
      wasDashing = player.state === 'dashing';
    },
  });
  return { ...seen, warm: last.players[seat].warmSeconds, rivalWarm: last.players[1 - seat].warmSeconds, hasWon: leaderOf(last.players, TUNING) === seat };
});
const newcomerMean = (name) => mean(newcomer.map((round) => round[name]));
const useful = newcomer.reduce((sum, { digs, hits, entries }) => sum + digs + hits + entries, 0);
const presses = newcomer.reduce((sum, round) => sum + round.presses, 0);
console.log(`\n${NEWCOMER_ROUNDS} rounds of a player who stands where the round begins and presses, against "Act"`);
console.log(`presses in a round ${newcomerMean('presses')}; gave something ${share(useful, presses)}: digs ${newcomerMean('digs')}, hits ${newcomerMean('hits')}, entries ${newcomerMean('entries')}`);
console.log(`rounds in which no press gave something: ${newcomer.filter(({ digs, hits, entries }) => digs + hits + entries === 0).length}; rounds won ${newcomer.filter(({ hasWon }) => hasWon).length}; warm seconds ${newcomerMean('warm')} against ${newcomerMean('rivalWarm')}`);
