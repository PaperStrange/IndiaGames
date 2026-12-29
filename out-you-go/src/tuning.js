// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，速度是每秒的 world 像素。位置是图形的中心。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 60,
  // 最后的这段时间里，每一秒温暖的时间按 factor 倍计算
  finale: { seconds: 10, factor: 2 },
  // 领先达到 winningLeadSeconds 才算赢，更小的领先是平局
  winningLeadSeconds: 1,
  field: { left: 30, right: 1250, top: 166, bottom: 590 },
  // 有火的地方的四面墙
  walls: { left: 460, right: 820, top: 268, bottom: 488 },
  fire: { x: 640, y: 378 },
  opening: {
    // 图形的中心在离开口中点这么近的地方可以通过墙
    halfWidth: 32,
    // 飞出去的身体在离每个开口的中点都超过这个距离的地方穿过墙时，留下一个新的洞
    newHoleDistance: 12,
  },
  // 一局开始时就有的两个开口，side 是它所在的墙
  doorways: [
    { x: 460, y: 302, side: 'left' },
    { x: 820, y: 454, side: 'right' },
  ],
  // 每个玩家开始的位置与面向的方向，按玩家编号排列
  starts: [
    { x: 300, y: 302, facing: { x: 1, y: 0 } },
    { x: 980, y: 454, facing: { x: -1, y: 0 } },
  ],
  // 朝着没有开口的墙走、停在原处 blockedSeconds 之后，画面说明要走开口；最早 wallHintPauseSeconds 之后再说一次
  player: { radius: 22, walkSpeed: 230, runUpWalkSpeed: 130, blockedSeconds: 0.5, wallHintPauseSeconds: 3 },
  // 按住动作键蓄力：fullSeconds 之后蓄满，再过 staysFullSeconds 喘不过气，蓄力消失，站住 breathlessSeconds。
  // 喘不过气之前的 lastBreathSeconds，画面说明要松开。蓄满之后每过 steamSeconds，脸的两边各多一团蒸汽
  runUp: { fullSeconds: 0.7, staysFullSeconds: 1, breathlessSeconds: 0.35, lastBreathSeconds: 0.3, steamSeconds: 0.25 },
  // 两张脸第一次都红时，蓄力较短的一方读"蓄力更久的一方扔出对方"，停留这么久
  lessons: { redFacesSeconds: 3 },
  dash: { speed: 640, smallSeconds: 0.14, fullSeconds: 0.38, standSeconds: 0.35, standAfterHitSeconds: 0.15, hitDistance: 50 },
  // 没有蓄满的冲撞把对手推开，蓄满的冲撞把对手扔出去
  push: { speed: 450, seconds: 0.2 },
  throw: { speed: 900, seconds: 0.5 },
  // 落在雪里的时间，每按一次动作键缩短 digSeconds；站起来之后的 safeSeconds 里不会被撞到。
  // 露在雪外面的两条腿每 kickSeconds 踢一次。动作键在雪里一直按着 holdHintSeconds，画面说明要一下一下地按。
  // 在雪里或者站起来之后的 noHopSeconds 里开始的一次按下，没有蓄满就松开时没有冲撞。noHopSeconds 可以在 0.15 到 0.5 之间调整
  snow: { seconds: 1.2, digSeconds: 0.08, safeSeconds: 0.6, noHopSeconds: 0.3, kickSeconds: 0.2, holdHintSeconds: 0.3 },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 2 },
};
