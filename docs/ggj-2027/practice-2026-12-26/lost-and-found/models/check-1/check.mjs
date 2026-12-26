import { STEP, WIDTH, HEIGHT, createRandom, distance, clampToRoom, moveTowards } from '../lib.mjs';

// 用法：node check.mjs '{"daySeconds":4}' '{"busyMemory":160}' > out.txt；两个参数分别覆盖规则数值和对人的假设
const RULE = {
  cycles: 6, daySeconds: 5, nightSeconds: 7, trousersPoints: 2, otherPoints: 1, lastNightFactor: 2,
  daySpeed: 420, nightSpeed: 300, lightRadius: 90, reach: 60, pauseSeconds: 0.5, throwLength: 380, tugReach: 0,
  ...JSON.parse(process.argv[2] ?? '{}'),
};
const HUMAN = {
  busyMemory: 120, lyingMemory: 60, thrownMemory: 170, reactionLow: 0.15, reactionHigh: 0.4,
  ...JSON.parse(process.argv[3] ?? '{}'),
};
const ROUND_SECONDS = RULE.cycles * (RULE.daySeconds + RULE.nightSeconds);

/*
 * plan 的字段：
 *   base        near = 设计者的 Act；ahead = 多看一步的 Act
 *   presses     act / never / answer（每次只回应一次）/ clock（按间隔按键）/ extra（Act 加上间隔按键）
 *   interval    clock 与 extra 的间隔，单位为秒
 *   stayBehind  最后一个周期之前保持落后
 *   day         dropAtOnce（立刻全部放下）/ hold（一直拿到天黑）
 */
const PLANS = {
  near: { base: 'near', presses: 'act' },
  ahead: { base: 'ahead', presses: 'act' },
  never: { presses: 'never' },
  answer: { presses: 'answer' },
  stayBehind: { presses: 'act', stayBehind: true },
  dropAtOnce: { presses: 'act', day: 'dropAtOnce' },
  hold: { presses: 'act', day: 'hold' },
  clock: { presses: 'clock', interval: RULE.pauseSeconds },
  extra: { presses: 'extra', interval: RULE.pauseSeconds },
  mash: { presses: 'clock', interval: 1 / 7.5 },
};

function playRound(planPair, seed, mute = null) {
  const random = createRandom(seed);
  const players = [{ x: 320, y: 360 }, { x: 960, y: 360 }];
  players.forEach((player, index) => Object.assign(player, { index, plan: planPair[index], pause: 0, delay: 0, credit: 0, spot: null, sinceLast: 0 }));
  const garments = [];
  for (const owner of [0, 1]) for (const kind of ['trousers', 'boots', 'hat']) garments.push({ owner, kind, state: 'held', x: 0, y: 0, memory: { x: 0, y: 0 } });
  const score = [0, 0];
  const moments = { hiddenOne: [], hiddenBoth: [], found: [], thrown: [], tugged: [] };
  const keyOff = [0, 0];
  let leaderTenBefore = 0;
  let time = 0;
  const value = (garment) => (garment.kind === 'trousers' ? RULE.trousersPoints : RULE.otherPoints);
  const remember = (garment, deviation) => {
    garment.memory = clampToRoom({ x: garment.x + random.gauss(deviation), y: garment.y + random.gauss(deviation) });
  };
  const pick = (owner, state) => garments.filter((garment) => garment.owner === owner && garment.state === state);
  const nearest = (player, list) => list.slice().sort((a, b) => distance(player, a) - distance(player, b))[0];
  const inReach = (player, list) => { const garment = nearest(player, list); return garment && distance(player, garment) < RULE.reach ? garment : undefined; };
  const wornPoints = (index) => pick(index, 'worn').reduce((sum, garment) => sum + value(garment), 0);

  // tugReach 大于 0 时：夜里可以把对方身上最值钱的一件扯下来扔远
  const canTug = (player) => {
    const rival = players[1 - player.index];
    return distance(player, rival) < RULE.tugReach ? pick(rival.index, 'worn').sort((a, b) => value(b) - value(a))[0] : undefined;
  };

  function chooseSpot(player, rival, secondsLeft, heldCount) {
    const count = player.plan.base === 'near' ? 4 : 12;
    const lying = pick(rival.index, 'lying');
    let best = null;
    for (let i = 0; i < count; i += 1) {
      const spot = { x: random.between(60, WIDTH - 60), y: random.between(60, HEIGHT - 60) };
      const travel = distance(player, spot) / RULE.daySpeed;
      let worth = distance(spot, rival);
      if (player.plan.base === 'ahead') {
        // 衣服彼此分开，对方要多跑；路程不得超过这一件分到的时间
        for (const garment of lying) worth += 0.4 * Math.min(500, distance(spot, garment));
        if (travel > secondsLeft / heldCount - RULE.pauseSeconds * 0.8) worth -= 2000 * travel;
      }
      if (!best || worth > best.worth) best = { ...spot, worth };
    }
    return best;
  }

  // 规则：按键的结果；返回是否改变了什么
  function resolvePress(player, isDay) {
    const rival = players[1 - player.index];
    player.pause = RULE.pauseSeconds;
    player.delay = random.between(HUMAN.reactionLow, HUMAN.reactionHigh);
    player.credit = 0;
    player.sinceLast = 0;
    player.pressed = true;
    if (isDay) {
      const held = pick(rival.index, 'held')[0];
      if (held) {
        Object.assign(held, { state: 'lying', x: player.x, y: player.y });
        remember(held, HUMAN.busyMemory);
        player.spot = null;
        return;
      }
      const lying = inReach(player, pick(rival.index, 'lying'));
      if (lying) lying.state = 'held';
      return;
    }
    const own = inReach(player, pick(player.index, 'lying'));
    if (own) { own.state = 'worn'; moments.found.push(time); return; }
    const other = inReach(player, pick(rival.index, 'lying')) ?? canTug(player);
    if (!other) return;
    if (other.state === 'worn') { Object.assign(other, { state: 'lying', x: rival.x, y: rival.y }); moments.tugged.push(time); }
    const angle = Math.atan2(player.y - rival.y, player.x - rival.x) + random.gauss(0.5);
    other.x += Math.cos(angle) * RULE.throwLength;
    other.y += Math.sin(angle) * RULE.throwLength;
    clampToRoom(other, 60);
    remember(other, HUMAN.thrownMemory);
    moments.thrown.push(time);
  }

  // Act 是否想在此刻按键；同时移动玩家
  function steerDay(player, t) {
    const rival = players[1 - player.index];
    const secondsLeft = RULE.daySeconds - t;
    const held = pick(rival.index, 'held');
    if (held.length > 0) {
      if (player.plan.day === 'dropAtOnce') return true;
      if (!player.spot) player.spot = chooseSpot(player, rival, secondsLeft, player.plan.day === 'hold' ? 1 : held.length);
      moveTowards(player, player.spot, RULE.daySpeed * STEP);
      if (player.plan.day === 'hold') return false;
      return distance(player, player.spot) < 5 || secondsLeft < 0.6 * held.length;
    }
    const lying = pick(rival.index, 'lying');
    if (player.plan.base === 'ahead' && secondsLeft > 2) {
      // 把主人附近的衣服再藏一次
      const target = lying.filter((garment) => distance(garment, rival) < 350 && distance(garment, player) < RULE.daySpeed * (secondsLeft - 1.7)).sort((a, b) => value(b) - value(a))[0];
      if (target) { moveTowards(player, target, RULE.daySpeed * STEP); return distance(player, target) < RULE.reach * 0.5; }
    }
    const mine = pick(player.index, 'lying');
    if (mine.length > 0) {
      const target = player.plan.base === 'ahead' ? mine.slice().sort((a, b) => distance(player, a.memory) - distance(player, b.memory))[0] : mine[0];
      moveTowards(player, target.memory, RULE.daySpeed * STEP);
    }
    return false;
  }

  function steerNight(player, cycle) {
    const rival = players[1 - player.index];
    const mine = pick(player.index, 'lying');
    const theirs = pick(rival.index, 'lying');
    for (const garment of mine) {
      if (players.some((other) => distance(other, garment) < RULE.lightRadius)) garment.memory = { x: garment.x, y: garment.y };
      else if (distance(player, garment.memory) < 10) garment.memory = clampToRoom({ x: garment.memory.x + random.gauss(170), y: garment.memory.y + random.gauss(170) });
    }
    const own = inReach(player, mine);
    const other = inReach(player, theirs);
    if (own) {
      if (!player.plan.stayBehind || cycle === RULE.cycles - 1) return true;
      return score[player.index] + wornPoints(player.index) + value(own) < score[rival.index] + wornPoints(rival.index);
    }
    // 多看一步：只有对方离这件衣服不远时才值得花 0.5 秒扔走
    if (other && (player.plan.base === 'near' || mine.length === 0 || distance(rival, other) < 420)) return true;
    if (canTug(player)) return true;
    if (mine.length > 0) {
      const cost = (garment) => distance(player, garment.memory) / RULE.nightSpeed + RULE.pauseSeconds;
      const ranked = mine.slice().sort((a, b) => (player.plan.base === 'near' ? cost(a) - cost(b) : value(b) / cost(b) - value(a) / cost(a)));
      moveTowards(player, ranked[0].memory, RULE.nightSpeed * STEP);
    } else if (RULE.tugReach > 0 && pick(rival.index, 'worn').length > 0) moveTowards(player, { x: rival.x, y: rival.y }, RULE.nightSpeed * STEP);
    else if (theirs.length > 0) moveTowards(player, nearest(rival, theirs), RULE.nightSpeed * STEP);
    return false;
  }

  function act(player, isDay, t, cycle) {
    const rival = players[1 - player.index];
    player.pause -= STEP;
    player.delay -= STEP;
    player.sinceLast += STEP;
    const lyingRival = pick(rival.index, 'lying').length + pick(rival.index, 'held').length;
    const useless = isDay ? lyingRival === 0 : RULE.tugReach === 0 && garments.every((garment) => garment.state === 'worn');
    if (player.pause > 1e-9 || useless) keyOff[player.index] += STEP;
    if (player.pause > 1e-9) return;
    const wants = isDay ? steerDay(player, t) : steerNight(player, cycle);
    const { presses, interval } = player.plan;
    const due = player.sinceLast >= interval - 1e-9;
    let pressing = false;
    if (presses === 'act' || presses === 'extra') pressing = wants && (isDay || player.delay <= 0);
    if (presses === 'answer') pressing = wants && player.credit > 0;
    if (presses === 'clock') pressing = due;
    if (presses === 'extra' && !pressing && due) {
      pressing = isDay ? pick(rival.index, 'held').length === 0 && !inReach(player, pick(rival.index, 'lying'))
        : !pick(player.index, 'lying').some((garment) => distance(player, garment) < RULE.lightRadius);
    }
    if (mute === player.index && time > ROUND_SECONDS - 10) pressing = false;
    if (pressing) resolvePress(player, isDay);
  }

  function runPhase(isDay, cycle) {
    const seconds = isDay ? RULE.daySeconds : RULE.nightSeconds;
    const steps = Math.round(seconds / STEP);
    for (let step = 0; step < steps; step += 1) {
      const t = step * STEP;
      time += STEP;
      if (leaderTenBefore === 0 && Math.abs(time - (ROUND_SECONDS - 10)) < STEP / 2 + 1e-9) leaderTenBefore = Math.sign(score[0] + (isDay ? 0 : wornPoints(0)) - score[1] - (isDay ? 0 : wornPoints(1)));
      if (!isDay && t < 1 && t + STEP >= 1 - 1e-9) {
        const outside = garments.filter((garment) => garment.kind === 'trousers' && garment.state === 'lying' && distance(garment, players[garment.owner]) > RULE.lightRadius);
        if (outside.length > 0) moments.hiddenOne.push(time);
        if (outside.length === 2) moments.hiddenBoth.push(time);
      }
      const order = random.next() < 0.5 ? players : [players[1], players[0]];
      for (const player of order) act(player, isDay, t, cycle);
      for (const player of players) if (player.pressed) { player.pressed = false; players[1 - player.index].credit = 1; }
    }
  }

  for (let cycle = 0; cycle < RULE.cycles; cycle += 1) {
    runPhase(true, cycle);
    for (const garment of garments) {
      if (garment.state !== 'held') continue;
      const holder = players[1 - garment.owner];
      Object.assign(garment, { state: 'lying', x: holder.x, y: holder.y });
      remember(garment, HUMAN.lyingMemory);
    }
    players.forEach((player) => { player.spot = null; player.pause = random.between(0.2, 0.5); player.delay = 0; });
    runPhase(false, cycle);
    for (const garment of garments) {
      if (garment.state === 'worn') {
        score[garment.owner] += value(garment) * (cycle === RULE.cycles - 1 ? RULE.lastNightFactor : 1);
        garment.state = 'held';
      } else remember(garment, HUMAN.lyingMemory);
    }
    players.forEach((player) => { player.pause = 0; });
  }
  return { score, moments, keyOff, leaderTenBefore, seconds: time };
}

const percent = (count, total) => Math.round((count / total) * 1000) / 10;
const average = (list) => Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 10) / 10;

function compare(planA, planB, rounds = 200) {
  let winA = 0;
  let winB = 0;
  const results = [];
  for (let round = 0; round < rounds; round += 1) {
    const swapped = round % 2 === 1;
    const result = playRound(swapped ? [planB, planA] : [planA, planB], round + 1001);
    const [a, b] = swapped ? [result.score[1], result.score[0]] : result.score;
    if (a > b) winA += 1;
    if (b > a) winB += 1;
    results.push({ ...result, own: [a, b], ownOff: result.keyOff[swapped ? 1 : 0] });
  }
  return { winA: percent(winA, rounds), winB: percent(winB, rounds), results };
}

console.log(JSON.stringify(RULE), JSON.stringify(HUMAN));
const duel = compare(PLANS.ahead, PLANS.near);
console.log(`ahead against near: ${duel.winA} : ${duel.winB}`);
const base = duel.winA >= duel.winB ? 'ahead' : 'near';
const plans = Object.fromEntries(Object.entries(PLANS).map(([name, plan]) => [name, { base, ...plan }]));
plans.act = plans[base];
console.log(`Act = ${base}`);

for (const row of ['act', 'never', 'answer', 'stayBehind', 'clock', 'extra', 'dropAtOnce', 'hold']) {
  const cells = ['act', 'never', 'answer', 'stayBehind'].map((column) => {
    const cell = compare(plans[row], plans[column]);
    return `${column} ${cell.winA} : ${cell.winB}`;
  });
  console.log(`${row} | ${cells.join(' | ')}`);
}

const mirror = compare(plans.act, plans.act).results;
for (const key of ['hiddenOne', 'hiddenBoth', 'found', 'thrown', 'tugged']) {
  const firsts = mirror.map((result) => result.moments[key][0] ?? Infinity).sort((a, b) => a - b);
  console.log(`N2 ${key}: within 15 s ${percent(firsts.filter((time) => time <= 15 + 1e-6).length, 200)}, per round ${average(mirror.map((result) => result.moments[key].length))}, median first ${Math.round(firsts[100] * 10) / 10}`);
}
console.log(`points a round ${average(mirror.flatMap((result) => result.own))}`);
console.log(`Q6 act: ${average(mirror.map((result) => Math.max(...result.keyOff)))} s; 7.5 presses a second: ${average(compare(plans.mash, plans.act).results.map((result) => result.ownOff))} s of ${ROUND_SECONDS}`);

let longest = 0;
const pairNames = ['act', 'never', 'answer', 'stayBehind', 'clock', 'extra'];
for (const a of pairNames) for (const b of pairNames) for (const result of compare(plans[a], plans[b], 100).results) longest = Math.max(longest, result.seconds);
console.log(`E1 longest ${longest.toFixed(2)} s`);

const counts = { noLeader: 0, leaderDoesNotWin: 0, turned: 0 };
for (let seed = 1; seed <= 1000; seed += 1) {
  const pair = [plans.act, plans.act];
  const result = playRound(pair, seed);
  const leader = result.leaderTenBefore;
  if (leader === 0) { counts.noLeader += 1; continue; }
  if (Math.sign(result.score[0] - result.score[1]) === leader) continue;
  counts.leaderDoesNotWin += 1;
  const again = playRound(pair, seed, leader === 1 ? 1 : 0);
  if (Math.sign(again.score[0] - again.score[1]) === leader) counts.turned += 1;
}
console.log('E2', JSON.stringify(counts));
