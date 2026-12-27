import { STEP_SECONDS, between, createRandom, directionTo, distanceBetween, fleeDirection, keepInside, playCell } from './shared.mjs';

const RULE = {
  roundSeconds: 72,
  rockSeconds: 6,
  walkSpeed: 330,
  shadowSpeed: 400,
  swipeRange: 105,
  shoveSpeed: 900,
  shoveSeconds: 0.3,
  swipeRestSeconds: 0.3,
  missSlowSeconds: 0.5,
  missSlowFactor: 0.4,
  rockRadius: 120,
};

export function playRound(plans, seed) {
  const random = createRandom(seed);
  const makePlayer = (x) => ({
    x, y: 360, rest: 0, slow: 0, shoved: 0, shove: { x: 0, y: 0 }, hits: 0, answerAt: [],
    reactAt: Infinity, bend: 0, bendUntil: 0,
  });
  const players = [makePlayer(400), makePlayer(880)];
  const moments = [];
  const idleSeconds = [0, 0];
  let carrier = random() < 0.5 ? 0 : 1;
  let nextRock = RULE.rockSeconds;
  let leaderAtTen = -1;

  for (let step = 0; step < RULE.roundSeconds * 60; step += 1) {
    const now = step * STEP_SECONDS;
    const presses = [false, false];
    if (step === (RULE.roundSeconds - 10) * 60) leaderAtTen = players[0].hits === players[1].hits ? -1 : players[0].hits < players[1].hits ? 0 : 1;
    players.forEach((self, index) => {
      const rival = players[1 - index];
      const plan = plans[index];
      const gap = distanceBetween(self, rival);
      if (now >= self.bendUntil) {
        self.bend = between(random, -0.7, 0.7);
        self.bendUntil = now + between(random, 0.3, 0.8);
      }
      const base = carrier === index ? directionTo(self, rival) : fleeDirection(self, rival);
      const bend = carrier === index ? self.bend * 0.3 : self.bend;
      const move = { x: base.x * Math.cos(bend) - base.y * Math.sin(bend), y: base.x * Math.sin(bend) + base.y * Math.cos(bend) };
      if (self.shoved > 0) {
        self.shoved -= STEP_SECONDS;
        self.x += self.shove.x * RULE.shoveSpeed * (self.shoved / RULE.shoveSeconds) * STEP_SECONDS;
        self.y += self.shove.y * RULE.shoveSpeed * (self.shoved / RULE.shoveSeconds) * STEP_SECONDS;
      } else {
        const speed = (carrier === index ? RULE.shadowSpeed : RULE.walkSpeed) * (self.slow > 0 ? RULE.missSlowFactor : 1);
        self.x += move.x * speed * STEP_SECONDS;
        self.y += move.y * speed * STEP_SECONDS;
      }
      keepInside(self);
      self.slow -= STEP_SECONDS;
      self.rest -= STEP_SECONDS;
      const ready = self.rest <= 0 && self.shoved <= 0;
      if (!ready) idleSeconds[index] += STEP_SECONDS;

      let press = false;
      if (plan === 'act') {
        // 带着影子：进入范围后立刻反应；没有影子：对手靠近时推开他
        const trigger = carrier === index ? RULE.swipeRange : RULE.swipeRange + 25;
        if (gap <= trigger && self.reactAt === Infinity) self.reactAt = now + between(random, 0.1, 0.3);
        if (gap > trigger + 30) self.reactAt = Infinity;
        if (ready && now >= self.reactAt) {
          press = true;
          self.reactAt = Infinity;
        }
      } else if (plan === 'mash') press = step % 8 === 0;
      else if (plan === 'answer' && self.answerAt.length && now >= self.answerAt[0]) {
        self.answerAt.shift();
        press = true;
      }
      if (press && ready) presses[index] = true;
    });

    const gap = distanceBetween(players[0], players[1]);
    const carrierBefore = carrier;
    players.forEach((self, index) => {
      if (!presses[index]) return;
      const rival = players[1 - index];
      self.rest = RULE.swipeRestSeconds;
      rival.answerAt.push(now + 0.3);
      if (gap > RULE.swipeRange) {
        self.slow = RULE.missSlowSeconds;
        return;
      }
      rival.shoved = RULE.shoveSeconds;
      rival.shove = directionTo(self, rival);
      if (carrierBefore === index) {
        carrier = 1 - index;
        moments.push(now);
      }
    });

    if (now + STEP_SECONDS >= nextRock - 1e-9) {
      const under = players[carrier];
      players.forEach((player, index) => {
        if (index === carrier || distanceBetween(player, under) <= RULE.rockRadius) player.hits += 1;
      });
      // 下一个影子落在没有被压到的人身上
      carrier = 1 - carrier;
      nextRock += RULE.rockSeconds;
      players.forEach((player) => { player.reactAt = Infinity; });
    }
  }
  const [left, right] = players.map((player) => player.hits);
  return { winner: left === right ? -1 : left < right ? 0 : 1, moments, idleSeconds, leaderAtTen, scores: [left, right] };
}

for (const [row, column] of [['act', 'never'], ['act', 'answer'], ['act', 'act'], ['act', 'mash'], ['mash', 'act'], ['never', 'never']]) {
  console.log(playCell(playRound, row, column));
}
