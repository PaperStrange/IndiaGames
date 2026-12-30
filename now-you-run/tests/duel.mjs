// 让两个 bot 在 Node 里玩一局，规则与浏览器里的游戏相同。tests/balance.mjs 与单元测试使用它。
import { createComputer } from '../src/bots.js';
import { createRoundState, roundResult, step } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';

const SECONDS_PER_STEP = 1 / STEPS_PER_SECOND;

// 返回 { result, log }。log 记录每一次抓到与每一次换动物发生的时刻，单位是时钟开始走之后的秒。
// watch({ round, events, seconds }) 在每一步之后收到新的 round 与这一步的 events
export function playDuel(plans, tuning, randomSeed, firstHunter = null, watch = () => {}) {
  let round = createRoundState('duo', tuning, randomSeed, firstHunter);
  const computers = plans.map((plan, index) => createComputer(plan, index, STEPS_PER_SECOND));
  const log = [];
  while (round.endReason === null) {
    const { round: next, events } = step(round, computers.map((computer) => computer.decide(round)), SECONDS_PER_STEP, tuning);
    for (const { id, player } of events) if (id === 'catch' || id === 'turn') log.push({ id, player, atSeconds: next.elapsedSeconds });
    round = next;
    watch({ round, events, seconds: SECONDS_PER_STEP });
  }
  return { result: roundResult(round), log };
}
