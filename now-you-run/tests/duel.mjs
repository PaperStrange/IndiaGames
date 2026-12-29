// 让两个 bot 在 Node 里玩一局，规则与浏览器里的游戏相同。tests/balance.mjs 与单元测试使用它。
import { createViewer } from '../src/bots.js';
import { createRoundState, roundResult, step } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';

// bot 每过这么多步重新决定一次方向，人的手也不会每 1/60 秒换一次方向
const STEPS_PER_DECISION = 5;
const SECONDS_PER_STEP = 1 / STEPS_PER_SECOND;

// 返回 { result, log }。log 记录每一次抓到与每一次换动物发生的时刻，单位是一局开始之后的秒
export function playDuel(plans, tuning, randomSeed, firstHunter = null) {
  let round = createRoundState('duo', tuning, randomSeed, firstHunter);
  const viewer = createViewer(STEPS_PER_SECOND);
  const log = [];
  let inputs = plans.map(() => ({ x: 0, y: 0, act: false }));
  for (let stepNumber = 0; round.endReason === null; stepNumber += 1) {
    viewer.remember(round);
    // 按下是一瞬间的事，方向一直按住到下一次决定
    if (stepNumber % STEPS_PER_DECISION === 0) inputs = plans.map((plan, index) => plan(viewer.see(round, index), index));
    else inputs = inputs.map(({ x, y }) => ({ x, y, act: false }));
    const { round: next, events } = step(round, inputs, SECONDS_PER_STEP, tuning);
    for (const { id, player } of events) if (id === 'catch' || id === 'turn') log.push({ id, player, atSeconds: next.elapsedSeconds });
    round = next;
  }
  return { result: roundResult(round), log };
}
