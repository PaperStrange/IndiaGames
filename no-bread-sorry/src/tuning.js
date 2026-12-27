// 全部可调数值，来自 DESIGN.md 的 "The rule in numbers"。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。写成两个数的值是 [最小, 最大]。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 72,
  // 一局开始之后的这段时间里还不能吹哨：两个玩家一前一后按下开始时，后一次按下不会用掉一次哨声。时钟与移动照常进行
  opening: { safeSeconds: 0.7 },
  // 玩家的中心能够到达的范围
  field: { left: 60, right: 1220, top: 60, bottom: 660 },
  player: { speed: 340, startPlaces: [{ x: 400, y: 360 }, { x: 880, y: 360 }] },
  // showSeconds 是吹哨的样子显示的时间，它是 restSeconds 的前一部分
  whistle: { restSeconds: 0.3, showSeconds: 0.15 },
  // 相信一个玩家的程度从 0 到 full，每一级让 birdsPerStep 只鸟相信他的哨声
  belief: { full: 3, birdsPerStep: 4, returnSeconds: 9 },
  // refuseSeconds 是一只鸟拒绝哨声的样子显示的时间，它只影响画面
  bird: { count: 12, flightSeconds: 0.7, peckSeconds: 0.8, refuseSeconds: 0.7 },
  bread: { range: 40, returnSeconds: 10, firstPlace: { x: 640, y: 360 }, xRange: [160, 1120], yRange: [60, 660] },
  photo: { count: 17, firstSeconds: 4, gapSeconds: [3.6, 5], lampSeconds: [2, 2.8] },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
