// 转玻璃的教学做到了哪里，纯函数。它有两半：把玻璃转过来，并排走过一条卡车道；然后转回去，为小汽车举起玻璃。
//   watch = {
//     laneIndex      两个人此刻同时在里面的卡车道，没有时是 null
//     turned         并排走过了一条卡车道，后一半开始
//     carLaneIndex   后一半里要过的小汽车道
//     vehiclesUnder  后一半开始的时候，已经从这块玻璃下面开过的车
//     done           后一半也做到了：一辆车从玻璃下面开过，或者两个人都过了小汽车道
//   }
export const createTurnWatch = () => ({ laneIndex: null, turned: false, carLaneIndex: null, vehiclesUnder: 0, done: false });

const isInside = ({ x }, { left, right }) => x > left && x < right;
const isPast = (workers, { left, right }, direction) => workers.every(({ x }) => (direction > 0 ? x >= right : x <= left));

export function watchTurn(watch, { phase, lanes, workers, pane, direction, tuning }) {
  if (watch.done) return watch;
  if (phase === 'smashed') return createTurnWatch();
  const fitsUnder = (lane) => tuning.vehicles[lane.kind].fitsUnder;
  const { laneIndex, turned, carLaneIndex } = watch;
  if (turned) {
    const done = pane.vehiclesUnder > watch.vehiclesUnder || isPast(workers, lanes[carLaneIndex], direction);
    return { ...watch, done };
  }
  if (laneIndex !== null) {
    const { left, right } = lanes[laneIndex];
    if (isPast(workers, lanes[laneIndex], direction)) {
      // 前面没有小汽车道的时候，两个人已经过了它，后一半不再需要
      const ahead = lanes.findIndex((lane, index) => (index - laneIndex) * direction > 0 && fitsUnder(lane));
      return { laneIndex: null, turned: true, carLaneIndex: ahead === -1 ? null : ahead, vehiclesUnder: pane.vehiclesUnder, done: ahead === -1 };
    }
    // 有一个人退回了出发的那一边，这一次不算
    if (workers.some(({ x }) => (direction > 0 ? x <= left : x >= right))) return createTurnWatch();
    return watch;
  }
  const entered = lanes.findIndex((lane) => !fitsUnder(lane) && workers.every((worker) => isInside(worker, lane)));
  return entered === -1 ? watch : { ...watch, laneIndex: entered };
}
