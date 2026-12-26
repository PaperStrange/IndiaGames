// 在 Node 里用 src/rules.js 与 src/bots.js 进行许多局，量出打法之间的胜负。
// 结果是规则与 bot 的数值，它说明不了人会怎样玩。
// 用法：node tests/bot-duels.mjs [局数]，没有写局数时是 200。每两局里有一局，bot 交换左右两边。
import { createBot, PLANS } from '../src/bots.js';
import { advanceRound, canAct, createRoundState, roundEndReason, roundWinner } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

export function playDuel(plans, seed) {
  const bots = plans.map((plan, index) => createBot(PLANS[plan], seed * 2 + index));
  let round = createRoundState('duo', TUNING);
  let rivalTosses = 0;
  while (roundEndReason(round) === null) {
    const field = { ...round, players: round.players.map((player, index) => ({ ...player, canAct: canAct(round, index, TUNING) })) };
    const inputs = bots.map((bot, index) => {
      const { x, act } = bot(field, index);
      return { x, pressed: act };
    });
    const step = advanceRound(round, inputs, TUNING);
    rivalTosses += step.events.filter(({ type, player, owner }) => type === 'toss' && player !== owner).length;
    round = step.round;
  }
  return { round, winner: roundWinner(round), rivalTosses };
}

function describeDuels(first, second, roundCount) {
  const wins = [0, 0];
  const points = [0, 0];
  let draws = 0;
  let tosses = 0;
  for (let index = 0; index < roundCount; index += 1) {
    const isSwapped = index % 2 === 1;
    const { round, winner, rivalTosses } = playDuel(isSwapped ? [second, first] : [first, second], index + 1);
    if (winner === null) draws += 1;
    else wins[isSwapped ? 1 - winner : winner] += 1;
    round.players.forEach(({ score }, seat) => {
      points[isSwapped ? 1 - seat : seat] += score;
    });
    tosses += rivalTosses;
  }
  const percent = (count) => `${((100 * count) / roundCount).toFixed(1)}%`;
  const perRound = (count) => (count / roundCount).toFixed(1);
  return `${first} ${percent(wins[0])}, ${second} ${percent(wins[1])}, draw ${percent(draws)}; each round ${points.map(perRound).join(' to ')} points, ${perRound(tosses)} tosses by the bump of the other one`;
}

if (process.argv[1] === import.meta.filename) {
  const roundCount = Number(process.argv[2] ?? 200);
  const names = Object.keys(PLANS);
  for (const [position, first] of names.entries()) for (const second of names.slice(position)) console.log(describeDuels(first, second, roundCount));
}
