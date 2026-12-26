import { createRandom, distance, moveToward } from '../common.mjs';

// 规则数值；命令行用 name=value 覆盖，例如 hugLossShare=0.5
const RULE = {
  roundSeconds: 75, guestSpeed: 4, slicesBase: 1, slicesPerDepth: 1.5, plateSlices: 20, maxDepth: 6,
  pullPerPress: 0.5, grandmaSpeed: 2.2, grandmaGain: 0.12, grandmaFirstAt: 4, hugReach: 0.8, hugSeconds: 2,
  hugWriggle: 0.15, hugLossShare: 0.25, hugFrees: 1, restMin: 2, restMax: 4, slipDistance: 3, goal: 50, rounds: 200,
  hugLossMin: 0, doorOpensAt: 0,
};
for (const argument of process.argv.slice(2)) {
  const [name, value] = argument.split('=');
  if (!(name in RULE)) throw new Error(`unknown rule: ${name}`);
  RULE[name] = Number(value);
}
const STEP_SECONDS = 0.05;
const DOOR = { x: 0, y: 4.5 };
const TABLES = [{ x: 4, y: 2 }, { x: 4, y: 7 }, { x: 9, y: 4.5 }, { x: 14, y: 2 }, { x: 14, y: 7 }];
const HAND_SECONDS = 0.2;
const MASH_SECONDS = 1 / 7.5;

// pull: 何时按键；steer: near 为设计者的选桌方式，far 估算每张桌子的收益
const PLANS = {
  actDesigner: { steer: 'near', pull: 'late', margin: [0.1, 0.9] },
  actFar: { steer: 'far', pull: 'late', margin: [0.1, 0.9] },
  ahead: { steer: 'near', pull: 'late', margin: [0.1, 0.9], ahead: true },
  aheadSteady: { steer: 'near', pull: 'late', margin: [0.3, 0.6], ahead: true },
  steadyHug20: { steer: 'near', pull: 'late', margin: [0.3, 0.6], ahead: true, embrace: 20 },
  steadyHug35: { steer: 'near', pull: 'late', margin: [0.3, 0.6], ahead: true, embrace: 35 },
  steadyQuit: { steer: 'near', pull: 'late', margin: [0.3, 0.6], ahead: true, quitAt: RULE.goal },
  steadyDepth1: { steer: 'near', pull: 'late', margin: [0.3, 0.6], ahead: true, leaveDepth: 1 },
  steadyDepth2: { steer: 'near', pull: 'late', margin: [0.3, 0.6], ahead: true, leaveDepth: 2 },
  aheadQuit: { steer: 'near', pull: 'late', margin: [0.1, 0.9], ahead: true, quitAt: RULE.goal },
  aheadHug20: { steer: 'near', pull: 'late', margin: [0.1, 0.9], ahead: true, embrace: 20 },
  aheadHug40: { steer: 'near', pull: 'late', margin: [0.1, 0.9], ahead: true, embrace: 40 },
  aheadHugAll: { steer: 'near', pull: 'late', margin: [0.1, 0.9], ahead: true, embrace: 1000 },
  aheadEarlyTaxi: { steer: 'near', pull: 'late', margin: [0.1, 0.9], ahead: true, taxiLead: 5 },
  mashNear: { steer: 'near', pull: 'clock', every: MASH_SECONDS },
  hugThenSlip: { steer: 'far', pull: 'late', margin: [0.1, 0.9], embrace: 30 },
  taxiOnly: { steer: 'far', pull: 'taxi', margin: [0.1, 0.9] },
  waitNever: { steer: 'far', pull: 'never' },
  waitAnswer: { steer: 'far', pull: 'answer' },
  stayBehind: { steer: 'near', pull: 'late', margin: [0.3, 0.6], ahead: true, quitAt: RULE.goal, timidUntil: RULE.roundSeconds - 15 },
  mash: { steer: 'far', pull: 'clock', every: MASH_SECONDS },
  pullEarly: { steer: 'near', pull: 'late', margin: [2.5, 3], ahead: true, quitAt: RULE.goal },
  pullTooLate: { steer: 'near', pull: 'late', margin: [-0.6, 0], ahead: true, quitAt: RULE.goal },
};
// 固定深度离开：检验“等到最后一刻”是否真有收益
for (const leaveDepth of [1.5, 2, 2.5, 3]) {
  PLANS[`count ${leaveDepth}`] = { ...PLANS.steadyQuit, leaveDepth };
  // blind：只数时间，不看 Grandma
  PLANS[`blind ${leaveDepth}`] = { ...PLANS.steadyQuit, leaveDepth, margin: [-100, -100] };
}
// 时钟行：一步生长 0.5，hug 2，rest 2 至 4，整段生长 6
const CLOCK_SECONDS = [RULE.pullPerPress, RULE.hugSeconds, RULE.restMin, (RULE.restMin + RULE.restMax) / 2, RULE.restMax, RULE.maxDepth];
for (const every of new Set(CLOCK_SECONDS)) {
  PLANS[`clock ${every} a`] = { steer: 'near', pull: 'clock', every };
  PLANS[`clock ${every} b`] = { ...PLANS['count 2.5'], extraEvery: every };
}

function playRound(seed, plan, silentFrom = Infinity) {
  const events = createRandom(seed);
  const hands = createRandom(seed + 50000);
  const rests = Array.from({ length: 80 }, () => RULE.restMin + events() * (RULE.restMax - RULE.restMin));
  const guest = { x: 1, y: 4.5, depth: 0, slices: 0, table: 2, hugUntil: 0, hugged: false, pulling: false };
  const grandma = { x: 15, y: 4.5, walkFrom: RULE.grandmaFirstAt, restedAt: RULE.grandmaFirstAt - RULE.restMin, stops: 0 };
  const plates = TABLES.map(() => RULE.plateSlices);
  const moments = [];
  let inMoment = false;
  let hugs = 0;
  let slips = 0;
  let presses = 0;
  let pressReadyAt = 0;
  let extraAt = 0;
  let answered = -1;
  let idleSeconds = 0;
  let idleRun = 0;
  let longestIdle = 0;
  let now = 0;
  const drawMargin = () => (plan.margin ? plan.margin[0] + hands() * (plan.margin[1] - plan.margin[0]) : 0);
  let margin = drawMargin();
  const netPull = RULE.pullPerPress / HAND_SECONDS - 1;
  const speed = () => RULE.grandmaSpeed + RULE.grandmaGain * grandma.stops;
  const arrivalAt = (place) => Math.max(0, now < grandma.walkFrom ? grandma.restedAt + RULE.restMin - now : 0)
    + Math.max(0, distance(place, grandma) - RULE.hugReach) / speed();

  function stop(restStart) {
    grandma.stops += 1;
    grandma.restedAt = restStart;
    grandma.walkFrom = restStart + rests[grandma.stops];
  }

  function chooseTable() {
    const left = RULE.roundSeconds - now;
    if (guest.slices >= (plan.quitAt ?? Infinity) && now + distance(guest, DOOR) / RULE.guestSpeed >= RULE.doorOpensAt) return -1;
    if (plan.steer === 'near') {
      if (left < distance(guest, DOOR) / RULE.guestSpeed + 4.5) return -1;
      const choices = TABLES.map((table, index) => ({ index, value: distance(table, grandma) - 0.6 * distance(table, guest) }))
        .filter(({ index }) => index !== guest.table).sort((a, b) => b.value - a.value);
      return choices[0].index;
    }
    // 不按键的计划要靠 hug 才能离开，所以更早回家
    const taxiReserve = plan.pull === 'never' || plan.pull === 'answer' ? 9 : 1;
    let best = { index: -1, value: 0 };
    TABLES.forEach((table, index) => {
      const walk = distance(table, guest) / RULE.guestSpeed;
      const free = left - walk - distance(table, DOOR) / RULE.guestSpeed - taxiReserve;
      const ignores = plan.pull !== 'late' || guest.slices < (plan.embrace ?? 0);
      const stay = Math.min(free, ignores ? 6 : arrivalAt(table) - walk - 0.5, 6);
      if (stay <= 0.6) return;
      const depth = stay / (1 + 1 / netPull);
      const area = (depth * depth * (1 + 1 / netPull)) / 2;
      const gain = Math.min(index === guest.table ? plates[index] : RULE.plateSlices, RULE.slicesBase * stay + RULE.slicesPerDepth * area);
      const value = gain / (stay + walk + 0.3);
      if (value > best.value) best = { index, value };
    });
    if (best.index >= 0) return best.index;
    // 没有安全的桌子：时间将尽则回家，否则去离 Grandma 最远的桌子
    if (taxiReserve > 1 || left < distance(guest, DOOR) / RULE.guestSpeed + 4) return -1;
    return TABLES.map((table, index) => ({ index, gap: distance(table, grandma) })).sort((a, b) => b.gap - a.gap)[0].index;
  }

  function wantsPull(gap) {
    const left = RULE.roundSeconds - now;
    const pullSeconds = guest.depth / netPull;
    const mustGo = left < distance(guest, DOOR) / RULE.guestSpeed + pullSeconds + (plan.taxiLead ?? (plan.steer === 'near' ? 2 : 1));
    if (mustGo) return true;
    if (guest.slices >= (plan.quitAt ?? Infinity) && now + pullSeconds + distance(guest, DOOR) / RULE.guestSpeed >= RULE.doorOpensAt) return true;
    if (guest.depth >= (plan.leaveDepth ?? Infinity) || now < (plan.timidUntil ?? 0)) return true;
    const plate = plates[guest.table];
    if (plan.ahead) {
      const eaten = RULE.slicesBase * pullSeconds + (RULE.slicesPerDepth * guest.depth * pullSeconds) / 2;
      if (plate <= eaten) return true;
      if (guest.slices < (plan.embrace ?? 0)) return false;
    }
    if (plan.steer === 'near') return plate <= 0 || (now >= grandma.walkFrom && (gap - RULE.hugReach) / speed() < pullSeconds + margin);
    if (plan.pull === 'taxi') return false;
    const eatenWhilePulling = RULE.slicesBase * pullSeconds + (RULE.slicesPerDepth * guest.depth * pullSeconds) / 2;
    if (plate <= eatenWhilePulling) return true;
    if (guest.slices < (plan.embrace ?? 0)) return false;
    const care = now < (plan.timidUntil ?? 0) ? 3 : margin;
    return arrivalAt(guest) < pullSeconds + care;
  }

  while (now < RULE.roundSeconds) {
    const walking = now >= grandma.walkFrom;
    const hugging = now < guest.hugUntil;
    if (walking && !hugging) moveToward(grandma, guest, speed() * STEP_SECONDS);
    const gap = distance(guest, grandma);
    if (!hugging && walking && gap < RULE.hugReach) {
      hugs += 1;
      guest.slices = Math.max(0, guest.slices - Math.max(RULE.hugLossMin, Math.floor(guest.slices * RULE.hugLossShare)));
      guest.hugUntil = now + RULE.hugSeconds;
      guest.hugged = true;
      if (RULE.hugFrees) guest.depth = 0;
      stop(now + RULE.hugSeconds);
      inMoment = false;
    }
    const held = now < guest.hugUntil;
    const useful = held || guest.depth > 0;
    if (useful) idleRun = 0;
    else {
      idleSeconds += STEP_SECONDS;
      idleRun += STEP_SECONDS;
      longestIdle = Math.max(longestIdle, idleRun);
    }
    // 按键
    let press = false;
    if (plan.pull === 'late' || plan.pull === 'taxi') {
      if (!held && guest.depth > 0 && !guest.pulling) guest.pulling = wantsPull(gap);
      press = (held || guest.pulling) && now >= pressReadyAt;
      if (press) pressReadyAt = now + HAND_SECONDS;
    } else if (plan.pull === 'clock') {
      press = now >= pressReadyAt;
      if (press) pressReadyAt += plan.every;
    } else if (plan.pull === 'answer' && walking && answered !== grandma.stops) {
      press = true;
      answered = grandma.stops;
    }
    let count = press ? 1 : 0;
    if (plan.extraEvery && now >= extraAt && (held || guest.pulling)) {
      count += 1;
      extraAt = now + plan.extraEvery;
    }
    if (now >= silentFrom) count = 0;
    presses += count;
    if (held) {
      guest.hugUntil -= RULE.hugWriggle * count;
      now += STEP_SECONDS;
      continue;
    }
    const wasStuck = guest.depth > 0;
    if (wasStuck) guest.depth = Math.max(0, guest.depth - RULE.pullPerPress * count);
    const freed = wasStuck && guest.depth <= 1e-9;
    if (freed && walking && gap < RULE.slipDistance) {
      stop(now);
      slips += 1;
    }
    if (freed) guest.depth = 0;
    if (freed || (guest.hugged && guest.depth <= 0)) {
      guest.hugged = false;
      guest.pulling = false;
      inMoment = false;
      margin = drawMargin();
      const previous = guest.table;
      guest.table = chooseTable();
      if (previous >= 0 && previous !== guest.table) plates[previous] = RULE.plateSlices;
    }
    const place = guest.table < 0 ? DOOR : TABLES[guest.table];
    if (guest.depth <= 0 && distance(guest, place) >= 0.05) {
      moveToward(guest, place, RULE.guestSpeed * STEP_SECONDS);
    } else if (guest.table >= 0) {
      const bite = Math.min(plates[guest.table], (RULE.slicesBase + RULE.slicesPerDepth * guest.depth) * STEP_SECONDS);
      plates[guest.table] -= bite;
      guest.slices += bite;
      guest.depth = Math.min(RULE.maxDepth, guest.depth + STEP_SECONDS);
      // N2：按一句话承诺的大小计算，至少要按两次才能脱身
      if (walking && gap < RULE.slipDistance && !inMoment && guest.depth > 2 * RULE.pullPerPress - 1e-9) {
        inMoment = true;
        moments.push(now);
      }
    }
    now += STEP_SECONDS;
    if (guest.table < 0 && distance(guest, DOOR) < 0.05) break;
  }
  const home = distance(guest, DOOR) < 0.05;
  return { slices: home ? Math.floor(guest.slices + 1e-9) : 0, home, hugs, slips, presses, moments, idleSeconds, longestIdle, endSecond: now };
}

const seeds = Array.from({ length: RULE.rounds }, (_, index) => 1000 + index);
const results = Object.fromEntries(Object.entries(PLANS).map(([name, plan]) => [name, seeds.map((seed) => playRound(seed, plan))]));
const percent = (count, total) => Number(((100 * count) / total).toFixed(1));
const mean = (list, read) => Number((list.reduce((sum, item) => sum + read(item), 0) / list.length).toFixed(1));
const summary = {};
for (const [name, list] of Object.entries(results)) {
  const firsts = list.filter(({ moments }) => moments.length).map(({ moments }) => moments[0]).sort((a, b) => a - b);
  summary[name] = {
    slices: mean(list, ({ slices }) => slices), best: Math.max(...list.map(({ slices }) => slices)),
    goal: percent(list.filter(({ slices }) => slices >= RULE.goal).length, list.length),
    home: percent(list.filter(({ home }) => home).length, list.length),
    hugs: mean(list, ({ hugs }) => hugs), slips: mean(list, ({ slips }) => slips), presses: mean(list, ({ presses }) => presses),
    by15: percent(firsts.filter((second) => second <= 15).length, list.length),
    moments: mean(list, ({ moments }) => moments.length), first: Number((firsts[Math.floor(firsts.length / 2)] ?? NaN).toFixed(1)),
    idleMax: Number(Math.max(...list.map(({ idleSeconds }) => idleSeconds)).toFixed(1)),
    idleShare: percent(Math.max(...list.map(({ idleSeconds, endSecond }) => idleSeconds / endSecond)), 1),
    idleRun: Number(Math.max(...list.map(({ longestIdle }) => longestIdle)).toFixed(1)),
    middleEnd: Number(list.map(({ endSecond }) => endSecond).sort((a, b) => a - b)[Math.floor(list.length / 2)].toFixed(1)),
    under60: percent(list.filter(({ endSecond }) => endSecond < 60).length, list.length),
    longest: Number(Math.max(...list.map(({ endSecond }) => endSecond)).toFixed(1)),
  };
}
console.table(summary);

const COLUMNS = ['actDesigner', 'steadyQuit', 'count 2.5', 'steadyHug35', 'blind 2', 'waitNever', 'waitAnswer', 'stayBehind', ...Object.keys(PLANS).filter((name) => name.startsWith('clock') || name === 'blind 3')];
const duel = {};
for (const row of Object.keys(PLANS)) {
  duel[row] = {};
  for (const column of COLUMNS) {
    const wins = results[row].filter(({ slices }, index) => slices > results[column][index].slices).length;
    duel[row][column] = percent(wins, RULE.rounds);
  }
}
console.log('share of the same rounds in which the row brings home more slices than the column');
console.table(duel);

// E2：最后 10 秒不按键，结果是否从达标变为未达标，或带回的 slices 变少
const ending = {};
for (const name of ['actDesigner', 'steadyQuit', 'count 2.5', 'steadyHug35']) {
  let lostGoal = 0;
  let fewer = 0;
  for (let index = 0; index < 1000; index += 1) {
    const full = playRound(1000 + index, PLANS[name]);
    const silent = playRound(1000 + index, PLANS[name], full.endSecond - 10);
    if (full.slices >= RULE.goal && silent.slices < RULE.goal) lostGoal += 1;
    if (full.slices > silent.slices) fewer += 1;
  }
  ending[name] = { goalByPress: percent(lostGoal, 1000), moreByPress: percent(fewer, 1000) };
}
console.log('E2 for one person, 1000 rounds');
console.table(ending);
