// 用法：node model.mjs <mode> '<rule 的 JSON>' ['<Act 的 JSON>']，mode 是 search、table、compare 或 duel
const STEPS_PER_SECOND = 60;
const STEP_SECONDS = 1 / STEPS_PER_SECOND;
const FIELD = { left: 60, right: 1220, top: 60, bottom: 660 };

const RULE = {
  roundSeconds: 72, birds: 12, walkSpeed: 340, fullBelief: 3, birdsPerStep: 4,
  flightSeconds: 0.7, peckSeconds: 0.8, restSeconds: 0.3,
  firstPhotoSeconds: 4, photoGapSeconds: [3.6, 5], photoCount: 17,
  lampSeconds: [2.4, 2.4],
  quietSeconds: 6, breadRange: 40, breadReturnSeconds: 3,
  breadColumns: [640, 640],
  unheardWhistleIsFree: false,
  breadTieToFewerBirds: false,
  ...JSON.parse(process.argv[3] ?? '{}'),
};

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (random, [low, high]) => low + (high - low) * random();
const bell = (random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

// 一局的全部偶然事件先抽好，这样 E2 重放时它们保持相同
function drawChance(seed) {
  const random = createRandom(seed);
  let gaps;
  do {
    gaps = Array.from({ length: RULE.photoCount - 1 }, () => between(random, RULE.photoGapSeconds));
    const scale = (RULE.roundSeconds - RULE.firstPhotoSeconds) / gaps.reduce((sum, gap) => sum + gap, 0);
    gaps = gaps.map((gap) => gap * scale);
  } while (gaps.some((gap) => gap < RULE.photoGapSeconds[0] || gap > RULE.photoGapSeconds[1]));
  const photos = [RULE.firstPhotoSeconds];
  for (const gap of gaps) photos.push(photos.at(-1) + gap);
  photos[photos.length - 1] = RULE.roundSeconds - STEP_SECONDS;
  return {
    photos,
    lamps: photos.map((time) => time - between(random, RULE.lampSeconds)),
    breads: Array.from({ length: 40 }, () => ({ x: between(random, RULE.breadColumns), y: between(random, [FIELD.top, FIELD.bottom]) })),
    breadTies: Array.from({ length: 41 }, random),
    whistleTies: Array.from({ length: RULE.roundSeconds * STEPS_PER_SECOND }, random),
    aims: [0, 1].map(() => photos.map(() => ({ even: random(), bell: bell(random) }))),
  };
}

// Act 的参数：afterLamp 是灯亮以后按键的时间，error 是人的误差（标准差），spread 是均匀分布的宽度
const PLANS = {
  designer: { kind: 'designer', side: 100, afterLamp: 0.8, spread: 0.5, error: 0 },
  ahead: { kind: 'ahead', side: 0, afterLamp: 0.95, spread: 0, error: 0.07, minReach: 4, counter: true },
};

function playRound(plans, seed, mute = null) {
  const chance = drawChance(seed);
  const makePlayer = (x) => ({ x, y: 360, belief: RULE.fullBelief, bread: false, quiet: 0, rest: 0, points: 0, pressedFor: -1, lastPress: -99, due: [], breads: 0 });
  const players = [makePlayer(400), makePlayer(880)];
  const birds = Array.from({ length: RULE.birds }, () => ({ owner: -1, landsAt: 0, hearsAt: 0 }));
  const result = { moments: [], bluffs: [], refusals: [], idle: [0, 0], idleOrDeaf: [0, 0], longestIdle: [0, 0], leaderAtTen: -1, presses: [0, 0], emptyPhotos: 0 };
  const idleRun = [0, 0];
  let photoIndex = 0;
  let lastPhotoWinner = -1;
  let breadCount = 0;
  let bread = { x: 640, y: 360 };
  let breadReturnsAt = 0;
  const leader = () => (players[0].points === players[1].points ? lastPhotoWinner : players[0].points > players[1].points ? 0 : 1);
  const reachOf = (player) => (player.bread ? RULE.fullBelief : player.belief) * RULE.birdsPerStep;

  // 哨声之后两顶帽子各有几只鸟
  const forecast = (index, now) => {
    const held = [0, 0];
    const free = [0, 0, 0];
    for (const bird of birds) {
      if (bird.owner >= 0) held[bird.owner] += 1;
      if (bird.hearsAt <= now) free[bird.owner + 1] += 1;
    }
    const reach = reachOf(players[index]);
    const stolen = Math.min(reach, free[2 - index]);
    const gathered = Math.min(reach - stolen, free[0]);
    return { own: held[index], rival: held[1 - index], ownAfter: held[index] + stolen + gathered, rivalAfter: held[1 - index] - stolen, callable: free[0] + free[1] + free[2], reach, stolen };
  };

  const wantsPress = (plan, self, index, now) => {
    const lampOnFor = now - chance.lamps[photoIndex];
    if (lampOnFor < 0) return false;
    const aim = chance.aims[index][photoIndex];
    const pressAt = plan.afterLamp + plan.spread * aim.even + plan.error * aim.bell;
    if (plan.kind === 'designer') {
      if (lampOnFor < pressAt || lampOnFor > 1.7 || self.pressedFor === photoIndex) return false;
      const outlook = forecast(index, now);
      const landed = birds.filter((bird) => bird.owner === index && bird.landsAt <= now).length;
      return outlook.callable >= 4 && outlook.reach > 0 && (landed < 8 || reachOf(players[1 - index]) > 0);
    }
    if (plan.kind === 'ahead') {
      if (lampOnFor < pressAt || (plan.onlyWithBread && !self.bread)) return false;
      const outlook = forecast(index, now);
      if (outlook.reach < plan.minReach) return false;
      if (self.pressedFor === photoIndex) {
        // 对手在后面又取走了鸟：鸟一能听见就再吹一次
        return plan.counter && outlook.own < outlook.rival && outlook.ownAfter > outlook.rivalAfter;
      }
      if (outlook.own > outlook.rival) {
        const threat = forecast(1 - index, now);
        return threat.ownAfter >= threat.rivalAfter;
      }
      return outlook.ownAfter > outlook.rivalAfter;
    }
    throw new Error(`unknown kind ${plan.kind}`);
  };

  for (let step = 0; step < RULE.roundSeconds * STEPS_PER_SECOND; step += 1) {
    const now = step * STEP_SECONDS;
    if (step === (RULE.roundSeconds - 10) * STEPS_PER_SECOND) result.leaderAtTen = leader();
    if (!bread && now >= breadReturnsAt) bread = chance.breads[breadCount++];
    const presses = [false, false];
    players.forEach((self, index) => {
      const plan = plans[index];
      const act = plan.act ?? plan;
      if (self.belief < RULE.fullBelief) {
        self.quiet += STEP_SECONDS;
        if (self.quiet >= RULE.quietSeconds) { self.quiet = 0; self.belief += 1; }
      }
      const rest = { x: 640 + (index === 0 ? -act.side : act.side), y: 360 };
      const target = bread && !self.bread ? bread : rest;
      const length = Math.hypot(target.x - self.x, target.y - self.y);
      const stride = Math.min(length, RULE.walkSpeed * STEP_SECONDS);
      if (length > 0) {
        self.x += ((target.x - self.x) / length) * stride;
        self.y += ((target.y - self.y) / length) * stride;
      }
      let press = false;
      switch (plan.kind) {
        case 'never': break;
        case 'answer': press = self.due.length > 0 && now >= self.due[0]; if (press) self.due.shift(); break;
        case 'behind': press = (now >= RULE.roundSeconds - 15 || self.points + 1 < players[1 - index].points) && wantsPress(act, self, index, now); break;
        case 'clock': press = now - self.lastPress >= plan.interval - 1e-9 && now >= (plan.phase ?? 0); break;
        case 'clockAdded': press = wantsPress(act, self, index, now) || (now - self.lastPress >= plan.interval - 1e-9 && reachOf(self) === 0); break;
        case 'lampMash': press = now >= chance.lamps[photoIndex] && step % 8 === 0; break;
        default: press = wantsPress(plan, self, index, now);
      }
      if (self.rest > 0) self.rest -= STEP_SECONDS;
      const ignored = self.rest > 0 || reachOf(self) === 0;
      const deaf = birds.every((bird) => bird.hearsAt > now);
      if (ignored) { result.idle[index] += STEP_SECONDS; idleRun[index] += STEP_SECONDS; } else idleRun[index] = 0;
      result.longestIdle[index] = Math.max(result.longestIdle[index], idleRun[index]);
      if (ignored || deaf) result.idleOrDeaf[index] += STEP_SECONDS;
      const muted = mute !== null && mute.player === index && now >= mute.from;
      if (press && self.rest <= 0 && !muted) presses[index] = true;
    });

    for (const index of chance.whistleTies[step] < 0.5 ? [0, 1] : [1, 0]) {
      if (!presses[index]) continue;
      const self = players[index];
      result.presses[index] += 1;
      self.rest = RULE.restSeconds;
      self.lastPress = now;
      self.pressedFor = photoIndex;
      players[1 - index].due.push(now + (plans[1 - index].delay ?? 0.3));
      const heard = birds.some((bird) => bird.hearsAt <= now);
      if (RULE.unheardWhistleIsFree && !heard) continue;
      let calls = reachOf(self);
      if (calls > 0) self.quiet = 0;
      if (calls < RULE.birds) result.refusals.push(now);
      const withBread = self.bread;
      if (withBread) { self.belief = RULE.fullBelief; self.bread = false; breadReturnsAt = now + RULE.breadReturnSeconds; }
      let stolen = 0;
      for (const wanted of [1 - index, -1, index]) {
        for (const bird of birds) {
          if (calls === 0) break;
          if (bird.owner !== wanted || bird.hearsAt > now) continue;
          calls -= 1;
          bird.hearsAt = now + RULE.flightSeconds + RULE.peckSeconds;
          if (wanted === index) continue;
          if (wanted === 1 - index) stolen += 1;
          bird.owner = index;
          bird.landsAt = now + RULE.flightSeconds;
        }
      }
      if (stolen >= 4) { result.moments.push(now); if (!withBread) result.bluffs.push(now); }
      if (!withBread) self.belief = Math.max(0, self.belief - 1);
    }

    if (bread) {
      const near = [0, 1].filter((index) => !players[index].bread && Math.hypot(players[index].x - bread.x, players[index].y - bread.y) <= RULE.breadRange);
      if (near.length > 0) {
        let taker = near.length === 1 ? near[0] : chance.breadTies[breadCount] < 0.5 ? 0 : 1;
        if (near.length === 2 && RULE.breadTieToFewerBirds) {
          const held = [0, 1].map((owner) => birds.filter((bird) => bird.owner === owner).length);
          if (held[0] !== held[1]) taker = held[0] < held[1] ? 0 : 1;
        }
        players[taker].bread = true;
        players[taker].breads += 1;
        bread = null;
        breadReturnsAt = Infinity;
      }
    }

    if (photoIndex < chance.photos.length && now + 1e-9 >= chance.photos[photoIndex]) {
      const counts = [0, 1].map((owner) => birds.filter((bird) => bird.owner === owner && bird.landsAt <= now).length);
      if (counts[0] === counts[1]) result.emptyPhotos += 1;
      else { lastPhotoWinner = counts[0] > counts[1] ? 0 : 1; players[lastPhotoWinner].points += 1; }
      photoIndex += 1;
    }
  }
  result.winner = leader();
  result.breads = players.map((player) => player.breads);
  return result;
}

function playCell(row, column, rounds = 200) {
  const sum = { row: 0, column: 0, draw: 0, moment: 0, moments: 0, bluff: 0, bluffs: 0, refusal: 0, refusals: 0, firsts: [], firstBluffs: [], idle: 0, idleOrDeaf: 0, longestIdle: 0, presses: 0, breads: 0, empty: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const rowSide = index % 2;
    const result = playRound(rowSide ? [column, row] : [row, column], 5000 + index * 6151);
    if (result.winner === -1) sum.draw += 1; else if (result.winner === rowSide) sum.row += 1; else sum.column += 1;
    if (result.moments[0] <= 15) sum.moment += 1;
    if (result.bluffs[0] <= 15) sum.bluff += 1;
    sum.firsts.push(result.moments[0] ?? 99);
    sum.firstBluffs.push(result.bluffs[0] ?? 99);
    if (result.refusals[0] <= 15) sum.refusal += 1;
    sum.refusals += result.refusals.length;
    sum.moments += result.moments.length;
    sum.bluffs += result.bluffs.length;
    sum.idle += result.idle[rowSide];
    sum.idleOrDeaf += result.idleOrDeaf[rowSide];
    sum.longestIdle = Math.max(sum.longestIdle, result.longestIdle[rowSide]);
    sum.presses += result.presses[rowSide];
    sum.breads += result.breads[rowSide];
    sum.empty += result.emptyPhotos;
  }
  const share = (count) => (100 * count) / rounds;
  const middle = (list) => list.sort((a, b) => a - b)[Math.floor(list.length / 2)].toFixed(1);
  return {
    win: share(sum.row), lose: share(sum.column), draw: share(sum.draw),
    text: `wins ${share(sum.row).toFixed(1)} loses ${share(sum.column).toFixed(1)} draws ${share(sum.draw).toFixed(1)}`,
    more: `moment by 15 s ${share(sum.moment).toFixed(1)}%, ${(sum.moments / rounds).toFixed(1)} a round, first ${middle(sum.firsts)} s; without bread by 15 s ${share(sum.bluff).toFixed(1)}%, ${(sum.bluffs / rounds).toFixed(1)} a round, first ${middle(sum.firstBluffs)} s; whistle that some birds refuse by 15 s ${share(sum.refusal).toFixed(1)}%, ${(sum.refusals / rounds).toFixed(1)} a round; row: idle ${(sum.idle / rounds).toFixed(1)} s, idle or all birds deaf ${(sum.idleOrDeaf / rounds).toFixed(1)} s, longest idle ${sum.longestIdle.toFixed(1)} s, presses ${(sum.presses / rounds).toFixed(1)}, breads ${(sum.breads / rounds).toFixed(1)}; photos for nobody ${(sum.empty / rounds).toFixed(1)}`,
  };
}

function candidates() {
  const list = [['designer', PLANS.designer], ['designer from the middle', { ...PLANS.designer, side: 0 }]];
  for (const side of [0, 100]) for (const minReach of [4, 8, 12]) for (const afterLamp of [0.05, 0.3, 0.6, 0.8, 0.95, 1.1, 1.3, 1.5]) {
    list.push([`ahead side ${side} reach ${minReach} after ${afterLamp}`, { ...PLANS.ahead, side, minReach, afterLamp }]);
  }
  list.push(['only with bread', { ...PLANS.ahead, onlyWithBread: true }]);
  list.push(['no counter', { ...PLANS.ahead, counter: false }]);
  list.push(['mash after the lamp', { kind: 'lampMash', side: 0 }]);
  return list;
}

function search() {
  let act = process.argv[4] ? JSON.parse(process.argv[4]) : PLANS.designer;
  let name = process.argv[4] ? 'given' : 'designer';
  const been = [];
  // 曾经是 Act 的计划互相比较，最差结果最好的那一个是 Act
  const settle = () => {
    const worst = been.map((plan) => ({ plan, worst: Math.min(...been.filter((other) => other !== plan).map((other) => { const cell = playCell(plan, other); return cell.win - cell.lose; })) })).sort((a, b) => b.worst - a.worst);
    for (const row of worst) console.log(`worst lead ${row.worst.toFixed(1)}: ${JSON.stringify(row.plan)}; against itself ${playCell(row.plan, row.plan).more}`);
  };
  for (let round = 0; round < 3; round += 1) {
    been.push(act);
    const rows = candidates().map(([label, plan]) => ({ label, plan, cell: playCell(plan, act) })).sort((a, b) => (b.cell.win - b.cell.lose) - (a.cell.win - a.cell.lose));
    console.log(`\nAgainst "${name}" ${JSON.stringify(act)}`);
    for (const row of rows.filter((_, position) => position < 12 || position > rows.length - 4)) console.log(`${row.label}: ${row.cell.text}`);
    if (rows[0].cell.win - rows[0].cell.lose < 15) { console.log('no plan beats it'); settle(); return; }
    act = rows[0].plan;
    name = rows[0].label;
  }
  been.push(act);
  console.log(`\nlast: ${name} ${JSON.stringify(act)}`);
  settle();
}

function table() {
  const act = process.argv[4] ? JSON.parse(process.argv[4]) : PLANS.ahead;
  const waits = { never: { kind: 'never', act }, answer: { kind: 'answer', act } };
  const waitCells = Object.fromEntries(Object.entries(waits).map(([name, plan]) => [name, playCell(plan, act)]));
  for (const [name, cell] of Object.entries(waitCells)) console.log(`waiting plan ${name} against Act: ${cell.text}`);
  const waitName = waitCells.answer.win >= waitCells.never.win ? 'answer' : 'never';
  const plans = { Act: act, Wait: waits[waitName], 'Stay behind': { kind: 'behind', act } };
  console.log(`Act ${JSON.stringify(act)}; Wait is ${waitName}`);
  const rows = { ...plans };
  for (const interval of [0.3, 0.7, 0.8, 1.5, 2.4, 3, 4.25, 6, 18]) {
    const replaced = { kind: 'clock', act, interval };
    const added = { kind: 'clockAdded', act, interval };
    const a = playCell(replaced, act);
    const b = playCell(added, act);
    console.log(`clock ${interval}: plan a ${a.text}; plan b ${b.text}`);
    rows[`clock ${interval} a`] = replaced;
    rows[`clock ${interval} b`] = added;
  }
  console.log('');
  for (const [name, plan] of Object.entries(rows)) console.log(`${name} | ${Object.values(plans).map((column) => playCell(plan, column).win.toFixed(1)).join(' | ')}`);
  console.log('');
  console.log(`Act against Act: ${playCell(act, act, 1000).more}`);
  console.log(`Act against Wait: ${playCell(act, plans.Wait).more}`);
  console.log(`7.5 presses a second against Act: ${playCell({ kind: 'clock', act, interval: 8 / 60 }, act).text}; ${playCell({ kind: 'clock', act, interval: 8 / 60 }, act).more}`);

  const undo = { kind: 'answer', act, delay: RULE.flightSeconds + RULE.peckSeconds + 0.3 };
  const all = { ...rows, never: waits.never, Undo: undo };
  const names = Object.keys(all);
  let pairs = 0;
  const draws = [];
  names.forEach((first, position) => names.slice(position).forEach((second) => {
    const cell = playCell(all[first], all[second], 100);
    pairs += 1;
    if (cell.draw > 0) draws.push(`${first} / ${second} ${cell.draw}%`);
  }));
  console.log(`E1: ${pairs} pairs, every round has ${RULE.roundSeconds * STEPS_PER_SECOND} steps = ${RULE.roundSeconds} s; draws in: ${draws.join('; ') || 'none'}`);

  let lost = 0; let turned = 0; let noLeader = 0;
  for (let index = 0; index < 1000; index += 1) {
    const seed = 900000 + index * 104729;
    const result = playRound([act, act], seed);
    if (result.leaderAtTen === -1) { noLeader += 1; continue; }
    if (result.winner === result.leaderAtTen) continue;
    lost += 1;
    if (playRound([act, act], seed, { player: 1 - result.leaderAtTen, from: RULE.roundSeconds - 10 }).winner === result.leaderAtTen) turned += 1;
  }
  console.log(`E2: leader did not win in ${lost} of 1000, turned by a press ${turned}, no leader at ten seconds ${noLeader}`);
}

function duel() {
  const act = JSON.parse(process.argv[4]);
  const other = JSON.parse(process.argv[5]);
  const cell = playCell(act, other);
  console.log(`${JSON.stringify(act)} against ${JSON.stringify(other)}: ${cell.text}; ${cell.more}`);
}

// 只量 E1 与 E2：plan b 与 Act 按键相同，所以这里只列 plan a
function checks() {
  const act = JSON.parse(process.argv[4]);
  let lost = 0; let turned = 0; let noLeader = 0;
  for (let index = 0; index < 1000; index += 1) {
    const seed = 900000 + index * 104729;
    const result = playRound([act, act], seed);
    if (result.leaderAtTen === -1) { noLeader += 1; continue; }
    if (result.winner === result.leaderAtTen) continue;
    lost += 1;
    if (playRound([act, act], seed, { player: 1 - result.leaderAtTen, from: RULE.roundSeconds - 10 }).winner === result.leaderAtTen) turned += 1;
  }
  console.log(`E2: leader did not win in ${lost} of 1000, turned by a press ${turned}, no leader at ten seconds ${noLeader}`);
  const all = { Act: act, never: { kind: 'never', act }, Wait: { kind: 'answer', act }, 'Stay behind': { kind: 'behind', act }, Undo: { kind: 'answer', act, delay: RULE.flightSeconds + RULE.peckSeconds + 0.3 } };
  for (const interval of [0.3, 0.7, 0.8, 1.5, 3, 6, 18]) all[`clock ${interval} a`] = { kind: 'clock', act, interval };
  const names = Object.keys(all);
  names.forEach((first, position) => {
    const draws = names.slice(position).map((second) => [second, playCell(all[first], all[second], 100).draw]).filter(([, draw]) => draw > 0);
    console.log(`E1 ${first}: ${names.length - position} pairs done, ${RULE.roundSeconds * STEPS_PER_SECOND} steps each; draws ${draws.map(([second, draw]) => `${second} ${draw}%`).join(', ') || 'none'}`);
  });
}

({ search, table, duel, checks })[process.argv[2]]();
