// 用法: node hammock-check.mjs '{"biteCooldown":1.5}' [act 的计划名]
const STEP = 0.05;
const SAFE_CELLS = 3;
const FIELD = { width: 16, depth: 7 };
const TRUNK_X = [5, 11];
const RULES = {
  daySeconds: 9, nightSeconds: 6, cycles: 5, tipSpeed: 4, maxFeet: 30, dawnFeet: 6,
  biteReach: 1.5, biteCost: 4, bitePause: 0.4, biteCooldown: 2.5, biteMinFeet: 7, biteRatio: 0.75,
  swingSeconds: 1, heaveCooldown: 0.8, heaveOwn: 1, heaveRival: 2, heaveWrong: 3,
  toppleSteps: 4, toppleSeconds: 1.5, hammockLimit: 8,
  // 白天恢复期间每次按键缩短的秒数；0 表示按键没有作用
  chewSeconds: 0,
  // true: 每个夜晚随机决定秋千先向哪一方摆动；false: 总是先向左
  randomFirstSwing: false,
};
const rules = { ...RULES, ...JSON.parse(process.argv[2] ?? '{}') };
const CYCLE = rules.daySeconds + rules.nightSeconds;
const ROUND = CYCLE * rules.cycles;

// 每个玩家有自己的随机序列，每个 tick 抽取相同的数量，因此重放时随机事件不变
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const sproutFeet = (side) => [1, 2, 3].map((y) => ({ x: TRUNK_X[side], y }));

function firstReachable(tree, rival) {
  return rival.feet.findIndex((cell, index) => index >= SAFE_CELLS && gap(tree.tip, cell) <= rules.biteReach);
}

// 白天: from = 最少咬掉的格数, own = 自己的最少格数, lateFrom = 只在白天的最后几秒咬
// 夜晚: twice = 一次摆动内拉两次, guard = 不把自己拉倒
const PLANS = {
  designer: { from: 8, heave: 'once' },
  ahead: { from: 8, own: 9, closing: true, heave: 'twice', guard: true, evade: true },
  aheadBold: { from: 6, closing: true, heave: 'twice', guard: true },
  late: { from: 5, lateFrom: 3, heave: 'twice', guard: true, evade: true },
  never: { evade: true },
  answer: { answer: true, evade: true },
  growOnly: { heave: 'twice', guard: true, evade: true },
  atOnce: { from: 1, heave: 'twice', guard: true },
  prepared: { from: 8, own: 12, heave: 'twice', guard: true },
  mash: { from: 1, every: 2 / 15, blind: true },
};

function wantsPress(world, side, chance) {
  const { now, dayTime, isDay, trees, swingSide, swingAge } = world;
  const tree = trees[side];
  const rival = trees[1 - side];
  const plan = tree.plan;
  if (plan.answer) return now >= tree.answerAt;
  if (plan.blind) return now - tree.lastPress >= plan.every - 1e-9;
  const index = isDay ? firstReachable(tree, rival) : -1;
  const gain = index < 0 ? 0 : rival.feet.length - index;
  const able = tree.feet.length >= Math.max(rules.biteMinFeet, rules.biteRatio * rival.feet.length);
  const deficit = side === 0 ? world.hammock : -world.hammock;
  if (plan.behind && now < ROUND - CYCLE && deficit < 4) return false;
  if (plan.every && !plan.extra) return now - tree.lastPress >= plan.every - 1e-9;
  const onOwnSide = swingSide === side;
  const safeHeave = tree.feet.length > rules.heaveOwn || rival.feet.length <= rules.heaveRival;
  if (plan.extra && now - tree.lastPress >= plan.every - 1e-9) {
    if (isDay ? able && gain >= rules.biteCost : onOwnSide && safeHeave) return true;
  }
  if (isDay) {
    if (now < tree.readyAt || !able || !plan.from) return false;
    const left = rules.daySeconds - dayTime;
    if (plan.lateFrom && left > plan.lateFrom) return false;
    const wanted = plan.closing && left < 2 ? Math.min(plan.from, rules.biteCost + 1) : plan.from;
    return gain >= wanted && tree.feet.length >= (plan.own ?? 0) && chance < 0.25;
  }
  if (now < tree.readyAt || !plan.heave || !onOwnSide) return false;
  if (plan.guard && !safeHeave) return false;
  return plan.heave === 'twice' ? swingAge >= 0.05 && chance < 0.4 : swingAge >= 0.1 && chance < 0.18;
}

function chooseTarget(world, side, dice) {
  const tree = world.trees[side];
  const rival = world.trees[1 - side];
  const { plan } = tree;
  const left = rules.daySeconds - world.dayTime;
  const hunting = plan.from && rival.feet.length - SAFE_CELLS >= Math.min(plan.from, 8)
    && (!plan.lateFrom || left < plan.lateFrom + 1) && tree.feet.length >= (plan.own ?? 0) - 4;
  if (hunting && dice[0] < 0.75) {
    return rival.feet[Math.min(rival.feet.length - 1, SAFE_CELLS + Math.floor(dice[1] * 4))];
  }
  const first = { x: dice[1] * FIELD.width, y: 1 + dice[2] * (FIELD.depth - 1) };
  const second = { x: dice[3] * FIELD.width, y: 1 + dice[4] * (FIELD.depth - 1) };
  return plan.evade && gap(second, rival.tip) > gap(first, rival.tip) ? second : first;
}

// silentFrom: 从第 silentFrom 秒起，silentSide 的按键被去掉，移动照旧
export function playRound(seed, plans, silentSide = -1, silentFrom = Infinity) {
  const streams = [createRandom(seed * 2 + 1), createRandom(seed * 2 + 900001)];
  const shared = createRandom(seed + 5000011);
  const trees = plans.map((plan, side) => {
    const feet = sproutFeet(side);
    return { plan, feet, tip: { ...feet[2] }, readyAt: 0, pausedUntil: 0, downUntil: 0, answerAt: Infinity, lastPress: 0, choiceAt: 0, target: null, idle: [0, 0], streak: 0, longest: 0 };
  });
  const world = { trees, hammock: 0 };
  const bites = [];
  const topples = [];
  let leader = 0;
  let firstSide = 0;
  let steps = 0;
  for (; steps * STEP < ROUND - 1e-9; steps += 1) {
    const now = steps * STEP;
    const phase = steps % Math.round(CYCLE / STEP);
    const dayTime = phase * STEP;
    const isDay = dayTime < rules.daySeconds - 1e-9;
    const nightSteps = phase - Math.round(rules.daySeconds / STEP);
    const swingSteps = Math.round(rules.swingSeconds / STEP);
    if (nightSteps === 0) firstSide = rules.randomFirstSwing && shared() < 0.5 ? 1 : 0;
    Object.assign(world, { now, dayTime, isDay, swingSide: (Math.floor(nightSteps / swingSteps) + firstSide) % 2, swingAge: (nightSteps % swingSteps) * STEP });
    if (Math.abs(now - (ROUND - 10)) < STEP / 2) leader = Math.sign(world.hammock);
    if (phase === 0) for (const tree of trees) { tree.feet.length = Math.min(tree.feet.length, rules.dawnFeet); tree.tip = { ...tree.feet.at(-1) }; tree.readyAt = 0; }
    if (nightSteps === 0) for (const tree of trees) tree.readyAt = 0;
    const acts = [];
    for (const [side, tree] of trees.entries()) {
      const dice = Array.from({ length: 7 }, streams[side]);
      const rival = trees[1 - side];
      const resting = now < tree.readyAt - 1e-9;
      const tooShort = isDay && tree.feet.length < Math.max(rules.biteMinFeet, rules.biteRatio * rival.feet.length);
      const lying = !isDay && now < tree.downUntil;
      const isDead = (resting && !(isDay && rules.chewSeconds > 0)) || tooShort || lying;
      if (isDead) tree.idle[isDay ? 0 : 1] += STEP;
      tree.streak = isDead ? tree.streak + STEP : 0;
      tree.longest = Math.max(tree.longest, tree.streak);
      if (isDay) {
        if (now >= tree.choiceAt || !tree.target) { tree.target = { ...chooseTarget(world, side, dice) }; tree.choiceAt = now + 0.4 + dice[5] * 0.5; }
        if (now >= tree.pausedUntil) {
          const away = gap(tree.tip, tree.target);
          if (away > 1e-6) {
            const share = Math.min(1, (rules.tipSpeed * STEP) / away);
            tree.tip.x += (tree.target.x - tree.tip.x) * share;
            tree.tip.y += (tree.target.y - tree.tip.y) * share;
          }
          if (gap(tree.tip, tree.feet.at(-1)) >= 1 && tree.feet.length < rules.maxFeet) tree.feet.push({ ...tree.tip });
        }
      }
      const chewing = isDay && resting && rules.chewSeconds > 0 && !tree.plan.answer && (!tree.plan.every || tree.plan.extra) && now - (tree.lastChew ?? -1) >= 0.25;
      const pressed = !(side === silentSide && now >= silentFrom) && wantsPress(world, side, dice[6]);
      if (chewing && !(side === silentSide && now >= silentFrom)) { tree.readyAt -= rules.chewSeconds; tree.lastChew = now; }
      if (!pressed) continue;
      tree.lastPress = now;
      tree.answerAt = Infinity;
      if (resting) { if (isDay) tree.readyAt -= rules.chewSeconds; continue; }
      if (!tooShort && !lying) acts.push(side);
    }
    if (shared() < 0.5) acts.reverse();
    if (isDay) {
      const cuts = acts.map((side) => {
        const index = firstReachable(trees[side], trees[1 - side]);
        return { side, index };
      });
      for (const { side } of cuts) {
        const tree = trees[side];
        tree.readyAt = now + rules.biteCooldown;
        tree.pausedUntil = now + rules.bitePause;
        tree.feet.length = Math.max(SAFE_CELLS, tree.feet.length - rules.biteCost);
        trees[1 - side].answerAt = Math.min(trees[1 - side].answerAt, now + 0.35);
      }
      for (const { side, index } of cuts) {
        const rival = trees[1 - side];
        const lost = index < 0 ? 0 : rival.feet.length - index;
        if (lost <= 0) continue;
        if (lost >= 6 && lost >= rival.feet.length / 2) bites.push(now);
        rival.feet.length = index;
      }
      for (const { side, index } of cuts) {
        trees[side].tip = { ...trees[side].feet.at(-1) };
        if (index >= 0) trees[1 - side].tip = { ...trees[1 - side].feet.at(-1) };
      }
    } else {
      for (const side of acts) {
        const tree = trees[side];
        const rival = trees[1 - side];
        tree.readyAt = now + rules.heaveCooldown;
        rival.answerAt = Math.min(rival.answerAt, now + 0.35);
        const isOwnSide = world.swingSide === side;
        if (isOwnSide) {
          world.hammock += side === 0 ? -1 : 1;
          if (now >= rival.downUntil) rival.feet.length = Math.max(0, rival.feet.length - rules.heaveRival);
        }
        tree.feet.length = Math.max(0, tree.feet.length - (isOwnSide ? rules.heaveOwn : rules.heaveWrong));
      }
      for (const [side, tree] of trees.entries()) {
        if (tree.feet.length > 0) continue;
        world.hammock += (side === 0 ? 1 : -1) * rules.toppleSteps;
        tree.feet = sproutFeet(side);
        tree.downUntil = now + rules.toppleSeconds;
        topples.push(now);
      }
      world.hammock = Math.max(-rules.hammockLimit, Math.min(rules.hammockLimit, world.hammock));
    }
  }
  return { result: Math.sign(world.hammock), leader, bites, topples, seconds: steps * STEP, idle: trees.map((tree) => tree.idle), longest: trees.map((tree) => tree.longest) };
}

// share 的单位是百分比
function duel(row, column, rounds = 200) {
  const tally = { row: 0, column: 0, left: 0, seconds: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const swapped = index % 2;
    const outcome = playRound(100 + index, swapped ? [column, row] : [row, column]);
    if (outcome.result !== 0) tally[(outcome.result < 0) !== Boolean(swapped) ? 'row' : 'column'] += 1;
    if (outcome.result < 0) tally.left += 1;
    tally.seconds = Math.max(tally.seconds, outcome.seconds);
  }
  return { row: (100 * tally.row) / rounds, column: (100 * tally.column) / rounds, left: (100 * tally.left) / rounds, seconds: tally.seconds };
}
const show = ({ row, column }) => `${row}:${column}`;

console.log('rules', process.argv[2] ?? 'as written');
const candidates = ['designer', 'ahead', 'aheadBold', 'late'];
const totals = Object.fromEntries(candidates.map((name) => [name, 0]));
for (const row of candidates) {
  const cells = [...candidates, 'growOnly', 'atOnce', 'prepared', 'mash'].map((column) => {
    const cell = duel(PLANS[row], PLANS[column]);
    totals[row] += cell.row - cell.column;
    return `${column} ${show(cell)}`;
  });
  console.log('candidate', row, cells.join(' | '));
}
const actName = process.argv[3] ?? candidates.reduce((best, name) => (totals[name] > totals[best] ? name : best));
const act = PLANS[actName];
console.log('Act =', actName);
const behind = { ...act, behind: true };
const versus = (plan) => { const cell = duel(plan, act); return cell.row - cell.column / 1000; };
const waitName = versus(PLANS.never) > versus(PLANS.answer) ? 'never' : 'answer';
const wait = PLANS[waitName];
console.log('waits against Act: never', show(duel(PLANS.never, act)), 'answer', show(duel(PLANS.answer, act)), 'Wait =', waitName);
const columns = [act, wait, behind];
const line = (plan) => columns.map((column) => show(duel(plan, column))).join(' | ');
console.log('row        Act | Wait | Stay behind');
console.log('Act       ', line(act));
console.log('Wait      ', line(wait));
console.log('Behind    ', line(behind));
const clockRows = { bitePause: rules.bitePause, heaveCooldown: rules.heaveCooldown, swing: rules.swingSeconds, topple: rules.toppleSeconds, biteCooldown: rules.biteCooldown, growthStep: 1 / rules.tipSpeed, growthWhole: (rules.maxFeet - SAFE_CELLS) / rules.tipSpeed };
const clocks = [];
for (const [name, every] of Object.entries(clockRows)) {
  const planA = { ...act, every };
  const planB = { ...act, every, extra: true };
  const isA = versus(planA) > versus(planB);
  const plan = isA ? planA : planB;
  clocks.push(plan);
  console.log('clock', name, every.toFixed(2), isA ? 'a' : 'b', line(plan));
}
const even = duel(act, act, 1000);
console.log('Act:Act 1000 rounds', show(even), 'left seat wins', even.left);
console.log('prepared:atOnce', show(duel(PLANS.prepared, PLANS.atOnce)), 'growOnly:atOnce', show(duel(PLANS.growOnly, PLANS.atOnce)));

const runs = Array.from({ length: 200 }, (_, index) => playRound(100 + index, [act, act]));
for (const event of ['bites', 'topples']) {
  const firsts = runs.map((run) => run[event][0] ?? Infinity).sort((a, b) => a - b);
  console.log('N2', event, 'by 15 s %', firsts.filter((at) => at <= 15).length / 2, 'per round', (runs.reduce((sum, run) => sum + run[event].length, 0) / 200).toFixed(1), 'median first', firsts[100].toFixed(2));
}

for (const [name, plan] of [['Act', act], ['7.5 presses a second', PLANS.mash]]) {
  let worst = [0, 0];
  let longest = 0;
  for (const rival of [act, wait, PLANS.mash]) {
    for (let index = 0; index < 200; index += 1) {
      const run = playRound(100 + index, [plan, rival]);
      if (run.idle[0][0] + run.idle[0][1] > worst[0] + worst[1]) worst = run.idle[0];
      longest = Math.max(longest, run.longest[0]);
    }
  }
  const sum = worst[0] + worst[1];
  console.log('Q6', name, `day ${worst[0].toFixed(1)} night ${worst[1].toFixed(1)} sum ${sum.toFixed(1)} s = ${((100 * sum) / ROUND).toFixed(0)}%`, 'longest stretch', longest.toFixed(2));
}

const everyPlan = [act, wait, behind, PLANS.never, ...clocks];
let longestRound = 0;
for (const a of everyPlan) for (const b of everyPlan) longestRound = Math.max(longestRound, duel(a, b, 100).seconds);
console.log('E1 longest round', longestRound.toFixed(2), 'pairs', everyPlan.length ** 2);

let counted = 0;
let changed = 0;
let turned = 0;
for (let index = 0; index < 1000; index += 1) {
  const seed = 10000 + index;
  const run = playRound(seed, [act, act]);
  if (run.leader === 0) continue;
  counted += 1;
  if (run.result === run.leader) continue;
  changed += 1;
  const trailing = run.leader < 0 ? 1 : 0;
  if (playRound(seed, [act, act], trailing, ROUND - 10).result === run.leader) turned += 1;
}
console.log('E2 with leader', counted, 'changed', changed, 'turned by a press', turned, 'of 1000');
