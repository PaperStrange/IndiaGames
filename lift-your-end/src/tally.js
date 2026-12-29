// 一局里发生了多少事，纯函数。play scene 把它放进结算的数据，session log 因此记下每一局的这些数：
//   smashes               [{ cause, player, atSeconds }]
//   lifts, togetherLifts  举起的次数，以及其中与搭档同时举起的次数（一次合举算一次）
//   firstPassedSeconds    第一辆车从玻璃下面开过的时刻，没有时是 null
//   dragSeconds           两个人沿着玻璃往相反的方向用力的时间
export const createTally = () => ({ smashes: [], lifts: 0, togetherLifts: 0, firstPassedSeconds: null, dragSeconds: 0 });

// 两个人的用力沿着玻璃相反，每个人至少有一半的力气朝着玻璃的方向
const LEAST_PULL = 0.5;
function pullsApart({ workers }, inputs) {
  const deltaX = workers[1].x - workers[0].x;
  const deltaY = workers[1].y - workers[0].y;
  const length = Math.hypot(deltaX, deltaY);
  const [first, second] = inputs.map((input) => (input.x * deltaX + input.y * deltaY) / length / Math.max(1, Math.hypot(input.x, input.y)));
  return first * second < 0 && Math.min(Math.abs(first), Math.abs(second)) >= LEAST_PULL;
}

export function countStep(tally, before, after, inputs, events, seconds) {
  const next = { ...tally, smashes: [...tally.smashes] };
  if (before.phase === 'carry' && pullsApart(before, inputs)) next.dragSeconds += seconds;
  for (const event of events) {
    if (event.type === 'smash') next.smashes.push({ cause: event.cause, player: event.player, atSeconds: after.elapsedSeconds });
    if (event.type === 'lift') next.lifts += 1;
    if (event.type === 'lift' && event.together) next.togetherLifts += 1;
    if (event.type === 'passedUnder') next.firstPassedSeconds ??= after.elapsedSeconds;
  }
  return next;
}

// 与搭档同时发生的举起占全部举起的比例，一次合举是两次举起
export const togetherShare = ({ lifts, togetherLifts }) => (lifts === 0 ? null : (2 * togetherLifts) / lifts);
