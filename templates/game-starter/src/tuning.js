// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 30,
  // 一局开始之后的这段时间里 dash 还不能用：两个玩家一前一后按下开始时，后一次按下不会用掉一次 dash。时钟与移动照常进行
  opening: { safeSeconds: 0.7 },
  // 一局最后的这段时间，背景能够为它改变样子（见 src/rules.js 的 roundPhase）
  ending: { seconds: 10 },
  player: {
    radius: 18,
    acceleration: 3000,
    maxSpeed: 420,
    damping: 0.02,
    lives: 3,
    safeSeconds: 1.2,
  },
  dash: { speed: 1240, seconds: 0.16, cooldownSeconds: 0.7 },
  mote: { radius: 9, count: 6, score: 10, edgeMargin: 60 },
  combo: { windowSeconds: 1.6, step: 3, maxMultiplier: 5 },
  shade: {
    radius: 16,
    firstSpawnSeconds: 2,
    spawnSeconds: 2.4,
    minSpawnSeconds: 0.9,
    spawnSpeedup: 0.05,
    speed: 110,
    speedGain: 4,
    maxSpeed: 260,
    smashScore: 50,
  },
  // readySeconds 是标题画面上准备好的玩家等待另一个玩家的时间，pointerRestSeconds 之后停着的鼠标指针消失
  input: {
    tapMilliseconds: 250,
    tapTravel: 24,
    steerDeadZone: 24,
    stickDeadZone: 0.25,
    resultHoldSeconds: 2,
    readySeconds: 15,
    pointerRestSeconds: 2,
  },
  // 没有任何输入的时间到了 titleSeconds，游戏回到标题画面，下一个人从头开始。session log 写着玩家停下来的时间，用它决定这个数值
  idle: { titleSeconds: 60 },
  // 标题画面后面的演示：bot 玩的一局，seconds 秒之后重新开始。seed 决定它的随机序列，
  // firstSpawnSeconds 是第一个 shade 出现的时间。这两个数值一起决定两个玩家第一次相遇的样子，改变之后运行 npm run check:stage
  demo: { seed: 'spark-9015', seconds: 20, firstSpawnSeconds: 0.3 },
};
