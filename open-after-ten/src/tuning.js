// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，钱的单位是 coin。
export const TUNING = {
  view: { width: 1280, height: 720 },
  // 一夜的长短。roundSeconds 是开着门的时间
  roundSeconds: 60,
  morningSeconds: 25,

  // 架子与三个位置的中心 x，从左到右
  layout: { shelfX: 150, seatX: [400, 720, 1040] },

  // 光每 passSeconds 秒从刀的下面经过一次，第一次在果子放上案板之后 passSeconds 秒。
  // 与经过的时刻相差 cleanSeconds 以内的一次按下是 clean cut；其他时刻的按下是 dull cut，刀卡住 stuckSeconds 秒。
  // clean cut 之后刀休息 restSeconds 秒，这段时间里的按下没有作用，也没有代价
  knife: { passSeconds: 1, cleanSeconds: 0.15, stuckSeconds: 0.6, restSeconds: 0.5 },

  // 两种果子：切几刀，第一刀时付出的本钱，卖多少钱，来买它的邻居身上的光能亮多久，这种招牌下面平均多久来一个人
  ways: {
    wild: { cuts: 1, cost: 0, pay: 3, lightSeconds: 8, arrivalSeconds: 2.4 },
    sealed: { cuts: 3, cost: 3, pay: 10, lightSeconds: 14, arrivalSeconds: 3.6 },
  },

  // 光还剩 thanksLightShare 以上的时候得到果子的邻居多付 thanksCoins；光熄灭之后离开的邻居让店铺失去 lostCoins。
  // 刀前面那个人的光与别人的一样变少
  light: { blocks: 8, thanksLightShare: 0.5, thanksCoins: 2, lostCoins: 2 },

  // 从 rushSecond 开始人来得更快。signShare 是想要招牌上那种果子的人的比例，间隔在 spread 的两个倍数之间
  arrival: { firstSeconds: 0.4, spread: [0.6, 1.4], calmFactor: 1.15, rushFactor: 0.6, rushSecond: 36, signShare: 0.8 },

  // Tollbright 的电表：每卖出一件 wild 亮一个点，每卖出一件 sealed 灭一个点。dots 个点全亮之后，公司的探照灯在 lightSeconds 之内扫过柜台。
  // 那一刻刀下面摆着 wild 的时候，果子被拿走，店铺付 fineCoins
  meter: { dots: 6, fineCoins: 15, lightSeconds: [1, 6] },

  shelf: { places: 2 },

  // 早上能买的工具，柜台上放得下 toolPlaces 件
  toolPlaces: 2,
  tools: {
    maker: { price: 30, wildSeconds: 6, sealedSeconds: 10 },
    'second-blade': { price: 80, sealedCuts: 2 },
    basket: { price: 20 },
  },

  // 两个故事留下的东西
  gifts: {
    'roof-box': { pieces: 9 },
    'cutting-hand': { pieces: 15 },
    'warning-bell': { secondsBefore: 3 },
    'rival-stall': { wildPay: -1, sealedPay: 1 },
  },

  // 有故事的客人：等 lightSeconds 秒，latestSecond 之后不再来，说完的话停留 replySeconds 秒
  visits: { seconds: [15, 35], latestSecond: 42, lightSeconds: 20, replySeconds: 2.5, endSeconds: 4, regularSecond: 20 },

  startCoins: 10,
  rents: [40, 65, 80, 100, 120, 135, 150],
  // 上一个星期结束的时候有这么多钱，下一个星期的房租乘以 factor
  higherRent: { fromCoins: 250, factor: 1.5 },

  input: { stickDeadZone: 0.25, tapMilliseconds: 250, resultHoldSeconds: 2 },
};

// 客人在场的时候可以换的三个数。when 是看到什么的时候换，change 把一份 TUNING 的数换成新的。
// tests/measure-second.mjs 用 agent model 量出每一项换过之后的一个星期，结果写在 DESIGN.md 里
export const SECOND_VERSION = [
  { id: 'cleanSeconds', when: 'three presses in a row miss the glow', change: (tuning) => (tuning.knife.cleanSeconds = 0.2) },
  { id: 'fineCoins', when: 'nobody turns away from the search light', change: (tuning) => (tuning.meter.fineCoins = 20) },
  { id: 'rents', when: 'the rent is paid every night without a worry', change: (tuning) => (tuning.rents = [45, 70, 90, 110, 130, 150, 165]) },
];
