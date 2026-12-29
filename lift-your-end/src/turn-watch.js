// 两个人有没有并排走过一条卡车道，纯函数。play scene 用它决定转玻璃的教学什么时候消失。
//   watch = { laneIndex: 两个人此刻同时在里面的卡车道，没有时是 null, turned: 并排走过了一条 }
export const createTurnWatch = () => ({ laneIndex: null, turned: false });

const isInside = ({ x }, { left, right }) => x > left && x < right;

export function watchTurn(watch, { phase, lanes, workers, direction, tuning }) {
  if (watch.turned) return watch;
  if (phase === 'smashed') return createTurnWatch();
  const { laneIndex } = watch;
  if (laneIndex !== null) {
    const { left, right } = lanes[laneIndex];
    if (workers.every(({ x }) => (direction > 0 ? x >= right : x <= left))) return { laneIndex: null, turned: true };
    // 有一个人退回了出发的那一边，这一次不算
    if (workers.some(({ x }) => (direction > 0 ? x <= left : x >= right))) return createTurnWatch();
    return watch;
  }
  const entered = lanes.findIndex((lane) => !tuning.vehicles[lane.kind].fitsUnder && workers.every((worker) => isInside(worker, lane)));
  return entered === -1 ? watch : { laneIndex: entered, turned: false };
}
