import { DT, FIELD, clamp, dist, gauss, report, unit } from './harness.mjs';

const T = {
  speed: 240, holderSpeed: 215, spinFactor: 0.4, spin: 0.6,
  lungeSpeed: 640, lungeTime: 0.25, lungeEvery: 1.4, driftTime: 0.9, driftFactor: 0.3, touch: 72,
  hitCd: 0.25, grace: 0.8,holdLimit: 6, warn: 2, spotDistance: 260, pick: 52,
  water: 50, rate: 6, shoveWater: 6, shove: 160, fly: 200,
};

function spot(s) {
  for (;;) {
    const c = { x: FIELD.left + 60 + s.rng() * (FIELD.right - FIELD.left - 120), y: FIELD.top + 60 + s.rng() * (FIELD.bottom - FIELD.top - 120) };
    if (dist(c, s.p[0]) >= T.spotDistance && dist(c, s.p[1]) >= T.spotDistance) return c;
  }
}
function place(p, x, y) {
  p.x = clamp(x, FIELD.left + 34, FIELD.right - 34);
  p.y = clamp(y, FIELD.top + 34, FIELD.bottom - 34);
}

const game = {
  name: 'A cork', seconds: 75, clocks: [1.4, 0.9, 0.8, 0.6, 2, 6],
  init: (rng) => ({
    rng, t: 0, moments: [], holder: -1, held: 0, next: null, cork: { x: 640, y: 380 },
    p: [320, 960].map((x, i) => ({ x, y: 380, vx: 0, vy: 0, face: { x: i ? -1 : 1, y: 0 }, water: T.water, lunge: 0, cd: 0, spin: 0, grace: 0 })),
  }),
  view: (s) => ({ holder: s.holder, next: s.next && { ...s.next }, cork: { ...s.cork }, p: s.p.map((q) => ({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, cd: q.cd, lunge: q.lunge, grace: q.grace })) }),
  leader: (s) => {
    const d = s.p[0].water - s.p[1].water;
    if (Math.abs(d) > 1e-6) return d < 0 ? 0 : 1;
    return s.holder >= 0 ? s.holder : null;
  },
  step(s, out) {
    s.p.forEach((p, i) => {
      const { steer, press } = out[i];
      p.cd -= DT; p.spin -= DT; p.grace -= DT; p.lunge -= DT;
      if (steer.x || steer.y) if (p.lunge <= 0) p.face = steer;
      if (press && p.cd <= 0) { p.lunge = T.lungeTime; p.cd = T.lungeEvery; }
      const drift = p.cd > T.lungeEvery - T.lungeTime - T.driftTime ? T.driftFactor : 1;
      const v = p.lunge > 0 ? T.lungeSpeed : (s.holder === i ? T.holderSpeed : T.speed) * Math.min(drift, p.spin > 0 ? T.spinFactor : 1);
      const d = p.lunge > 0 ? p.face : steer;
      p.vx = d.x * v; p.vy = d.y * v;
      place(p, p.x + p.vx * DT, p.y + p.vy * DT);
    });
    const [a, b] = s.p;
    if (dist(a, b) < T.touch && s.holder >= 0) {
      const h = s.holder, r = 1 - h, H = s.p[h], R = s.p[r];
      const away = unit(R.x - H.x, R.y - H.y);
      if (R.lunge > 0 && H.lunge > 0) {
        s.holder = -1; s.next = null; s.held = 0;
        const angle = s.rng() * 2 * Math.PI;
        s.cork = { x: clamp((a.x + b.x) / 2 + Math.cos(angle) * T.fly, FIELD.left + 60, FIELD.right - 60), y: clamp((a.y + b.y) / 2 + Math.sin(angle) * T.fly, FIELD.top + 60, FIELD.bottom - 60) };
        [H, R].forEach((q) => { q.lunge = 0; q.spin = T.spin; });
        place(R, R.x + away.x * 60, R.y + away.y * 60); place(H, H.x - away.x * 60, H.y - away.y * 60);
      } else if (R.lunge > 0 && H.grace <= 0) {
        s.holder = r; s.held = 0; s.next = null; R.lunge = 0; R.cd = T.hitCd; R.grace = T.grace; H.spin = T.spin; s.moments.push(s.t);
        place(H, H.x - away.x * T.shove, H.y - away.y * T.shove);
      } else if (H.lunge > 0) {
        H.lunge = 0; H.cd = T.hitCd; R.spin = T.spin; R.water = Math.min(100, R.water + T.shoveWater);
        place(R, R.x + away.x * T.shove, R.y + away.y * T.shove);
      }
    }
    if (s.holder >= 0) {
      s.held += DT;
      if (!s.next && s.held >= T.holdLimit - T.warn) s.next = spot(s);
      if (s.held >= T.holdLimit) { s.cork = s.next; s.next = null; s.holder = -1; s.held = 0; }
    } else {
      // 只有冲刺中的船能把软木塞按进洞里
      const d = s.p.map((q) => (q.lunge > 0 ? dist(q, s.cork) : 1e9));
      const near = d[0] === d[1] ? (s.rng() < 0.5 ? 0 : 1) : d[0] < d[1] ? 0 : 1;
      if (d[near] < T.pick) { s.holder = near; s.held = 0; s.p[near].grace = T.grace; s.p[near].lunge = 0; s.p[near].cd = T.hitCd; }
    }
    s.p.forEach((q, i) => { q.water = clamp(q.water + (s.holder === i ? -1 : 1) * T.rate * DT, 0, 100); });
  },
  act(s, i, b, seen) {
    const me = s.p[i], o = seen.p[1 - i];
    const guess = { x: o.x + o.vx * 0.3, y: o.y + o.vy * 0.3 };
    b.mem.next = (b.mem.next ?? 0) - DT;
    if (b.mem.next <= 0) { b.mem.next = 0.3; b.mem.err = gauss(b.rng) * 0.2; b.mem.range = 150 + gauss(b.rng) * 25; b.mem.brave = b.rng(); }
    const turn = (v) => ({ x: v.x * Math.cos(b.mem.err) - v.y * Math.sin(b.mem.err), y: v.x * Math.sin(b.mem.err) + v.y * Math.cos(b.mem.err) });
    const d = dist(me, guess);
    const toward = turn(unit(guess.x - me.x, guess.y - me.y));
    if (s.holder === i) {
      const goal = seen.next ? unit(seen.next.x - me.x, seen.next.y - me.y) : unit(640 - me.x, 380 - me.y);
      const flee = unit(me.x - guess.x, me.y - guess.y);
      const w = clamp((420 - d) / 300, 0, 1);
      if (d < b.mem.range && me.cd <= 0 && b.mem.brave < 0.5) return { steer: toward, press: true };
      return { steer: turn(unit(flee.x * w * 1.4 + goal.x * (seen.next ? 1 : 0.6), flee.y * w * 1.4 + goal.y * (seen.next ? 1 : 0.6))), press: false };
    }
    if (s.holder < 0 || seen.holder < 0) return { steer: turn(unit(s.cork.x - me.x, s.cork.y - me.y)), press: s.holder < 0 && me.cd <= 0 && dist(me, s.cork) < b.mem.range + 20 };
    if (seen.next && s.held > T.holdLimit - 0.9) return { steer: turn(unit(seen.next.x - me.x, seen.next.y - me.y)), press: false };
    return { steer: toward, press: d < b.mem.range && me.cd <= 0 && o.grace <= 0.3 };
  },
};
report(game);
