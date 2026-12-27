// 全部可调数值，来自这个游戏的规则表 "The rule in numbers"。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 72,
  // 一局开始之后的这段时间里还不能甩尾巴：两个玩家一前一后按下开始时，后一次按下不会用掉一次动作。时钟与移动照常进行
  opening: { safeSeconds: 0.7 },
  // 玩家的中心能够到达的范围。上边与下边让图形不碰到 HUD 与教学的文字
  field: { left: 60, right: 1220, top: 166, bottom: 590 },
  player: { speed: 330, shadowSpeed: 400, startPlaces: [{ x: 400, y: 360 }, { x: 880, y: 360 }], eggs: 14 },
  slap: {
    range: 105,
    // 按下的那一步之外，尾巴还摆动这么久
    swingSeconds: 0.2,
    // 从按下开始计算
    restSeconds: 0.3,
    answerSeconds: 0.3,
    slideSpeed: 900,
    slideSeconds: 0.3,
    missSlowSeconds: 0.5,
    missSpeedShare: 0.4,
  },
  rock: { gapSeconds: 6, count: 12, range: 120, eggs: 1, lastEggs: 3, warnSeconds: 2 },
  // 教学：玩家自己走了这么远，就算会走了；两块石头之间走了这么远并且没有被砸到，就算会躲了。
  // 站着不动的玩家在开始之后 runSeconds 秒看到下一项
  lesson: { walkDistance: 200, runSeconds: 4 },
  // 只影响画面：石头落下的样子、被压扁的图形与头上的蛋壳显示的时间
  show: { rockFallSeconds: 0.6, flatSeconds: 1.2, shellSeconds: 1.2 },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
