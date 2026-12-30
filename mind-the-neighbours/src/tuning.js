// 全部可调数值。规则与 scene 只读取这里与 days.js 的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，角度单位是度。
export const TUNING = {
  view: { width: 1280, height: 720 },
  // 一局是一天
  roundSeconds: 60,
  // 时钟从第一次凿墙开始，或者过了这么久自己开始
  newsSeconds: 5,
  startBricks: 20,
  crewWage: 7,
  wall: {
    // 一面墙开始时的倾斜角度在这两个值之间
    startLean: { least: 3.5, most: 6.5 },
    // 到这个角度墙自己倒下，砸坏屋顶
    fallLean: 12,
    // 每一块松动的砖让倾斜加快这么多，单位是 1/s²
    tiltGain: { low: 0.15, high: 0.3 },
  },
  chip: {
    // 凿一下把墙推向那一侧的速度，度每秒；每一块砖不同，上下相差 spread 的比例
    push: 8,
    spread: 0.7,
    pauseSeconds: 0.5,
    mostLoose: 8,
  },
  hammer: { leastLoose: 3, swingSeconds: 0.4 },
  gustSeconds: 0.75,
  fallSeconds: 0.35,
  dustSeconds: 1,
  // 第七天，剩下的时间少于这个值的时候走到的墙是 Tobit 自己的房子，它是这一天的最后一面
  tobitWallSeconds: 14,
  input: { tapMilliseconds: 250, tapTravel: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};

// 第二个版本的三个数，每个都由 tests/measure-week.mjs 算过。换一个的时候只换那一个
export const SECOND_VERSION = [
  { id: 'faster-walls', path: ['wall', 'tiltGain'], value: { low: 0.25, high: 0.45 } },
  { id: 'heavier-chisel', path: ['chip', 'push'], value: 11 },
  { id: 'shorter-day', path: ['roundSeconds'], value: 45 },
];
