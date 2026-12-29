// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，钱的单位是 coin。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 60,
  // 柜台前面的位置，数值是每个位置中心的 x
  seats: { x: [640] },
  // 光每 passSeconds 秒从刀的下面经过一次，第一次在果子放上案板之后 passSeconds 秒。
  // 与经过的时刻相差 cleanSeconds 以内的一次按下是 clean cut；其他时刻的按下是 dull cut，刀卡住 stuckSeconds 秒。
  // clean cut 之后刀休息 restSeconds 秒，这段时间里的按下没有作用，也没有代价
  knife: { passSeconds: 1, cleanSeconds: 0.15, stuckSeconds: 0.6, restSeconds: 0.5 },
  // 两种果子：切几刀，付多少钱，来买它的邻居身上的光能亮多久
  ways: {
    wild: { cuts: 1, pay: 4, lightSeconds: 8 },
    sealed: { cuts: 3, pay: 10, lightSeconds: 14 },
  },
  // 光还剩 thanksLightShare 以上的时候得到果子的邻居多付 thanksCoins；光熄灭之后离开的邻居让店铺失去 lostCoins
  light: { blocks: 8, thanksLightShare: 0.5, thanksCoins: 2, lostCoins: 2 },
  arrival: { firstSeconds: 0.8, nextSeconds: 1 },
  startCoins: 0,
  input: { stickDeadZone: 0.25, tapMilliseconds: 250, resultHoldSeconds: 2 },
};
