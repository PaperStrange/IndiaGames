export const DT = 1 / 60;
const LATE_STEPS = 18;
export const RULE = {
  left: 60, right: 1220, top: 170, bottom: 590, radius: 36, speed: 250, seconds: 75,
  bumpSpeed: 780, bump0: 0.22, bump1: 0.26, bump2: 0.3, bump3: 0.36, rest: 0.8, missSlow: 0.4,
  touch: 72, start: 12, piece0: 0, piece1: 1, piece2: 2, piece3: 6, drops: 5, pick: 44, respawn: 1, dropDistance: 150,
  rattle: 1.2, wobble: 0.7, throwBy: 180, safe: 1.2,
  startDrops: 0,
  atPress: 0, // 1：working drops 在按键时确定；0：在接触时确定
  evenSwap: 0, // 1：同时命中时按命中前的数量计算
};
const DIRS = [...Array(8)].map((_, k) => ({ x: Math.cos((k * Math.PI) / 4), y: Math.sin((k * Math.PI) / 4) }));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export function hash(a, b, c = 0, d = 0) {
  let t = (a * 374761393 + b * 668265263 + c * 2147483647 + d * 1274126177) | 0;
  t = Math.imul(t ^ (t >>> 13), 1274126177); t ^= t >>> 16; t = Math.imul(t ^ (t >>> 15), 2246822519);
  return ((t ^ (t >>> 13)) >>> 0) / 4294967296;
}
const gauss = (u, v) => Math.sqrt(-2 * Math.log(1 - u)) * Math.cos(2 * Math.PI * v);
const gap = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

// 冲撞路径与对手的最近距离
function missDistance(from, dir, seconds, rule, target, vx, vy) {
  const rx = target.x - from.x, ry = target.y - from.y;
  const wx = vx - dir.x * rule.bumpSpeed, wy = vy - dir.y * rule.bumpSpeed;
  const t = clamp(-(rx * wx + ry * wy) / (wx * wx + wy * wy), 0, seconds);
  return Math.sqrt((rx + wx * t) ** 2 + (ry + wy * t) ** 2);
}

export const ACT = { need: 3, hop: 0, hopGain: 110, shove: 0, late: 3, guard: 0, fear: 0, jab: 0, early: 0, aim: 60, lag: LATE_STEPS };

const random = (seed) => {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
// 每个时间格的手部误差，预先生成，重播时相同
const handErrors = (seed) => { const r = random(seed); return [...Array(251)].map(() => ({ x: gauss(r(), r()) * 14, y: gauss(r(), r()) * 14 })); };

export function round(rule, plans, seed, mute = null) {
  const errors = [handErrors(seed * 2 + 1), handErrors(seed * 2 + 2)];
  const steps = Math.round(rule.seconds / DT);
  const bumpTime = [rule.bump0, rule.bump1, rule.bump2, rule.bump3];
  const pieces = [rule.piece0, rule.piece1, rule.piece2, rule.piece3];
  const pots = [340, 940].map((x, i) => ({ x, y: 380, vx: 0, vy: 0, face: { x: i ? -1 : 1, y: 0 }, k: rule.startDrops, fullAt: 0, score: rule.start, bump: 0, bumpK: 0, rest: 0, slow: 0, wobble: 0, safe: 0 }));
  const counts = Array(rule.drops).fill(0);
  const makeDrop = (n) => {
    counts[n]++;
    for (let a = 0; ; a++) {
      const c = { x: rule.left + 40 + hash(seed, n, counts[n], 2 * a) * (rule.right - rule.left - 80), y: rule.top + 40 + hash(seed, n, counts[n], 2 * a + 1) * (rule.bottom - rule.top - 80), wait: 0 };
      if (pots.every((p) => gap(p, c) >= rule.dropDistance)) return c;
    }
  };
  const drops = counts.map((_, n) => makeDrop(n));
  let t = 0;
  const working = (p) => (p.k === 3 && t - p.fullAt < rule.rattle - 1e-9 ? 2 : p.k);
  const leader = () => (pots[0].score === pots[1].score ? null : pots[0].score > pots[1].score ? 0 : 1);
  const past = [], memory = plans.map(() => ({ lastPress: -1e9, rivalPress: -1e9 }));
  const log = { emptyMiss: [0, 0], big: [], glow: [], window: [], dead: [0, 0], stepTimes: [], fullTimes: [], hits: 0, presses: [0, 0], danger: [], all: [] };
  // 一次危险：从第三滴到命中、落空或丢失
  const finish = (by, end) => { const open = log.danger.findLast((d) => d.by === by && d.end === 'open'); open.to = t; open.end = end; };
  const grown = [{ from: 0, last: 0 }, { from: 0, last: 0 }];
  let leader10 = null;

  function decide(i, n) {
    const plan = plans[i], me = pots[i], lag = plan.dropLag ?? LATE_STEPS;
    const seen = past[Math.max(0, n - LATE_STEPS)], r = seen.p[1 - i];
    const seenDrops = past[Math.max(0, n - lag)].d;
    const error = errors[i][Math.floor(n / 18)];
    const target = {
      x: clamp(r.x + r.vx * 0.3 + error.x, rule.left + 36, rule.right - 36),
      y: clamp(r.y + r.vy * 0.3 + error.y, rule.top + 36, rule.bottom - 36),
    };
    const left = rule.seconds - t, mine = working(me);
    const ahead = me.score - r.score;
    const guarding = left < plan.guard && ahead > 0;
    const late = left < plan.late && ahead <= 0;
    // call：对手第三滴之后多少秒才得知危险；未设置时与 Act 相同
    const hotFor = t - pots[1 - i].fullAt;
    const rivalHot = r.k === 3 && (plan.call === undefined ? r.fullFor + 0.3 > rule.rattle - 0.35 : hotFor >= plan.call);
    const jabAllowed = plan.call === undefined || r.k < 3 || hotFor >= plan.call;
    // shove：没有蜜滴时用冲撞推开对手（1：对手至少 2 滴；2：任何时候）
    const ready = !guarding && (mine >= plan.need || (plan.shove && mine === 0 && (plan.shove === 2 || r.k >= 2))|| (late && mine > 0) || (plan.early && me.k === 3 && t - me.fullAt > rule.rattle - 0.28)
      || (plan.jab === 1 && jabAllowed && mine >= 1 && r.k > me.k) || (plan.jab === 2 && mine === 2 && me.k === 2 && r.k >= 2));
    if (ready && me.rest <= 0) {
      let best = 1e9, dir = null;
      for (const d of DIRS) {
        const m = missDistance(me, d, bumpTime[mine], rule, target, r.vx, r.vy);
        if (m < best) { best = m; dir = d; }
      }
      const fly = Math.max(0, gap(me, target) - rule.touch) / rule.bumpSpeed;
      const waitForGlow = plan.early && me.k === 3 && mine === 2 && t - me.fullAt + fly < rule.rattle + 0.02;
      if (best < plan.aim && r.safe - 0.3 < fly && !waitForGlow) return { steer: dir, press: true };
    }
    // 方向每 0.1 秒重新选择一次，按键每个 step 都检查
    if (n % 6 !== 0) return { steer: memory[i].steer, press: false };
    let goal = target, hunt = me.k >= Math.max(plan.need, 1) && !guarding || late;
    if (!hunt) {
      let bestCost = 1e9; goal = null;
      if (me.k < 3) for (const [m, c] of seenDrops.entries()) {
        // 自己取走的蜜滴立刻知道，对手取走的 0.3 秒后才看到
        if (c.wait > 0 || (drops[m].wait > 0 && drops[m].taker === i)) continue;
        const cost = gap(me, c) + (gap(target, c) < gap(me, c) ? 60 : 0) + (rivalHot ? plan.fear * 0.5 * Math.max(0, 350 - gap(target, c)) : 0);
        if (cost < bestCost) { bestCost = cost; goal = c; }
      }
    }
    let steer = { x: 0, y: 0 }, bestValue = 1e9;
    for (const d of DIRS) {
      const next = { x: clamp(me.x + d.x * 45, rule.left + 36, rule.right - 36), y: clamp(me.y + d.y * 45, rule.top + 36, rule.bottom - 36) };
      let value = goal ? gap(next, goal) : -0.3 * gap(next, target);
      if (hunt) {
        value = 1e9;
        for (const e of DIRS) value = Math.min(value, missDistance(next, e, bumpTime[mine], rule, target, r.vx, r.vy));
      }
      if (plan.fear && rivalHot && !(hunt && mine === 3)) {
        let danger = 1e9;
        for (const e of DIRS) danger = Math.min(danger, missDistance(target, e, rule.bump3, rule, next, 0, 0));
        value += plan.fear * Math.max(0, 110 - danger);
      }
      if (value < bestValue) { bestValue = value; steer = d; }
    }
    memory[i].steer = steer;
    // 没有蜜滴时，落空的冲撞不扣蜜，可用来赶路
    if (plan.hop && me.k === 0 && me.rest <= 0 && !hunt && goal && gap(me, goal) > plan.hop) {
      const end = { x: me.x + steer.x * bumpTime[0] * rule.bumpSpeed, y: me.y + steer.y * bumpTime[0] * rule.bumpSpeed };
      if (gap(end, goal) < gap(me, goal) - plan.hopGain) return { steer, press: true };
    }
    return { steer, press: false };
  }

  for (let n = 0; n < steps; n++) {
    t = n * DT;
    if (n === steps - 600) leader10 = leader();
    past.push({ p: pots.map((p) => ({ x: p.x, y: p.y, vx: p.bump > 0 ? 0 : p.vx, vy: p.bump > 0 ? 0 : p.vy, k: p.k, score: p.score, safe: p.safe, fullFor: p.k === 3 ? t - p.fullAt : 0 })), d: drops.slice() });
    if (n > 40) past[n - 40] = null;
    const orders = [0, 1].map((i) => {
      const plan = plans[i], m = memory[i], o = decide(i, n), me = pots[i];
      let press = o.press;
      if (plan.kind === 'never') press = false;
      if (plan.kind === 'answer') press = n - m.rivalPress === LATE_STEPS;
      if (plan.kind === 'behind') press = press && (t >= rule.seconds - 15 || me.score + Math.min(pieces[working(me)], pots[1 - i].score) < pots[1 - i].score - Math.min(pieces[working(me)], pots[1 - i].score));
      if (plan.kind === 'clock') {
        const due = n - m.lastPress >= Math.round(plan.every / DT);
        press = plan.keep ? press || (due && me.k === 0 && me.rest <= 0) : due;
      }
      if (mute && mute.side === i && n >= mute.step) press = false;
      return { steer: o.steer, press };
    });
    pots.forEach((p, i) => {
      const { steer, press } = orders[i];
      if (press) { memory[i].lastPress = n; memory[1 - i].rivalPress = n; log.presses[i]++; }
      const was = p.bump > 0;
      for (const key of ['rest', 'slow', 'wobble', 'safe', 'bump']) p[key] -= DT;
      if (was && p.bump <= 1e-9) { p.bump = 0; p.slow = rule.missSlow; if (p.bumpK === 0) log.emptyMiss[i]++; if (p.k === 3) finish(i, 'miss'); p.k = Math.max(0, p.k - 1); }
      if (p.bump <= 0 && (steer.x || steer.y)) p.face = steer;
      if (press && p.rest <= 1e-9) { p.bumpK = working(p); p.bump = bumpTime[p.bumpK]; p.rest = rule.rest; }
      if (p.rest > 1e-9) log.dead[i] += DT;
      const v = p.bump > 0 ? rule.bumpSpeed : rule.speed * (p.slow > 1e-9 || p.wobble > 1e-9 ? 0.5 : 1);
      const d = p.bump > 0 ? p.face : steer;
      p.vx = d.x * v; p.vy = d.y * v;
      p.x = clamp(p.x + p.vx * DT, rule.left + 36, rule.right - 36);
      p.y = clamp(p.y + p.vy * DT, rule.top + 36, rule.bottom - 36);
    });
    if (gap(pots[0], pots[1]) < rule.touch) {
      const hits = [0, 1].filter((i) => pots[i].bump > 0 && pots[1 - i].safe <= 1e-9);
      const k = pots.map((p) => (rule.atPress ? p.bumpK : working(p)));
      const had = pots.map((p) => p.score), held = pots.map((p) => p.k);
      const dx = pots[1].x - pots[0].x, dy = pots[1].y - pots[0].y, d = Math.hypot(dx, dy) || 1;
      for (const i of hits) {
        const me = pots[i], o = pots[1 - i];
        const moved = Math.min(pieces[k[i]], rule.evenSwap ? had[1 - i] : o.score);
        me.score += moved; o.score -= moved; log.hits++;
        if (k[i] === 3) { log.window.push(t - me.fullAt); log.big.push({ t, i, moved }); }
        log.all.push({ t, i, k: k[i], moved });
        if (held[i] === 3) finish(i, k[i] === 3 ? 'hit' : 'early');
        if (held[1 - i] === 3 && k[i] === 3 && !hits.includes(1 - i)) finish(1 - i, 'lost');
        me.bump = 0; me.k = 0; grown[i] = { from: t, last: t };
        if (!hits.includes(1 - i)) { if (held[1 - i] < 3 || k[i] === 3) o.k = Math.max(0, o.k - k[i]); }
        o.bump = 0; o.wobble = rule.wobble; o.safe = rule.safe;
        const s = i === 0 ? 1 : -1;
        o.x = clamp(o.x + (s * dx / d) * rule.throwBy, rule.left + 36, rule.right - 36);
        o.y = clamp(o.y + (s * dy / d) * rule.throwBy, rule.top + 36, rule.bottom - 36);
      }
    }
    drops.forEach((c, m) => {
      if (c.wait > 0) { const w = c.wait - DT; drops[m] = w <= 1e-9 ? makeDrop(m) : { ...c, wait: w }; return; }
      const d = pots.map((q) => (q.k < 3 && q.bump <= 0 ? gap(q, c) : 1e9));
      const i = d[0] === d[1] ? (hash(seed, 77, n, m) < 0.5 ? 0 : 1) : d[0] < d[1] ? 0 : 1;
      if (d[i] < rule.pick) {
        const p = pots[i]; p.k++; drops[m] = { ...c, wait: rule.respawn, taker: i };
        log.stepTimes.push(t - grown[i].last); grown[i].last = t;
        if (p.k === 3) { p.fullAt = t; log.glow.push(i); log.danger.push({ from: t, by: i, to: rule.seconds, end: 'open' }); log.fullTimes.push(t - grown[i].from + rule.rattle); }
      }
    });
  }
  return { winner: leader(), leader10, log, steps, scores: pots.map((p) => p.score) };
}

export function cell(rule, row, column, rounds = 200, base = 40000) {
  let won = 0, lost = 0; const list = [];
  for (let k = 0; k < rounds; k++) {
    const side = k % 2, r = round(rule, side ? [column, row] : [row, column], base + k);
    list.push(r.winner === null ? 0 : r.winner === side ? 1 : -1);
    if (r.winner === side) won++; else if (r.winner !== null) lost++;
  }
  return { won: (100 * won) / rounds, lost: (100 * lost) / rounds, list, text: `${((100 * won) / rounds).toFixed(1)} : ${((100 * lost) / rounds).toFixed(1)}` };
}
