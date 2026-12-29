const STEP = 1 / 60;
const FIELD = { left: 30, right: 1250, top: 166, bottom: 590 };
const REACTION_SECONDS = 0.3;

export const PITCH_RULE = {
  roundSeconds: 75, matRadius: 95, walkSpeed: 260, callRadius: 170, callPauseSeconds: 1.2, emptyPauseSeconds: 1.2,
  earsSeconds: 2.5, catsPerCall: 3, followSeconds: 5, catSpeed: 300, catGap: 46, strollSpeed: 40, movesInAlone: false, guardCats: 0, emptyDrops: false,
};
const MATS = [{ x: 230, y: 378 }, { x: 1050, y: 378 }];

function createRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const mixed = Math.imul(state ^ (state >>> 16), 73244475) >>> 0;
    return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296;
  };
}
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const countBy = (cats, key, seat) => cats.reduce((sum, cat) => sum + (cat[key] === seat ? 1 : 0), 0);

// 近视的计划：最大一群猫除以来回路程，与设计者的文字一致
function chooseNear(me, world) {
  let best = MATS[me.seat];
  let bestValue = 0;
  for (const cat of world.cats) {
    if (cat.lives === me.seat || cat.follows === me.seat) continue;
    let group = cat.lives === 1 - me.seat ? 0.5 : 0;
    for (const other of world.cats) if (other.lives !== me.seat && other.follows !== me.seat && distance(cat, other) < 120) group += 1;
    const value = group / (distance(me, cat) + distance(cat, MATS[me.seat]) + 150);
    if (value > bestValue) { bestValue = value; best = cat; }
  }
  const carried = countBy(world.cats, 'follows', me.seat);
  const toMat = distance(me, MATS[me.seat]);
  if (carried >= 2 || (carried > 0 && (toMat < 260 || world.secondsLeft < toMat / world.rule.walkSpeed + 1.5))) return MATS[me.seat];
  return best;
}

// 远视的计划：计入耳朵恢复、剩余时间、对手损失，以及再接一群再回家
function chooseFar(me, world, plan) {
  const { rule } = world;
  const mat = MATS[me.seat];
  const carried = countBy(world.cats, 'follows', me.seat);
  let least = 9;
  for (const cat of world.cats) if (cat.follows === me.seat) least = Math.min(least, cat.left);
  const homeSeconds = Math.max(0, distance(me, mat) - rule.matRadius - rule.catGap) / rule.walkSpeed;
  let best = mat;
  let bestValue = carried > 0 && homeSeconds < world.secondsLeft ? carried * plan.carry / (homeSeconds + 0.4) : 0.0001;
  for (const cat of world.cats) {
    if (cat.lives === me.seat || cat.follows === me.seat) continue;
    const reachSeconds = Math.max(Math.max(0, distance(me, cat) - rule.callRadius + 20) / rule.walkSpeed, cat.ears + 0.1, me.pause);
    const backSeconds = Math.max(0, distance(cat, mat) - rule.matRadius) / rule.walkSpeed;
    const arrives = reachSeconds + backSeconds < world.secondsLeft;
    if (reachSeconds > world.secondsLeft) continue;
    const worths = [];
    for (const other of world.cats) {
      if (other.lives === me.seat || other.follows === me.seat || distance(cat, other) > 130 || other.ears > reachSeconds + 0.4) continue;
      const loss = other.lives === 1 - me.seat ? plan.robbery : other.follows === 1 - me.seat ? plan.chase : 0;
      worths.push((arrives ? 1 : 0) + loss);
    }
    worths.sort((a, b) => b - a);
    let worth = worths.slice(0, rule.catsPerCall).reduce((a, b) => a + b, 0);
    if (carried > 0 && arrives && reachSeconds + backSeconds < least) worth += carried;
    const value = worth / (reachSeconds + backSeconds * plan.back + 0.5);
    if (value > bestValue) { bestValue = value; best = cat; }
  }
  return best;
}

function decide(plan, me, rival, world) {
  const { rule, cats } = world;
  const seat = me.seat;
  if (plan.kind === 'idle') return { goal: null, press: false };
  if (plan.kind === 'stand') return { goal: null, press: true };
  if (plan.kind === 'spot') {
    const away = plan.away && world.time > plan.from;
    const place = MATS[away ? 1 - seat : seat];
    return { goal: { x: place.x + (seat === 0 ? 1 : -1) * plan.offset, y: 378 }, press: true };
  }
  if (plan.kind === 'undo') {
    const taken = cats.filter((cat) => cat.lastCaller === 1 - seat && cat.lives !== seat && cat.follows !== seat).sort((a, b) => distance(a, me) - distance(b, me));
    const carried = countBy(cats, 'follows', seat);
    const press = taken.some((cat) => distance(cat, me) < rule.callRadius - 5 && cat.sinceEars >= REACTION_SECONDS);
    return { goal: carried > 0 || taken.length === 0 ? MATS[seat] : taken[0], press };
  }
  if (world.time >= me.lookAt) {
    me.lookAt = world.time + (plan.far ? 0.15 : 0.3);
    me.goal = plan.far ? chooseFar(me, world, plan) : chooseNear(me, world);
  }
  const goal = me.goal;
  let gain = 0;
  let near = 0;
  let foreign = 0;
  for (const cat of cats) {
    if (cat.lives === seat || cat.follows === seat) continue;
    const gap = distance(cat, me);
    if (gap < rule.callRadius) foreign += 1;
    if (gap < rule.callRadius - 10 && cat.ears <= 0) gain += 1;
    else if (plan.far && gap < rule.callRadius + plan.hold && cat.ears < 0.3) near += 1;
  }
  if (gain === 0) me.seenAt = -1;
  else if (me.seenAt < 0) me.seenAt = world.time + REACTION_SECONDS + me.random() * 0.1;
  let press = me.seenAt >= 0 && world.time >= me.seenAt && !(gain < rule.catsPerCall && near > 0 && world.secondsLeft > 1);
  const carried = countBy(cats, 'follows', seat);
  // plan.guard：在自家门口且身后没有队伍时，耳朵恢复 0.3 秒后再盖住
  if (plan.guard && rule.guardCats > 0 && gain === 0 && carried === 0) {
    const open = cats.filter((cat) => cat.lives === seat && cat.sinceEars >= REACTION_SECONDS && distance(cat, me) < rule.callRadius).length;
    if (open >= plan.guard) press = true;
  }
  if (plan.mode === 'never') press = false;
  if (plan.mode === 'answer') press = rival.presses.length > 0 && Math.abs(world.time - rival.presses.at(-1) - REACTION_SECONDS) < STEP / 2;
  if (plan.mode === 'behind' && world.secondsLeft > 15) {
    const own = countBy(cats, 'lives', seat) + countBy(cats, 'follows', seat);
    if (own + 1 >= countBy(cats, 'lives', 1 - seat)) press = false;
  }
  const due = world.time - (me.presses.at(-1) ?? 0) >= plan.interval - STEP / 2;
  if (plan.mode === 'clockA') press = due;
  if (plan.mode === 'clockB' && due && foreign === 0 && !(rule.emptyDrops && carried > 0)) press = true;
  return { goal, press };
}

export function playRound(plans, seed, rule = PITCH_RULE, silentSeat = -1) {
  const random = createRandom(seed + 7);
  const cats = [];
  const addCat = (x, y, lives) => cats.push({ x, y, lives, follows: -1, left: 0, ears: 0, sinceEars: 9, lastCaller: lives, heading: random() * Math.PI * 2 });
  for (const seat of [0, 1]) {
    const inward = seat === 0 ? 1 : -1;
    addCat(MATS[seat].x - inward * 20, 340, seat);
    addCat(MATS[seat].x - inward * 20, 416, seat);
    addCat(MATS[seat].x + inward * 140, 378, -1);
  }
  for (const y of [248, 378, 508]) addCat(610 + random() * 60, y, -1);
  const players = [0, 1].map((seat) => ({
    seat, x: MATS[seat].x, y: 378, pause: 0, presses: [], goal: MATS[seat], lookAt: 0, seenAt: -1, random: createRandom(seed * 3 + seat + 99),
    gave: 0, took: 0, guards: 0, empties: 0,
  }));
  const world = { rule, cats, time: 0, secondsLeft: rule.roundSeconds };
  const moments = [];
  let leaderAtTen = -1;
  let crowdedSteps = 0;
  const leader = () => {
    const gap = countBy(cats, 'lives', 0) - countBy(cats, 'lives', 1) || countBy(cats, 'follows', 0) - countBy(cats, 'follows', 1);
    return gap === 0 ? -1 : gap > 0 ? 0 : 1;
  };
  const steps = Math.round(rule.roundSeconds / STEP);
  for (let step = 0; step < steps; step += 1) {
    world.time = step * STEP;
    world.secondsLeft = rule.roundSeconds - world.time;
    if (step === steps - 600) leaderAtTen = leader();
    const orders = players.map((me) => decide(plans[me.seat], me, players[1 - me.seat], world));
    const calls = [];
    for (const me of players) {
      const { goal, press } = orders[me.seat];
      const gap = goal === null ? 0 : distance(me, goal);
      if (gap > 6) {
        const length = Math.min(gap, rule.walkSpeed * STEP);
        me.x = clamp(me.x + (goal.x - me.x) / gap * length, FIELD.left + 20, FIELD.right - 20);
        me.y = clamp(me.y + (goal.y - me.y) / gap * length, FIELD.top + 20, FIELD.bottom - 20);
      }
      me.pause -= STEP;
      const silent = me.seat === silentSeat && step >= steps - 600;
      if (!press || silent || me.pause > 1e-6) continue;
      me.presses.push(world.time);
      me.seenAt = -1;
      const heard = cats.filter((cat) => cat.lives !== me.seat && cat.ears <= 0 && distance(cat, me) < rule.callRadius)
        .sort((a, b) => distance(a, me) - distance(b, me)).slice(0, rule.catsPerCall);
      me.pause = heard.length > 0 ? rule.callPauseSeconds : rule.emptyPauseSeconds;
      if (heard.some((cat) => cat.follows !== me.seat)) me.gave += 1;
      if (heard.some((cat) => cat.lives === 1 - me.seat || cat.follows === 1 - me.seat)) me.took += 1;
      // guardCats：自家最近的几只猫听到后留下，并盖住耳朵；与叫走的三只分开计数
      const guarded = cats.filter((cat) => cat.lives === me.seat && cat.ears <= 0 && distance(cat, me) < rule.callRadius)
        .sort((a, b) => distance(a, me) - distance(b, me)).slice(0, rule.guardCats);
      if (guarded.length > 0) me.guards += 1;
      // emptyDrops：没有猫听见的一次摇罐，让自己身后的队伍坐下
      if (rule.emptyDrops && heard.length === 0 && guarded.length === 0) {
        me.empties += 1;
        for (const cat of cats) if (cat.follows === me.seat) cat.follows = -1;
      }
      calls.push({ me, heard, guarded });
    }
    for (const cat of cats) {
      cat.ears = Math.max(0, cat.ears - STEP);
      cat.sinceEars = cat.ears > 0 ? 0 : cat.sinceEars + STEP;
      const callers = calls.filter((call) => call.heard.includes(cat)).map((call) => call.me).sort((a, b) => distance(a, cat) - distance(b, cat));
      if (callers.length > 0) {
        const { seat } = callers[0];
        if (cat.lives === 1 - seat) moments.push(world.time);
        Object.assign(cat, { lives: -1, follows: seat, left: rule.followSeconds, ears: rule.earsSeconds, sinceEars: 0, lastCaller: seat });
      }
      if (callers.length === 0 && calls.some((call) => call.guarded.includes(cat))) cat.ears = rule.earsSeconds;
      if (cat.follows !== -1) {
        const me = players[cat.follows];
        cat.left -= STEP;
        const gap = distance(cat, me);
        if (gap > rule.catGap) {
          cat.x += (me.x - cat.x) / gap * rule.catSpeed * STEP;
          cat.y += (me.y - cat.y) / gap * rule.catSpeed * STEP;
        }
        if (distance(cat, MATS[me.seat]) < rule.matRadius) Object.assign(cat, { lives: me.seat, follows: -1 });
        else if (cat.left <= 0) cat.follows = -1;
      } else if (cat.lives === -1) {
        cat.heading += (random() - 0.5) * 0.25;
        cat.x = clamp(cat.x + Math.cos(cat.heading) * rule.strollSpeed * STEP, FIELD.left + 20, FIELD.right - 20);
        cat.y = clamp(cat.y + Math.sin(cat.heading) * rule.strollSpeed * STEP, FIELD.top + 20, FIELD.bottom - 20);
        const yard = MATS.findIndex((mat) => distance(cat, mat) < rule.matRadius);
        if (yard !== -1) {
          crowdedSteps += 1;
          if (rule.movesInAlone) cat.lives = yard;
        }
      }
    }
  }
  return {
    winner: leader(), leaderAtTen, moments, endSecond: steps * STEP, falseSeconds: crowdedSteps * STEP,
    lives: [countBy(cats, 'lives', 0), countBy(cats, 'lives', 1)],
    presses: players.map((me) => me.presses.length), gave: players.map((me) => me.gave), took: players.map((me) => me.took), guards: players.map((me) => me.guards),
  };
}

export function runPair(planA, planB, rounds, rule, seedBase = 0) {
  const total = { a: 0, b: 0, draw: 0, early: 0, moments: 0, firsts: [], pressesA: 0, gaveA: 0, tookA: 0, guardsA: 0, livesA: 0, livesB: 0, longest: 0, falseSeconds: 0, winners: [] };
  for (let round = 0; round < rounds; round += 1) {
    const seatA = round % 2;
    const result = playRound(seatA === 0 ? [planA, planB] : [planB, planA], seedBase + round + 1, rule);
    if (result.winner === -1) total.draw += 1;
    else if (result.winner === seatA) total.a += 1;
    else total.b += 1;
    total.winners.push(result.winner);
    if (result.moments.length > 0 && result.moments[0] <= 15) total.early += 1;
    total.moments += result.moments.length;
    total.firsts.push(result.moments[0] ?? Infinity);
    total.pressesA += result.presses[seatA];
    total.gaveA += result.gave[seatA];
    total.tookA += result.took[seatA];
    total.guardsA += result.guards[seatA];
    total.livesA += result.lives[seatA];
    total.livesB += result.lives[1 - seatA];
    total.falseSeconds += result.falseSeconds;
    total.longest = Math.max(total.longest, result.endSecond);
  }
  return total;
}
