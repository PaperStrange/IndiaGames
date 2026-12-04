// Every tuning number lives here so a designer can rebalance without reading
// the rules. Change one number, reload, feel it, repeat.
export const CONFIG = {
  roundSeconds: 45,
  player: { r: 9, accel: 1500, maxSpeed: 230, friction: 7, lives: 3, hurtInvuln: 1.2 },
  dash: { speed: 620, time: 0.16, cooldown: 0.7 },
  mote: { r: 6, count: 4, points: 10, comboWindow: 1.6, comboMax: 8 },
  shade: { r: 12, speed: 55, speedGain: 1.4, firstSpawn: 2, spawnEvery: 2.6, spawnFloor: 0.7, spawnRamp: 0.04, points: 25 },
};
