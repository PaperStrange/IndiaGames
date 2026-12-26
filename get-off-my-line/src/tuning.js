// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 60,
  // 规则每一步前进的时间，与画面每秒的帧数无关
  stepSeconds: 1 / 60,
  // 一局开始之后的这段时间里动作键还没有作用：两个玩家一前一后按下开始时，后一次按下不会变成一次跳跃。时钟与走动照常进行
  opening: { safeSeconds: 0.7 },
  // 绳子上的位置从左边的柱子开始计算，猫只能站在 walkLow 与 walkHigh 之间
  line: { length: 1000, walkLow: 200, walkHigh: 800, startOffset: 250 },
  cat: { walkSpeed: 160, gap: 240 },
  hop: { seconds: 0.42, restSeconds: 0.3 },
  bump: { speed: 560 },
  // 被对手的 bump 抛下绳子，对手得到 rivalPoints；被自己的 bump 抛下绳子，对手得到 ownPoints
  toss: { rivalPoints: 2, ownPoints: 1 },
  // swingSeconds 之后按一次动作键马上回到绳子上，没有按的时候 seconds 之后自己爬上来
  hang: { seconds: 1.2, swingSeconds: 0.5 },
  protection: { seconds: 0.6 },
  // 绳子在画面里的位置：左边的柱子、绳子的高度，以及跳跃的最高点离绳子的距离
  stage: { lineLeft: 140, lineY: 430, titleLineY: 388, hopHeight: 90 },
  // 走过这么远，关于走动的教学就算做到了
  lesson: { walkDistance: 40 },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
