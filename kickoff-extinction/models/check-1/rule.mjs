export const STEP_SECONDS = 1 / 60;
const ARENA = { left: 60, right: 1220, top: 60, bottom: 660 };
const CENTRE = { x: 640, y: 360 };
const DIRECTIONS = Array.from({ length: 16 }, (unused, index) => ({ x: Math.cos((index * Math.PI) / 8), y: Math.sin((index * Math.PI) / 8) }));

export const RULE = {
  roundSeconds: 75,
  candles: 5,
  walkSpeed: 300,
  breathingSpeed: 200,
  darkSpeed: 380,
  fullBreathSeconds: 1.2,
  longestHoldSeconds: 2.5,
  shortRange: 110,
  addedRange: 170,
  fullCandles: 4,
  puffRestSeconds: 0.5,
  fullPuffPush: 160,
  spreadSeconds: 2.5,
  touchRange: 70,
  touchCandles: 5,
  sparkPush: 200,
  matchCandles: 3,
  matchDelaySeconds: 1,
  matchRange: 40,
  // 0 表示没有这条规则：蛋糕保持黑暗、对手有火时，每隔这么多秒再失去一块 slice
  darkFeeSeconds: 0,
  // 1 表示黑暗的人吸气时也减到 breathingSpeed
  darkBreathSlows: 0,
};

// 每个 (seed, player, step, channel) 有固定的随机数，重放时删去按键不会改变其他随机数
function chance(seed, player, step, channel) {
  let mixed = (seed * 73856093) ^ ((player + 1) * 19349663) ^ ((step + 1) * 83492791) ^ ((channel + 1) * 2654435761);
  mixed = Math.imul(mixed ^ (mixed >>> 15), 2246822519);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 3266489917);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}

const distance = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const unit = (x, y) => {
  const length = Math.sqrt(x * x + y * y) || 1;
  return { x: x / length, y: y / length };
};
const toward = (from, to) => unit(to.x - from.x, to.y - from.y);

function keepInside(figure) {
  figure.x = Math.min(ARENA.right, Math.max(ARENA.left, figure.x));
  figure.y = Math.min(ARENA.bottom, Math.max(ARENA.top, figure.y));
}

// 从 16 个方向里取一个：半秒后离对手最远，同时不贴墙
function flee(self, rival, speed) {
  let best = DIRECTIONS[0];
  let bestValue = -Infinity;
  const next = { x: 0, y: 0 };
  for (const direction of DIRECTIONS) {
    next.x = self.x + direction.x * speed * 0.5;
    next.y = self.y + direction.y * speed * 0.5;
    keepInside(next);
    const wall = Math.min(next.x - ARENA.left, ARENA.right - next.x, 200) + Math.min(next.y - ARENA.top, ARENA.bottom - next.y, 200);
    const value = Math.sqrt((next.x - rival.x) ** 2 + (next.y - rival.y) ** 2) + wall * 0.5;
    if (value > bestValue) {
      bestValue = value;
      best = direction;
    }
  }
  return best;
}

function leaderOf(players) {
  const value = players.map((player) => player.slices * 10 + player.burning);
  if (value[0] === value[1]) return -1;
  return value[0] > value[1] ? 0 : 1;
}

/*
 * plan 的字段：
 *   breath   数字：吸到这个比例再吹；'match'：吸到刚好吹灭对手剩下的火
 *   ahead    直接走近，并提前准备放开；exact  只在正好够吸到 breath 的距离才开始吸
 *   dodge    对手的气够吹灭自己时后退
 *   onDark   对手黑暗时：'flee' 逃开，'accept' 站住让对手点火，'stall' 逃开并用满气推开对手
 *   ownDark  自己黑暗时：'run' 去取火，'keep' 领先时保持黑暗并逃开，'spite' 边跑边吹灭对手
 *   press    'own' 自己决定；'never'；'afterPress'、'afterPuff' 在对手之后 0.3 s；'clockA'、'clockB' 固定间隔
 *   behind   true：第 60 秒之前保持较少的 slice
 */
export function playRound(rule, plans, seed, muted = -1, log = null) {
  const muteStep = (rule.roundSeconds - 10) * 60;
  const candlesOf = (breath) => (breath >= 1 ? rule.fullCandles : breath >= 0.5 ? 2 : 1);
  const makePlayer = (x, index) => ({
    x, y: 360, burning: rule.candles, spread: 0, held: -1, rest: 0, slices: 0, ready: 0, darkFor: 0,
    delay: 0.1 + 0.15 * chance(seed, index, 0, 1), waitUntil: 0.3 * chance(seed, index, 0, 3), lastPress: 0, answers: [], facing: { x: 1, y: 0 },
  });
  const players = [makePlayer(320, 0), makePlayer(960, 1)];
  const moments = [];
  const idle = [0, 0];
  let bothDarkFor = 0;
  let leaderAtTen = -1;

  for (let step = 0; step < rule.roundSeconds * 60; step += 1) {
    const now = step * STEP_SECONDS;
    if (step === muteStep) leaderAtTen = leaderOf(players);
    // 两个人都只看上一 step 的画面，再同时行动
    const seen = players.map((player) => ({
      x: player.x, y: player.y, burning: player.burning, held: player.held, slices: player.slices,
    }));
    const releases = [false, false];

    players.forEach((self, index) => {
      const plan = plans[index];
      const rival = seen[1 - index];
      const gap = distance(self, rival);
      const breath = self.held < 0 ? 0 : Math.min(1, self.held / rule.fullBreathSeconds);
      const reach = rule.shortRange + rule.addedRange * breath;
      const bothBurn = self.burning > 0 && rival.burning > 0;
      const side = chance(seed, index, Math.floor(step / 50), 2) < 0.5 ? -1 : 1;
      const holdBack = plan.behind && now < rule.roundSeconds - 15 && self.slices + 1 >= rival.slices;
      const secondsLeft = rule.roundSeconds - now;
      const feeLeft = rule.darkFeeSeconds > 0 ? Math.ceil(secondsLeft / rule.darkFeeSeconds) : 0;

      let move;
      let wantsAim = false;
      let target;
      if (plan.breath === 'match') target = rival.burning >= 3 ? 1 : rival.burning === 2 ? 0.5 : 0.02;
      else target = plan.breath;
      const blowOut = plan.ownDark === 'spite' && self.burning === 0 && rival.burning > 0;
      const push = plan.onDark === 'stall' && self.burning > 0 && rival.burning === 0;
      if (blowOut || push) target = 1;

      if (self.burning === 0 && rival.burning === 0) {
        move = plan.ownDark === 'keep' && self.slices > rival.slices ? flee(self, CENTRE, rule.darkSpeed) : toward(self, CENTRE);
      } else if (self.burning === 0) {
        const keep = plan.ownDark === 'keep' && self.slices > rival.slices + feeLeft;
        move = keep ? flee(self, rival, rule.darkSpeed) : toward(self, rival);
      } else if (rival.burning === 0) {
        move = plan.onDark === 'accept' ? toward(self, rival) : flee(self, rival, rule.walkSpeed);
      } else {
        const direct = toward(self, rival);
        const rivalBreath = rival.held < 0.2 ? 0 : Math.min(1, (rival.held - 0.2) / rule.fullBreathSeconds);
        const rivalReach = rule.shortRange + rule.addedRange * rivalBreath;
        const danger = plan.dodge && rival.held >= 0 && candlesOf(rivalBreath) >= Math.min(self.burning, rule.fullCandles)
          && gap < rivalReach + 60 && breath < target;
        const near = plan.ahead ? 85 : target <= 0.1 ? 70 : breath >= target ? rule.shortRange + rule.addedRange * target - 60 : 300;
        const forward = gap > near ? 1 : -0.4;
        move = danger ? flee(self, rival, rule.walkSpeed)
          : unit(direct.x * forward - direct.y * 0.5 * side, direct.y * forward + direct.x * 0.5 * side);
      }

      // 'own' 的开始与放开
      const aimed = bothBurn || blowOut || push;
      const targetReach = rule.shortRange + rule.addedRange * target;
      const gate = push ? 420 : blowOut ? 500
        : plan.exact ? targetReach + rule.breathingSpeed * target * rule.fullBreathSeconds - 5
          : target <= 0.1 ? rule.shortRange - 10 : 460;
      // eager：key 一恢复就开始吸气，不看距离
      const startsOwn = aimed && !holdBack && (plan.eager || (gap < gate && now >= self.waitUntil));
      const inRange = aimed && breath >= target && gap < reach - 5;
      // ahead：人看着脸颊变大，提前准备放开，所以反应时间在气满之前就开始计算
      const counts = plan.ahead ? aimed && gap < targetReach - 5 : inRange;
      if (self.held >= 0 && counts) self.ready += STEP_SECONDS;
      // 提前准备的人放开得也不完全准确：气够之后还有 0 到 0.1 s
      const late = plan.ahead ? 0.4 * (self.delay - 0.1) / 0.6 : 0;
      const letsGo = self.held >= 0 && inRange && self.ready >= self.delay && self.held >= target * rule.fullBreathSeconds + late;

      let starts = false;
      while (self.answers.length > 0 && self.answers[0] + 1.5 < now) self.answers.shift();
      if (plan.press === 'own') starts = startsOwn;
      else if (plan.press === 'afterPress' || plan.press === 'afterPuff') starts = self.answers.length > 0 && now >= self.answers[0];
      else if (plan.press === 'clockA') starts = now - self.lastPress >= plan.interval;
      else if (plan.press === 'clockB') starts = startsOwn || (now - self.lastPress >= plan.interval && !holdBack);
      else if (plan.press === 'mash') starts = true;
      if (muted === index && step >= muteStep) starts = false;

      if (self.rest > 1e-9) {
        self.rest -= STEP_SECONDS;
        idle[index] += STEP_SECONDS;
      } else if (self.held < 0 && starts) {
        self.held = 0;
        self.ready = 0;
        self.lastPress = now;
        if (plan.press.startsWith('after')) self.answers.shift();
        if (plans[1 - index].press === 'afterPress') players[1 - index].answers.push(now + 0.3);
      } else if (self.held >= 0) {
        self.held += STEP_SECONDS;
        const mashRelease = plan.press === 'mash' && self.held >= 4 * STEP_SECONDS;
        if (letsGo || mashRelease || self.held >= rule.longestHoldSeconds - 1e-9) releases[index] = true;
      }
      // 有一个蛋糕黑暗时头跟着走路方向；吹气的那一 step 转向对手
      wantsAim = aimed && releases[index] && !bothBurn;
      if (wantsAim) move = toward(self, rival);
      const facing = bothBurn ? toward(self, rival) : move;
      const breathing = self.held >= 0 && (self.burning > 0 || rule.darkBreathSlows === 1);
      const speed = breathing ? rule.breathingSpeed : self.burning === 0 ? rule.darkSpeed : rule.walkSpeed;
      self.x += move.x * speed * STEP_SECONDS;
      self.y += move.y * speed * STEP_SECONDS;
      self.facing = facing;
      keepInside(self);
    });

    const lost = [0, 0];
    const pushes = [null, null];
    const wasBurning = players.map((player) => player.burning > 0);
    players.forEach((self, index) => {
      if (!releases[index]) return;
      const rival = players[1 - index];
      const breath = Math.min(1, self.held / rule.fullBreathSeconds);
      const direct = toward(self, rival);
      const inside = self.facing.x * direct.x + self.facing.y * direct.y >= Math.cos((35 * Math.PI) / 180);
      if (distance(self, rival) <= rule.shortRange + rule.addedRange * breath && inside) {
        lost[1 - index] = candlesOf(breath);
        pushes[1 - index] = { x: direct.x * rule.fullPuffPush * breath, y: direct.y * rule.fullPuffPush * breath };
      }
      if (log) log(`${now.toFixed(2)} player ${index} puffs, breath ${breath.toFixed(2)}, gap ${distance(self, rival).toFixed(0)}, puts out ${lost[1 - index]}, burning ${players[0].burning}/${players[1].burning}`);
      self.held = -1;
      self.rest = rule.puffRestSeconds;
      self.waitUntil = now + rule.puffRestSeconds + 0.15 * chance(seed, index, step, 3);
      self.delay = 0.1 + 0.15 * chance(seed, index, step, 1);
      if (plans[1 - index].press === 'afterPuff') rival.answers.push(now + 0.3);
    });
    players.forEach((self, index) => {
      if (pushes[index]) {
        self.x += pushes[index].x;
        self.y += pushes[index].y;
        keepInside(self);
      }
      if (lost[index] === 0 || self.burning === 0) return;
      self.burning = Math.max(0, self.burning - lost[index]);
      self.spread = 0;
      if (self.burning === 0) {
        if (wasBurning[1 - index]) players[1 - index].slices += 1;
        self.held = -1;
        self.darkFor = 0;
        moments.push(now);
      }
    });

    const before = players.map((player) => player.burning);
    players.forEach((self, index) => {
      const rival = players[1 - index];
      if (before[index] > 0 && before[index] < rule.candles) {
        self.spread += STEP_SECONDS;
        if (self.spread >= rule.spreadSeconds - 1e-9) {
          self.spread = 0;
          self.burning += 1;
        }
      }
      if (before[index] === 0 && before[1 - index] > 0) {
        self.darkFor += STEP_SECONDS;
        if (rule.darkFeeSeconds > 0 && self.darkFor >= rule.darkFeeSeconds - 1e-9) {
          self.darkFor = 0;
          rival.slices += 1;
        }
        if (distance(self, rival) <= rule.touchRange) {
          self.burning = rule.touchCandles;
          self.spread = 0;
          const apart = distance(self, rival) > 0 ? toward(self, rival) : { x: 1, y: 0 };
          self.x -= apart.x * rule.sparkPush;
          self.y -= apart.y * rule.sparkPush;
          rival.x += apart.x * rule.sparkPush;
          rival.y += apart.y * rule.sparkPush;
          keepInside(self);
          keepInside(rival);
          self.held = -1;
          rival.held = -1;
        }
      }
    });
    if (players[0].burning + players[1].burning === 0) {
      bothDarkFor += STEP_SECONDS;
      if (bothDarkFor >= rule.matchDelaySeconds) {
        const reached = players.map((player) => distance(player, CENTRE) <= rule.matchRange);
        players.forEach((player, index) => { if (reached[index]) player.burning = rule.matchCandles; });
      }
    } else bothDarkFor = 0;
  }
  return { winner: leaderOf(players), moments, idle, leaderAtTen, slices: players.map((player) => player.slices), seconds: rule.roundSeconds };
}

export function playCell(rule, row, column, rounds = 200) {
  const total = { row: 0, column: 0, draw: 0, early: 0, moments: 0, firsts: [], idle: 0, slices: [0, 0], longest: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const rowSide = index % 2;
    const plans = rowSide === 1 ? [column, row] : [row, column];
    const result = playRound(rule, plans, 1 + index * 7919);
    if (result.winner === -1) total.draw += 1;
    else if (result.winner === rowSide) total.row += 1;
    else total.column += 1;
    if (result.moments.length > 0) total.firsts.push(result.moments[0]);
    if (result.moments[0] <= 15) total.early += 1;
    total.moments += result.moments.length;
    total.idle += result.idle[rowSide];
    total.slices[0] += result.slices[rowSide];
    total.slices[1] += result.slices[1 - rowSide];
    total.longest = Math.max(total.longest, result.seconds);
  }
  total.firsts.sort((a, b) => a - b);
  const share = (count) => (100 * count) / rounds;
  return {
    row: share(total.row), column: share(total.column), draw: share(total.draw), early: share(total.early),
    moments: total.moments / rounds, first: total.firsts[Math.floor(total.firsts.length / 2)], idle: total.idle / rounds,
    slices: total.slices.map((value) => value / rounds), longest: total.longest,
  };
}
