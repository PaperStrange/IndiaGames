import { DT, clamp, dist, gauss, report, unit } from './harness.mjs';

const T = {
  cell: 40, cols: 28, rows: 10, left: 80, top: 180,
  speed: 260, reach: 80, radius: 100, rim: 140, close: 1.4, tearEvery: 1.2, border: [80, 80, -80, -80, 0, 0, 80, 80, -80, -80],
  tumble: 0.9, slow: 0.4, thrown: 150, moment: 8,
};
const CELLS = [];
for (let r = 0; r < T.rows; r++) for (let c = 0; c < T.cols; c++) CELLS.push({ x: T.left + (c + 0.5) * T.cell, y: T.top + (r + 0.5) * T.cell });
const right = T.left + T.cols * T.cell, bottom = T.top + T.rows * T.cell;

function near(c, radius, visit) {
  const c0 = Math.max(0, Math.floor((c.x - radius - T.left) / T.cell)), c1 = Math.min(T.cols - 1, Math.floor((c.x + radius - T.left) / T.cell));
  const r0 = Math.max(0, Math.floor((c.y - radius - T.top) / T.cell)), r1 = Math.min(T.rows - 1, Math.floor((c.y + radius - T.top) / T.cell));
  for (let r = r0; r <= r1; r++) for (let q = c0; q <= c1; q++) {
    const n = r * T.cols + q, d = dist(CELLS[n], c);
    if (d <= radius) visit(n, d);
  }
}
// 洞边颜色多数：own 正数代表 side i 领先
function rimLead(s, hole, i, extra = null) {
  let own = 0;
  near(hole, T.rim, (n, d) => {
    if (d <= T.radius || s.open[n] || (extra && dist(CELLS[n], extra) <= T.radius)) return;
    own += s.owner[n] === i ? 1 : -1;
  });
  return own;
}

const game = {
  name: 'C lawn', seconds: 75, clocks: [1.2, 1.4, 0.9],
  init: (rng) => ({
    rng, t: 0, moments: [], holes: [], owner: CELLS.map((c, n) => (c.x < 640 + T.border[Math.floor(n / T.cols)] ? 0 : 1)), open: CELLS.map(() => null),
    p: [480, 800].map((x, i) => ({ x, y: 380, vx: 0, vy: 0, face: { x: i ? -1 : 1, y: 0 }, cd: 0, tumble: 0 })),
  }),
  view: (s) => ({ holes: s.holes.slice(), p: s.p.map((q) => ({ x: q.x, y: q.y, vx: q.vx, vy: q.vy })) }),
  leader: (s) => {
    const n = s.owner.reduce((sum, o) => sum + (o === 0 ? 1 : -1), 0);
    return n === 0 ? null : n > 0 ? 0 : 1;
  },
  step(s, out) {
    s.p.forEach((p, i) => {
      const { steer, press } = out[i];
      p.cd -= DT; p.tumble -= DT;
      if (steer.x || steer.y) p.face = steer;
      const v = T.speed * (p.tumble > 0 ? T.slow : 1);
      p.vx = steer.x * v; p.vy = steer.y * v;
      p.x = clamp(p.x + p.vx * DT, T.left + 20, right - 20); p.y = clamp(p.y + p.vy * DT, T.top + 20, bottom - 20);
      if (press && p.cd <= 0) {
        p.cd = T.tearEvery;
        const hole = { x: p.x + p.face.x * T.reach, y: p.y + p.face.y * T.reach, by: i, left: T.close, id: s.t + i };
        near(hole, T.radius, (n) => { s.open[n] = hole; });
        s.holes.push(hole);
        const o = s.p[1 - i];
        if (dist(o, hole) < T.radius) {
          const away = unit(o.x - hole.x || 1, o.y - hole.y);
          o.tumble = T.tumble;
          o.x = clamp(hole.x + away.x * T.thrown, T.left + 20, right - 20); o.y = clamp(hole.y + away.y * T.thrown, T.top + 20, bottom - 20);
        }
      }
    });
    for (const h of s.holes) {
      h.left -= DT;
      if (h.left > 0) continue;
      const lead = rimLead(s, h, 0);
      let changed = 0;
      near(h, T.radius, (n) => {
        if (s.open[n] !== h) return;
        s.open[n] = null;
        if (lead === 0) return;
        const to = lead > 0 ? 0 : 1;
        if (s.owner[n] !== to) { s.owner[n] = to; changed++; }
      });
      if (changed >= T.moment) s.moments.push(s.t);
    }
    s.holes = s.holes.filter((h) => h.left > 0);
  },
  act(s, i, b, seen) {
    const me = s.p[i];
    b.mem.next = (b.mem.next ?? 0) - DT;
    if (b.mem.next <= 0) {
      b.mem.next = 0.3;
      let best = -1e9;
      const threats = seen.holes.filter((h) => h.left > 0.1 && s.holes.includes(h) && rimLead(s, h, 1 - i) > 0);
      for (let k = 0; k < 40; k++) {
        const a = b.rng() * 2 * Math.PI, r = 60 + b.rng() * 300;
        const c = { x: clamp(me.x + Math.cos(a) * r, T.left, right), y: clamp(me.y + Math.sin(a) * r, T.top, bottom) };
        const lead = rimLead(s, c, i);
        let gain = 0;
        near(c, T.radius, (n) => { if (!s.open[n]) gain += lead > 1 ? (s.owner[n] !== i ? 1 : 0) : lead < -1 ? (s.owner[n] === i ? -1 : 0) : 0; });
        const reachTime = Math.max(0, r - T.reach) / T.speed;
        for (const h of threats) if (reachTime + 0.05 < h.left && rimLead(s, h, 1 - i, c) < 0) gain += 9;
        if (dist(c, s.p[1 - i]) < T.radius) gain += 2;
        const value = gain / (Math.max(reachTime, me.cd) + 1.2) + gauss(b.rng) * 0.4;
        if (value > best) { best = value; b.mem.goal = c; b.mem.gain = gain; }
      }
    }
    const g = b.mem.goal, d = dist(me, g);
    return { steer: unit(g.x - me.x, g.y - me.y), press: b.mem.gain > 2 && me.cd <= 0 && Math.abs(d - T.reach) < 25 };
  },
};
report(game);
