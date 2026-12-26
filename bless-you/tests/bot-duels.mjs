// 在 Node 里用 src/rules.js 与 src/bots.js 进行许多局，量出三种打法之间的胜负。
// 结果是规则与 bot 的数值，它说明不了人会怎样玩。
// 用法：node tests/bot-duels.mjs [局数]，没有写局数时是 200。每一局 bot 交换左右两边。
import { createBot, PLANS } from '../src/bots.js';
import { advanceRound, canBreathe, createRoundState, roundWinner } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

// 与 60 Hz 的画面相同。胜负对这个数值敏感：1/30 秒一步时 act 与 walkIn 的胜负相反
const STEP_SECONDS = 1 / 60;

export const describeField = (round) => ({
  elapsedSeconds: round.elapsedSeconds,
  players: round.players.map((player, index) => ({ ...player, canAct: canBreathe(round, index) })),
});

export function playDuel(plans, seed) {
  const bots = plans.map((plan, index) => createBot(PLANS[plan], seed * 2 + index));
  let round = createRoundState('duo', TUNING);
  let wasHeld = [false, false];
  const hitSeconds = [];
  while (round.secondsLeft > 0) {
    const field = describeField(round);
    const decisions = bots.map((bot, index) => bot(field, index));
    const inputs = decisions.map(({ x, y, act }, index) => ({
      x,
      y,
      held: act,
      pressed: act && !wasHeld[index],
      released: !act && wasHeld[index],
      interrupted: false,
    }));
    wasHeld = decisions.map(({ act }) => act);
    const step = advanceRound(round, inputs, STEP_SECONDS, TUNING);
    if (step.events.some(({ type, full }) => type === 'hit' && full)) hitSeconds.push(round.elapsedSeconds);
    round = step.round;
  }
  return { round, winner: roundWinner(round), hitSeconds };
}

function describeDuels(first, second, roundCount) {
  const wins = [0, 0];
  const totals = { sneezes: 0, fullSneezes: 0, fullHits: 0 };
  let draws = 0;
  for (let index = 0; index < roundCount; index += 1) {
    const isSwapped = index % 2 === 1;
    const { round, winner } = playDuel(isSwapped ? [second, first] : [first, second], index + 1);
    if (winner === null) draws += 1;
    else wins[isSwapped ? 1 - winner : winner] += 1;
    for (const player of round.players) for (const name of Object.keys(totals)) totals[name] += player[name];
  }
  const percent = (count, whole) => `${((100 * count) / whole).toFixed(1)}%`;
  const perRound = (count) => (count / roundCount).toFixed(1);
  return `${first} ${percent(wins[0], roundCount)}, ${second} ${percent(wins[1], roundCount)}, draw ${percent(draws, roundCount)}; each round ${perRound(totals.sneezes)} sneezes, ${perRound(totals.fullSneezes)} full; ${percent(totals.fullSneezes - totals.fullHits, totals.fullSneezes)} of the full ones miss`;
}

if (process.argv[1] === import.meta.filename) {
  const roundCount = Number(process.argv[2] ?? 200);
  const names = Object.keys(PLANS);
  for (const [position, first] of names.entries()) for (const second of names.slice(position)) console.log(describeDuels(first, second, roundCount));
}
