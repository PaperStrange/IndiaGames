// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，角度单位是弧度。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 75,
  // 一局开始之后的这段时间里动作键还没有作用：两个玩家一前一后按下开始时，后一次按下不会拉动拉杆。时钟与车照常进行
  opening: { waitSeconds: 0.7 },
  // x 与 y 是岛的中心在 world 里的位置，规则里的坐标以它为原点
  island: { x: 640, y: 360, radius: 280 },
  car: {
    speed: 260,
    turnRadiansPerSecond: 3.6,
    // 一局开始时每辆车离中心的距离
    startDistance: 130,
    // 两辆车的中心靠近到这个距离以内时，它们被推开到这个距离
    gap: 44,
    waterSeconds: 1.2,
  },
  lever: { restSeconds: 0.5, glowSeconds: 1.5 },
  duck: {
    atStart: 3,
    roofLimit: 3,
    // 车顶没有鸭子的车从水里回来时得到这么多只
    gift: 1,
    reach: 44,
    waitSeconds: 1.5,
    // 鸭子离中心的距离，以岛的半径的比例给出
    nearest: 0.55,
    farthest: 0.85,
  },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
