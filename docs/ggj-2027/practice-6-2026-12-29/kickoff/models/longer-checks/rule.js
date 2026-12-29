export const STEP = 1 / 60;
const FIELD = { left: 52, right: 1228, top: 188, bottom: 568 };
const CABIN = { left: 460, right: 820, top: 268, bottom: 488 };
const FIRE = { x: 640, y: 378 };
const REACTION_TICKS = 18;

export const DEFAULT_RULE = {
  round: 60, fill: 0.7, keep: 1.5, breath: 0.35, dashSmall: 0.14, dashFull: 0.38, stand: 0.35, standSmall: 0.35, hitStand: 0.15,
  walk: 230, holdWalk: 130, dashSpeed: 640, pushSpeed: 450, push: 0.2, throwSpeed: 900, throwTime: 0.5,
  snow: 1.2, dig: 0.12, shield: 0.6, double: 2, octant: 1, eye: 25, clash: 0, margin: 0,
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const isInside = (p) => p.x > CABIN.left && p.x < CABIN.right && p.y > CABIN.top && p.y < CABIN.bottom;

// 每个玩家、每个时刻的随机数只由 seed 决定，重放时保持相同
function noise(seed, a, b) {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(a + 17, 0xc2b2ae35) ^ Math.imul(b + 101, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

function toward(from, to, rule) {
  const length = dist(from, to);
  if (length < 4) return null;
  if (!rule.octant) return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
  const angle = (Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) * Math.PI) / 4;
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

function wallCrossing(a, b) {
  for (const x of [CABIN.left, CABIN.right]) {
    if ((a.x > x) !== (b.x > x)) {
      const y = a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
      if (y >= CABIN.top && y <= CABIN.bottom) return { x, y, nx: x === CABIN.left ? -1 : 1, ny: 0 };
    }
  }
  for (const y of [CABIN.top, CABIN.bottom]) {
    if ((a.y > y) !== (b.y > y)) {
      const x = a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
      if (x >= CABIN.left && x <= CABIN.right) return { x, y, nx: 0, ny: y === CABIN.top ? -1 : 1 };
    }
  }
  return null;
}

const isOpen = (openings, c, half) => openings.some((o) => o.nx === c.nx && o.ny === c.ny && Math.hypot(o.x - c.x, o.y - c.y) <= half);

function advance(p, dx, dy, openings, breaks) {
  const to = { x: clamp(p.x + dx, FIELD.left, FIELD.right), y: clamp(p.y + dy, FIELD.top, FIELD.bottom) };
  const crossing = wallCrossing(p, to);
  let madeHole = false;
  if (crossing) {
    if (breaks) {
      if (!isOpen(openings, crossing, 12)) { openings.push(crossing); madeHole = true; }
    } else if (!isOpen(openings, crossing, 32)) return false;
  }
  p.x = to.x;
  p.y = to.y;
  return madeHole;
}

const CORNERS = [{ x: 430, y: 238 }, { x: 850, y: 238 }, { x: 850, y: 518 }, { x: 430, y: 518 }];
function segmentHitsCabin(a, b) {
  const dx = b.x - a.x || 1e-9;
  const dy = b.y - a.y || 1e-9;
  const x1 = (450 - a.x) / dx;
  const x2 = (830 - a.x) / dx;
  const y1 = (258 - a.y) / dy;
  const y2 = (498 - a.y) / dy;
  return Math.max(0, Math.min(x1, x2), Math.min(y1, y2)) < Math.min(1, Math.max(x1, x2), Math.max(y1, y2));
}
function outsidePath(from, to, depth) {
  if (!segmentHitsCabin(from, to)) return { cost: dist(from, to), next: to };
  let best = { cost: 1e9, next: to };
  if (depth === 0) return best;
  for (const corner of CORNERS) {
    if (dist(from, corner) < 8 || segmentHitsCabin(from, corner)) continue;
    const cost = dist(from, corner) + outsidePath(corner, to, depth - 1).cost;
    if (cost < best.cost) best = { cost, next: corner };
  }
  return best;
}

function routeStep(me, openings, rule, wantInside) {
  // 每 4 步重算一次路径
  me.routeAge = (me.routeAge ?? 0) + 1;
  if (me.routeNext && me.routeAge % 4 !== 0 && me.routeWants === wantInside) return toward(me, me.routeNext, rule);
  me.routeWants = wantInside;
  let best = null;
  for (const o of openings) {
    const outer = { x: o.x + o.nx * 34, y: o.y + o.ny * 34 };
    const inner = { x: o.x - o.nx * 34, y: o.y - o.ny * 34 };
    // 直线距离已经更长的 opening 不再计算路径
    if (best && dist(me, wantInside ? outer : inner) + (wantInside ? dist(inner, FIRE) : 0) >= best.cost) continue;
    const across = o.nx !== 0 ? Math.abs(me.y - o.y) : Math.abs(me.x - o.x);
    const depth = Math.abs(o.nx !== 0 ? me.x - o.x : me.y - o.y);
    const lined = across < 22 && depth < 70;
    const path = wantInside ? outsidePath(me, outer, 2) : { cost: dist(me, inner), next: inner };
    const cost = path.cost + (wantInside ? dist(inner, FIRE) : 0);
    const next = lined ? (wantInside ? inner : outer) : path.next;
    if (!best || cost < best.cost) best = { cost, next };
  }
  me.routeNext = best.next;
  return toward(me, best.next, rule);
}

// 在 8 个方向上预演一次冲撞，返回能撞到对手的方向
function findShot(me, seenAt, velocity, seconds, openings, rule) {
  const directions = [];
  if (rule.octant) for (let k = 0; k < 8; k += 1) directions.push({ x: Math.cos((k * Math.PI) / 4), y: Math.sin((k * Math.PI) / 4) });
  else directions.push(toward(me, { x: seenAt.x + velocity.x * 0.15, y: seenAt.y + velocity.y * 0.15 }, rule) ?? { x: 1, y: 0 });
  let best = null;
  for (const d of directions) {
    const p = { x: me.x, y: me.y };
    const ahead = (seenAt.x - me.x) * d.x + (seenAt.y - me.y) * d.y;
    if (ahead < -60 || Math.abs((seenAt.x - me.x) * d.y - (seenAt.y - me.y) * d.x) > 44 + 230 * seconds || ahead > 60 + 900 * seconds) continue;
    for (let t = 0; t <= seconds; t += STEP * 2) {
      const gap = Math.hypot(p.x - seenAt.x - velocity.x * t, p.y - seenAt.y - velocity.y * t);
      if (gap < 44) { if (!best || t < best.t) best = { t, d }; break; }
      const old = p.x + p.y;
      advance(p, d.x * rule.dashSpeed * STEP * 2, d.y * rule.dashSpeed * STEP * 2, openings, false);
      if (Math.abs(p.x + p.y - old) < 0.01) break;
    }
  }
  return best?.d ?? null;
}

const seatOf = (me) => me.index;

function decideAct(me, rival, w, rule, o) {
  const past = rival.history[Math.max(0, rival.history.length - 1 - REACTION_TICKS)] ?? { state: 'walk', hold: 0, shield: 0 };
  const slot = Math.floor(w.tick / 12);
  const seenAt = {
    x: rival.x + (noise(w.seed, seatOf(me) * 4 + 1, slot) - 0.5) * 2 * rule.eye,
    y: rival.y + (noise(w.seed, seatOf(me) * 4 + 2, slot) - 0.5) * 2 * rule.eye,
  };
  const gap = dist(me, seenAt);
  const inMe = isInside(me);
  const inRival = isInside(rival);
  const canHit = !['thrown', 'snow'].includes(past.state) && !['thrown', 'snow'].includes(rival.state) && past.shield <= 0.3;
  let steer;
  if (!inMe) steer = routeStep(me, w.openings, rule, true);
  else if (inRival) steer = toward(me, seenAt, rule);
  else steer = toward(me, FIRE, rule);
  const isRivalReady = past.state === 'walk' && past.hold > rule.fill * 0.5 && inMe === inRival && gap < 320;
  if (o.evade && isRivalReady && me.hold < rule.fill) {
    const side = noise(w.seed, seatOf(me) * 4 + 3, Math.floor(w.tick / 40)) < 0.5 ? 1 : -1;
    const lineX = (me.x - seenAt.x) / Math.max(1, gap);
    const lineY = (me.y - seenAt.y) / Math.max(1, gap);
    steer = toward(me, { x: me.x - lineY * side * 60 + (FIRE.x - me.x) * 0.2, y: me.y + lineX * side * 60 + (FIRE.y - me.y) * 0.2 }, rule);
  }
  if (me.hold > 0) {
    // 眼睛每秒看 20 次
    if (me.hold >= o.charge && (o.isImmediate || w.time >= me.waitUntil) && canHit && w.tick % 3 === me.index) {
      const shot = o.simple
        ? (gap < 245 && inMe === inRival ? toward(me, seenAt, rule) : null)
        : findShot(me, seenAt, rival.velocity, me.hold >= rule.fill ? rule.dashFull : rule.dashSmall, w.openings, rule);
      if (shot) return { steer: shot, hold: false };
    }
    if (inMe && inRival && gap < 80 && me.hold < o.charge) steer = toward(seenAt, me, rule);
    return { steer, hold: true };
  }
  const wantsHold = o.early
    ? gap < o.holdGap && rival.state !== 'thrown' && !(rival.state === 'snow' && rival.left > (o.snowLeft ?? 9))
    : gap < o.holdGap && canHit;
  if (wantsHold && me.state === 'walk') {
    me.waitUntil = w.time + o.charge + noise(w.seed, seatOf(me) * 4 + 4, w.tick) * o.dare;
    return { steer, hold: true };
  }
  return { steer, hold: false };
}

const FULL = 0.701;
export const ACT_OPTIONS = {
  designer: { charge: FULL, dare: 0.8, holdGap: 330, simple: true, evade: false, early: false },
  ahead: { charge: FULL, dare: 0, holdGap: 330, simple: false, evade: false, early: false },
  aheadEvade: { charge: FULL, dare: 0, holdGap: 330, simple: false, evade: true, early: false },
  aheadEarly: { charge: FULL, dare: 0, holdGap: 420, simple: false, evade: false, early: true },
  aheadEarlyEvade: { charge: FULL, dare: 0, holdGap: 420, simple: false, evade: true, early: true },
  patient: { charge: 1.2, dare: 0, holdGap: 420, simple: false, evade: false, early: true },
  patient10: { charge: 1.0, dare: 0, holdGap: 420, simple: false, evade: false, early: true },
  patient15: { charge: 1.5, dare: 0, holdGap: 420, simple: false, evade: false, early: true },
  patientMixed: { charge: 0.9, dare: 0.6, holdGap: 420, simple: false, evade: false, early: true },
  patientLate: { charge: 1.2, dare: 0, holdGap: 420, simple: false, evade: false, early: false },
  timed8: { charge: 1.2, dare: 0, holdGap: 460, simple: false, evade: false, early: true, snowLeft: 0.8 },
  timed5: { charge: 1.2, dare: 0, holdGap: 460, simple: false, evade: false, early: true, snowLeft: 0.5 },
  patientNear: { charge: 1.2, dare: 0, holdGap: 330, simple: false, evade: false, early: true },
  morePatient: { charge: 1.8, dare: 0, holdGap: 420, simple: false, evade: false, early: true },
  quick: { charge: 0.017, dare: 0, holdGap: 130, simple: false, evade: false, early: false },
  charge40: { charge: 0.28, dare: 0, holdGap: 200, simple: false, evade: false, early: false },
  charge80: { charge: 0.56, dare: 0, holdGap: 260, simple: false, evade: false, early: false },
};

// 一次 danger 从画面上可见的一刻开始，到对手的冲撞结束、对手喘气或自己被撞为止
// landing：对手落进雪里；return：对手从雪里起身（此前对手在雪里时，自己已经不看他）；redFace：对手开始蓄力；redder：双方都在蓄力而对手蓄得更久
function watchDanger(plan, me, rival, w, log) {
  if (!plan.danger) return;
  const isRivalDown = ['thrown', 'snow'].includes(rival.state);
  if (me.danger) {
    if (rival.state === 'walk') me.danger.hasRisen = true;
    if (me.danger.since === Infinity && rival.state === (plan.danger === 'landing' ? 'snow' : 'walk')) { me.danger.since = w.time; log.dangers.push({ seat: me.index, time: w.time }); }
    const isOver = plan.danger === 'redder' ? rival.hold === 0 || me.hold === 0 : me.danger.hasRisen && (isRivalDown || rival.state === 'recover');
    if (isOver || ['thrown', 'pushed', 'snow'].includes(me.state)) me.danger = null;
    return;
  }
  if (['return', 'landing'].includes(plan.danger) && isRivalDown &&me.state !== 'thrown' && me.state !== 'snow') me.danger = { since: Infinity };
  const startsRedFace = plan.danger === 'redFace' && rival.hold > 0 && rival.hold < 0.05 && me.hold === 0 && me.state === 'walk';
  const startsRedder = plan.danger === 'redder' && rival.state === 'walk' && me.state === 'walk' && me.hold > 0.1 && rival.hold > me.hold + 0.05;
  if (startsRedFace || startsRedder) { me.danger = { since: w.time, hasRisen: true }; log.dangers.push({ seat: me.index, time: w.time }); }
}

// plan: { kind, act, every, held, digEvery, danger, delay }
function decide(plan, me, rival, w, rule) {
  const act = ACT_OPTIONS[plan.act];
  if (plan.kind === 'still') return { steer: null, hold: false };
  if (plan.danger && me.danger) {
    const isCalled = w.time - me.danger.since >= plan.delay - 1e-6;
    // landing / return / redFace：没有看到对手的人只看火，不按键
    if (plan.danger !== 'redder' && !isCalled) return { steer: isInside(me) ? toward(me, FIRE, rule) : routeStep(me, w.openings, rule, true), hold: false };
    // reply：听到喊声之后的回答。first 一蓄满就先松键；aside 横向让开，redder 时保持蓄力
    if (isCalled && plan.reply === 'first') return decideAct(me, rival, w, rule, { ...act, charge: FULL, isImmediate: true });
    const canStepAside = plan.danger === 'redder' ? me.hold > 0 && me.hold < rule.fill + rule.keep - 0.05 : me.state === 'walk' && me.hold === 0 && rival.state === 'walk';
    if (isCalled && plan.reply === 'aside' && canStepAside) {
      const gap = Math.max(1, dist(me, rival));
      const side = (FIRE.x - me.x) * -(rival.y - me.y) + (FIRE.y - me.y) * (rival.x - me.x) >= 0 ? 1 : -1;
      return { steer: toward({ x: 0, y: 0 }, { x: (-(rival.y - me.y) * side * 60) / gap, y: ((rival.x - me.x) * side * 60) / gap }, rule), hold: plan.danger === 'redder' };
    }
  }
  if (plan.kind === 'newcomer') return { steer: null, hold: me.state === 'walk' || me.state === 'snow' ? !me.wasHeld : false, digs: true };
  if (plan.kind === 'newcomerHold') return { steer: null, hold: me.state === 'snow' ? !me.wasHeld : me.hold < FULL + 0.01, digs: true };
  const base = decideAct(me, rival, w, rule, act);
  if (plan.kind === 'act') return base;
  if (plan.kind === 'never') return { steer: base.hold || me.hold === 0 ? base.steer : null, hold: false, digs: false };
  if (plan.kind === 'mash') return { steer: base.steer, hold: w.tick % 8 < 4, digs: true };
  if (plan.kind === 'answer') {
    const past = rival.history[rival.history.length - REACTION_TICKS];
    const hold = past ? past.key && !['snow', 'thrown'].includes(past.state) : false;
    return { steer: me.hold > 0 && !hold ? toward(me, rival, rule) : base.steer, hold, digs: true };
  }
  if (plan.kind === 'behind') {
    if (w.time < rule.round - 15 && me.warm > rival.warm - 1) {
      const steer = isInside(me) ? routeStep(me, w.openings, rule, false) : null;
      return { steer, hold: false, digs: true };
    }
    return base;
  }
  if (plan.kind === 'clockA') {
    const phase = w.tick % Math.max(2, Math.round(plan.every * 60));
    const held = Math.min(Math.round(plan.held * 60), Math.max(1, Math.round(plan.every * 60) - 1));
    const hold = phase < held;
    return { steer: me.wasHeld && !hold ? toward(me, rival, rule) : base.steer, hold, digs: true, digsByKey: true };
  }
  // clockB：Act 自己的按键之外，间隔一到就多按一次
  const since = w.time - me.lastPress;
  const isSafe = ['thrown', 'snow'].includes(rival.state) || dist(me, rival) > 400;
  if (!base.hold && since >= plan.every && isSafe && me.hold === 0 && ['walk', 'snow'].includes(me.state)) return { steer: base.steer, hold: true, isExtra: true };
  return base;
}

export function playRound(plans, seed, rule, silentSeat = -1) {
  const w = { tick: 0, time: 0, seed, openings: [{ x: 460, y: 302, nx: -1, ny: 0 }, { x: 820, y: 454, nx: 1, ny: 0 }] };
  const players = [0, 1].map((index) => ({
    index, x: index ? 980 : 300, y: index ? 454 : 302, face: { x: index ? -1 : 1, y: 0 }, state: 'walk', left: 0, hold: 0,
    wasHeld: false, shield: 0, warm: 0, power: 0, move: null, velocity: { x: 0, y: 0 }, history: [], waitUntil: 0, lastPress: -9, digAt: 0,
    dead: 0, longest: 0, run: 0, presses: { ignored: 0, dash: 0, hit: 0, enter: 0, dig: 0, extra: 0 },
  }));
  // log：每一次冲撞、落地、起身与喘气的记录；seconds 按屋内人数累计
  const log = { dashes: [], landings: [], rises: [], breathLost: [], dangers: [], holesBySeat: [0, 0], stay: [0, 0], longestWarm: [0, 0], seconds: { alone: [0, 0], both: 0, nobody: 0 } };
  const closeDash = (seat, result) => log.dashes.push({ ...players[seat].dash, seat, result, end: w.time });
  const holes = [];
  const throws = [];
  let lastAlone = -1;
  let leaderAtTen = -1;
  let firstLoss = -1;
  const lead = () => {
    // margin：领先不足 margin 秒算平局；0 使用 pitch 原来的规则
    if (rule.margin > 0) {
      const gap = players[0].warm - players[1].warm;
      return Math.abs(gap) < rule.margin - 1e-6 ? -1 : gap > 0 ? 0 : 1;
    }
    const a = Math.floor(players[0].warm * 10 + 1e-6);
    const b = Math.floor(players[1].warm * 10 + 1e-6);
    return a === b ? lastAlone : a > b ? 0 : 1;
  };
  for (; w.tick < Math.round(rule.round * 60); w.tick += 1) {
    w.time = w.tick * STEP;
    if (w.tick === Math.round((rule.round - 10) * 60)) leaderAtTen = lead();
    players.forEach((me, i) => watchDanger(plans[i], me, players[1 - i], w, log));
    const orders = players.map((me) => decide(plans[me.index], me, players[1 - me.index], w, rule));
    players.forEach((me, i) => {
      const order = orders[i];
      const isSilent = silentSeat === i && w.time >= rule.round - 10;
      const hold = isSilent ? false : order.hold;
      const start = { x: me.x, y: me.y };
      const wasInside = isInside(me);
      me.shield = Math.max(0, me.shield - STEP);
      const isPress = hold && !me.wasHeld;
      if (isPress) { me.lastPress = w.time; if (order.isExtra) me.presses.extra += 1; if (!['walk', 'snow', 'pushed'].includes(me.state)) me.presses.ignored += 1; }
      if (['thrown', 'dash', 'recover'].includes(me.state)) { me.dead += STEP; me.run += STEP; me.longest = Math.max(me.longest, me.run); } else me.run = 0;
      if (me.state === 'walk') {
        if (order.steer) me.face = order.steer;
        if (hold) me.hold += STEP;
        const speed = hold ? rule.holdWalk : rule.walk;
        if (order.steer) {
          advance(me, order.steer.x * speed * STEP, 0, w.openings, false);
          advance(me, 0, order.steer.y * speed * STEP, w.openings, false);
        }
        if (me.hold > rule.fill + rule.keep) { me.hold = 0; me.state = 'recover'; me.left = rule.breath; log.breathLost.push({ time: w.time, seat: i }); }
        else if (!hold && me.hold > 0) {
          me.power = me.hold >= rule.fill ? 1 : 0;
          me.releasedAt = w.time;
          me.charged = me.hold;
          me.hold = 0; me.state = 'dash'; me.left = me.power ? rule.dashFull : rule.dashSmall; me.move = { ...me.face };
          me.presses.dash += 1;
          me.dash = { time: w.time, power: me.power, near: null, isBlocked: false };
        }
      } else {
        me.left -= STEP;
        if (me.state === 'pushed' && me.hold > 0 && hold) me.hold += STEP;
        if (me.state === 'dash') {
          advance(me, me.move.x * rule.dashSpeed * STEP, me.move.y * rule.dashSpeed * STEP, w.openings, false);
          if (me.x === start.x && me.y === start.y) me.dash.isBlocked = true;
        }
        if (me.state === 'pushed') advance(me, me.move.x * rule.pushSpeed * STEP, me.move.y * rule.pushSpeed * STEP, w.openings, false);
        if (me.state === 'thrown' && advance(me, me.move.x * rule.throwSpeed * STEP, me.move.y * rule.throwSpeed * STEP, w.openings, true)) { holes.push(w.time); log.holesBySeat[i] += 1; }
        if (me.state === 'snow' && !isSilent && order.digs !== false) {
          const usesOwnKey = ['newcomer', 'newcomerHold', 'clockA'].includes(plans[i].kind);
          if (usesOwnKey ? isPress && w.tick % 1 === 0 && w.time >= me.digAt : w.time >= me.digAt) {
            me.left -= rule.dig; me.presses.dig += 1; me.digAt = w.time + (plans[i].kind.startsWith('newcomer') ? 0.133 : plans[i].digEvery ?? 0.2);
          }
        }
        if (me.left <= 1e-9) {
          if (me.state === 'thrown') {
            me.state = 'snow'; me.left = rule.snow; me.digAt = w.time + (plans[i].digEvery ?? 0.2);
            log.landings.push({ time: w.time, seat: i, isInside: isInside(me), isRivalInside: isInside(players[1 - i]) });
          } else if (me.state === 'dash') {
            me.state = 'recover'; me.left = me.power ? rule.stand : rule.standSmall;
            closeDash(i, me.dash.near ?? (me.dash.isBlocked ? 'wall' : 'missed'));
          } else {
            if (me.state === 'snow') {
              me.shield = rule.shield; me.face = toward(me, FIRE, rule) ?? me.face;
              log.rises.push({ time: w.time, seat: i, isRivalAlone: isInside(players[1 - i]) && !isInside(me) });
            }
            me.state = 'walk';
          }
        }
      }
      if (me.state === 'dash' && !wasInside && isInside(me)) me.presses.enter += 1;
      me.velocity = { x: (me.x - start.x) / STEP, y: (me.y - start.y) / STEP };
      me.wasHeld = hold;
    });
    const [a, b] = players;
    if (dist(a, b) < 50) {
      players.forEach((me, i) => {
        const other = players[1 - i];
        if (me.state !== 'dash') return;
        if (['thrown', 'snow'].includes(other.state)) me.dash.near = 'snow'; else if (other.shield > 0) me.dash.near = 'protected';
      });
      const isDashing = players.map((me) => me.state === 'dash');
      const strikes =players.map((me, i) => me.state === 'dash' && players[1 - i].shield <= 0 && !['thrown', 'snow'].includes(players[1 - i].state));
      if (strikes[0] && strikes[1] && a.power !== b.power) strikes[a.power > b.power ? 1 : 0] = false;
      // clash：0 两人都飞；1 先松键的人赢；2 蓄力更久的人赢
      const edge = rule.clash === 1 ? b.releasedAt - a.releasedAt : rule.clash === 2 ? a.charged - b.charged : 0;
      if (strikes[0] && strikes[1] && a.power && Math.abs(edge) > 1e-6) strikes[edge > 0 ? 1 : 0] = false;
      players.forEach((me, i) => {
        const isHit = strikes[1 - i];
        if (strikes[i]) closeDash(i, isHit ? (me.power ? 'bothFly' : 'bothPushed') : me.power ? 'throw' : 'push');
        else if (isDashing[i] && isHit) closeDash(i, me.power === players[1 - i].power ? 'shorterRunUp' : 'smallAgainstFull');
      });
      const blows = players.map((me) => ({ power: me.power, move: { ...me.move } }));
      players.forEach((me, i) => {
        if (!strikes[i]) return;
        const other = players[1 - i];
        me.presses.hit += 1;
        if (blows[i].power) throws.push(i);
        if (firstLoss < 0) firstLoss = w.time;
        other.move = blows[i].move;
        other.state = blows[i].power ? 'thrown' : 'pushed';
        other.left = blows[i].power ? rule.throwTime : rule.push;
        if (blows[i].power) other.hold = 0;
      });
      players.forEach((me, i) => { if (strikes[i] && !strikes[1 - i]) { me.state = 'recover'; me.left = rule.hitStand; } });
    }
    const inside = players.map((me) => isInside(me) && me.state !== 'thrown');
    if (inside[0] !== inside[1]) log.seconds.alone[inside[0] ? 0 : 1] += STEP; else log.seconds[inside[0] ? 'both' : 'nobody'] += STEP;
    for (const s of [0, 1]) {
      log.stay[s] = inside[s] && !inside[1 - s] ? log.stay[s] + STEP : 0;
      log.longestWarm[s] = Math.max(log.longestWarm[s], log.stay[s]);
    }
    if (inside[0] !== inside[1]) {
      lastAlone = inside[0] ? 0 : 1;
      players[lastAlone].warm += STEP * (w.time >= rule.round - 10 ? rule.double : 1);
    }
    for (const me of players) me.history.push({ state: me.state, hold: me.hold, shield: me.shield, key: me.wasHeld });
  }
  return { winner: lead(), leaderAtTen, holes, throws, players, openings: w.openings.length, seconds: w.tick * STEP, firstLoss, log };
}
