// 用法：node model.mjs <mode> [规则改动 JSON] [Act 的名称]
// 例：node model.mjs all '{"holderSpeed":200}' G
const DT = 1 / 60;
const LATE = 18;
const L = 60, R = 1220, TOP = 170, BOT = 590;
const T = {
  speed: 240, holderSpeed: 215, spinFactor: 0.4, spin: 0.6, lungeSpeed: 640, lungeTime: 0.25,
  lungeEvery: 1.4, driftTime: 0.9, driftFactor: 0.3, touch: 72, hitCd: 0.25, shoveCd: 0.25, grace: 0.8,
  holdLimit: 6, warn: 2, spotDistance: 260, pick: 52, start: 50, rate: 6, shoveWater: 6,
  shove: 160, fly: 200, apart: 60, seconds: 75, shoveSafe: 0,
  ...JSON.parse(process.argv[3] ?? '{}'),
};

function rngOf(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x9e3779b9) >>> 0;
    let t = a ^ (a >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t ^= t >>> 15;
    t = Math.imul(t, 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
}
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const gap = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const dirTo = (a, b) => {
  const n = gap(a, b);
  return n < 1e-6 ? { x: 0, y: 0 } : { x: (b.x - a.x) / n, y: (b.y - a.y) / n };
};
const eight = (v) => {
  if (Math.hypot(v.x, v.y) < 1e-6) return { x: 0, y: 0 };
  const k = Math.round(Math.atan2(v.y, v.x) / (Math.PI / 4)) * (Math.PI / 4);
  return { x: Math.cos(k), y: Math.sin(k) };
};
const put = (p, x, y) => { p.x = clamp(x, L + 34, R - 34); p.y = clamp(y, TOP + 34, BOT - 34); };

function newState(seed) {
  return {
    t: 0, rng: rngOf(seed), holder: -1, held: 0, ring: null, cork: { x: 640, y: 380 }, robs: [], plugs: [], shoves: 0, flies: 0,
    p: [320, 960].map((x, i) => ({ x, y: 380, vx: 0, vy: 0, face: { x: i ? -1 : 1, y: 0 }, water: T.start, lunge: 0, drift: 0, cd: 0, spin: 0, grace: 0, safe: 0 })),
  };
}
const leader = (s) => {
  const d = s.p[0].water - s.p[1].water;
  if (Math.abs(d) > 1e-6) return d < 0 ? 0 : 1;
  return s.holder < 0 ? null : s.holder;
};

function advance(s, out) {
  s.p.forEach((p, i) => {
    const wasLunge = p.lunge > 0;
    p.cd -= DT; p.spin -= DT; p.grace -= DT; p.drift -= DT; p.lunge -= DT; p.safe -= DT;
    if (wasLunge && p.lunge <= 1e-9) { p.lunge = 0; p.drift = T.driftTime; }
    const { steer, press } = out[i];
    if (p.lunge <= 0 && (steer.x || steer.y)) p.face = steer;
    if (press && p.cd <= 1e-9) { p.lunge = T.lungeTime; p.cd = T.lungeEvery; p.drift = 0; }
    const slow = Math.min(p.drift > 0 ? T.driftFactor : 1, p.spin > 0 ? T.spinFactor : 1);
    const v = p.lunge > 0 ? T.lungeSpeed : (s.holder === i ? T.holderSpeed : T.speed) * slow;
    const d = p.lunge > 0 ? p.face : steer;
    p.vx = d.x * v; p.vy = d.y * v;
    put(p, p.x + p.vx * DT, p.y + p.vy * DT);
  });
  if (s.holder >= 0 && gap(s.p[0], s.p[1]) < T.touch) {
    const h = s.holder, H = s.p[h], C = s.p[1 - h];
    const u = gap(H, C) < 1e-6 ? { x: 1, y: 0 } : dirTo(H, C);
    if (H.lunge > 0 && C.lunge > 0) {
      const a = s.rng() * 2 * Math.PI;
      s.cork = { x: clamp((H.x + C.x) / 2 + Math.cos(a) * T.fly, L + 60, R - 60), y: clamp((H.y + C.y) / 2 + Math.sin(a) * T.fly, TOP + 60, BOT - 60) };
      s.holder = -1; s.held = 0; s.ring = null; s.flies++;
      for (const q of [H, C]) { q.lunge = 0; q.drift = T.driftTime; q.spin = T.spin; }
      put(C, C.x + u.x * T.apart, C.y + u.y * T.apart); put(H, H.x - u.x * T.apart, H.y - u.y * T.apart);
    } else if (C.lunge > 0 && H.grace <= 1e-9) {
      s.holder = 1 - h; s.held = 0; s.ring = null; s.robs.push([s.t, 1 - h]);
      C.lunge = 0; C.drift = 0; C.cd = T.hitCd; C.grace = T.grace; H.spin = T.spin;
      put(H, H.x - u.x * T.shove, H.y - u.y * T.shove);
    } else if (H.lunge > 0 && C.safe <= 0 && (!T.pushWait || H.grace <= 1e-9)) {
      if (H.grace > 1e-9) s.early = (s.early ?? 0) + 1;
      s.run = s.runKey === `${h}/${s.robs.length}/${s.plugs.length}` ? s.run + 1 : 1;
      s.runKey = `${h}/${s.robs.length}/${s.plugs.length}`;
      s.longRun = Math.max(s.longRun ?? 0, s.run);
      H.lunge = 0; H.drift = 0; H.cd = T.shoveCd; C.spin = T.spin; C.water = Math.min(100, C.water + T.shoveWater); C.safe = T.shoveSafe; s.shoves++;
      put(C, C.x + u.x * T.shove, C.y + u.y * T.shove);
    }
  }
  if (s.holder >= 0) {
    s.held += DT;
    if (!s.ring && s.held >= T.holdLimit - T.warn - 1e-9) {
      do s.ring = { x: L + 60 + s.rng() * (R - L - 120), y: TOP + 60 + s.rng() * (BOT - TOP - 120) };
      while (gap(s.ring, s.p[0]) < T.spotDistance || gap(s.ring, s.p[1]) < T.spotDistance);
    }
    if (s.held >= T.holdLimit - 1e-9) { s.cork = s.ring; s.ring = null; s.holder = -1; s.held = 0; }
  }
  if (s.holder < 0) {
    const d = s.p.map((q) => (q.lunge > 0 ? gap(q, s.cork) : Infinity));
    const n = d[0] === d[1] ? (s.rng() < 0.5 ? 0 : 1) : d[0] < d[1] ? 0 : 1;
    if (d[n] < T.pick) {
      const q = s.p[n];
      s.holder = n; s.held = 0; s.plugs.push(n);
      q.grace = T.grace; q.lunge = 0; q.drift = 0; q.cd = T.hitCd;
    }
  }
  s.p.forEach((q, i) => { q.water = clamp(q.water + (s.holder === i ? -1 : 1) * T.rate * DT, 0, 100); });
  s.t += DT;
}

const shot = (s) => ({ holder: s.holder, held: s.held, ring: s.ring, cork: s.cork, p: s.p.map((q) => ({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, cd: q.cd, grace: q.grace, spin: q.spin, lunge: q.lunge, water: q.water })) });

// 玩家此刻知道的状态：画面晚 0.3 s；6 s 的弹出时刻可以从气泡圈预见
function belief(s, old, i, t) {
  const o = old.p[1 - i], late = Math.min(LATE * DT, t);
  const b = { holder: old.holder, held: old.held + late, ring: old.ring, cork: old.cork, toPop: Infinity, grace: o.grace - late, ownRest: old.p[i].cd - late };
  const v = Math.hypot(o.vx, o.vy) > 300 ? 0.4 : 1;
  b.rival = { x: clamp(o.x + o.vx * late * v, L + 34, R - 34), y: clamp(o.y + o.vy * late * v, TOP + 34, BOT - 34), vx: o.vx * (v < 1 ? 0.3 : 1), vy: o.vy * (v < 1 ? 0.3 : 1) };
  if (b.holder >= 0 && b.ring) {
    b.toPop = T.holdLimit - b.held;
    if (b.toPop <= 0) { b.holder = -1; b.cork = b.ring; b.ring = null; }
  }
  return b;
}

// D：设计者的 Act，加上对软木塞的延迟。其他名称是 G 的变体。
const STYLES = {
  D: { designer: true },
  G: { range: 175, brave: 0.5, fight: 175, ring: 1, flee: 1 },
  Gfight: { range: 175, brave: 1, fight: 185, ring: 1, flee: 1 },
  Gcalm: { range: 175, brave: 0, fight: 0, ring: 1, flee: 1 },
  Gchain: { range: 175, brave: 1, fight: 215, ring: 1, flee: 0 },
  Gnear: { range: 135, brave: 0.5, fight: 150, ring: 1, flee: 1 },
  Gfar: { range: 210, brave: 0.5, fight: 210, ring: 1, flee: 1 },
  Gcamp: { range: 175, brave: 1, fight: 185, ring: 3, flee: 0.3 },
  Gdash: { range: 175, brave: 1, fight: 185, ring: 1, flee: 1, dash: true },
  Gfarfight: { range: 210, brave: 1, fight: 210, ring: 1, flee: 1 },
  Gfardash: { range: 210, brave: 1, fight: 210, ring: 1, flee: 1, dash: true },
  Gfarblind: { range: 210, brave: 0.5, fight: 210, ring: 1, flee: 1, blind: true },
  Gfarcalm: { range: 210, brave: 0, fight: 0, ring: 1, flee: 1 },
  Gfarcamp: { range: 210, brave: 0.5, fight: 210, ring: 2, flee: 1 },
  Gaccept: { range: 175, brave: 0, fight: 0, ring: 3, flee: 0 },
};

function decide(s, i, b, m, style, rng) {
  const me = s.p[i];
  if ((m.next -= DT) <= 0) { m.next = 0.3; m.err = normal(rng) * 0.2; m.off = normal(rng) * 25; m.dare = rng(); }
  const turn = (v) => ({ x: v.x * Math.cos(m.err) - v.y * Math.sin(m.err), y: v.x * Math.sin(m.err) + v.y * Math.cos(m.err) });
  const q = b.rival, d = gap(me, q), ready = me.cd <= 1e-9 && b.ownRest <= 1e-9;
  const st = STYLES[style];
  if (st.designer) {
    const range = 150 + m.off;
    if (b.holder === i) {
      const w = clamp((420 - d) / 300, 0, 1), f = dirTo(q, me);
      const g = dirTo(me, b.ring ?? { x: 640, y: 380 }), k = b.ring ? 1 : 0.6;
      if (d < range && ready && m.dare < 0.5) return { steer: turn(dirTo(me, q)), press: true };
      return { steer: turn({ x: f.x * w * 1.4 + g.x * k, y: f.y * w * 1.4 + g.y * k }), press: false };
    }
    if (b.holder < 0) return { steer: turn(dirTo(me, b.cork)), press: ready && gap(me, b.cork) < range + 20 };
    if (b.ring && b.held > T.holdLimit - 0.9) return { steer: turn(dirTo(me, b.ring)), press: false };
    return { steer: turn(dirTo(me, q)), press: ready && d < range && b.grace <= 0.3 };
  }
  // 冲刺直线上离目标最近的距离：玩家看得出自己是否对准
  const lane = (dir, target, vx, vy) => {
    const e = eight(dir); let best = Infinity;
    for (let k = 1; k <= 5; k++) {
      const h = k * T.lungeTime / 5;
      best = Math.min(best, Math.sqrt((me.x + e.x * T.lungeSpeed * h - target.x - vx * h) ** 2 + (me.y + e.y * T.lungeSpeed * h - target.y - vy * h) ** 2));
    }
    return best;
  };
  const strike = (range) => {
    const aim = { x: q.x + q.vx * 0.12, y: q.y + q.vy * 0.12 };
    const v = turn(dirTo(me, aim));
    return { steer: v, press: ready && d < range + m.off && lane(v, q, q.vx, q.vy) < T.touch - 8 };
  };
  const toCork = (spot, toPop) => {
    const far = gap(me, spot), v = far < 20 ? { x: 0, y: 0 } : turn(dirTo(me, spot));
    const face = far < 20 ? me.face : v;
    const reach = Math.max(0, (far - T.pick) / T.lungeSpeed);
    const press = ready && far < 185 + m.off && lane(face, spot, 0, 0) < T.pick - 4 && toPop - reach < 0.1;
    return { steer: v, press };
  };
  const pass = (a) => (st.dash && ready && d > 350 && (b.holder >= 0 && !b.ring) ? { ...a, press: true } : a);
  if (b.holder < 0) return toCork(b.cork, 0);
  const need = b.ring ? Math.max(0, gap(me, b.ring) - 150) / T.speed : Infinity;
  if (b.holder === i) {
    if (st.brave > m.dare) {
      const hit = strike(st.fight);
      // 自己的 0.8 s 可以预见：冲刺到达时推不动对手就不按
      if (T.pushWait && !st.blind && me.grace > Math.max(0, d - T.touch) / T.lungeSpeed) hit.press = false;
      if (hit.press) return hit;
      if (st.flee === 0 && !b.ring) return pass(hit);
    }
    if (b.ring) {
      if (b.toPop < need * 1.1 + 0.5 * st.ring || d > 300 || !st.flee) return toCork(b.ring, b.toPop);
      const g = dirTo(me, b.ring), f = dirTo(q, me);
      return { steer: turn({ x: g.x + f.x * 0.7 * st.flee, y: g.y + f.y * 0.7 * st.flee }), press: false };
    }
    // 沿场地的长边躲开，避免被逼进角落
    const f = dirTo(q, me), w = clamp((480 - d) / 260, 0, 1.6) * st.flee, c = dirTo(me, { x: 640, y: 380 });
    const pull = 0.5 + Math.max(0, Math.abs(me.x - 640) - 330) / 180;
    return pass({ steer: turn({ x: f.x * w + c.x * pull, y: f.y * w + c.y * pull }), press: false });
  }
  if (b.ring && (st.ring > 2 || b.toPop < need + 0.35 * st.ring)) return toCork(b.ring, b.toPop);
  const hit = strike(st.range);
  if (b.grace > 0.05 + Math.max(0, d - T.touch) / T.lungeSpeed) hit.press = false;
  return pass(hit);
}

export function play(plans, seed, mute = null, watch = null) {
  const s = newState(seed * 31 + 5);
  const old = [];
  const bots = [0, 1].map((i) => ({ rng: rngOf(seed * 31 + 11 + i), m: { next: 0 }, last: 0, rivalPress: -1e9, added: 0 }));
  const steps = Math.round(T.seconds / DT), mark = steps - 600;
  let ahead = null;
  for (let n = 0; n < steps; n++) {
    if (n === mark) ahead = leader(s);
    old[n % (LATE + 1)] = shot(s);
    const seen = old[Math.max(0, n - LATE) % (LATE + 1)];
    const out = plans.map((plan, i) => {
      const b = bots[i], k = belief(s, seen, i, s.t), a = decide(s, i, k, b.m, plan.style, b.rng);
      let press = a.press;
      if (plan.kind === 'never') press = false;
      if (plan.kind === 'answer') press = n - b.rivalPress === LATE;
      if (plan.kind === 'behind') {
        const lag = seen.p[i].water - seen.p[1 - i].water;
        press = press && (s.t >= T.seconds - 15 || lag > plan.lag);
      }
      if (plan.kind === 'clock') {
        const due = n - b.last >= Math.round(plan.every / DT);
        if (!plan.keep) press = due;
        else if (due && !press) {
          const quiet = gap(s.p[i], k.rival) > 420 && k.holder >= 0 && k.toPop > 1.5 && s.p[i].cd <= 1e-9;
          if (quiet) { press = true; b.added++; }
        }
      }
      if (mute && mute.side === i && n >= mute.step) press = false;
      return { steer: eight(a.steer), press };
    });
    out.forEach((o, i) => { if (o.press) { bots[i].last = n; bots[1 - i].rivalPress = n; } });
    advance(s, out);
    if (watch) watch(s);
  }
  return { s, winner: leader(s), ahead, mark, added: bots.map((b) => b.added) };
}

const f1 = (v) => v.toFixed(1).padStart(5);
function cell(row, col, rounds = 200, base = 40000) {
  let w = 0, l = 0, changed = 0;
  for (let k = 0; k < rounds; k++) {
    const side = k % 2, r = play(side ? [col, row] : [row, col], base + k);
    if (r.winner === side) w++; else if (r.winner !== null) l++;
    if (r.added[side]) changed++;
  }
  return { w: 100 * w / rounds, l: 100 * l / rounds, changed };
}
const show = (c) => `${f1(c.w)} : ${f1(c.l)}`;

function n2(style, rounds = 200, base = 60000) {
  let early = 0, any = 0, sum = 0, shoves = 0, flies = 0; const first = [];
  for (let k = 0; k < rounds; k++) {
    const { s } = play([{ style }, { style }], base + k);
    sum += s.robs.length; shoves += s.shoves; flies += s.flies;
    if (s.robs.length) { any++; first.push(s.robs[0][0]); if (s.robs[0][0] <= 15) early++; }
  }
  first.sort((a, b) => a - b);
  return `N2 ${style}: by 15 s ${f1(100 * early / rounds)}% of ${rounds}, any ${f1(100 * any / rounds)}%, robs ${f1(sum / rounds)}, shoves ${f1(shoves / rounds)}, cork flies ${f1(flies / rounds)}, middle first ${f1(first[first.length >> 1] ?? NaN)} s`;
}

function duel() {
  const names = process.argv[4] ? process.argv[4].split(',').sort() : Object.keys(STYLES);
  console.log('row against column, won : lost, 200 rounds');
  for (const a of names) console.log(a.padEnd(8), names.map((b) => (a < b || a === b ? `${b} ${show(cell({ style: a }, { style: b }))}` : '')).filter(Boolean).join(' | '));
}

function table(style) {
  const A = { style }, never = { style, kind: 'never' }, answer = { style, kind: 'answer' };
  const self = cell(A, A);
  console.log(`Act = ${style}`);
  console.log('act : act      ', show(self));
  console.log('act : never    ', show(cell(A, never)), '  act : answer', show(cell(A, answer)));
  console.log('never : never  ', show(cell(never, never)), '  answer : answer', show(cell(answer, answer)));
  for (const lag of [1e9, 20]) {
    const B = { style, kind: 'behind', lag };
    console.log(`behind (lag ${lag}) : act`, show(cell(B, A)), ' act : behind', show(cell(A, B)), ' : never', show(cell(B, never)), ' never :', show(cell(never, B)), ' : answer', show(cell(B, answer)), ' : behind', show(cell(B, B)));
  }
  for (const every of [...new Set([T.lungeEvery, T.driftTime, T.grace, T.spin, T.hitCd, T.shoveCd, T.warn, T.holdLimit])]) {
    const a = { style, kind: 'clock', every }, b = { ...a, keep: true }, bb = cell(b, A);
    const pick = bb.changed && bb.w > cell(a, A).w ? b : a;
    console.log(`clock ${every} : act  a`, show(cell(a, A)), ' b', show(bb), `(rounds with an added press ${bb.changed})`, ' stronger', pick.keep ? 'b' : 'a');
  }
}

function ends(style) {
  const plans = [{ style }, { style, kind: 'never' }, { style, kind: 'answer' }, { style, kind: 'behind', lag: 20 }, { style, kind: 'clock', every: T.lungeEvery }, { style, kind: 'clock', every: T.holdLimit, keep: true }];
  let longest = 0, draws = 0, all = 0;
  if (mode !== 'e2') for (const a of plans) for (const b of plans.slice(plans.indexOf(a))) for (let k = 0; k < 100; k++) {
    const r = play([a, b], 80000 + k);
    if (!r.s.p.every((q) => Number.isFinite(q.x + q.y + q.water))) throw new Error('NaN');
    longest = Math.max(longest, r.s.t); all++; if (r.winner === null) draws++;
  }
  console.log(`E1 longest ${longest.toFixed(2)} s, draws ${draws} of ${all}`);
  let lost = 0, turned = 0, robAll = 0, robFour = 0, plugAll = 0, plugFour = 0, rob4 = 0, plug4 = 0; const A = [{ style }, { style }];
  for (let k = 0; k < 1000; k++) {
    const r = play(A, 100000 + k), robs = r.s.robs.map((x) => x[1]), plugs = r.s.plugs;
    if (k % 100 === 0) console.log(`after ${k} rounds: lead lost ${lost}, turned ${turned}, same thief every time ${robAll}, first four thefts ${robFour}, free cork every time ${plugAll}, first four free corks ${plugFour}`);
    const same = (v) => v.length > 0 && v.every((x) => x === v[0]);
    if (same(robs)) robAll++; if (same(plugs)) plugAll++;
    if (robs.length >= 4) { rob4++; if (same(robs.slice(0, 4))) robFour++; }
    if (plugs.length >= 4) { plug4++; if (same(plugs.slice(0, 4))) plugFour++; }
    if (r.ahead === null || r.winner === r.ahead) continue;
    lost++;
    if (play(A, 100000 + k, { side: 1 - r.ahead, step: r.mark }).winner === r.ahead) turned++;
  }
  console.log(`E2 lead lost ${lost}, turned by a press ${turned} of 1000`);
  console.log(`roles of 1000: same thief every time ${robAll}, first four thefts ${robFour} (rounds with four ${rob4}); free cork every time ${plugAll}, first four free corks ${plugFour} (rounds with four ${plug4})`);
}

function rest(style) {
  for (const [name, plan] of [['act', { style }], ['7.5 a second', { style, kind: 'clock', every: 1 / 7.5 }]]) {
    let worst = 0, sum = 0, longest = 0, atEnd = 0;
    for (let k = 0; k < 200; k++) {
      let dead = 0, run = 0;
      play([plan, { style }], 90000 + k, null, (s) => { if (s.p[0].cd > 1e-9) { dead += DT; run += DT; longest = Math.max(longest, run); } else run = 0; });
      worst = Math.max(worst, dead); sum += dead;
    }
    console.log(`Q6 ${name}: mean ${f1(sum / 200)} s, worst ${f1(worst)} s (${f1(100 * worst / T.seconds)}%), longest run of rest ${longest.toFixed(2)} s`);
  }
}

const mode = process.argv[2], style = process.argv[4] ?? 'G';
console.log(new Date().toISOString(), mode, process.argv[3] ?? '{}', style);
if (mode === 'duel') duel();
if (mode === 'n2') for (const x of style.split(',')) console.log(n2(x, Number(process.argv[5] ?? 1000)));
if (mode === 'e2' || mode === 'e1') ends(style);
if (mode === 'behind') console.log('behind : act', show(cell({ style, kind: 'behind', lag: 1e9 }, { style })));
if (mode === 'clock') for (const every of process.argv[5].split(',').map(Number)) {
  const a = { style, kind: 'clock', every }, b = { ...a, keep: true }, bb = cell(b, { style });
  console.log(`clock ${every} : act  a`, show(cell(a, { style })), ' b', show(bb), `rounds with an added press ${bb.changed} of 200`);
}
if (mode === 'columns') {
  const answer = { style, kind: 'answer' }, behind = { style, kind: 'behind', lag: 1e9 };
  console.log('behind : answer', show(cell(behind, answer)), ' behind : behind', show(cell(behind, behind)), ' act : behind', show(cell({ style }, behind)), ' answer : behind', show(cell(answer, behind)));
  for (const every of [0.25, 0.6, 0.8, 1.1, 1.4, 2, 6]) {
    const row = { style, kind: 'clock', every, keep: every !== 6 };
    console.log(`clock ${every} ${row.keep ? 'b' : 'a'} : answer`, show(cell(row, answer)), ' : behind', show(cell(row, behind)));
  }
}
if (mode === 'chain') {
  // 同一次持塞期间，同一人连续推撞的次数
  let longest = 0, early = 0; const by = {};
  for (let k = 0; k < 1000; k++) {
    const { s } = play([{ style }, { style }], 60000 + k), c = s.longRun ?? 0;
    longest = Math.max(longest, c); early += s.early ?? 0; by[c] = (by[c] ?? 0) + 1;
  }
  console.log(`longest chain of pushes in one holding ${longest}; rounds by their longest chain ${JSON.stringify(by)}; pushes during the 0.8 s ${f1(early / 1000)} a round`);
}
if (mode === 'against') for (const x of process.argv[5].split(',')) console.log(`${x} : ${style}`, show(cell({ style: x }, { style })));
if (mode === 'rest') rest(style);
if (mode === 'table') table(style);
if (mode === 'ends') { console.log(n2(style, 1000, 70000)); rest(style); ends(style); }
if (mode === 'all') { table(style); console.log(n2(style)); console.log(n2(style, 1000, 70000)); ends(style); rest(style); }
