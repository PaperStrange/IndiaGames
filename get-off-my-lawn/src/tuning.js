// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒。
export const TUNING = {
  view: { width: 1280, height: 720 },
  // 草坪：columns × rows 个正方形的格子，left 与 top 是左上角
  field: { left: 80, top: 180, columns: 28, rows: 10, cellSize: 40 },
  // 开始时的边界：每一行的边界在 x 加上 shifts 里这一行的数值，左边属于玩家 1
  border: { x: 640, shifts: [80, 80, -80, -80, 0, 0, 80, 80, -80, -80] },
  roundSeconds: 75,
  gardener: { speed: 260, startX: [480, 800], startY: 380, edgeMargin: 20 },
  // reach 是洞的中心到撕洞的玩家的距离。中心离洞的中心 radius 以内的格子打开，radius 与 rimRadius 之间的格子是洞边
  hole: { reach: 80, radius: 100, rimRadius: 140, openSeconds: 1.8, restSeconds: 1.2 },
  // 被撕洞的一击甩出去的玩家：到洞中心的距离，踉跄的时间，以及这段时间里的速度的比例
  toss: { distance: 150, tumbleSeconds: 0.9, tumbleSpeedFactor: 0.4 },
  // 教学在一次撕洞至少赢得这么多格子的时候才请玩家按下动作键。起点能赢得 2 个，所以一局从说明位置的那一行开始
  // reasonSeconds 是一个洞没有赢得格子之后，教学说明原因的时间
  lesson: { smallestGain: 3, reasonSeconds: 3 },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
