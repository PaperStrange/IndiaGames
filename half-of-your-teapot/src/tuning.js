// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。
export const TUNING = {
  view: { width: 1280, height: 720 },
  // 茶壶的整个身体留在这个长方形里面
  field: { left: 60, right: 1220, top: 170, bottom: 590 },
  roundSeconds: 75,
  // 一局开始之后的这段时间里 bump 还不能用：两个玩家一前一后按下开始时，后一次按下不会用掉一次 bump。时钟与移动照常进行
  opening: { safeSeconds: 0.7 },
  pot: {
    radius: 36,
    speed: 250,
    slowFactor: 0.5,
    startX: [340, 940],
    startY: 380,
    startDrops: 1,
    startPieces: 12,
    // 两个茶壶的碎片合起来的总数，也是每个茶壶身上的位置的数量
    allPieces: 24,
  },
  honey: { count: 6, fullDrops: 3, reach: 44, respawnSeconds: 1, edgeMargin: 40, potDistance: 150 },
  // 第三滴蜜之后盖子响着的时间。这段时间里 bump 只有两滴蜜的作用
  rattleSeconds: 1.7,
  // secondsByDrops 与 piecesByDrops 的下标是按下动作键时起作用的蜜滴的数量，0 到 3
  bump: {
    speed: 780,
    secondsByDrops: [0.22, 0.26, 0.3, 0.36],
    piecesByDrops: [0, 1, 2, 8],
    restSeconds: 0.8,
    missSlowSeconds: 0.4,
    touchDistance: 72,
  },
  hit: { throwDistance: 180, wobbleSeconds: 0.7, safeSeconds: 1.2 },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
