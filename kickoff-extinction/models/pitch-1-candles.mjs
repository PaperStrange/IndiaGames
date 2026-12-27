import { STEP_SECONDS, between, createRandom, directionTo, distanceBetween, fleeDirection, keepInside, playCell } from './shared.mjs';

const RULE = {
  roundSeconds: 75,
  candles: 5,
  walkSpeed: 300,
  breathingSpeed: 200,
  darkSpeed: 380,
  fullBreathSeconds: 1.2,
  longestHoldSeconds: 2.5,
  shortRange: 110,
  addedRange: 170,
  halfAngleDegrees: 35,
  puffRestSeconds: 0.5,
  fullPuffPush: 160,
  spreadSeconds: 2.5,
  touchRange: 70,
  touchCandles: 5,
  sparkPush: 200,
  matchCandles: 3,
  matchDelaySeconds: 1,
  matchRange: 40,
};
const CENTRE = { x: 640, y: 360 };

const candlesPutOut = (breath) => (breath >= 1 ? 4 : breath >= 0.5 ? 2 : 1);

// slice 相同时，亮着的蜡烛多的人领先
function leaderOf(players) {
  const value = players.map((player) => player.slices * 10 + player.burning);
  return value[0] === value[1] ? -1 : value[0] > value[1] ? 0 : 1;
}

export function playRound(plans, seed) {
  const random = createRandom(seed);
  const makePlayer = (x, facing) => ({
    x, y: 360, facing: { x: facing, y: 0 }, burning: RULE.candles, spread: 0, held: -1, rest: 0, slices: 0,
    aimDelay: between(random, 0.1, 0.25), answerAt: [], waitUntil: 0, side: random() < 0.5 ? -1 : 1, sideUntil: 0,
  });
  const players = [makePlayer(320, 1), makePlayer(960, -1)];
  const moments = [];
  const idleSeconds = [0, 0];
  let bothDarkFor = 0;
  let leaderAtTen = -1;

  for (let step = 0; step < RULE.roundSeconds * 60; step += 1) {
    const now = step * STEP_SECONDS;
    const releases = [false, false];
    if (step === (RULE.roundSeconds - 10) * 60) leaderAtTen = leaderOf(players);

    players.forEach((self, index) => {
      const rival = players[1 - index];
      const plan = plans[index];
      const gap = distanceBetween(self, rival);
      const breath = self.held < 0 ? 0 : Math.min(1, self.held / RULE.fullBreathSeconds);
      if (now >= self.sideUntil) {
        self.side = random() < 0.5 ? -1 : 1;
        self.sideUntil = now + between(random, 0.5, 1.2);
      }

      let move;
      if (self.burning === 0 && rival.burning === 0) move = directionTo(self, CENTRE);
      else if (self.burning === 0) move = directionTo(self, rival);
      else if (rival.burning === 0) move = fleeDirection(self, rival);
      else {
        const toRival = directionTo(self, rival);
        const wantsQuick = plan === 'quick' || plan === 'mash';
        const nearEnough = wantsQuick ? 80 : breath >= 1 ? 200 : 300;
        const forward = gap > nearEnough ? 1 : -0.4;
        move = { x: toRival.x * forward - toRival.y * 0.5 * self.side, y: toRival.y * forward + toRival.x * 0.5 * self.side };
        const length = Math.hypot(move.x, move.y);
        move = { x: move.x / length, y: move.y / length };
      }

      let hold = false;
      const reach = RULE.shortRange + RULE.addedRange * breath;
      const canGain = rival.burning > 0 && self.burning > 0;
      if (plan === 'act') {
        hold = self.held >= 0 || (canGain && gap < 460 && now >= self.waitUntil);
        if (self.held >= 0 && breath >= 1 && gap < reach - 15) {
          self.aimFor = (self.aimFor ?? 0) + STEP_SECONDS;
          if (self.aimFor >= self.aimDelay) hold = false;
        }
      } else if (plan === 'quick') {
        hold = self.held < 0 && canGain && gap < RULE.shortRange - 10 && now >= self.waitUntil;
      } else if (plan === 'mash') {
        hold = step % 8 < 4;
      } else if (plan === 'answer') {
        while (self.answerAt.length && self.answerAt[0] + RULE.fullBreathSeconds + 0.05 < now) self.answerAt.shift();
        hold = self.answerAt.length > 0 && now >= self.answerAt[0];
      }

      self.facing = self.burning > 0 && rival.burning > 0 ? directionTo(self, rival) : move;
      if (self.rest > 0) {
        self.rest -= STEP_SECONDS;
        idleSeconds[index] += STEP_SECONDS;
      } else if (hold || self.held >= 0) {
        if (self.held < 0) self.held = 0;
        self.held += STEP_SECONDS;
        if (!hold || self.held >= RULE.longestHoldSeconds) releases[index] = true;
      }
      const speed = self.burning === 0 ? RULE.darkSpeed : self.held >= 0 ? RULE.breathingSpeed : RULE.walkSpeed;
      self.x += move.x * speed * STEP_SECONDS;
      self.y += move.y * speed * STEP_SECONDS;
      keepInside(self);
    });

    // 两个 puff 在同一 step 里同时计算
    const lost = [0, 0];
    const wasBurning = players.map((player) => player.burning > 0);
    players.forEach((self, index) => {
      if (!releases[index]) return;
      const rival = players[1 - index];
      const breath = Math.min(1, self.held / RULE.fullBreathSeconds);
      const toRival = directionTo(self, rival);
      // 人的瞄准误差：标准差约 12 度
      const error = (random() + random() + random() - 1.5) * 24;
      const angle = Math.acos(Math.min(1, self.facing.x * toRival.x + self.facing.y * toRival.y)) * 180 / Math.PI + Math.abs(error);
      if (distanceBetween(self, rival) <= RULE.shortRange + RULE.addedRange * breath && angle <= RULE.halfAngleDegrees) {
        lost[1 - index] = candlesPutOut(breath);
        rival.x += toRival.x * RULE.fullPuffPush * breath;
        rival.y += toRival.y * RULE.fullPuffPush * breath;
        keepInside(rival);
      }
      self.held = -1;
      self.aimFor = 0;
      self.rest = RULE.puffRestSeconds;
      self.waitUntil = now + RULE.puffRestSeconds + between(random, 0, 0.3);
      self.aimDelay = between(random, 0.1, 0.25);
      rival.answerAt.push(now + 0.3);
    });
    players.forEach((self, index) => {
      if (lost[index] === 0 || self.burning === 0) return;
      self.burning = Math.max(0, self.burning - lost[index]);
      self.spread = 0;
      if (self.burning === 0) {
        // 自己的蛋糕没有火时吹灭对手，不得 slice；变暗的人失去正在吸的气
        if (wasBurning[1 - index]) players[1 - index].slices += 1;
        self.held = -1;
        self.aimFor = 0;
        moments.push(now);
      }
    });

    const burningBefore = players.map((player) => player.burning);
    players.forEach((self, index) => {
      if (self.burning > 0 && self.burning < RULE.candles) {
        self.spread += STEP_SECONDS;
        if (self.spread >= RULE.spreadSeconds) {
          self.spread = 0;
          self.burning += 1;
        }
      }
      if (burningBefore[index] === 0 && burningBefore[1 - index] > 0
        && distanceBetween(self, players[1 - index]) <= RULE.touchRange) {
        self.burning = RULE.touchCandles;
        const rival = players[1 - index];
        const apart = directionTo(self, rival);
        self.x -= apart.x * RULE.sparkPush;
        self.y -= apart.y * RULE.sparkPush;
        rival.x += apart.x * RULE.sparkPush;
        rival.y += apart.y * RULE.sparkPush;
        players.forEach((player) => {
          keepInside(player);
          player.held = -1;
          player.aimFor = 0;
        });
      }
    });
    if (players[0].burning + players[1].burning === 0) {
      bothDarkFor += STEP_SECONDS;
      if (bothDarkFor >= RULE.matchDelaySeconds) {
        const reached = players.map((player) => distanceBetween(player, CENTRE) <= RULE.matchRange);
        players.forEach((player, index) => { if (reached[index]) player.burning = RULE.matchCandles; });
      }
    } else bothDarkFor = 0;
  }

  return { winner: leaderOf(players), moments, idleSeconds, leaderAtTen, scores: players.map((player) => player.slices) };
}

for (const [row, column] of [['act', 'never'], ['act', 'answer'], ['act', 'act'], ['act', 'quick'], ['act', 'mash'], ['mash', 'act'], ['never', 'never']]) {
  console.log(playCell(playRound, row, column));
}
