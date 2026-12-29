// 量出规则与 bot 的数值，写进 DESIGN.md 的 "Numbers of the build"。用法：node tests/measure-rounds.mjs [一局的数量，没有写时是 1000]
// 两个相同的 bot 玩许多局，"Act" 与 "Aside" 各一组；"Aside" 与每次蓄力都晚一点的玩家各自对 "Act" 再玩一组；
// 然后一个站着不动、不停按键的玩家对 "Act" 玩 200 局。两种 bot 对抗时，座位每一局交换。
// 证据的种类：agent 的模型。它证明不了游戏好玩，也证明不了人看得懂。
import { createActBot, createAsideBot, createStandAndPressBot } from '../src/bots.js';
import { aloneInside, isWithinWalls, leaderOf } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { playRound, STEP_SECONDS } from './simulate.mjs';

const roundCount = Number(process.argv[2] ?? 1000);
const NEWCOMER_ROUNDS = 200;
const FIRST_SEED = 20000;
const HOLE_BY_SECONDS = 15;
const sum = (values) => values.reduce((total, value) => total + value, 0);
const share = (count, total) => `${((100 * count) / total).toFixed(1)}%`;
const mean = (values) => (sum(values) / values.length).toFixed(1);

// 每一次结束的冲撞有一个结果：扔出对手、推开对手、相撞时输了、两个人蓄力一样长，或者 missReason 的一个原因
function outcomesOf(events) {
  const clash = events.find(({ id }) => id === 'clash');
  const outcomes = events.filter(({ id }) => id === 'miss').map(({ reason }) => reason);
  if (clash === undefined) return [...outcomes, ...events.filter(({ id }) => id === 'throw' || id === 'push').map(({ id }) => id)];
  if (clash.winner === null) return clash.isFullClash ? ['same', 'same'] : ['push', 'push'];
  // 赢的玩家可以还按着动作键，那时只有输的玩家的冲撞结束
  const loss = clash.isFullClash ? 'shorter run-up' : 'small against full';
  return clash.dashers.flatMap((isDashing, index) => (isDashing ? [index === clash.winner ? 'throw' : loss] : []));
}

// 一局的测量。createBot 创建两个玩家的 bot，silent 是最后十秒里不再按键的玩家
function measureRound(createBot, seed, silent = null) {
  const seen = { holes: [], throwers: [], outcomes: [], breathless: 0, leaderAtFinale: null, firstThrow: null, bothSeconds: 0, nobodySeconds: 0 };
  const last = playRound([createBot(seed), createBot(seed)], {
    changeDecision: (decision, index, round) => (index === silent && round.secondsLeft <= TUNING.finale.seconds + 1e-6 ? { ...decision, act: false } : decision),
    onStep: ({ round, events }) => {
      const throwers = events.filter(({ id }) => id === 'throw').map(({ player }) => player);
      if (throwers.length > 0) seen.firstThrow ??= throwers.length === 2 ? 'both' : throwers[0];
      seen.throwers.push(...throwers);
      seen.outcomes.push(...outcomesOf(events));
      for (const { id } of events) {
        if (id === 'hole') seen.holes.push(round.elapsedSeconds);
        if (id === 'breathless') seen.breathless += 1;
        if (id === 'finale') seen.leaderAtFinale = leaderOf(round.players, TUNING);
      }
      if (aloneInside(round.players, TUNING) !== -1) return;
      const isInside = ({ state, x, y }) => state !== 'flying' && isWithinWalls({ x, y }, TUNING);
      seen[isInside(round.players[0]) ? 'bothSeconds' : 'nobodySeconds'] += STEP_SECONDS;
    },
  });
  return {
    ...seen,
    warm: last.players.map(({ warmSeconds }) => warmSeconds),
    // 结算写出的次数，以及对手一个人飞出去的全部次数
    counted: last.players.map(({ throws }) => throws),
    single: last.players.map(({ allThrows }) => allThrows),
    winner: leaderOf(last.players, TUNING),
  };
}

function reportPlan(name, createBot) {
  const seeds = Array.from({ length: roundCount }, (unused, index) => FIRST_SEED + index);
  const rounds = seeds.map((seed) => measureRound(createBot, seed));
  const shareOf = (condition) => share(rounds.filter(condition).length, roundCount);
  const meanOf = (valueOf) => mean(rounds.map(valueOf));
  console.log(`\n${roundCount} rounds, "${name}" against "${name}"`);
  console.log(`N2, a new hole by second ${HOLE_BY_SECONDS}: ${shareOf(({ holes }) => holes[0] <= HOLE_BY_SECONDS)} of rounds; holes in a round ${meanOf(({ holes }) => holes.length)}`);
  console.log(`throws in a round ${meanOf(({ throwers }) => throwers.length)}; warm seconds: player 1 ${meanOf(({ warm }) => warm[0])}, player 2 ${meanOf(({ warm }) => warm[1])}`);
  const countedMean = meanOf(({ counted }) => sum(counted));
  const singleMean = meanOf(({ single }) => sum(single));
  const decided = rounds.filter(({ winner }) => winner !== null);
  const loserAhead = decided.filter(({ counted, winner }) => counted[1 - winner] > counted[winner]).length;
  console.log(`throws on the result ${countedMean} of ${singleMean} in which one player flew; the loser has the higher count in ${share(loserAhead, decided.length)} of ${decided.length} decided rounds`);
  const wonBy = (owner) => shareOf(({ winner }) => winner === owner);
  console.log(`won by player 1 ${wonBy(0)}, by player 2 ${wonBy(1)}, draws ${wonBy(null)}`);

  // E2：最后十秒开始时领先的玩家没有赢，并且对手在这十秒里不按键时他会赢
  const changed = seeds.filter((seed, index) => rounds[index].leaderAtFinale !== null && rounds[index].winner !== rounds[index].leaderAtFinale);
  const turned = changed.filter((seed) => {
    const { leaderAtFinale } = rounds[seed - FIRST_SEED];
    return measureRound(createBot, seed, 1 - leaderAtFinale).winner === leaderAtFinale;
  });
  console.log(`E2, rounds turned by a press in the last ten seconds: ${turned.length} of ${roundCount} (the leader changed in ${changed.length})`);

  const first = (owner) => shareOf(({ firstThrow }) => firstThrow === owner);
  console.log(`first throw: player 1 ${first(0)}, player 2 ${first(1)}, both at once ${first('both')}, nobody ${first(null)}`);
  const isByOne = ({ throwers }) => throwers.length >= 4 && throwers.slice(0, 4).every((player) => player === throwers[0]);
  console.log(`the first four throws by one player in ${shareOf(isByOne)} of rounds`);

  const outcomes = Object.entries(Object.groupBy(rounds.flatMap((round) => round.outcomes), (outcome) => outcome));
  const dashCount = sum(outcomes.map(([, list]) => list.length));
  const lines = outcomes.toSorted(([, one], [, other]) => other.length - one.length).map(([outcome, list]) => `${outcome} ${share(list.length, dashCount)}`);
  console.log(`dashes of a player in a round ${(dashCount / roundCount / 2).toFixed(1)}: ${lines.join(', ')}`);
  console.log(
    `out of breath ${meanOf(({ breathless }) => breathless / 2)} times a player and round; no clock runs: both inside ${meanOf(({ bothSeconds }) => bothSeconds)} s, nobody inside ${meanOf(({ nobodySeconds }) => nobodySeconds)} s`,
  );
}

reportPlan('Act', createActBot);
reportPlan('Aside', createAsideBot);

// createBot 创建的玩家对抗一个准时的 "Act"
function reportAgainstAct(name, createBot) {
  const rounds = Array.from({ length: roundCount }, (unused, index) => {
    const seat = index % 2;
    const seed = FIRST_SEED + index;
    const bots = [createActBot(seed), createActBot(seed)];
    bots[seat] = createBot(seed);
    const { players } = playRound(bots);
    const leader = leaderOf(players, TUNING);
    return { hasWon: leader === seat, hasLost: leader === 1 - seat, own: players[seat].allThrows, against: players[1 - seat].allThrows };
  });
  const shareOf = (key) => share(rounds.filter((round) => round[key]).length, roundCount);
  const throwsOf = (key) => mean(rounds.map((round) => round[key]));
  console.log(`${name} against "Act": ${shareOf('hasWon')} to ${shareOf('hasLost')}; throws ${throwsOf('own')} to ${throwsOf('against')}`);
}
console.log(`\n${roundCount} rounds each`);
reportAgainstAct('"Aside"', createAsideBot);
for (const lateSeconds of [0.15, 0.3]) {
  reportAgainstAct(`"Act" ${lateSeconds} s late`, (seed) => createActBot(seed, { lateSeconds }));
  reportAgainstAct(`"Aside" ${lateSeconds} s late`, (seed) => createAsideBot(seed, { lateSeconds }));
}

// 新来的人：每一次按下得到了什么。一次按下得到东西，是它挖了雪、它的冲撞撞到了对手，或者把自己带进了墙里
const newcomer = Array.from({ length: NEWCOMER_ROUNDS }, (unused, index) => {
  const seat = index % 2;
  const seed = FIRST_SEED + roundCount + index;
  const bots = [createActBot(seed), createActBot(seed)];
  bots[seat] = createStandAndPressBot();
  const seen = { presses: 0, digs: 0, hits: 0, entries: 0 };
  let dashStartedInside = false;
  let wasDashing = false;
  const last = playRound(bots, {
    onStep: ({ round, events, inputs }) => {
      const player = round.players[seat];
      if (inputs[seat].isPressed) seen.presses += 1;
      for (const { id } of events.filter((event) => event.player === seat)) {
        if (id === 'dig') seen.digs += 1;
        if (id === 'push' || id === 'throw') seen.hits += 1;
        if (id === 'dash' || id === 'bigDash') dashStartedInside = isWithinWalls(player, TUNING);
      }
      if (wasDashing && player.state === 'standing' && !dashStartedInside && isWithinWalls(player, TUNING)) seen.entries += 1;
      wasDashing = player.state === 'dashing';
    },
  });
  return { ...seen, warm: last.players[seat].warmSeconds, rivalWarm: last.players[1 - seat].warmSeconds, hasWon: leaderOf(last.players, TUNING) === seat };
});
const newcomerMean = (name) => mean(newcomer.map((round) => round[name]));
const usefulOf = ({ digs, hits, entries }) => digs + hits + entries;
const usefulShare = share(sum(newcomer.map(usefulOf)), sum(newcomer.map(({ presses }) => presses)));
console.log(`\n${NEWCOMER_ROUNDS} rounds of a player who stands where the round begins and presses, against "Act"`);
console.log(`presses in a round ${newcomerMean('presses')}; gave something ${usefulShare}: digs ${newcomerMean('digs')}, hits ${newcomerMean('hits')}, entries ${newcomerMean('entries')}`);
console.log(
  `rounds in which no press gave something: ${newcomer.filter((round) => usefulOf(round) === 0).length}; rounds won ${newcomer.filter(({ hasWon }) => hasWon).length}; warm seconds ${newcomerMean('warm')} against ${newcomerMean('rivalWarm')}`,
);
