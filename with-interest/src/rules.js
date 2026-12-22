// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。

export function comboMultiplier(combo, tuning) {
  return Math.min(tuning.combo.maxMultiplier, 1 + Math.floor(combo / tuning.combo.step));
}

// loan 期间收集的 mote，得分再乘以 tuning.loan.moteScoreMultiplier
export function pickupScore(combo, onLoan, tuning) {
  const loanMultiplier = onLoan ? tuning.loan.moteScoreMultiplier : 1;
  return tuning.mote.score * comboMultiplier(combo, tuning) * loanMultiplier;
}

export function playerMaxSpeed(onLoan, tuning) {
  return tuning.player.maxSpeed * (onLoan ? tuning.loan.maxSpeedMultiplier : 1);
}

export function playerAcceleration(onLoan, tuning) {
  return tuning.player.acceleration * (onLoan ? tuning.loan.accelerationMultiplier : 1);
}

// lender 是离 borrower 最近的 shade；shades 为空时没有 lender，返回 null
export function chooseLender(borrower, shades) {
  let lender = null;
  let lenderDistance = Infinity;
  for (const shade of shades) {
    const distance = Math.hypot(shade.x - borrower.x, shade.y - borrower.y);
    if (distance < lenderDistance) {
      lender = shade;
      lenderDistance = distance;
    }
  }
  return lender;
}

// shade 的速度只取决于它借出过几次 loan：每次加一份 interest，到 maxSpeed 为止
export function shadeSpeed(loansGiven, tuning) {
  return Math.min(tuning.shade.maxSpeed, tuning.shade.baseSpeed + tuning.shade.interestSpeedPerLoan * loansGiven);
}

export function shadeSpawnDelay(elapsedSeconds, tuning) {
  return Math.max(tuning.shade.minSpawnSeconds, tuning.shade.spawnSeconds - tuning.shade.spawnSpeedup * elapsedSeconds);
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
