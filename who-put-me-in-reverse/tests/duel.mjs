// 在 Node 里让两个 bot 按真实的规则玩完一局，不画画面。bot 每一步都看一次场地。
import { createBot, createRandom, PLANS } from '../src/bots.js';
import { advanceRound, createRoundState, gearOf, isInWater, roundEndReason, roundResult } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

// 规则的 round 换成 bot 看到的 field，形状见 src/bots.js
export const fieldOf = (round) => ({
  elapsedSeconds: round.elapsedSeconds,
  duck: round.duck,
  players: round.players.map((player, index) => ({
    ...player,
    gear: gearOf(round, index),
    isInWater: isInWater(player),
    isKeyAwake: round.openingSecondsLeft === 0 && player.restSecondsLeft === 0,
  })),
});

// planIds 按玩家编号排列，返回 roundResult 的结果，加上每个玩家的键没有作用的秒数 idleSeconds
export function playDuel(planIds, seed) {
  const random = createRandom(seed);
  const bots = planIds.map((id, index) => createBot(PLANS[id], createRandom(seed * 1000 + index)));
  const idleSeconds = [0, 0];
  let round = createRoundState('duo', random, TUNING);
  while (roundEndReason(round) === null) {
    const field = fieldOf(round);
    field.players.forEach(({ isKeyAwake, ducks }, index) => {
      if (!isKeyAwake || ducks === 0) idleSeconds[index] += 1 / 60;
    });
    const inputs = bots.map((bot, index) => {
      const { x, act } = bot(field, index);
      return { steer: x, pressed: act };
    });
    round = advanceRound(round, inputs, random, TUNING).round;
  }
  return { ...roundResult(round, 'timeUp'), idleSeconds };
}
