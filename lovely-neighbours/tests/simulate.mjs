// 在 Node 里用真实的规则函数玩完一局，两个玩家由 src/bots.js 的打法操作。bot-table.mjs 与 bots.test.mjs 使用它。
import { createMemory } from '../src/bots.js';
import { advanceRound, createRoundState, pressKey, walkSpeed } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP_SECONDS = 1 / 30;
// 打法想按键的时候，每一步真的按下的机会，见 DESIGN.md 的 Plans for the bots
const PRESS_CHANCE = 0.6;

// 可以重现的随机序列（mulberry32），返回 0 到 1 的函数
export function createRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// 走向 goal 的移动向量，这一步能够走到时正好停在 goal
function moveToward(player, goal) {
  const [dx, dy] = [goal.x - player.x, goal.y - player.y];
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return { x: 0, y: 0 };
  const share = Math.min(1, distance / (walkSpeed(player, TUNING) * STEP_SECONDS)) / distance;
  return { x: dx * share, y: dy * share };
}

// plans 按玩家编号排列。返回 { round, events }：结束时的一局，以及途中发生的全部 event
export function playRound(plans, seed) {
  const random = createRandom(seed);
  const events = [];
  let round = createRoundState('duo', TUNING);
  let memories = plans.map(() => createMemory());
  while (!round.finished) {
    const view = round;
    const decisions = plans.map((plan, index) => plan(view, index, memories[index], random, TUNING));
    memories = decisions.map(({ memory }) => memory);
    const moves = decisions.map(({ goal }, index) => moveToward(view.players[index], goal));
    // 同一步里两个玩家都按键时，先后由随机数决定
    for (const index of random() < 0.5 ? [0, 1] : [1, 0]) {
      if (!decisions[index].act || random() >= PRESS_CHANCE) continue;
      const { x, y } = moves[index];
      const length = Math.hypot(x, y);
      const pressed = pressKey(round, index, TUNING, length === 0 ? undefined : { x: x / length, y: y / length });
      round = pressed.round;
      events.push(pressed.event);
    }
    const advanced = advanceRound(round, STEP_SECONDS, moves, TUNING);
    round = advanced.round;
    events.push(...advanced.events);
  }
  return { round, events };
}
