import { STEP_SECONDS, ARENA, between, createRandom, directionTo, distanceBetween, keepInside, playCell } from './shared.mjs';

const RULE = {
  roundSeconds: 72,
  birds: 12,
  walkSpeed: 340,
  fullTrust: 3,
  birdsPerTrust: 4,
  flightSeconds: 0.7,
  peckSeconds: 0.8,
  whistleRestSeconds: 0.3,
  firstPhotoSeconds: 4,
  photoGapSeconds: [3.6, 5],
  lampSeconds: 2.4,
  quietSeconds: 6,
  breadRange: 40,
  breadReturnSeconds: 3,
};

function makePhotoTimes(random) {
  const times = [RULE.firstPhotoSeconds];
  while (times.at(-1) + RULE.photoGapSeconds[1] < RULE.roundSeconds) times.push(times.at(-1) + between(random, ...RULE.photoGapSeconds));
  // 最后一张照片总在一局的末尾
  times[times.length - 1] = RULE.roundSeconds - STEP_SECONDS;
  return times;
}

// 照片一样多时，最后一张有归属的照片决定胜者
function leaderOf(players, lastPhotoWinner) {
  if (players[0].points === players[1].points) return lastPhotoWinner;
  return players[0].points > players[1].points ? 0 : 1;
}

export function playRound(plans, seed) {
  const random = createRandom(seed);
  const makePlayer = (x) => ({ x, y: 360, trust: RULE.fullTrust, bread: false, quiet: 0, rest: 0, points: 0, answerAt: [], pressLeft: between(random, 1.1, 1.6), pressedFor: -1 });
  const players = [makePlayer(400), makePlayer(880)];
  // owner -1：在广场上；busyUntil 之前听不见哨声
  const birds = Array.from({ length: RULE.birds }, () => ({ owner: -1, landsAt: 0, busyUntil: 0 }));
  const photoTimes = makePhotoTimes(random);
  const moments = [];
  const idleSeconds = [0, 0];
  let photoIndex = 0;
  let leaderAtTen = -1;
  let lastPhotoWinner = -1;
  let bread = { x: 640, y: 360 };
  let breadReturnsAt = 0;

  for (let step = 0; step < RULE.roundSeconds * 60; step += 1) {
    const now = step * STEP_SECONDS;
    const sitting = [0, 1].map((owner) => birds.filter((bird) => bird.owner === owner && bird.landsAt <= now).length);
    const presses = [false, false];
    if (step === (RULE.roundSeconds - 10) * 60) leaderAtTen = leaderOf(players, lastPhotoWinner);
    if (!bread && now >= breadReturnsAt) bread = { x: 640, y: between(random, ARENA.top, ARENA.bottom) };

    players.forEach((self, index) => {
      const plan = plans[index];
      if (self.trust < RULE.fullTrust) {
        self.quiet += STEP_SECONDS;
        if (self.quiet >= RULE.quietSeconds) {
          self.quiet = 0;
          self.trust += 1;
        }
      }
      const target = !self.bread && bread ? bread : { x: index === 0 ? 540 : 740, y: 360 };
      if (distanceBetween(self, target) > 6) {
        const move = directionTo(self, target);
        self.x += move.x * RULE.walkSpeed * STEP_SECONDS;
        self.y += move.y * RULE.walkSpeed * STEP_SECONDS;
        keepInside(self);
      }
      const secondsToPhoto = photoTimes[photoIndex] - now;
      const callable = birds.filter((bird) => bird.busyUntil <= now).length;
      const rivalCanCall = players[1 - index].bread || players[1 - index].trust > 0;
      const reach = self.bread ? RULE.birds : self.trust * RULE.birdsPerTrust;
      let press = false;
      if (plan === 'act') {
        const lampPress = secondsToPhoto <= self.pressLeft && secondsToPhoto > RULE.flightSeconds && self.pressedFor !== photoIndex;
        if (lampPress && callable >= 4 && reach > 0 && (sitting[index] < 8 || rivalCanCall)) press = true;
      } else if (plan === 'mash') press = step % 8 === 0;
      else if (plan === 'answer' && self.answerAt.length && now >= self.answerAt[0]) {
        self.answerAt.shift();
        press = true;
      }
      if (self.rest > 0) self.rest -= STEP_SECONDS;
      if (self.rest > 0 || reach === 0) idleSeconds[index] += STEP_SECONDS;
      if (press && self.rest <= 0) {
        presses[index] = true;
        self.pressedFor = photoIndex;
      }
    });

    // 同一 step 的两声哨由 random 决定先后
    const order = random() < 0.5 ? [0, 1] : [1, 0];
    for (const index of order) {
      if (!presses[index]) continue;
      const self = players[index];
      self.rest = RULE.whistleRestSeconds;
      if (self.bread || self.trust > 0) self.quiet = 0;
      players[1 - index].answerAt.push(now + 0.3);
      const withBread = self.bread;
      if (withBread) {
        self.trust = RULE.fullTrust;
        self.bread = false;
        breadReturnsAt = now + RULE.breadReturnSeconds;
      }
      let calls = self.trust * RULE.birdsPerTrust;
      let taken = 0;
      // 先后次序：坐在对手身上的鸟，广场上的鸟，自己身上的鸟（留在原处，再啄一次）
      const order = (bird) => (bird.owner === 1 - index ? 0 : bird.owner === -1 ? 1 : 2);
      const listeners = birds.filter((bird) => bird.busyUntil <= now).sort((a, b) => order(a) - order(b));
      for (const bird of listeners) {
        if (calls === 0) break;
        calls -= 1;
        if (bird.owner === 1 - index) taken += 1;
        if (bird.owner !== index) bird.landsAt = now + RULE.flightSeconds;
        bird.owner = index;
        bird.busyUntil = now + RULE.flightSeconds + RULE.peckSeconds;
      }
      if (taken >= 4) moments.push(now);
      if (!withBread) self.trust = Math.max(0, self.trust - 1);
    }

    players.forEach((self) => {
      if (bread && !self.bread && distanceBetween(self, bread) <= RULE.breadRange) {
        const rival = players.find((player) => player !== self);
        // 两人同时到达时由 random 决定
        const winner = !rival.bread && distanceBetween(rival, bread) <= RULE.breadRange && random() < 0.5 ? rival : self;
        winner.bread = true;
        bread = null;
        breadReturnsAt = Infinity;
      }
    });

    if (now + 1e-9 >= photoTimes[photoIndex]) {
      const inPicture = [0, 1].map((owner) => birds.filter((bird) => bird.owner === owner && bird.landsAt <= now).length);
      players.forEach((self, index) => {
        // 照片归身上鸟更多的人；一样多时没有人得到
        if (inPicture[index] > inPicture[1 - index]) {
          self.points += 1;
          lastPhotoWinner = index;
        }
        self.pressLeft = between(random, 1.1, 1.6);
      });
      photoIndex += 1;
    }
  }
  const [left, right] = players.map((player) => player.points);
  return { winner: leaderOf(players, lastPhotoWinner), moments, idleSeconds, leaderAtTen, scores: [left, right] };
}

for (const [row, column] of [['act', 'never'], ['act', 'answer'], ['act', 'act'], ['act', 'mash'], ['mash', 'act'], ['never', 'never']]) {
  console.log(playCell(playRound, row, column));
}
