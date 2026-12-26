// 全部可调数值，来自 DESIGN.md 的 Rule 表。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 75,
  // 场地在 world 里的位置与尺寸，图形的中心留在里面
  field: { left: 140, top: 125, width: 1000, height: 520 },
  // 两个图形开始时各自离场地中央的距离
  startOffset: 250,
  // 一局开始之后的这段时间里动作键还没有作用。时钟与移动照常进行
  opening: { safeSeconds: 0.7 },
  walk: { speed: 300, breathSpeed: 170 },
  germs: { start: 10, growSeconds: 5, early: 1, full: 5 },
  // 吸气 fullSeconds 秒是满的；满了之后还能忍 holdSeconds 秒，然后自己喷出来。purpleSeconds 时脸开始变紫
  breath: { fullSeconds: 2.5, holdSeconds: 1.5, purpleSeconds: 1 },
  sneeze: { shortestReach: 90, longestReach: 280, halfAngle: Math.PI / 6, restSeconds: 0.8 },
  hit: { flyDistance: 160, flySeconds: 0.3, tumbleSeconds: 0.8, safeSeconds: 1.2 },
  // 走了这么远，第一项教学就做到了
  lesson: { walkDistance: 120 },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
