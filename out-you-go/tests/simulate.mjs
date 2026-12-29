// 在 Node 里用 src/rules.js 与 src/bots.js 玩一局，每秒 60 步，与浏览器里的一局使用同样的规则。
import { createRoundState, stepRound } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';

export const STEP_SECONDS = 1 / STEPS_PER_SECOND;

// bot 的决定换成规则的 input。wasHeld 是上一步里动作键有没有按着
export const inputOf = ({ x, y, act }, wasHeld) => ({ x, y, isHeld: act, isPressed: act && !wasHeld });

// 从 round 开始玩到时间用完。bots 按玩家编号排列。onStep({ round, events, inputs }) 在每一步之后执行，round 是这一步之后的状态。
// changeDecision(decision, index, round) 可以改变一个 bot 的决定。返回最后的 round
export function playRound(bots, { onStep = () => {}, changeDecision = (decision) => decision, round = createRoundState('duo', TUNING) } = {}) {
  let current = round;
  let held = bots.map(() => false);
  while (current.secondsLeft > 0) {
    const decisions = bots.map((bot, index) => changeDecision(bot(current, index), index, current));
    const inputs = decisions.map((decision, index) => inputOf(decision, held[index]));
    held = decisions.map(({ act }) => act);
    const step = stepRound(current, inputs, STEP_SECONDS, TUNING);
    current = step.round;
    onStep({ ...step, inputs });
  }
  return current;
}
