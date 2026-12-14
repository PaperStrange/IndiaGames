// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。

export function comboMultiplier(combo, tuning) {
  return Math.min(tuning.combo.maxMultiplier, 1 + Math.floor(combo / tuning.combo.step));
}

export function pickupScore(combo, tuning) {
  return tuning.mote.score * comboMultiplier(combo, tuning);
}

export function smashScore(combo, tuning) {
  return tuning.shade.smashScore * comboMultiplier(combo, tuning);
}

export function shadeSpeed(elapsedSeconds, tuning) {
  return Math.min(tuning.shade.maxSpeed, tuning.shade.speed + tuning.shade.speedGain * elapsedSeconds);
}

export function shadeSpawnDelay(elapsedSeconds, tuning) {
  return Math.max(tuning.shade.minSpawnSeconds, tuning.shade.spawnSeconds - tuning.shade.spawnSpeedup * elapsedSeconds);
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
