export const DT = 1 / 60;
export const REACT_STEPS = 18;
export const FIELD = { left: 60, right: 1220, top: 170, bottom: 590 };

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const dist = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export function unit(dx, dy) {
  const n = Math.hypot(dx, dy);
  return n < 1e-6 ? { x: 0, y: 0 } : { x: dx / n, y: dy / n };
}
// 键盘只有八个方向
export function eightWay(v) {
  if (v.x === 0 && v.y === 0) return v;
  const a = Math.round(Math.atan2(v.y, v.x) / (Math.PI / 4)) * (Math.PI / 4);
  return { x: Math.cos(a), y: Math.sin(a) };
}

// muteFrom: { side, step }：从该 step 起忽略 side 的 action key
export function playRound(game, plans, seed, muteFrom = null) {
  const s = game.init(makeRng(seed * 7 + 1));
  const bots = [0, 1].map((i) => ({ rng: makeRng(seed * 7 + 2 + i), mem: {}, plan: plans[i], lastRivalPress: -1e9, lastPress: -1e9 }));
  const past = [];
  const steps = Math.round(game.seconds / DT);
  let leaderAt10 = null;
  for (let n = 0; n < steps; n++) {
    if (n === steps - 600) leaderAt10 = game.leader(s);
    past.push(game.view(s));
    const seen = past[Math.max(0, n - REACT_STEPS)];
    const out = [0, 1].map((i) => {
      const b = bots[i];
      const act = game.act(s, i, b, seen, b.plan);
      let press = act.press;
      const kind = b.plan.kind;
      if (kind === 'never') press = false;
      if (kind === 'answer') press = n - b.lastRivalPress === REACT_STEPS;
      if (kind === 'behind') press = press && (s.t >= game.seconds - 15 || game.leader(s) === null);
      if (kind === 'clock') press = (b.plan.keep && press) || n - b.lastPress >= Math.round(b.plan.every / DT);
      return { steer: eightWay(act.steer), press };
    });
    out.forEach((o, i) => {
      if (muteFrom && muteFrom.side === i && n >= muteFrom.step) o.press = false;
      if (o.press) { bots[i].lastPress = n; bots[1 - i].lastRivalPress = n; }
    });
    game.step(s, out);
    s.t += DT;
  }
  return { winner: game.leader(s), leaderAt10, moments: s.moments, state: s, steps };
}

export function cell(game, row, column, rounds = 200, base = 1000) {
  let won = 0, lost = 0;
  for (let k = 0; k < rounds; k++) {
    const side = k % 2;
    const r = playRound(game, side ? [column, row] : [row, column], base + k);
    if (r.winner === side) won++;
    else if (r.winner !== null) lost++;
  }
  return `${((100 * won) / rounds).toFixed(1)} : ${((100 * lost) / rounds).toFixed(1)}`;
}

// Q6：key 无效的秒数（冷却中），取 200 局里两名玩家的最大值与平均值
function deadKey(game) {
  for (const [label, plan] of [['act', { kind: 'act' }], ['7.5 a second', { kind: 'clock', every: 1 / 7.5 }]]) {
    let worst = 0, sum = 0, longest = 0;
    for (let k = 0; k < 200; k++) {
      const dead = [0, 0], run = [0, 0];
      const step = (s, out) => {
        game.step(s, out);
        s.p.forEach((p, i) => { if (p.cd > 0) { dead[i] += DT; run[i] += DT; longest = Math.max(longest, run[i]); } else run[i] = 0; });
      };
      playRound({ ...game, step }, [plan, { kind: 'act' }], 9000 + k);
      worst = Math.max(worst, dead[0]); sum += dead[0];
    }
    console.log(`Q6 ${label}: mean ${(sum / 200).toFixed(1)} s, worst ${worst.toFixed(1)} s of ${game.seconds}, longest pause ${longest.toFixed(2)} s`);
  }
}

export function report(game, extra = []) {
  const act = { kind: 'act' };
  if (process.argv[2] === 'q6') {
    deadKey(game);
    const w = [];
    for (let k = 0; k < 200; k++) w.push(...(playRound(game, [act, act], 7000 + k).state.windows ?? []));
    w.sort((a, b) => a - b);
    if (w.length) console.log(`Q7 seconds from full to hit: 10% ${w[Math.floor(w.length * 0.1)].toFixed(2)}, middle ${w[w.length >> 1].toFixed(2)}, 90% ${w[Math.floor(w.length * 0.9)].toFixed(2)}`);
    return;
  }
  console.log(game.name, new Date().toISOString());
  console.log('N1 act : never  ', cell(game, act, { kind: 'never' }));
  console.log('N1 act : answer ', cell(game, act, { kind: 'answer' }));
  console.log('act : act       ', cell(game, act, act));
  console.log('never : never   ', cell(game, { kind: 'never' }, { kind: 'never' }));
  console.log('answer : answer ', cell(game, { kind: 'answer' }, { kind: 'answer' }));
  console.log('behind : act    ', cell(game, { kind: 'behind' }, act));
  for (const every of game.clocks) {
    console.log(`clock ${every} a : act `, cell(game, { kind: 'clock', every }, act), ' b : act ', cell(game, { kind: 'clock', every, keep: true }, act));
  }
  for (const [label, a, b] of extra) console.log(label, cell(game, a, b));
  let early = 0, any = 0, total = 0;
  const firsts = [];
  for (let k = 0; k < 200; k++) {
    const r = playRound(game, [act, act], 5000 + k);
    total += r.moments.length;
    if (r.moments.length) { any++; firsts.push(r.moments[0]); if (r.moments[0] <= 15) early++; }
  }
  firsts.sort((a, b) => a - b);
  console.log(`N2 by 15 s ${(early / 2).toFixed(1)}%, in the round ${(any / 2).toFixed(1)}%, times a round ${(total / 200).toFixed(1)}, middle first ${firsts[firsts.length >> 1]?.toFixed(1)} s`);
  let turned = 0, lostLead = 0;
  for (let k = 0; k < 1000; k++) {
    const r = playRound(game, [act, act], 20000 + k);
    if (r.leaderAt10 === null || r.winner === r.leaderAt10) continue;
    lostLead++;
    const again = playRound(game, [act, act], 20000 + k, { side: 1 - r.leaderAt10, step: r.steps - 600 });
    if (again.winner === r.leaderAt10) turned++;
  }
  console.log(`E2 lead lost ${lostLead}, turned by a press ${turned} of 1000`);
}
