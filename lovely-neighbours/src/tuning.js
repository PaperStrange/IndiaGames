// 全部可调数值，来自 DESIGN.md 的 Rules in numbers。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。两个元素的数组按玩家编号排列。
const CYCLES = 4;
const DAY_SECONDS = 8;
const NIGHT_SECONDS = 12;

export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: CYCLES * (DAY_SECONDS + NIGHT_SECONDS),
  cycles: CYCLES,
  daySeconds: DAY_SECONDS,
  nightSeconds: NIGHT_SECONDS,
  // 白天与夜晚的最后这么多秒，天空换成另一种颜色
  warningSeconds: 2,
  walkingArea: { left: 20, right: 1260, top: 110, bottom: 700 },
  // gap 是白天玩家的中心与栅栏之间最小的距离
  fence: { x: 640, gap: 1 },
  starts: [{ x: 540, y: 400 }, { x: 740, y: 400 }],
  walk: { speed: 340, slowPerSock: 34 },
  armsHold: 3,
  cart: { x: 640, y: 400, reach: 60, socksPerDay: 16, secondsPerSock: 0.3 },
  // sentHomeX 是小偷被抓住之后的 x
  catch: { reach: 80, sentHomeX: [60, 1220] },
  hang: { spacing: 70 },
  snatch: { reach: 70 },
  // 距离上一次 lunge 满 fullAfterSeconds 秒时长度是 distance，不满时按比例变短
  lunge: { distance: 45, seconds: 0.12, fullAfterSeconds: 1.2 },
  // 每 width 像素是一条草地，离栅栏最近的一条是 1 分，往外每条多 1 分，最多 highestPoints 分
  strips: { width: 200, highestPoints: 3 },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
