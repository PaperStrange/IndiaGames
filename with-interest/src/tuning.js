// 全部可调数值。规则与 scene 只读取这里的值。
// 长度单位是 world 像素（world 为 1280×720），时间单位是秒，速度单位是像素每秒。
export const TUNING = {
  view: { width: 1280, height: 720 },
  roundSeconds: 45,
  player: {
    radius: 18,
    acceleration: 3000,
    maxSpeed: 420,
    damping: 0.02,
    lives: 3,
    safeSeconds: 1.2,
  },
  // 一次 loan：player 借走 lender 的速度，持续 seconds 秒
  loan: {
    seconds: 2,
    maxSpeedMultiplier: 1.6,
    accelerationMultiplier: 1.6,
    moteScoreMultiplier: 1.5,
    // loan 的最后 warningSeconds 秒是到期警告，警告期间每隔 warningTickSeconds 秒响一声
    warningSeconds: 1,
    warningTickSeconds: 0.25,
  },
  mote: { radius: 9, count: 6, score: 10, edgeMargin: 60 },
  combo: { windowSeconds: 1.6, step: 3, maxMultiplier: 5 },
  shade: {
    radius: 16,
    firstSpawnSeconds: 2,
    spawnSeconds: 2.4,
    minSpawnSeconds: 0.9,
    spawnSpeedup: 0.05,
    baseSpeed: 110,
    // 每借出一次 loan，这个 shade 增加的速度，一直保留到这一局结束
    interestSpeedPerLoan: 105,
    maxSpeed: 530,
  },
  input: { tapMilliseconds: 250, tapTravel: 24, steerDeadZone: 24, stickDeadZone: 0.25, resultHoldSeconds: 0.6 },
};
