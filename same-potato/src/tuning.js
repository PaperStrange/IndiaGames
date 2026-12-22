// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，钱的单位是 coin，比例写成 0 到 1 的小数。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 75,
  // 一局开始之后的这段时间里按键不成交，所以重新开始时的第二次按下没有作用。时钟与价格照常走
  opening: { safeSeconds: 0.7 },
  player: { coins: 1000 },
  potato: {
    startPrice: 10,
    // 价格每秒增长的比例，以及每一次成交之后跳高的比例
    growthPerSecond: 0.32,
    saleJump: 0.08,
    // 看不见的上限在这两个价格之间，按对数均匀分布
    lowestLimit: 20,
    highestLimit: 1000,
    // 按键的玩家让给对方的部分，占价格的比例
    feeShare: 0.1,
    flightSeconds: 0.35,
    // 一个 potato 爆开之后，过这么久出现下一个
    restSeconds: 1.5,
  },
  // 价格每涨到原来的 ratio 倍算一级：图形大一圈，叫声高一点
  step: { ratio: 1.12 },
  // 图形的半径，从 startPrice 时的最小到 highestLimit 时的最大
  size: { smallestRadius: 60, largestRadius: 230 },
  // 价格达到这里时，底色换成下一种
  heat: { dearPrice: 30, absurdPrice: 100 },
  // 每次按键之后，手显示按下的样子这么久；画出的按键在玩家按过这么多次之后消失
  press: { showSeconds: 0.15, hintPresses: 3 },
  // tapMilliseconds 与 stickDeadZone 由 session log 使用，它按这两个数值读懂手指与摇杆的记录
  input: { resultHoldSeconds: 2, tapMilliseconds: 250, stickDeadZone: 0.25 },
};
