// 标题画面上的试搬：同一条规则，街上没有车，也没有时钟。按键立刻移动自己的人，什么也不会失去。
import { createRoundState, step, workerPositions } from './rules.js';
import { mergeValues, PRACTICE_CHANGES } from './tuning.js';

export function createPractice() {
  const round = createRoundState('plainStreet', 0);
  const tuning = mergeValues(round.tuning, PRACTICE_CHANGES);
  const { left, right, top, bottom } = tuning.field;
  const pose = { ...round.pose, x: (left + right) / 2, y: (top + bottom) / 2 };
  const places = workerPositions(pose, tuning);
  return {
    ...round,
    tuning,
    pose,
    workers: round.workers.map((worker, player) => ({ ...worker, ...places[player] })),
    lanes: round.lanes.map((lane) => ({ ...lane, nextVehicleSeconds: Infinity })),
    vehicles: [],
  };
}

export function stepPractice(practice, inputs, seconds) {
  const { round } = step(practice, inputs, seconds);
  return { ...round, secondsLeft: practice.secondsLeft };
}
