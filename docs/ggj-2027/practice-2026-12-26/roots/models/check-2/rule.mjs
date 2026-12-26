// 数值可由命令行以 name=value 覆盖；flapMetres 为 0 时即 pitches.md 中的规则
export const RULE = {
  roundSeconds: 75, photoSeconds: 15, width: 16, height: 9,
  startFlock: 16, startLoose: 36, spawnSeconds: 0.5, maxDucklings: 120,
  walkSpeed: 4, rowSlowdown: 0.1, joinReach: 0.7, joinPerRow: 0.1,
  honkReach: 2.4, honkPerRow: 0.15, swellSeconds: 0.5, rechargeSeconds: 5, openingSeconds: 1,
  safeSeconds: 1.5, scatterReach: 3, scatterLockSeconds: 0.7,
  // reachLocked 为 1 时，honk 的范围在按键那一刻确定
  flapMetres: 0, flapCost: 1, reachLocked: 0,
};

const STEP = 0.05;
const REACTION_SECONDS = 0.25;
const FAST_PRESS_SECONDS = 1 / 7.5;
const EPSILON = 1e-9;

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
    mixed = Math.imul(mixed ^ (mixed >>> 15), 0x735a2d97);
    return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296;
  };
}

// Math.sqrt 比 Math.hypot 快得多，此处每局调用数十万次
const gapOf = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const rowOf = (goose) => Math.floor(Math.sqrt(goose.flock));
const reachOf = (goose, rule) => rule.honkReach + rule.honkPerRow * rowOf(goose);

// plan 的字段：honkFrom 对方最少几只；margin 距离余量；photoAware 按拍照时刻保留 honk；
// avoid 避开已准备好的对方；interval/clockMode 按钟按键；mash 连续按键；answers 回应；stayBehind 落后到 60 秒
function chooseTarget(self, rival, loose, plan, now, rule, random) {
  const untilPhoto = rule.photoSeconds - (now % rule.photoSeconds);
  if (plan.stayBehind && now < rule.roundSeconds - 15 && self.photos + self.flock >= rival.photos + rival.flock - 1) {
    return { x: rival.x < rule.width / 2 ? rule.width : 0, y: rival.y < rule.height / 2 ? rule.height : 0 };
  }
  const acts = plan.honkFrom !== undefined && !(plan.stayBehind && now < rule.roundSeconds - 15);
  if (acts && now >= self.readyAt - 0.7 && now >= rival.safeUntil - 0.6 && rival.flock >= Math.max(plan.honkFrom, plan.chaseFrom ?? 16)
    && mayHonk(plan, untilPhoto, rule)) return { x: rival.x, y: rival.y };
  const rivalDangerous = plan.avoid && now >= rival.readyAt - 0.6 && self.flock >= 9;
  let best = { x: rule.width / 2, y: rule.height / 2 };
  let bestValue = -Infinity;
  for (let sample = 0; sample < 14 && loose.length > 0; sample += 1) {
    const candidate = loose[Math.floor(random() * loose.length)];
    let neighbours = 0;
    for (const duckling of loose) if (gapOf(duckling, candidate) < 1.5) neighbours += 1;
    let value = neighbours / (1 + gapOf(self, candidate));
    if (rivalDangerous && gapOf(rival, candidate) < reachOf(rival, rule) + 1) value *= 0.3;
    if (value > bestValue) [best, bestValue] = [candidate, value];
  }
  return { x: best.x, y: best.y };
}

// 现在 honk 之后，拍照前一刻是否还能再 honk；若不能，则留到拍照前 lateSeconds 内
function mayHonk(plan, untilPhoto, rule) {
  if (!plan.photoAware) return true;
  return untilPhoto <= plan.lateSeconds || untilPhoto >= rule.swellSeconds + rule.rechargeSeconds + 0.8;
}

function wantsPress(self, rival, plan, now, rule, random) {
  const gap = gapOf(self, rival);
  const ready = now >= self.readyAt - EPSILON && self.honkAt === Infinity;
  const sinceLast = now - self.lastPressAt;
  if (plan.mash) return sinceLast >= FAST_PRESS_SECONDS;
  if (plan.never) return false;
  if (plan.answers) return now >= self.answerAt;
  if (plan.stayBehind && now < rule.roundSeconds - 15) return false;
  if (plan.interval && plan.clockMode === 'a') return sinceLast >= plan.interval - EPSILON;
  const inReach = gap < reachOf(self, rule) - plan.margin;
  const open = now >= rival.safeUntil - rule.swellSeconds;
  if (ready) {
    const untilPhoto = rule.photoSeconds - (now % rule.photoSeconds);
    if (inReach && open && rival.flock >= plan.honkFrom && mayHonk(plan, untilPhoto, rule) && random() < (plan.pressShare ?? 0.35)) return true;
    return plan.interval !== undefined && sinceLast >= plan.interval - EPSILON && inReach && open && rival.flock >= 2;
  }
  // rushBelow：方阵小时连按 flap 抢小鸭
  if (rule.flapMetres > 0 && plan.rushBelow && self.honkAt === Infinity && self.flock <= plan.rushBelow && sinceLast >= FAST_PRESS_SECONDS) return true;
  // 看见对方鼓胸之后，连按 flap 逃出范围；逃不出则不付代价
  if (rule.flapMetres > 0 && self.honkAt === Infinity && rival.honkAt < Infinity && now >= rival.honkAt - rule.swellSeconds + REACTION_SECONDS) {
    const missing = reachOf(rival, rule) + 0.1 - gap;
    const secondsLeft = rival.honkAt - now;
    const presses = Math.ceil(secondsLeft / FAST_PRESS_SECONDS);
    const saved = self.flock - rowOf(self);
    return missing > 0 && missing <= presses * rule.flapMetres + 0.2 && saved > 2 * presses && sinceLast >= FAST_PRESS_SECONDS && now >= self.safeUntil;
  }
  return false;
}

// silenceFrom: { side, second } 从该秒起去掉该玩家的全部按键 (E2 重放)
export function playRound(seed, plans, rule = RULE, silenceFrom = null) {
  const spawnRandom = createRandom(seed * 7 + 1);
  const scatterRandom = [createRandom(seed * 7 + 2), createRandom(seed * 7 + 3)];
  const planRandom = [createRandom(seed * 7 + 4), createRandom(seed * 7 + 5)];
  const place = () => ({ x: spawnRandom() * rule.width, y: spawnRandom() * rule.height, freeAt: 0 });
  const geese = [4, 12].map((x) => ({
    x, y: 4.5, flock: rule.startFlock, photos: 0, readyAt: rule.openingSeconds, honkAt: Infinity, safeUntil: 0,
    lastPressAt: 0, answerAt: Infinity, target: { x, y: 4.5 }, nextChoiceAt: 0,
    idleSeconds: 0, idleRun: 0, longestIdle: 0, honks: 0, honkHits: 0, flaps: 0,
  }));
  const loose = Array.from({ length: rule.startLoose }, place);
  const moments = [];
  let leader = 0;
  let nextSpawnAt = rule.spawnSeconds;
  const ticks = Math.round(rule.roundSeconds / STEP);
  for (let tick = 0; tick < ticks; tick += 1) {
    const now = tick * STEP;
    if (tick === ticks - 10 / STEP) leader = Math.sign(geese[0].photos - geese[1].photos);
    if (now >= nextSpawnAt - EPSILON) {
      nextSpawnAt += rule.spawnSeconds;
      const arrival = place();
      if (loose.length + geese[0].flock + geese[1].flock < rule.maxDucklings) loose.push(arrival);
    }
    // 双方先按同一画面决定，再一起行动
    const presses = geese.map((self, side) => {
      const wanted = wantsPress(self, geese[1 - side], plans[side], now, rule, planRandom[side]);
      return wanted && !(silenceFrom && silenceFrom.side === side && now >= silenceFrom.second - EPSILON);
    });
    const headings = geese.map((self, side) => {
      const rival = geese[1 - side];
      if (now >= self.nextChoiceAt) {
        self.target = chooseTarget(self, rival, loose, plans[side], now, rule, planRandom[side]);
        self.nextChoiceAt = now + 0.3 + planRandom[side]() * 0.3;
      }
      const threatened = rival.honkAt < Infinity && now >= rival.honkAt - rule.swellSeconds + REACTION_SECONDS
        && now >= self.safeUntil && gapOf(self, rival) < reachOf(rival, rule) + 0.3;
      const target = threatened ? { x: 2 * self.x - rival.x, y: 2 * self.y - rival.y } : self.target;
      const length = Math.hypot(target.x - self.x, target.y - self.y);
      return length < 1e-6 ? { x: 0, y: 0, length: 0 } : { x: (target.x - self.x) / length, y: (target.y - self.y) / length, length };
    });
    for (const [side, self] of geese.entries()) {
      const heading = headings[side];
      const ready = now >= self.readyAt - EPSILON && self.honkAt === Infinity;
      const canFlap = rule.flapMetres > 0 && self.honkAt === Infinity;
      if (ready || canFlap) self.idleRun = 0;
      else {
        self.idleSeconds += STEP;
        self.idleRun += STEP;
        self.longestIdle = Math.max(self.longestIdle, self.idleRun);
      }
      let stride = Math.min(heading.length, (rule.walkSpeed - rule.rowSlowdown * rowOf(self)) * STEP);
      if (presses[side]) {
        self.lastPressAt = now;
        self.answerAt = Infinity;
        if (ready) {
          self.honkAt = now + rule.swellSeconds;
          self.readyAt = now + rule.swellSeconds + rule.rechargeSeconds;
          self.lockedReach = reachOf(self, rule);
          self.honks += 1;
          geese[1 - side].answerAt = Math.min(geese[1 - side].answerAt, now + REACTION_SECONDS);
        } else if (canFlap) {
          stride += rule.flapMetres;
          // 最后一只总是留下，此时 flap 不付代价
          const paid = Math.min(rule.flapCost, self.flock - 1);
          self.flock -= paid;
          self.flaps += 1;
          for (let count = 0; count < paid; count += 1) loose.push({ x: self.x, y: self.y, freeAt: now + rule.scatterLockSeconds });
        }
      }
      self.x = clamp(self.x + heading.x * stride, 0, rule.width);
      self.y = clamp(self.y + heading.y * stride, 0, rule.height);
    }
    for (let index = loose.length - 1; index >= 0; index -= 1) {
      const duckling = loose[index];
      if (now < duckling.freeAt) continue;
      const spareLeft = rule.joinReach + rule.joinPerRow * rowOf(geese[0]) - gapOf(geese[0], duckling);
      const spareRight = rule.joinReach + rule.joinPerRow * rowOf(geese[1]) - gapOf(geese[1], duckling);
      const nearest = spareLeft >= spareRight ? 0 : 1;
      if (Math.max(spareLeft, spareRight) <= 0) continue;
      geese[nearest].flock += 1;
      loose.splice(index, 1);
    }
    const hits = [];
    for (const [side, goose] of geese.entries()) {
      if (now < goose.honkAt - EPSILON) continue;
      goose.honkAt = Infinity;
      if (now >= geese[1 - side].safeUntil && gapOf(goose, geese[1 - side]) < (rule.reachLocked ? goose.lockedReach : reachOf(goose, rule))) {
        hits.push(1 - side);
        goose.honkHits += 1;
      }
    }
    for (const side of hits) {
      const goose = geese[side];
      const lost = goose.flock - rowOf(goose);
      if (goose.flock >= 16) moments.push(now);
      goose.flock -= lost;
      goose.safeUntil = now + rule.safeSeconds;
      for (let index = 0; index < lost; index += 1) {
        const angle = scatterRandom[side]() * Math.PI * 2;
        const reach = rule.scatterReach * Math.sqrt(scatterRandom[side]());
        loose.push({ x: clamp(goose.x + Math.cos(angle) * reach, 0, rule.width), y: clamp(goose.y + Math.sin(angle) * reach, 0, rule.height), freeAt: now + rule.scatterLockSeconds });
      }
    }
    if ((tick + 1) % Math.round(rule.photoSeconds / STEP) === 0) for (const goose of geese) goose.photos += goose.flock;
  }
  return { scores: geese.map((goose) => goose.photos), moments, leader, geese, seconds: ticks * STEP };
}
