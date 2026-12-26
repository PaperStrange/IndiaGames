// game-master 自己的 model。用法：node check.mjs <part> [规则名=数值 ...]；part 为 plans / table / clock / turn（E2）/ ends（E1）
const RULE = {
  roundSeconds: 75, openingSeconds: 0.7, bodySpeed: 360, carrySpeed: 320, headSpeed: 160,
  dashSpeed: 1100, dashSeconds: 0.2, dashPauseSeconds: 0.9, hitRadius: 50, touchRadius: 45,
  knockSpeed: 750, rollDamping: 1.7, freeRollSeconds: 0.5, stumbleSeconds: 0.5, stumbleSpeed: 160,
  protectSeconds: 1.2,
  missSpeed: 360, // 冲刺没有撞到人时，到 pause 结束为止的最高速度；360 表示没有减速
};
const [part, ...changes] = process.argv.slice(2);
for (const change of changes) {
  const [name, value] = change.split('=');
  if (!(name in RULE) || !Number.isFinite(Number(value))) throw new Error(`unknown value: ${change}`);
  RULE[name] = Number(value);
}
const WIDTH = 1280, HEIGHT = 720, MARGIN = 30, STEP = 1 / 60, STEPS = Math.round(RULE.roundSeconds / STEP);
const TEN_STEP = STEPS - Math.round(10 / STEP);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const gapOf = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// 随机数只取决于 seed、玩家、时刻和用途，重放同一局时随机事件保持不变
function chance(seed, index, step, use) {
  let t = (Math.imul(seed, 2654435761) ^ Math.imul(step + 1, 1597334677) ^ Math.imul(index * 8 + use + 1, 3812015801)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  t = Math.imul(t ^ (t >>> 14), 2246822507);
  return ((t ^ (t >>> 13)) >>> 0) / 4294967296;
}
const gauss = (deviation, seed, index, step, use) =>
  deviation * Math.sqrt(-2 * Math.log(1 - chance(seed, index, step, use))) * Math.cos(2 * Math.PI * chance(seed, index, step, use + 1));

// think: near（designer 的走位）/ ahead（估计谁先到、预测位置）；travel：冲刺也用来赶路
// press: own / never / answer / clock；extra：plan b 的间隔秒数
const PLANS = {
  near: { think: 'near', press: 'own' },
  ahead: { think: 'ahead', press: 'own' },
  aheadTravel: { think: 'ahead', travel: true, press: 'own' },
  // sprint：目标在 60 px 以外就冲刺，对手在 420 px 以内且可以攻击时把键留着；赶路不需要反应时间
  sprint: { think: 'ahead', sprint: true, press: 'own' },
  // sprintToHeads：同上，夹着头逃跑时只跑步
  sprintToHeads: { think: 'ahead', sprint: true, calmFlight: true, press: 'own' },
};
const wait = (base) => ({ never: { ...base, press: 'never' }, answer: { ...base, press: 'answer' }, away: { ...base, press: 'never', away: true } });

function headAfter(head, seconds) {
  const roll = (1 - Math.exp(-RULE.rollDamping * seconds)) / RULE.rollDamping;
  return { x: clamp(head.x + head.vx * roll, MARGIN, WIDTH - MARGIN), y: clamp(head.y + head.vy * roll, MARGIN, HEIGHT - MARGIN) };
}
function arrival(player, head) {
  let seconds = 0;
  for (let i = 0; i < 3; i += 1) seconds = Math.max(head.free, (gapOf(player, headAfter(head, seconds)) - RULE.touchRadius) / RULE.bodySpeed);
  return seconds;
}
function fleePoint(player, rival) {
  let best = null, bestValue = -Infinity;
  for (let i = 0; i < 16; i += 1) {
    const angle = (i * Math.PI) / 8;
    const x = clamp(player.x + Math.cos(angle) * 260, MARGIN, WIDTH - MARGIN), y = clamp(player.y + Math.sin(angle) * 260, MARGIN, HEIGHT - MARGIN);
    const value = Math.hypot(x - rival.x, y - rival.y) - 0.35 * Math.hypot(x - WIDTH / 2, y - HEIGHT / 2);
    if (value > bestValue) { bestValue = value; best = { x, y }; }
  }
  return best;
}
// 返回要走去的点、是否为攻击、是否为逃跑
function choose(player, rival, plan, holdBack) {
  const mine = player.head, theirs = rival.head;
  const attack = { point: rival, attack: true, flee: false };
  if (holdBack) return mine.at === 'loose' ? { point: mine } : mine.at === 'arm' ? attack : { point: fleePoint(player, rival), flee: true };
  if (plan.think === 'near') {
    const loose = [mine, theirs].filter((head) => head.at === 'loose').sort((a, b) => gapOf(player, a) - gapOf(player, b));
    if (loose.length) return { point: loose[0] };
    if (mine.at === 'neck' && theirs.at === 'arm') return { point: fleePoint(player, rival), flee: true };
    return plan.away && mine.at === 'neck' ? { point: fleePoint(player, rival), flee: true } : attack;
  }
  const options = [mine, theirs].filter((head) => head.at === 'loose').map((head) => {
    const own = arrival(player, head), other = arrival(rival, head);
    return { point: headAfter(head, own), own, first: own <= other + 0.1 };
  });
  const reachable = options.filter((option) => option.first).sort((a, b) => a.own - b.own);
  if (reachable.length) return reachable[0];
  // 对手会先到：能撞到对手时先撞，对手受保护时仍去抢头
  if (options.length) return rival.protect < 0.3 && gapOf(player, rival) < 330 ? attack : options.sort((a, b) => a.own - b.own)[0];
  if (theirs.at === 'arm' && mine.at === 'neck') return { point: fleePoint(player, rival), flee: true };
  return plan.away && mine.at === 'neck' ? { point: fleePoint(player, rival), flee: true } : attack;
}

function playRound(plans, seed, muted = -1) {
  const players = [0, 1].map((index) => ({
    index, x: index ? WIDTH - 200 : 200, y: 360, vx: 0, vy: 0, angle: 0, dash: 0, pause: RULE.openingSeconds, protect: 0, stumble: 0, slow: 0,
    delay: null, credit: false, struck: true, lastPress: 0, carry: 0, score: 0, keyOff: 0, presses: 0, head: { at: 'neck', x: 0, y: 0, vx: 0, vy: 0, free: 0 },
  }));
  const events = { taken: [], kept: [], both: [] };
  let scoreAtTen = null;
  const knockOff = (head, from, angle) => Object.assign(head, { at: 'loose', x: from.x, y: from.y, vx: Math.cos(angle) * RULE.knockSpeed, vy: Math.sin(angle) * RULE.knockSpeed, free: RULE.freeRollSeconds });
  for (let step = 1; step <= STEPS; step += 1) {
    const time = step * STEP;
    if (step === TEN_STEP) scoreAtTen = players.map((player) => Math.floor(player.score));
    const wishes = players.map((player) => {
      const plan = plans[player.index], rival = players[1 - player.index];
      const holdBack = plan.behind && time < RULE.roundSeconds - 15 && player.score >= rival.score - 1;
      const wish = choose(player, rival, plan, holdBack);
      let { point } = wish;
      if (wish.attack && plan.think === 'ahead') point = { x: rival.x + rival.vx * 0.12, y: rival.y + rival.vy * 0.12 };
      return { ...wish, holdBack, angle: Math.atan2(point.y - player.y, point.x - player.x), gap: gapOf(player, point), rivalGap: gapOf(player, rival) };
    });
    for (const player of players) {
      const { index } = player, rival = players[1 - index], plan = plans[index], wish = wishes[index];
      for (const clock of ['pause', 'protect', 'dash', 'stumble', 'slow']) player[clock] -= STEP;
      if (player.pause > 0) player.keyOff += STEP;
      const strike = wish.attack && rival.protect <= 0.1 && wish.gap < 200;
      const safe = !(wish.attack && wish.rivalGap < 420); // 攻击机会临近时把键留着
      const travel = safe && wish.gap > 200 && (!wish.flee || wish.rivalGap < 300);
      const ready = player.pause <= 0 && !wish.holdBack && (strike || (plan.travel && travel));
      if (!ready) player.delay = null;
      else player.delay = player.delay === null ? 0.05 + 0.3 * chance(seed, index, step, 0) : player.delay - STEP;
      const sprint = plan.sprint && player.pause <= 0 && safe && !wish.holdBack && wish.gap > 60 && !(plan.calmFlight && wish.flee);
      const due = (ready && player.delay <= 0) || sprint;
      let press = false;
      if (plan.press === 'own') press = due;
      if (plan.press === 'answer') press = due && player.credit;
      if (plan.press === 'clock') press = Math.floor(time / plan.interval) > Math.floor((time - STEP) / plan.interval);
      if (plan.extra && !press) press = time - player.lastPress >= plan.extra && safe && wish.gap > 60;
      if (player.pause > 0 || (muted === index && step > TEN_STEP)) press = false;
      if (press) {
        Object.assign(player, { dash: RULE.dashSeconds, pause: RULE.dashPauseSeconds, slow: RULE.dashPauseSeconds, angle: wish.angle + gauss(0.2, seed, index, step, 1), credit: false, struck: false, delay: null, lastPress: time });
        player.presses += 1;
        rival.credit = true;
      }
      const dashing = player.dash > 0;
      let speed = rival.head.at === 'arm' ? RULE.carrySpeed : RULE.bodySpeed;
      if (player.slow > 0) speed = Math.min(speed, RULE.missSpeed);
      if (player.stumble > 0) speed = Math.min(speed, RULE.stumbleSpeed);
      if (plan.still) speed = 0;
      const angle = dashing ? player.angle : wish.angle;
      const length = dashing ? RULE.dashSpeed * STEP : Math.min(speed * STEP, wish.gap);
      const before = { x: player.x, y: player.y };
      player.x = clamp(player.x + Math.cos(angle) * length, MARGIN, WIDTH - MARGIN);
      player.y = clamp(player.y + Math.sin(angle) * length, MARGIN, HEIGHT - MARGIN);
      player.vx = (player.x - before.x) / STEP;
      player.vy = (player.y - before.y) / STEP;
      const { head } = player;
      if (head.at === 'loose') {
        head.free -= STEP;
        const walk = plan.still ? 0 : RULE.headSpeed;
        head.x += (head.vx + Math.cos(wish.angle) * walk) * STEP;
        head.y += (head.vy + Math.sin(wish.angle) * walk) * STEP;
        const loss = Math.exp(-RULE.rollDamping * STEP);
        head.vx *= head.x < MARGIN || head.x > WIDTH - MARGIN ? -0.7 : loss;
        head.vy *= head.y < MARGIN || head.y > HEIGHT - MARGIN ? -0.7 : loss;
        head.x = clamp(head.x, MARGIN, WIDTH - MARGIN);
        head.y = clamp(head.y, MARGIN, HEIGHT - MARGIN);
      }
    }
    const hits = players.map((player) => player.dash > 0 && !player.struck && players[1 - player.index].protect <= 0 && gapOf(player, players[1 - player.index]) < RULE.hitRadius);
    if (hits[0] && hits[1]) events.both.push(time);
    // 同一时刻的两次撞击先一起记录，再一起结算
    const held = players.map((player) => player.head.at);
    hits.forEach((hit, index) => {
      if (!hit) return;
      const player = players[index], rival = players[1 - index];
      Object.assign(player, { struck: true, slow: 0 });
      Object.assign(rival, { stumble: RULE.stumbleSeconds, protect: RULE.protectSeconds });
      if (held[1 - index] === 'neck') knockOff(rival.head, rival, player.angle);
      if (held[index] === 'arm') knockOff(player.head, rival, player.angle + gauss(0.6, seed, index, step, 3));
    });
    for (const player of players) {
      const rival = players[1 - player.index], { head } = player;
      if (head.at === 'loose' && head.free <= 0) {
        const own = gapOf(player, head), other = gapOf(rival, head);
        if (Math.min(own, other) < RULE.touchRadius) {
          head.at = own <= other ? 'neck' : 'arm';
          if (head.at === 'neck') player.protect = RULE.protectSeconds;
          else { events.taken.push(time); rival.carry = 0; }
        }
      }
      if (head.at === 'arm') {
        rival.score += STEP;
        if (rival.carry < 1 && rival.carry + STEP >= 1) events.kept.push(time);
        rival.carry += STEP;
      }
    }
  }
  return { score: players.map((player) => Math.floor(player.score + 1e-9)), scoreAtTen, keyOff: Math.max(...players.map((p) => p.keyOff)), presses: players.map((p) => p.presses), events, seconds: STEPS * STEP };
}

const percent = (count, total) => Math.round((count / total) * 1000) / 10;
const average = (values) => Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
function cell(a, b, rounds = 200) {
  let win = 0, lose = 0;
  const results = [];
  for (let round = 0; round < rounds; round += 1) {
    const swapped = round % 2;
    const result = playRound(swapped ? [b, a] : [a, b], round + 1);
    const [own, other] = swapped ? [result.score[1], result.score[0]] : result.score;
    if (own > other) win += 1;
    if (other > own) lose += 1;
    results.push(result);
  }
  return { win: percent(win, rounds), lose: percent(lose, rounds), results };
}
const show = (name, { win, lose, results }) => console.log(name, '| row', win, '| column', lose, '| draw', Math.round((100 - win - lose) * 10) / 10, '| points a round', average(results.map((r) => r.score[0] + r.score[1])));
// 与每一个其他 plan 对局，取领先总和最高的一个作为 Act
function strongest(report) {
  const names = Object.keys(PLANS), lead = Object.fromEntries(names.map((name) => [name, 0]));
  names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
    const result = cell(PLANS[a], PLANS[b]);
    lead[a] += result.win - result.lose;
    lead[b] += result.lose - result.win;
    if (report) show(`${a} against ${b}`, result);
  }));
  const best = names.sort((a, b) => lead[b] - lead[a])[0];
  console.log('Act =', best);
  return PLANS[best];
}
function strongestWait(act, report) {
  const rows = Object.entries({ ...wait(act), standNever: { ...act, press: 'never', still: true }, standAnswer: { ...act, press: 'answer', still: true } }).map(([name, plan]) => ({ name, plan, result: cell(plan, act) }));
  if (report) rows.forEach((row) => show(`Wait ${row.name} against Act`, row.result));
  const best = rows.sort((a, b) => b.result.win - a.result.win)[0];
  console.log('Wait =', best.name);
  return best.plan;
}

console.log(JSON.stringify(RULE));
const act = strongest(part === 'plans');
const clocks = [0.2, 0.5, 0.7, 0.9, 1.2];
const byClock = (interval, kind) => (kind === 'a' ? { ...act, press: 'clock', interval } : { ...act, extra: interval });
const behind = { ...act, behind: true };
if (part === 'plans') {
  const self = cell(act, act);
  show('Act against Act', self);
  for (const key of ['taken', 'kept', 'both']) {
    const lists = self.results.map((r) => r.events[key]), firsts = lists.map((l) => l[0] ?? Infinity).sort((x, y) => x - y);
    console.log(key, 'within 15 s', percent(firsts.filter((t) => t <= 15).length, 200), '| a round', average(lists.map((l) => l.length)), '| first, median', firsts[100].toFixed(1));
  }
  console.log('key off, larger player', average(self.results.map((r) => r.keyOff)), '| presses a player', average(self.results.flatMap((r) => r.presses)));
  const mash = cell(act, { ...act, press: 'clock', interval: 1 / 7.5 });
  show('Act against 7.5 presses a second', mash);
  console.log('key off at 7.5 a second', average(mash.results.map((r) => r.keyOff)));
}
if (part === 'table') {
  const waiting = strongestWait(act, true), plans = { Act: act, Wait: waiting, Behind: behind };
  for (const [a, planA] of Object.entries(plans)) for (const [b, planB] of Object.entries(plans)) show(`${a} against ${b}`, cell(planA, planB));
}
if (part === 'clock') {
  const waiting = strongestWait(act, false);
  for (const interval of clocks) {
    const both = ['a', 'b'].map((kind) => ({ kind, result: cell(byClock(interval, kind), act) }));
    both.forEach(({ kind, result }) => show(`clock ${interval} plan ${kind} against Act`, result));
    const { kind } = both.sort((x, y) => y.result.win - x.result.win)[0];
    show(`clock ${interval} plan ${kind} (the row) against Wait`, cell(byClock(interval, kind), waiting));
    show(`clock ${interval} plan ${kind} (the row) against Behind`, cell(byClock(interval, kind), behind));
  }
}
if (part === 'ends') {
  const rows = clocks.map((c) => ['a', 'b'].map((kind) => byClock(c, kind)).sort((x, y) => cell(y, act).win - cell(x, act).win)[0]);
  const all = [act, strongestWait(act, false), behind, ...rows, { ...act, press: 'never', still: true }];
  let longest = 0, pairs = 0;
  all.forEach((a, i) => all.slice(i).forEach((b) => {
    pairs += 1;
    for (const result of cell(a, b, 100).results) longest = Math.max(longest, result.seconds);
  }));
  console.log('E1 pairs', pairs, '| longest round', longest.toFixed(2));
}
if (part === 'turn') {
  let changed = 0, turned = 0, level = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const result = playRound([act, act], seed), lead = Math.sign(result.scoreAtTen[0] - result.scoreAtTen[1]);
    if (lead === 0) { level += 1; continue; }
    if (Math.sign(result.score[0] - result.score[1]) === lead) continue;
    changed += 1;
    const again = playRound([act, act], seed, lead > 0 ? 1 : 0);
    if (Math.sign(again.score[0] - again.score[1]) === lead) turned += 1;
  }
  console.log('E2 of 1000: changed', changed, '| turned by a press', turned, '| level at ten seconds', level);
}
