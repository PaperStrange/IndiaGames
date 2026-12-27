import { STEP_SECONDS, ARENA, between, createRandom, directionTo, distanceBetween, fleeDirection, keepInside } from './shared.mjs';

// 用法: node rock-check.mjs <search|table|extra> '<rule JSON>' <Act 的 plan 名>
const BASE_RULE = {
  roundSeconds: 72, rockSeconds: 6, walkSpeed: 330, shadowSpeed: 400, slapRange: 105,
  shoveSpeed: 900, shoveSeconds: 0.3, restSeconds: 0.3, missSlowSeconds: 0.5, missSlowFactor: 0.4,
  rockRadius: 120, startEggs: 12, lastRockEggs: 1, tieByLastRock: false, guardSeconds: 0, swingSeconds: 0, windSeconds: 0,
  // answerSeconds: 被打中之后仍能还手的秒数，还手与那一下算作同一 step
  answerSeconds: 0,
};
const RULE = { ...BASE_RULE, ...JSON.parse(process.argv[3] ?? '{}') };
const ALWAYS = Infinity;

// engageAt: 剩余秒数低于该值时持影者才进攻; lead: 预判秒数; hammer: 近身后连按
const designer = { steer: 'basic', lead: 0, engageAt: ALWAYS, shoveAt: ALWAYS };
const ahead = { steer: 'look', lead: 0.2, engageAt: ALWAYS, shoveAt: ALWAYS };
const PLANS = {
  designer,
  ahead,
  late3: { ...ahead, engageAt: 3 },
  late2: { ...ahead, engageAt: 2 },
  late1: { ...ahead, engageAt: 1.2 },
  lateRun2: { ...ahead, engageAt: 2, shoveAt: 0 },
  lateRun1: { ...ahead, engageAt: 1.2, shoveAt: 0 },
  // 尾巴摆动 0.2 s 时，按键最好落在碰到之前 0 到 0.2 s
  lead25Run1: { ...ahead, lead: 0.25, engageAt: 1.2, shoveAt: 0 },
  lead30Run1: { ...ahead, lead: 0.3, engageAt: 1.2, shoveAt: 0 },
  lead35Run1: { ...ahead, lead: 0.35, engageAt: 1.2, shoveAt: 0 },
  lead30Run14: { ...ahead, lead: 0.3, engageAt: 1.4, shoveAt: 0 },
  lead30Run16: { ...ahead, lead: 0.3, engageAt: 1.6, shoveAt: 0 },
  lead30Run10: { ...ahead, lead: 0.3, engageAt: 1, shoveAt: 0 },
  lead30Run8: { ...ahead, lead: 0.3, engageAt: 0.8, shoveAt: 0 },
  lead30Run9: { ...ahead, lead: 0.3, engageAt: 0.9, shoveAt: 0 },
  lead30Run7: { ...ahead, lead: 0.3, engageAt: 0.7, shoveAt: 0 },
  lead35Run9: { ...ahead, lead: 0.35, engageAt: 0.9, shoveAt: 0 },
  lead20Run9: { ...ahead, engageAt: 0.9, shoveAt: 0 },
  lead35Run10: { ...ahead, lead: 0.35, engageAt: 1, shoveAt: 0 },
  lead25Run10: { ...ahead, lead: 0.25, engageAt: 1, shoveAt: 0 },
  lead30Both10: { ...ahead, lead: 0.3, engageAt: 1 },
  lead30Shove1: { ...ahead, lead: 0.3, engageAt: 1, shoveAt: 1 },
  lead20Run14: { ...ahead, engageAt: 1.4, shoveAt: 0 },
  lead20Run16: { ...ahead, engageAt: 1.6, shoveAt: 0 },
  lead20Run10: { ...ahead, engageAt: 1, shoveAt: 0 },
  early: { ...ahead, lead: 0.32 },
  earlyLate2: { ...ahead, lead: 0.32, engageAt: 2 },
  earlyLate1: { ...ahead, lead: 0.32, engageAt: 1.2 },
  earlyLateLast: { ...ahead, lead: 0.32, engageAt: 0.7 },
  oddHammer: { ...ahead, lead: 0.32, engageAt: 2, hammer: true },
  oddPinWall: { ...ahead, lead: 0.32, engageAt: 2, hammer: true, pin: 'wall' },
  oddPinAlways: { ...ahead, lead: 0.32, engageAt: 2, hammer: true, pin: 'always' },
  oddRunOnly: { ...ahead, lead: 0.32, engageAt: 2, shoveAt: 0 },
  oddShoveLate: { ...ahead, lead: 0.32, engageAt: 2, shoveAt: 2 },
  oddAccept: { ...ahead, lead: 0.32, mode: 'never' },
  contact2: { ...ahead, contact: true, engageAt: 2 },
  contact1: { ...ahead, contact: true, engageAt: 1.2 },
  contactAll: { ...ahead, contact: true },
  contactRun2: { ...ahead, contact: true, engageAt: 2, shoveAt: 0 },
  windAll: { ...ahead, lead: 0.45 },
  wind2: { ...ahead, lead: 0.45, engageAt: 2 },
  wind1: { ...ahead, lead: 0.45, engageAt: 1.3 },
  windRun2: { ...ahead, lead: 0.45, engageAt: 2, shoveAt: 0 },
  windRun1: { ...ahead, lead: 0.45, engageAt: 1.3, shoveAt: 0 },
  windPin: { ...ahead, lead: 0.45, engageAt: 2, hammer: true, pin: 'wall' },
  windHammer: { ...ahead, lead: 0.45, engageAt: 2, hammer: true },
  sweep2: { ...ahead, lead: 0.42, engageAt: 2 },
  sweep1: { ...ahead, lead: 0.42, engageAt: 1.2 },
  sweepRun2: { ...ahead, lead: 0.42, engageAt: 2, shoveAt: 0 },
  sweepRun1: { ...ahead, lead: 0.42, engageAt: 1.2, shoveAt: 0 },
  hammer: { ...ahead, hammer: true },
  hammerLate2: { ...ahead, hammer: true, engageAt: 2 },
  pinWall: { ...ahead, hammer: true, pin: 'wall' },
  pinAlways: { ...ahead, hammer: true, pin: 'always' },
  runOnly: { ...ahead, shoveAt: 0 },
  shoveLate: { ...ahead, shoveAt: 2 },
  accept: { ...ahead, mode: 'never' },
  mash: { ...ahead, mode: 'mash', interval: 8 / 60 },
};

const wallDistance = (figure) => Math.min(figure.x - ARENA.left, ARENA.right - figure.x, figure.y - ARENA.top, ARENA.bottom - figure.y);

function lookAheadFlee(self, rival) {
  let best = { x: 1, y: 0 };
  let bestScore = -Infinity;
  for (let index = 0; index < 12; index += 1) {
    const angle = (index * Math.PI) / 6;
    const direction = { x: Math.cos(angle), y: Math.sin(angle) };
    const me = { x: self.x, y: self.y };
    const chaser = { x: rival.x, y: rival.y };
    let score = 0;
    for (let slice = 0; slice < 4; slice += 1) {
      me.x += direction.x * RULE.walkSpeed * 0.3;
      me.y += direction.y * RULE.walkSpeed * 0.3;
      keepInside(me);
      const chase = directionTo(chaser, me);
      const stride = Math.min(RULE.shadowSpeed * 0.3,distanceBetween(chaser, me));
      chaser.x += chase.x * stride;
      chaser.y += chase.y * stride;
      score += distanceBetween(me, chaser);
    }
    score += Math.min(wallDistance(me), 150);
    if (score > bestScore) { bestScore = score; best = direction; }
  }
  return best;
}

const WARNING_SECONDS = 2;
// calledDelay: 持影者在危险可见之后多少秒才得到提醒; runDelay: 逃跑者在同一时刻之后多少秒才起跑
function planAtMoment(plan, carries, timeLeft, now, roleSince) {
  const dangerStart = Math.max(now + timeLeft - WARNING_SECONDS, roleSince);
  if (carries && plan.calledDelay !== undefined) {
    const isCalled = now >= dangerStart + plan.calledDelay - 1e-6;
    return { ...plan, engageAt: isCalled ? (plan.isPrompt ? WARNING_SECONDS : plan.engageAt) : -1 };
  }
  if (!carries && plan.runDelay !== undefined) {
    return { ...plan, isStanding: timeLeft <= WARNING_SECONDS && now < dangerStart + plan.runDelay - 1e-6 };
  }
  return plan;
}

export function playRound(givenPlans, seed, muted = -1, muteFrom = Infinity) {
  let plans = givenPlans;
  let carrierSeen = -1;
  let roleSince = 0;
  const world = createRandom(seed);
  const makePlayer = (x, index) => ({
    x, y: 360, rest: 0, slow: 0, slide: 0, slideWay: { x: 0, y: 0 }, eggs: RULE.startEggs, guard: 0,
    steerRandom: createRandom(seed * 3 + 101 + index), pressRandom: createRandom(seed * 5 + 211 + index),
    swing: 0, wind: 0, nearFor: 0, reactAt: Infinity, bend: 0, bendUntil: 0, way: { x: 0, y: 0 }, lookUntil: 0, answers: [], lastPress: -Infinity, hitAt: -Infinity, extra: 0,
    answerUntil: -Infinity, carriedWhenHit: false, answerWay: { x: 0, y: 0 },
  });
  const canAnswer = (self, now) => now < self.answerUntil - 1e-6;
  const players = [makePlayer(400, 0), makePlayer(880, 1)];
  const passes = [];
  const idle = [0, 0];
  let carrier = world() < 0.5 ? 0 : 1;
  const starts = [carrier];
  let rockNumber = 1;
  let leaderAtTen = -1;
  let lastHits = [false, false];
  let gapBefore = distanceBetween(players[0], players[1]);
  const lead = () => (players[0].eggs === players[1].eggs ? -1 : players[0].eggs > players[1].eggs ? 0 : 1);

  const steer = (self, rival, plan, carries, timeLeft, now) => {
    if (now >= self.bendUntil) {
      self.bend = between(self.steerRandom, -0.7, 0.7);
      self.bendUntil = now + between(self.steerRandom, 0.3, 0.8);
    }
    const gap = distanceBetween(self, rival);
    let base;
    let bend = self.bend * 0.3;
    if (plan.isStanding) return { x: 0, y: 0 };
    const pins = !carries && plan.pin && timeLeft > 0.35 && timeLeft < 5.5 && (plan.pin === 'always' || wallDistance(rival) < 60) && gap < 260;
    if (carries && timeLeft > plan.engageAt && gap < 190) base = directionTo(rival, self);
    else if (carries || pins) base = directionTo(self, rival);
    else if (plan.steer === 'look') {
      if (now >= self.lookUntil) { self.way = lookAheadFlee(self, rival); self.lookUntil = now + 0.1; }
      base = self.way;
    } else { base = fleeDirection(self, rival); bend = self.bend; }
    return { x: base.x * Math.cos(bend) - base.y * Math.sin(bend), y: base.x * Math.sin(bend) + base.y * Math.cos(bend) };
  };

  const wantsAct = (self, plan, carries, gap, gapSpeed, timeLeft, now, ready) => {
    // 手已经在动：被打中之后，原定的按键照样落下
    if (canAnswer(self, now) && self.reactAt < Infinity) {
      if (!ready || now < self.reactAt) return false;
      self.reactAt = Infinity;
      return true;
    }
    if (plan.contact) return ready && gap <= RULE.slapRange && (carries || timeLeft <= plan.shoveAt);
    if (carries ? timeLeft > plan.engageAt : timeLeft > plan.shoveAt) return false;
    const seen = plan.lead > 0 ? gap + Math.min(0, gapSpeed) * plan.lead : gap;
    const trigger = plan.lead > 0 ? RULE.slapRange - 5 : carries ? RULE.slapRange : RULE.slapRange + 25;
    if (seen <= trigger && self.reactAt === Infinity) self.reactAt = now + between(self.pressRandom, 0.1, 0.3);
    if (seen > trigger + 30) self.reactAt = Infinity;
    if (!ready || now < self.reactAt) return false;
    if (plan.hammer) return Math.round(now * 60) % 8 === 0;
    self.reactAt = Infinity;
    return true;
  };

  const steps = Math.round(RULE.roundSeconds * 60);
  for (let step = 0; step < steps; step += 1) {
    const now = step * STEP_SECONDS;
    const timeLeft = rockNumber * RULE.rockSeconds - now;
    if (carrier !== carrierSeen) { carrierSeen = carrier; roleSince = now; }
    plans = givenPlans.map((plan, index) => planAtMoment(plan, carrier === index, timeLeft, now, roleSince));
    if (step === steps - 600) leaderAtTen = lead();
    players.forEach((self) => { self.next = { x: self.x, y: self.y }; });
    players.forEach((self, index) => {
      const move = steer(self, players[1 - index], plans[index], carrier === index, timeLeft, now);
      if (self.slide > 0) {
        self.slide -= STEP_SECONDS;
        const speed = RULE.shoveSpeed * Math.max(0, self.slide / RULE.shoveSeconds);
        self.next.x += self.slideWay.x * speed * STEP_SECONDS;
        self.next.y += self.slideWay.y * speed * STEP_SECONDS;
      } else {
        const speed = (carrier === index ? RULE.shadowSpeed : RULE.walkSpeed) * (self.slow > 0 ? RULE.missSlowFactor : 1);
        self.next.x += move.x * speed * STEP_SECONDS;
        self.next.y += move.y * speed * STEP_SECONDS;
      }
      self.slow -= STEP_SECONDS;
      self.rest -= STEP_SECONDS;
      self.guard -= STEP_SECONDS;
    });
    players.forEach((self) => { self.x = self.next.x; self.y = self.next.y; keepInside(self); });
    const gap = distanceBetween(players[0], players[1]);
    const gapSpeed = (gap - gapBefore) / STEP_SECONDS;
    gapBefore = gap;

    const presses = players.map((self, index) => {
      const plan = plans[index];
      const carries = carrier === index;
      const ready = self.rest <= 1e-9 && (self.slide <= 1e-9 || canAnswer(self, now));
      if (!ready) idle[index] += STEP_SECONDS;
      const rivalEggs = players[1 - index].eggs;
      self.nearFor = gap <= RULE.slapRange ? self.nearFor + STEP_SECONDS : 0;
      const act = wantsAct(self, plan, carries, gap, gapSpeed, timeLeft, now, ready);
      let press = act;
      if (plan.mode === 'never') press = false;
      else if (plan.mode === 'mash' || plan.mode === 'clockA') press = now - self.lastPress >= plan.interval - 1e-6 && now >= (plan.mode === 'mash' ? 0 : plan.interval - 1e-6);
      else if (plan.mode === 'answer') {
        press = false;
        if (self.answers.length && now >= self.answers[0] && ready) { self.answers.shift(); press = true; }
      } else if (plan.mode === 'undo') press = carries && self.hitAt > -Infinity && now >= self.hitAt + 0.3 && gap <= RULE.slapRange && ready;
      else if (plan.mode === 'behind') press = act && (now >= RULE.roundSeconds - 15 || self.eggs <= rivalEggs - 2);
      else if (plan.mode === 'clockB' && !act && ready && now - self.lastPress >= plan.interval - 1e-6 && gap <= RULE.slapRange && self.nearFor >= (plan.seeSeconds ?? 0)) { press = true; self.extra += 1; }
      if (!press || !ready) return false;
      self.lastPress = now;
      return !(index === muted && now >= muteFrom);
    });

    const carrierBefore = carrier;
    // swing: 尾巴摆动期间第一次碰到就算命中；同一步内两人都命中时都算
    const strikes = players.map((self, index) => {
      if (presses[index] && canAnswer(self, now)) {
        // 还手从被打中的地方算起：一定打中；影子最多换边一次
        const rival = players[1 - index];
        self.rest = RULE.restSeconds;
        self.answerUntil = -Infinity;
        rival.answers.push(now + 0.3);
        rival.slide = RULE.shoveSeconds;
        rival.slideWay = self.answerWay;
        if (self.carriedWhenHit && carrier === index) { carrier = 1 - index; passes.push(now); rival.hitAt = now; }
        return false;
      }
      if (presses[index]) {
        self.rest = RULE.restSeconds;
        self.swing = RULE.swingSeconds + STEP_SECONDS;
        players[1 - index].answers.push(now + 0.3);
      }
      if (self.swing <= 1e-9) return false;
      if (presses[index]) self.wind = RULE.windSeconds;
      if (self.wind > 1e-9) { self.wind -= STEP_SECONDS; return false; }
      self.swing -= STEP_SECONDS;
      if (gap <= RULE.slapRange) { self.swing = 0; return true; }
      if (self.swing <= 1e-9) self.slow = RULE.missSlowSeconds;
      return false;
    });
    strikes.forEach((strikesNow, index) => {
      if (!strikesNow) return;
      const self = players[index];
      const rival = players[1 - index];
      rival.swing = 0;
      if (carrierBefore === index) { carrier = 1 - index; passes.push(now); rival.hitAt = now; }
      else if (rival.guard > 0) return;
      rival.slide = RULE.shoveSeconds;
      rival.guard = RULE.shoveSeconds + RULE.guardSeconds;
      rival.slideWay = gap > 0 ? directionTo(self, rival) : { x: 1, y: 0 };
      if (!strikes[1 - index] && RULE.answerSeconds > 0) {
        rival.answerUntil = now + RULE.answerSeconds;
        rival.carriedWhenHit = carrierBefore === 1 - index;
        rival.answerWay = { x: -rival.slideWay.x, y: -rival.slideWay.y };
      }
    });

    if (step + 1 === Math.round(rockNumber * RULE.rockSeconds * 60)) {
      const last = step + 1 === steps;
      const under = carrier;
      lastHits = players.map((player, index) => index === under || gap <= RULE.rockRadius);
      players.forEach((player, index) => {
        if (!lastHits[index]) return;
        player.eggs -= last ? RULE.lastRockEggs : 1;
        player.slide = 0; player.swing = 0; player.rest = 0; player.slow = 0; player.guard = 0;
      });
      if (!last) { carrier = RULE.nextToHit ? under : 1 - under; starts.push(carrier); }
      rockNumber += 1;
      players.forEach((player) => { player.reactAt = Infinity; player.hitAt = -Infinity; player.answerUntil = -Infinity; });
    }
  }
  let winner = lead();
  if (winner === -1 && RULE.tieByLastRock && lastHits[0] !== lastHits[1]) winner = lastHits[0] ? 1 : 0;
  return { winner, starts, passes,idle, leaderAtTen, seconds: steps / 60, eggs: players.map((player) => player.eggs), extra: players.map((player) => player.extra) };
}

function cell(row, column, rounds = 200) {
  const sum = { row: 0, column: 0, draw: 0, moment: 0, passes: 0, first: [], idle: 0, idleMax: 0, extra: 0, longest: 0, lowest: Infinity };
  for (let index = 0; index < rounds; index += 1) {
    const side = index % 2;
    const result = playRound(side ? [column, row] : [row, column], 17 + index * 7919);
    if (result.winner === -1) sum.draw += 1; else if (result.winner === side) sum.row += 1; else sum.column += 1;
    if (result.passes[0] <= 15) sum.moment += 1;
    sum.first.push(result.passes[0] ?? 99);
    sum.passes += result.passes.length;
    sum.idle += result.idle[side];
    sum.idleMax = Math.max(sum.idleMax, result.idle[side]);
    sum.extra += result.extra[side];
    sum.longest = Math.max(sum.longest, result.seconds);
    sum.lowest = Math.min(sum.lowest, ...result.eggs);
  }
  const percent = (count) => Number(((100 * count) / rounds).toFixed(1));
  sum.first.sort((a, b) => a - b);
  return { row: percent(sum.row), column: percent(sum.column), draw: percent(sum.draw), moment: percent(sum.moment), passes: sum.passes / rounds, first: sum.first[rounds >> 1], idle: sum.idle / rounds, idleMax: sum.idleMax, extra: sum.extra / rounds, longest: sum.longest, lowest: sum.lowest };
}
const show = (name, result) => console.log(`${name}: wins ${result.row} loses ${result.column} draws ${result.draw} | moment by 15 s ${result.moment}%, ${result.passes.toFixed(1)} a round, first ${result.first.toFixed(1)} s | idle mean ${result.idle.toFixed(1)} most ${result.idleMax.toFixed(1)} s | extra presses ${result.extra.toFixed(1)}`);

console.log(`rule ${JSON.stringify(RULE)}`);
const mode = process.argv[2];
if (mode === 'roles') {
  // 每颗石头开始时谁有影子：最长连续次数、两人次数的差、一局中只有一人有过影子的比例
  const act = PLANS.lead30Run8;
  const longest = []; let oneSided = 0; let early = 0; let fewest = 0; let turned = 0;
  for (let index = 0; index < 1000; index += 1) {
    const { starts, winner, leaderAtTen } = playRound([act, act], 17 + index * 7919);
    let run = 1; let best = 1;
    for (let rock = 1; rock < starts.length; rock += 1) { run = starts[rock] === starts[rock - 1] ? run + 1 : 1; best = Math.max(best, run); }
    longest.push(best);
    const count = starts.filter((side) => side === 0).length;
    fewest += Math.min(count, 12 - count);
    if (count === 0 || count === 12) oneSided += 1;
    if (new Set(starts.slice(0, 4)).size === 1) early += 1;
    if (leaderAtTen !== -1 && winner !== leaderAtTen) turned += 1;
  }
  longest.sort((a, b) => a - b);
  console.log(`longest run of the same first holder: middle round ${longest[500]}, 90% ${longest[900]} | one player starts all 12: ${oneSided} | one player starts the first 4: ${early} | fewer starts of the two, mean ${(fewest / 1000).toFixed(1)} | leader at 62 does not win ${turned} of 1000`);
  show('Act / Act', cell(act, act));
  show('Act / Wait (answer)', cell(act, { ...act, mode: 'answer' }));
} else if (mode === 'window') {
  const act = PLANS.lead30Run8;
  const report = (name, plan) => {
    const small = cell(plan, act, 200);
    const large = cell(plan, act, 1000);
    console.log(`${name}: 200 rounds ${small.row}-${small.column} | 1000 rounds ${large.row}-${large.column}, ${large.passes.toFixed(1)} passes`);
  };
  report('Act', act);
  report('carrier misses every danger', { ...act, calledDelay: Infinity });
  for (const delay of (process.argv[4] ?? '0.5,1,1.2,1.3,1.4,1.5,1.6,1.7,2').split(',').map(Number)) {
    report(`carrier called after ${delay}, runs in as Act`, { ...act, calledDelay: delay });
    report(`carrier called after ${delay}, runs in at once`, { ...act, calledDelay: delay, isPrompt: true });
  }
  report('runner stands through every danger', { ...act, runDelay: Infinity });
  for (const delay of [0.5, 1, 1.5, 2]) report(`runner called after ${delay}`, { ...act, runDelay: delay });
  // 72 秒的一局里影子换边的时刻，按距离石头落地的秒数归类
  const bins = {}; let roundsWithBoth = 0; let backs = 0; let total = 0;
  for (let index = 0; index < 1000; index += 1) {
    const result = playRound([act, act], 17 + index * 7919);
    const perRock = {};
    for (const time of result.passes) {
      const left = 6 - (time % 6); const bin = Math.floor(left * 5) / 5;
      bins[bin.toFixed(1)] = (bins[bin.toFixed(1)] ?? 0) + 1; total += 1;
      const rock = Math.floor(time / 6); perRock[rock] = (perRock[rock] ?? 0) + 1;
    }
    const repeats = Object.values(perRock).filter((count) => count > 1).length;
    backs += repeats; if (repeats > 0) roundsWithBoth += 1;
  }
  console.log(`passes by seconds left ${JSON.stringify(bins)}, total ${total}, rocks with two or more passes ${backs}, rounds with one ${roundsWithBoth} of 1000`);
} else if (mode === 'search') {
  const names = Object.keys(PLANS);
  const against = (process.argv[4] ?? names.join(',')).split(',');
  const chosen = process.argv[5] ? process.argv[5].split(',') : names;
  for (const row of chosen) console.log(`${row.padEnd(12)} ${against.map((column) => { const result = cell(PLANS[row], PLANS[column], Number(process.argv[6] ?? 200)); return `${column} ${result.row}-${result.column}`; }).join(' | ')}`);
} else {
  const act = PLANS[process.argv[4]];
  const make = (extra) => ({ ...act, ...extra });
  const never = make({ mode: 'never' });
  const answer = make({ mode: 'answer' });
  const neverResult = cell(never, act);
  const answerResult = cell(answer, act);
  const wait = neverResult.row >= answerResult.row ? never : answer;
  const behind = make({ mode: 'behind' });
  const undo = make({ mode: 'undo' });
  console.log(`Act = ${process.argv[4]}; Wait = ${wait.mode}`);
  show('never / Act', neverResult);
  show('answer / Act', answerResult);
  const rows = { Act: act, Wait: wait, StayBehind: behind };
  const pool = { Act: act, Wait: wait, StayBehind: behind, Undo: undo };
  for (const seconds of [...new Set([...(RULE.swingSeconds ? [RULE.swingSeconds] : []), RULE.restSeconds, RULE.missSlowSeconds, RULE.rockSeconds, ...(RULE.guardSeconds ? [RULE.shoveSeconds + RULE.guardSeconds] : [])])]) {
    const a = make({ mode: 'clockA', interval: seconds });
    const b = make({ mode: 'clockB', interval: seconds });
    const resultA = cell(a, act);
    const resultB = cell(b, act);
    show(`clock ${seconds} plan a / Act`, resultA);
    show(`clock ${seconds} plan b / Act`, resultB);
    for (const [column, other] of [['Act', act], ['Wait', wait], ['StayBehind', behind]]) show(`clock ${seconds} plan b after 0.2 s of seeing / ${column}`, cell({ ...b, seeSeconds: 0.2 }, other));
    const useA = resultA.row > resultB.row;
    rows[`Clock ${seconds} ${useA ? 'a' : 'b'}`] = useA ? a : b;
    pool[`Clock ${seconds} ${useA ? 'a' : 'b'}`] = useA ? a : b;
  }
  for (const [name, plan] of Object.entries(rows)) for (const [column, other] of [['Act', act], ['Wait', wait], ['StayBehind', behind]]) show(`${name} / ${column}`, cell(plan, other));
  show('mash 7.5 / Act', cell(make({ mode: 'mash', interval: 8 / 60 }), act));
  pool.Nothing = never;
  let longest = 0; let lowest = Infinity; const named = [];
  const names = Object.keys(pool);
  names.forEach((row, i) => names.slice(i).forEach((column) => {
    const result = cell(pool[row], pool[column], 100);
    longest = Math.max(longest, result.longest); lowest = Math.min(lowest, result.lowest);
    named.push(`${row}/${column} ${result.row}-${result.column}-${result.draw}`);
  }));
  console.log(`E1: longest ${longest} s, lowest eggs ${lowest}, ${named.length} pairs: ${named.join('; ')}`);
  let lost = 0; let turned = 0; let level = 0; let draws = 0;
  for (let index = 0; index < 1000; index += 1) {
    const seed = 900001 + index * 7919;
    const result = playRound([act, act], seed);
    if (result.winner === -1) draws += 1;
    if (result.leaderAtTen === -1) { level += 1; continue; }
    if (result.winner === result.leaderAtTen) continue;
    lost += 1;
    if (playRound([act, act], seed, 1 - result.leaderAtTen, RULE.roundSeconds - 10).winner === result.leaderAtTen) turned += 1;
  }
  console.log(`E2: level at ten ${level}, lost leads ${lost}, turned by a press ${turned} of 1000, draws at the end ${draws}`);
}
