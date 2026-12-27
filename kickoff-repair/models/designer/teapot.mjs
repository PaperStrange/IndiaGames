import { DT, FIELD, clamp, dist, gauss, report, unit } from './harness.mjs';

const T = {
  speed: 250, dashSpeed: 780, dashTime: [0.22, 0.26, 0.3, 0.36], dashEvery: 0.8, slow: 0.5, slowTime: 0.4,
  touch: 72, start: 12, pieces: [0, 1, 2, 6], shards: 5, pick: 44, respawn: 1.0, shardDistance: 150,
  ripenTime: 1.2, tumble: 0.7, slide: 180, safe: 1.2,
};

function shard(s) {
  for (;;) {
    const c = { x: FIELD.left + 40 + s.rng() * (FIELD.right - FIELD.left - 80), y: FIELD.top + 40 + s.rng() * (FIELD.bottom - FIELD.top - 80), wait: 0 };
    if (dist(c, s.p[0]) >= T.shardDistance && dist(c, s.p[1]) >= T.shardDistance) return c;
  }
}
function place(p, x, y) {
  p.x = clamp(x, FIELD.left + 36, FIELD.right - 36);
  p.y = clamp(y, FIELD.top + 36, FIELD.bottom - 36);
}

// 第三滴蜜要 ripenTime 秒才生效，之前只算两滴
const ripe = (p, t) => (p.k === 3 && t - p.fullAt < T.ripenTime ? 2 : p.k);

const game = {
  name: 'B teapot', seconds: 75, clocks: [0.8, 0.7, 1.0, 1.2, 0.4],
  init(rng) {
    const s = { rng, t: 0, moments: [], windows: [], shards: [], p: [340, 940].map((x, i) => ({ x, y: 380, vx: 0, vy: 0, face: { x: i ? -1 : 1, y: 0 }, k: 0, score: T.start, dash: 0, cd: 0, slow: 0, tumble: 0, safe: 0 })) };
    while (s.shards.length < T.shards) s.shards.push(shard(s));
    return s;
  },
  view: (s) => ({ p: s.p.map((q) => ({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, k: q.k, safe: q.safe, cd: q.cd, dash: q.dash })) }),
  leader: (s) => (s.p[0].score === s.p[1].score ? null : s.p[0].score > s.p[1].score ? 0 : 1),
  step(s, out) {
    s.p.forEach((p, i) => {
      const { steer, press } = out[i];
      const wasDashing = p.dash > 0;
      for (const key of ['cd', 'slow', 'tumble', 'safe', 'dash']) p[key] -= DT;
      if (wasDashing && p.dash <= 0) { p.slow = T.slowTime; p.k = Math.max(0, p.k - 1); }
      if ((steer.x || steer.y) && p.dash <= 0) p.face = steer;
      if (press && p.cd <= 0) { p.dash = T.dashTime[ripe(p, s.t)]; p.cd = T.dashEvery; }
      const v = p.dash > 0 ? T.dashSpeed : T.speed * (p.slow > 0 || p.tumble > 0 ? T.slow : 1);
      const d = p.dash > 0 ? p.face : steer;
      p.vx = d.x * v; p.vy = d.y * v;
      place(p, p.x + p.vx * DT, p.y + p.vy * DT);
    });
    const [a, b] = s.p;
    if (dist(a, b) < T.touch) {
      const hits = [0, 1].filter((i) => s.p[i].dash > 0 && s.p[1 - i].safe <= 0);
      const k = s.p.map((q) => ripe(q, s.t));
      for (const i of hits) {
        const me = s.p[i], o = s.p[1 - i];
        const moved = Math.min(T.pieces[k[i]], o.score);
        me.score += moved; o.score -= moved; if (k[i] === 3) { s.moments.push(s.t); s.windows.push(s.t - me.fullAt); }
        me.dash = 0; me.k = 0; if (o.k < 3 || k[i] === 3) o.k = Math.max(0, o.k - k[i]); o.dash = 0; o.tumble = T.tumble; o.safe = T.safe;
        const away = unit(o.x - me.x, o.y - me.y);
        place(o, o.x + away.x * T.slide, o.y + away.y * T.slide);
      }
    }
    s.shards.forEach((c, n) => {
      if (c.wait > 0) { c.wait -= DT; if (c.wait <= 0) s.shards[n] = shard(s); return; }
      const d = s.p.map((q) => (q.k < 3 && q.dash <= 0 ? dist(q, c) : 1e9));
      const i = d[0] === d[1] ? (s.rng() < 0.5 ? 0 : 1) : d[0] < d[1] ? 0 : 1;
      if (d[i] < T.pick) { s.p[i].k++; c.wait = T.respawn; if (s.p[i].k === 3) s.p[i].fullAt = s.t; }
    });
  },
  act(s, i, b, seen, plan) {
    const me = s.p[i], o = seen.p[1 - i];
    const guess = { x: o.x + o.vx * 0.3, y: o.y + o.vy * 0.3 };
    b.mem.next = (b.mem.next ?? 0) - DT;
    if (b.mem.next <= 0) { b.mem.next = 0.3; b.mem.err = gauss(b.rng) * 0.15; b.mem.edge = gauss(b.rng) * 20; }
    const e = b.mem.err;
    const turn = (v) => ({ x: v.x * Math.cos(e) - v.y * Math.sin(e), y: v.x * Math.sin(e) + v.y * Math.cos(e) });
    const d = dist(me, guess);
    const range = T.dashSpeed * T.dashTime[ripe(me, s.t)] + T.touch - 60 + b.mem.edge;
    const need = plan.need ?? 3;
    const toward = turn(unit(guess.x - me.x, guess.y - me.y));
    const late = s.t > game.seconds - 3;
    const ready = ripe(me, s.t) >= need ||(late && me.k > 0) || (o.k > me.k && me.k > 0 && d < 200);
    if (ready && d < range && me.cd <= 0 && o.safe <= 0.3) return { steer: toward, press: true };
    if (me.k >= Math.max(need, 1) || late) return { steer: toward, press: false };
    // 拾碎片时避开装满的对手
    let best = null, bestCost = 1e9;
    for (const c of s.shards) {
      if (c.wait > 0) continue;
      const cost = dist(me, c) - 0.35 * o.k * Math.min(300, dist(guess, c));
      if (cost < bestCost) { bestCost = cost; best = c; }
    }
    return { steer: best ? turn(unit(best.x - me.x, best.y - me.y)) : { x: 0, y: 0 }, press: false };
  },
};
const act = { kind: 'act' };
report(game, [
  ['full : at once  ', { kind: 'act', need: 3 }, { kind: 'act', need: 0 }],
  ['full : after one', act, { kind: 'act', need: 1 }],
  ['full : after two', act, { kind: 'act', need: 2 }],
]);
