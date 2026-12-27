// 用法：node lawn-check.mjs <job> '<JSON 覆盖规则数值>' ；job: pick | q5 | e1 | e2 | odd | info
const HZ = 60, REACT = 18, END = 75 * HZ;
const R = {
  speed: 260, reach: 80, radius: 100, rim: 140, close: 1.4, pause: 1.2, tumble: 0.9, slow: 0.4, thrown: 150, moment: 8, seed: 0,
  bothPress: 'left first', act: 'far', ...JSON.parse(process.argv[3] ?? '{}'),
};
const COLS = 28, ROWS = 10, CELL = 40, LEFT = 80, TOP = 180, RIGHT = 1200, BOTTOM = 580;
const BORDER = [80, 80, -80, -80, 0, 0, 80, 80, -80, -80];
const N = COLS * ROWS;
let CLOSE = Math.round(R.close * HZ), PAUSE = Math.round(R.pause * HZ), TUMBLE = Math.round(R.tumble * HZ);

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
function eight(dx, dy) {
  if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return { x: 0, y: 0 };
  const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  return { x: Math.cos(a), y: Math.sin(a) };
}
function near(c, radius, visit) {
  const c0 = Math.max(0, Math.ceil((c.x - radius - LEFT) / CELL - 0.5)), c1 = Math.min(COLS - 1, Math.floor((c.x + radius - LEFT) / CELL - 0.5));
  const r0 = Math.max(0, Math.ceil((c.y - radius - TOP) / CELL - 0.5)), r1 = Math.min(ROWS - 1, Math.floor((c.y + radius - TOP) / CELL - 0.5));
  for (let r = r0; r <= r1; r++) for (let q = c0; q <= c1; q++) {
    const dx = LEFT + (q + 0.5) * CELL - c.x, dy = TOP + (r + 0.5) * CELL - c.y, d2 = dx * dx + dy * dy;
    if (d2 <= radius * radius) visit(r * COLS + q, d2);
  }
}
// 正数代表左方颜色领先
function rimLead(b, h) {
  // 撕洞者的颜色在洞边多算 seed 格
  const own = h.by, sign = own === 0 ? 1 : -1;
  let lead = own === undefined ? 0 : sign * R.seed;
  near(h, R.rim, (n, d2) => { if (d2 > R.radius * R.radius && b.open[n] === 0) lead += b.owner[n] === 0 ? 1 : -1; });
  return lead;
}
function rip(b, h) { near(h, R.radius, (n) => { b.open[n] = h.id; }); b.holes.push(h); }
function closeHole(b, h) {
  const lead = rimLead(b, h);
  let changed = 0;
  near(h, R.radius, (n) => {
    if (b.open[n] !== h.id) return;
    b.open[n] = 0;
    if (lead !== 0 && b.owner[n] !== (lead > 0 ? 0 : 1)) { b.owner[n] = lead > 0 ? 0 : 1; changed++; }
  });
  return { lead, changed };
}
const score = (b) => { let n = 0; for (let k = 0; k < N; k++) n += b.owner[k] === 0 ? 1 : -1; return n; };
// 按时间顺序推演已知的洞与计划中的洞，直到全部闭合或回合结束
const PAD = { owner: new Int8Array(N), open: new Int32Array(N), holes: [] };
function foresee(board, rips) {
  const b = PAD, todo = rips.length > 1 ? rips.slice().sort((p, q) => p.born - q.born) : rips.slice();
  b.owner.set(board.owner); b.open.set(board.open); b.holes = board.holes.slice();
  for (;;) {
    const h = b.holes[0], r = todo[0];
    if (!h && !r) break;
    if (r && (!h || r.born <= h.born + CLOSE)) { todo.shift(); if (r.born < END) rip(b, r); continue; }
    if (h.born + CLOSE > END) break;
    b.holes.shift(); closeHole(b, h);
  }
  return score(b);
}
const GHOST = 1e7;

function believed(s, i, call) {
  const old = s.past[Math.max(0, s.past.length - 1 - REACT)];
  const own = s.all.filter((h) => h.by === i && h.born > old.step);
  // call：对方的洞撕开多少秒后才得知；undefined 时与 Act 相同
  let board = old;
  if (call !== undefined) {
    const hidden = old.holes.filter((h) => h.by !== i && s.n - h.born < call * HZ);
    if (hidden.length) {
      const ids = new Set(hidden.map((h) => h.id));
      board = { ...old, open: old.open.map((id) => (ids.has(id) ? 0 : id)), holes: old.holes.filter((h) => !ids.has(h.id)) };
    }
  }
  return { board, own, rival: old.p[1 - i], rivalReady: old.p[1 - i].ready };
}
const ripPoint = (p) => ({ x: p.x + p.face.x * R.reach, y: p.y + p.face.y * R.reach });

function farPlan(s, i, b, w) {
  const me = s.p[i], sign = i === 0 ? 1 : -1, k = believed(s, i, w.call), m = b.mem;
  const rival = { x: clamp(k.rival.x + k.rival.vx * 0.3, 100, 1180), y: clamp(k.rival.y + k.rival.vy * 0.3, 200, 560) };
  const base = () => { if (m.baseAt !== s.n) { m.baseAt = s.n; m.base = foresee(k.board, k.own); } return m.base; };
  const worth = (h) => {
    let g = sign * (foresee(k.board, [...k.own, h]) - base()) / 2;
    if (Math.hypot(rival.x - h.x, rival.y - h.y) < R.radius) g += w.hit;
    return g;
  };
  // 对方最好的一次回应：在洞边再撕一个洞
  const afterReply = (h) => {
    let worst = 0;
    const plain = foresee(k.board, [...k.own, h]);
    for (let a = 0; a < 6; a++) {
      const c = { x: h.x + 90 * Math.cos(a * Math.PI / 3), y: h.y + 90 * Math.sin(a * Math.PI / 3) };
      const walk = Math.max(0, Math.hypot(rival.x - c.x, rival.y - c.y) - R.reach) / R.speed * HZ;
      const born = Math.ceil(Math.max(h.born + REACT, k.rivalReady, s.n + walk));
      if (born >= h.born + CLOSE || born >= END) continue;
      worst = Math.min(worst, sign * (foresee(k.board, [...k.own, h, { ...c, born, by: 1 - i, id: GHOST + 1 }]) - plain) / 2);
    }
    return worst;
  };
  if ((m.next ?? 0) <= s.n) {
    m.next = s.n + 18;
    const list = [];
    for (let q = 0; q < 26; q++) {
      const a = b.rng() * 2 * Math.PI, r = 40 + b.rng() * 330;
      const c = { x: clamp(me.x + Math.cos(a) * r, LEFT - 60, RIGHT + 60), y: clamp(me.y + Math.sin(a) * r, TOP - 60, BOTTOM + 60) };
      if (w.edge && c.y > TOP + 60 && c.y < BOTTOM - 60) c.y = b.rng() < 0.5 ? TOP - 20 : BOTTOM + 20;
      const walk = Math.max(0, Math.hypot(c.x - me.x, c.y - me.y) - R.reach) / R.speed * HZ;
      const born = Math.ceil(s.n + Math.max(walk, me.ready - s.n, 1));
      const g = worth({ ...c, born, by: i, id: GHOST });
      list.push({ c, born, g, v: (g + gauss(b.rng) * 1) / ((born - s.n) / HZ + 0.5 * R.pause + 0.2) });
    }
    list.sort((p, q) => q.v - p.v);
    let best = list[0];
    if (w.reply > 0) {
      let top = -1e9;
      for (const c of list.slice(0, 4)) {
        const v = (c.g + w.reply * afterReply({ ...c.c, born: c.born, by: i, id: GHOST })) / ((c.born - s.n) / HZ + 0.5 * R.pause + 0.2);
        if (v > top) { top = v; best = c; }
      }
    }
    m.goal = best.c; m.gain = best.g;
  }
  const dx = m.goal.x - me.x, dy = m.goal.y - me.y, steer = eight(dx, dy);
  let press = false;
  if (s.n >= me.ready && s.n % 3 === 0) {
    const h = { ...ripPoint(me), born: s.n, by: i, id: GHOST };
    let g = worth(h);
    if (w.reply > 0 && g >= w.least) g += w.reply * afterReply(h) * 0.5;
    press = g >= w.least && g >= w.share * m.gain;
    if (w.after && s.n - (s.all.findLast((q) => q.by === 1 - i && q.born <= s.n - REACT)?.born ?? -999) > w.after) press = false;
  }
  return { steer: Math.hypot(dx, dy) < R.reach * 0.6 ? { x: 0, y: 0 } : steer, press };
}

// 设计师的 Act；delay=true 时草地与洞也晚 0.3 秒看见
function designerPlan(s, i, b, delay) {
  const me = s.p[i], m = b.mem, old = s.past[Math.max(0, s.past.length - 1 - REACT)], sees = delay ? old : s;
  const rivalSpot = delay ? old.p[1 - i] : s.p[1 - i], mine = i === 0 ? 1 : -1;
  if ((m.next ?? 0) <= s.n) {
    m.next = s.n + 18;
    let best = -1e9;
    const threats = old.holes.filter((h) => h.born + CLOSE > s.n + 6 && -mine * rimLead(sees, h) > 0);
    for (let q = 0; q < 40; q++) {
      const a = b.rng() * 2 * Math.PI, r = 60 + b.rng() * 300;
      const c = { x: clamp(me.x + Math.cos(a) * r, LEFT, RIGHT), y: clamp(me.y + Math.sin(a) * r, TOP, BOTTOM) };
      const lead = mine * rimLead(sees, c);
      let gain = 0;
      near(c, R.radius, (n) => { if (sees.open[n] === 0) gain += lead > 1 ? (sees.owner[n] !== i ? 1 : 0) : lead < -1 ? (sees.owner[n] === i ? -1 : 0) : 0; });
      const reach = Math.max(0, r - R.reach) / R.speed;
      for (const h of threats) {
        if (reach + 0.05 >= (h.born + CLOSE - s.n) / HZ) continue;
        let own = 0;
        near(h, R.rim, (n, d2) => {
          const x = LEFT + (n % COLS + 0.5) * CELL, y = TOP + (Math.floor(n / COLS) + 0.5) * CELL;
          if (d2 > R.radius ** 2 && sees.open[n] === 0 && Math.hypot(x - c.x, y - c.y) > R.radius) own += sees.owner[n] === i ? 1 : -1;
        });
        if (own > 0) gain += 9;
      }
      if (Math.hypot(c.x - rivalSpot.x, c.y - rivalSpot.y) < R.radius) gain += 2;
      const v = gain / (Math.max(reach, (me.ready - s.n) / HZ) + 1.2) + gauss(b.rng) * 0.4;
      if (v > best) { best = v; m.goal = c; m.gain = gain; }
    }
  }
  const dx = m.goal.x - me.x, dy = m.goal.y - me.y;
  return { steer: eight(dx, dy), press: m.gain > 2 && s.n >= me.ready && Math.abs(Math.hypot(dx, dy) - R.reach) < 25 };
}
const W = { hit: 2, reply: 0, least: 3, share: 0.7 };
const BRAIN = {
  far: (s, i, b) => farPlan(s, i, b, W),
  reply: (s, i, b) => farPlan(s, i, b, { ...W, reply: 0.5 }),
  quick: (s, i, b) => farPlan(s, i, b, { ...W, least: 2, share: 0.4 }),
  hunter: (s, i, b) => farPlan(s, i, b, { ...W, hit: 12 }),
  edge: (s, i, b) => farPlan(s, i, b, { ...W, edge: true }),
  after: (s, i, b) => farPlan(s, i, b, { ...W, after: 40 }),
  designer: (s, i, b) => designerPlan(s, i, b, false),
  late: (s, i, b) => designerPlan(s, i, b, true),
};

function play(plans, seed, mute = null) {
  const s = {
    n: 0, owner: new Int8Array(N), open: new Int32Array(N), holes: [], all: [], past: [], moments: [], throws: [], rest: [0, 0], extra: [0, 0], first: [],
    p: [480, 800].map((x, i) => ({ x, y: 380, vx: 0, vy: 0, face: { x: i ? -1 : 1, y: 0 }, ready: 0, up: 0 })),
  };
  for (let k = 0; k < N; k++) s.owner[k] = LEFT + (k % COLS + 0.5) * CELL < 640 + BORDER[Math.floor(k / COLS)] ? 0 : 1;
  const bots = [0, 1].map((i) => ({ rng: makeRng(seed * 7 + 2 + i), mem: {}, last: -1e9 }));
  let at10 = 0, id = 0;
  for (let n = 0; n < END; n++) {
    s.n = n;
    if (n === END - 600) at10 = Math.sign(score(s));
    s.past.push({ step: n, owner: s.owner.slice(), open: s.open.slice(), holes: s.holes.slice(), p: s.p.map((q) => ({ ...q })) });
    if (s.past.length > REACT + 1) s.past.shift();
    const out = [0, 1].map((i) => {
      const plan = plans[i], b = bots[i], a = BRAIN[plan.brain ?? R.act](s, i, b);
      const kind = plan.kind ?? 'act';
      if (kind === 'never') a.press = false;
      if (kind === 'answer') a.press = s.all.some((h) => h.by === 1 - i && h.born === n - REACT);
      if (kind === 'behind') a.press &&= n >= END - 15 * HZ || Math.sign(score(s)) === (i === 0 ? -1 : 1) && score(s) * (i === 0 ? 1 : -1) < -40;
      if (kind === 'clock') a.press = n - b.last >= Math.round(plan.every * HZ);
      if (kind === 'clockB' && !a.press && n >= s.p[i].ready && n - b.last >= Math.round(plan.every * HZ)) {
        const k = believed(s, i), h = { ...ripPoint(s.p[i]), born: n, by: i, id: GHOST };
        if ((i === 0 ? 1 : -1) * (foresee(k.board, [...k.own, h]) - foresee(k.board, k.own)) >= 0) { a.press = true; s.extra[i]++; }
      }
      if (mute && mute.side === i && n >= mute.step) a.press = false;
      if (a.press) b.last = n;
      return a;
    });
    s.p.forEach((p, i) => {
      const { steer } = out[i], v = R.speed * (n < p.up ? R.slow : 1);
      if (steer.x || steer.y) p.face = steer;
      p.vx = steer.x * v; p.vy = steer.y * v;
      p.x = clamp(p.x + p.vx / HZ, LEFT + 20, RIGHT - 20); p.y = clamp(p.y + p.vy / HZ, TOP + 20, BOTTOM - 20);
    });
    const spots = s.p.map(ripPoint), flights = [];
    const order = n % 2 ? [1, 0] : [0, 1];
    for (const i of order) {
      const p = s.p[i];
      if (n < p.ready) { s.rest[i]++; continue; }
      if (!out[i].press) continue;
      p.ready = n + PAUSE; s.rest[i]++;
      const h = { ...spots[i], born: n, by: i, id: ++id };
      rip(s, h); s.all.push(h);
      const o = s.p[1 - i];
      if (Math.hypot(o.x - h.x, o.y - h.y) < R.radius) flights.push({ o, h, i });
    }
    for (const { o, h, i } of flights) {
      const d = Math.hypot(o.x - h.x, o.y - h.y), ux = d ? (o.x - h.x) / d : 1, uy = d ? (o.y - h.y) / d : 0;
      o.up = n + TUMBLE; o.x = clamp(h.x + ux * R.thrown, LEFT + 20, RIGHT - 20); o.y = clamp(h.y + uy * R.thrown, TOP + 20, BOTTOM - 20);
      s.throws.push(1 - i);
    }
    while (s.holes.length && s.holes[0].born + CLOSE <= n + 1) {
      const h = s.holes.shift(), r = closeHole(s, h), to = r.lead > 0 ? 0 : 1;
      h.to = r.lead === 0 ? null : to; h.changed = r.changed;
      if (r.changed && s.wiped === undefined && Math.abs(score(s)) === N) s.wiped = (n + 1) / HZ;
      if (r.changed >= R.moment) s.moments.push({ t: (n + 1) / HZ, to, by: h.by });
    }
  }
  const e = Math.sign(score(s));
  return { winner: e === 0 ? null : e > 0 ? 0 : 1, lead10: at10 === 0 ? null : at10 > 0 ? 0 : 1, s };
}
function duel(row, col, rounds = 200, base = 40000) {
  let w = 0, l = 0, extra = 0;
  for (let k = 0; k < rounds; k++) {
    const side = k % 2, r = play(side ? [col, row] : [row, col], base + k);
    if (r.winner === side) w++; else if (r.winner !== null) l++;
    extra += r.s.extra[side];
  }
  return `${(100 * w / rounds).toFixed(1)} : ${(100 * l / rounds).toFixed(1)}${row.kind === 'clockB' ? ` (${(extra / rounds).toFixed(1)} added presses)` : ''}`;
}
const job = process.argv[2], act = {}, never = { kind: 'never' }, answer = { kind: 'answer' }, behind = { kind: 'behind' };
const clocks = [...new Set([R.pause, R.close, R.tumble])];
console.log(job, JSON.stringify(R));
// G-21：被叫到的一方在 D 秒后回应，没有被叫到的一方看不见对方的洞
if (job === 'call') {
  BRAIN.deaf = (s, i, b) => farPlan(s, i, b, { ...W, call: 1e9 });
  const base = duel({ brain: 'deaf' }, act);
  console.log('uncalled : Act', base);
  for (const call of [0.5, 1, 1.5, 2, 2.5].filter((d) => d < R.close + 0.5)) {
    BRAIN.called = (s, i, b) => farPlan(s, i, b, { ...W, call });
    const c = duel({ brain: 'called' }, act);
    console.log(`called after ${call} s : Act ${c}, lead over the uncalled one ${(parseFloat(c) - parseFloat(base)).toFixed(1)}`);
  }
}
if (job === 'n2big') {
  let early = 0; const base = Number(process.argv[4] ?? 300000);
  for (let k = 0; k < 1000; k++) if (play([act, act], base + k).s.moments[0]?.t <= 15) early++;
  console.log(`N2 by 15 s ${(early / 10).toFixed(1)}% of 1000 rounds`);
}
// G-23、G-24：一次危险是撕开时按当时洞边会夺走对方至少 8 格的洞
if (job === 'danger') {
  const at = (l, q) => (l.length ? l.slice().sort((a, b) => a - b)[Math.floor(l.length * q)].toFixed(2) : 'none');
  const three = (l) => `${at(l, 0.1)} / ${at(l, 0.5)} / ${at(l, 0.9)}`;
  const starts = [[], [], [], [], [], []], count = [], far = [], gapSum = [], gapLong = [], diff = [], ends = { taken: 0, answered: 0, other: 0 };
  let small = 0, each3 = 0, late = 0, by50 = 0, answeredFar = 0, allFar = 0; const rounds = 200;
  for (let k = 0; k < rounds; k++) {
    const list = [], real = BRAIN[R.act];
    BRAIN.watch = (s, i, b) => {
      for (const h of s.holes) if (h.born === s.n - 1 && h.by === 1 - i) {
        let rich = 0;
        near(h, R.radius, (n) => { if (s.open[n] === h.id && s.owner[n] === i) rich++; });
        if (rich >= R.moment && (h.by === 0 ? 1 : -1) * rimLead(s, h) > 0) list.push({ h, d: Math.hypot(s.p[i].x - h.x, s.p[i].y - h.y) });
      }
      return real(s, i, b);
    };
    const { s } = play([{ brain: 'watch' }, { brain: 'watch' }], 7000 + k);
    list.slice(0, 6).forEach((x, n) => starts[n].push(x.h.born / HZ));
    count.push(list.length);
    const distant = list.filter((x) => x.d > 200); far.push(distant.length);
    for (const x of list) {
      const end = x.h.to === x.h.by && x.h.changed >= R.moment ? 'taken' : x.h.to !== undefined && x.h.to !== x.h.by ? 'answered' : 'other';
      ends[end]++; if (x.d > 200) { allFar++; if (end !== 'taken') answeredFar++; }
    }
    const by = [0, 1].map((i) => list.filter((x) => x.h.by === i).length);
    diff.push(Math.abs(by[0] - by[1])); if (Math.min(...by) >= 3) each3++;
    if (list.some((x) => x.h.born >= 65 * HZ)) late++; if (list[3]?.h.born <= 50 * HZ) by50++;
    const big = s.all.find((h) => h.changed >= 8), light = s.all.find((h) => h.changed > 0 && h.changed < 8);
    if (light && (!big || light.born < big.born)) small++;
    let end = 0, sum = 0, longest = 0;
    for (const { h } of list) { const from = h.born / HZ; if (from > end) { sum += from - end; longest = Math.max(longest, from - end); } end = Math.max(end, from + R.close); }
    sum += Math.max(0, 75 - end); longest = Math.max(longest, 75 - end); gapSum.push(sum); gapLong.push(longest);
  }
  const all = ends.taken + ends.answered + ends.other;
  console.log(`dangers a round ${three(count)}; farther than 200 px ${three(far)}`);
  starts.forEach((l, n) => console.log(`  danger ${n + 1} at ${three(l)} s`));
  console.log(`  ends: taken ${(100 * ends.taken / all).toFixed(1)}%, closes for the threatened side or level ${(100 * ends.answered / all).toFixed(1)}%, other (fewer than 8 cells) ${(100 * ends.other / all).toFixed(1)}%; far ones not taken ${(100 * answeredFar / allFar).toFixed(1)}%`);
  console.log(`  nothing to call: sum ${three(gapSum)}, longest ${three(gapLong)}`);
  console.log(`  a change of 1 to 7 cells before the first of 8 in ${(small / 2).toFixed(1)}%; each player at least 3 dangers ${(each3 / 2).toFixed(1)}%, difference ${three(diff)}, fourth by second 50 ${(by50 / 2).toFixed(1)}%, one in the last ten seconds ${(late / 2).toFixed(1)}%`);
}
if (job === 'pick') {
  const rows = (process.argv[4] ?? 'far,reply,quick,hunter,edge,after,designer,late').split(',');
  for (const row of rows) console.log(row, 'against', process.argv[5] ?? R.act, duel({ brain: row }, { brain: process.argv[5] ?? R.act }, 200));
}
if (job === 'q5act') {
  console.log('act:act', duel(act, act), ' act:never', duel(act, never), ' act:answer', duel(act, answer), ' behind:act', duel(behind, act));
}
if (job === 'q5rest') {
  console.log('never:never', duel(never, never), ' answer:never', duel(answer, never), ' answer:answer', duel(answer, answer));
  console.log('behind:never', duel(behind, never), ' behind:answer', duel(behind, answer), ' behind:behind', duel(behind, behind));
}
if (job === 'q5clock') {
  for (const every of clocks) console.log(`clock ${every} a`, duel({ kind: 'clock', every }, act), ' b', duel({ kind: 'clockB', every }, act));
}
if (job === 'clockA' || job === 'clockB') {
  for (const every of clocks) console.log(`${job} ${every}`, duel({ kind: job === 'clockA' ? 'clock' : 'clockB', every }, act));
}
if (job === 'columns') {
  console.log('act:behind', duel(act, behind), ' never:behind', duel(never, behind), ' answer:behind', duel(answer, behind));
  for (const every of clocks) for (const [name, column] of [['never', never], ['answer', answer], ['behind', behind]]) {
    console.log(`clockB ${every} : ${name}`, duel({ kind: 'clockB', every }, column));
  }
}
if (job === 'e1') {
  const list = [act, never, answer, behind, ...clocks.map((every) => ({ kind: 'clock', every }))];
  let rounds = 0, draws = 0, wins = 0;
  for (let a = 0; a < list.length; a++) for (let b = a; b < list.length; b++) for (let k = 0; k < Number(process.argv[4] ?? 100); k++) {
    const r = play([list[a], list[b]], 60000 + k); rounds++; if (r.winner === null) draws++; else wins++;
  }
  console.log(`E1 pairs ${list.length * (list.length + 1) / 2}, rounds ${rounds}, wins ${wins}, draws ${draws}, longest 75.0 s`);
}
if (job === 'e2') {
  let lost = 0, turned = 0, all = 0, four = 0, falls = 0; const from = Number(process.argv[4] ?? 20000);
  for (let k = 0; k < 1000; k++) {
    const r = play([act, act], from + k), f = r.s.throws;
    falls += f.length;
    if (f.length && f.every((q) => q === f[0])) all++;
    if (f.length >= 4 && f.slice(0, 4).every((q) => q === f[0])) four++;
    if (r.lead10 === null || r.winner === r.lead10) continue;
    lost++;
    if (play([act, act], from + k, { side: 1 - r.lead10, step: END - 600 }).winner === r.lead10) turned++;
  }
  console.log(`E2 lead lost ${lost}, turned ${turned} of 1000; falls a round ${(falls / 1000).toFixed(1)}, one player has every fall ${all}, the first four ${four}`);
}
// 规则数值的快速比较：每组 40 局
if (job === 'scan') {
  for (const change of JSON.parse(process.argv[4])) {
    Object.assign(R, { pause: 1.2, close: 1.4, seed: 0, tumble: 0.9 }, change);
    PAUSE = Math.round(R.pause * HZ); CLOSE = Math.round(R.close * HZ); TUMBLE = Math.round(R.tumble * HZ);
    let rest = 0, lost = 0, early = 0, times = 0; const gap = [];
    for (let k = 0; k < 40; k++) {
      const r = play([act, act], 80000 + k), s = r.s;
      rest += (s.rest[0] + s.rest[1]) / 2 / HZ; times += s.moments.length; gap.push(Math.abs(score(s)));
      if (s.moments[0]?.t <= 15) early++;
      if (r.lead10 !== null && r.winner !== r.lead10) lost++;
    }
    gap.sort((a, b) => a - b);
    console.log(JSON.stringify(change), `rest ${(rest / 40).toFixed(1)} s, lead lost ${(lost * 2.5).toFixed(1)}%, N2 ${(early * 2.5).toFixed(1)}%, times ${(times / 40).toFixed(1)}, gap ${gap[20]}, rounds at 280: ${gap.filter((g) => g === 280).length}`);
  }
}
if (job === 'wipe') {
  const at = [];
  for (let k = 0; k < 200; k++) { const { s } = play([act, act], 5000 + k); if (s.wiped !== undefined) at.push(s.wiped); }
  at.sort((a, b) => a - b);
  console.log(`rounds in which one colour is gone before the end ${(at.length / 2).toFixed(1)}%, first ${at[0]?.toFixed(1)} s, middle ${at[at.length >> 1]?.toFixed(1)} s`);
}
if (job === 'info') {
  let early = 0, rest = 0, worst = 0, count = 0, own = 0, presses = 0, blue = 0, idle = 0; const first = [], gap = [], left = [];
  for (let k = 0; k < 200; k++) {
    const { s } = play([act, act], 5000 + k);
    count += s.moments.length; own += s.moments.filter((m) => m.to === m.by).length;
    if (s.moments.length) { first.push(s.moments[0].t); if (s.moments[0].t <= 15) early++; }
    rest += (s.rest[0] + s.rest[1]) / 2 / HZ; worst = Math.max(worst, s.rest[0] / HZ, s.rest[1] / HZ); presses += s.all.length / 2;
    gap.push(Math.abs(score(s))); blue = Math.max(blue, Math.abs(score(s)));
    for (const h of s.all) if (h.changed === 0) idle++;
  }
  // Q7：每个会成功的对方洞，受害者走到洞边还来得及的最后起步时间
  for (let k = 0; k < 100; k++) {
    const seen = [];
    const real = BRAIN[R.act];
    BRAIN.probe = (s, i, b) => { const a = real(s, i, b); for (const h of s.holes) if (h.born === s.n - 1 && h.by === 1 - i) seen.push([h, Math.hypot(s.p[i].x - h.x, s.p[i].y - h.y), Math.max(0, s.p[i].ready - s.n) / HZ]); return a; };
    play([{ brain: 'probe' }, { brain: 'probe' }], 7000 + k);
    for (const [h, d, wait] of seen) if (h.to === h.by && h.changed >= R.moment) left.push({ d, last: R.close - Math.max(0, d - 180) / R.speed, wait });
  }
  first.sort((a, b) => a - b); gap.sort((a, b) => a - b); left.sort((a, b) => a.last - b.last);
  const far = left.filter((q) => q.d > 200), ok = (f) => left.filter(f).length / left.length * 100;
  console.log(`N2 by 15 s ${(early / 2).toFixed(1)}%, times ${(count / 200).toFixed(1)}, for the ripper ${(own / count * 100).toFixed(0)}%, middle first ${first[first.length >> 1]?.toFixed(1)} s`);
  console.log(`Q6 rest mean ${(rest / 200).toFixed(1)} s, worst ${worst.toFixed(1)} s, presses a player ${(presses / 200).toFixed(1)}, closings that change nothing ${(idle / 2 / presses * 100).toFixed(0)}%; final gap middle ${gap[100]}, largest ${blue}`);
  console.log(`Q7 holes that take 8 or more: ${left.length / 100} a round, farther than 200 px ${(far.length / left.length * 100).toFixed(0)}%, last start of the walk middle ${left[left.length >> 1]?.last.toFixed(2)} s, still possible at 1.0 s ${ok((q) => q.last >= 1).toFixed(0)}%, at 1.5 s ${ok((q) => q.last >= 1.5).toFixed(0)}%, key back in time ${ok((q) => q.wait < R.close).toFixed(0)}%`);
}
console.log('done', new Date().toISOString());
