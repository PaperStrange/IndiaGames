export const STEP = 1 / 60;
export const DEFAULTS = {
  roundSeconds: 75, carX: 1130, carY: 378, carRadius: 80, startX: 330, startY: 378,
  walkSpeed: 270, slowPerBox: 13, slowestSpeed: 110, strollSpeed: 50, runSpeed: 230, runSeconds: 2.5,
  callRadius: 380, pauseSeconds: 0.5, hugDistance: 44, firstBoxSeconds: 0, boxSeconds: 1.5,
  squeezeFrom: 1.3, squeezeSpread: 2.2, warningSeconds: 0.45, dizzySeconds: 2.4, safeSeconds: 0.5,
  joinHaste: 0, gateX: 0, noticeRadius: 0,
};
const SPOTS = [[480, 250], [640, 500], [760, 260], [900, 480]];
// gateX 大于 0 时，aunt 只能留在门的左侧，起点随之左移
const GATED_SPOTS = [[480, 250], [600, 500], [660, 260], [740, 480]];

const between = (value, low, high) => Math.min(high, Math.max(low, value));
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const toward = (from, to) => {
  const length = gap(from, to);
  return length < 1 ? { x: 0, y: 0 } : { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
};

export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const speedOf = (rule, pile) => Math.max(rule.slowestSpeed, rule.walkSpeed - rule.slowPerBox * pile);

// plan: { stand, idle, place, load, full, hold, exit, callMin, extra, every, late }
function decide(rule, plan, me, aunts, time, hand) {
  const car = { x: rule.carX, y: rule.carY };
  const left = rule.roundSeconds - time;
  if (plan.stand) return { to: null, press: plan.press };
  const isActive = !plan.late || left <= plan.late;
  if (!isActive) return { to: null, press: false };
  const trip = Math.max(0, gap(me, car) - rule.carRadius) / speedOf(rule, me.pile);
  const mustGo = me.pile > 0 && left < trip + 1.2;
  if (me.pile === 0) me.isCarrying = false;
  if (me.pile >= plan.load || mustGo) me.isCarrying = true;
  const free = aunts.filter((aunt) => aunt.dizzy <= 0);
  const running = free.filter((aunt) => aunt.run > 0);
  const nearCount = free.filter((aunt) => gap(aunt, me) < rule.callRadius).length;
  let to = car;
  if (plan.place && !me.isCarrying) to = plan.place;
  else if (!me.isCarrying && free.length > 0) to = free.reduce((a, b) => (gap(me, a) <= gap(me, b) ? a : b));
  const isInHug = me.hug.length > 0;
  let press = false;
  if (isInHug) {
    if (me.isWarned && me.answerAt < 0) me.answerAt = time + 0.3 + (plan.isPerfect ? 0 : hand() * 0.2);
    const held = time - me.hugStart;
    if (plan.exit === 'warning') press = me.answerAt >= 0 && time >= me.answerAt;
    press = press || held >= plan.hold || me.pile >= plan.full;
    if (plan.exit !== 'never' && mustGo) press = true;
  } else if (plan.callMin > 0 && !me.isCarrying) {
    if (running.length > 0) to = null;
    press = nearCount >= plan.callMin && running.length === 0;
  }
  if (plan.every && plan.isAdded) {
    const isHarmless = !isInHug && !me.isCarrying;
    if (isHarmless && time - me.lastPress >= plan.every) press = true;
  } else if (plan.every) press = time - me.lastPress >= plan.every - 1e-6;
  return { to, press };
}

export function playRound(rule, plan, seed) {
  const world = createRandom(seed * 7919 + 13);
  const hand = createRandom(seed * 104729 + (plan.handSeed ?? 5));
  const aunts = (rule.gateX > 0 ? GATED_SPOTS : SPOTS).map(([x, y]) => ({ x, y, home: { x, y }, run: 0, dizzy: 0, box: 0 }));
  const me = { x: rule.startX, y: rule.startY, pile: 0, hug: [], hugStart: 0, answerAt: -1, isWarned: false, isCarrying: false, lastPress: 0 };
  const car = { x: rule.carX, y: rule.carY };
  const out = { loaded: 0, given: 0, spilled: 0, squeezes: 0, presses: 0, calls: 0, slips: 0, slipsWithBox: 0, emptyCalls: 0, moments: [], loads: 0, seconds: 0, firstLoss: -1, xMean: 0 };
  let pause = 0;
  let safe = 0;
  let squeezeAt = 0;
  let hugBoxes = 0;
  let isCounted = false;
  const endHug = () => {
    for (const aunt of me.hug) aunt.dizzy = rule.dizzySeconds;
    me.hug = [];
    me.answerAt = -1;
    me.isWarned = false;
    safe = rule.safeSeconds;
  };
  const ticks = Math.round(rule.roundSeconds / STEP);
  for (let tick = 0; tick < ticks; tick += 1) {
    const time = tick * STEP;
    const order = decide(rule, plan, me, aunts, time, hand);
    pause -= STEP;
    safe -= STEP;
    if (order.press && pause <= 0) {
      pause = rule.pauseSeconds;
      me.lastPress = time;
      out.presses += 1;
      if (me.hug.length > 0) {
        out.slips += 1;
        if (hugBoxes > 0) out.slipsWithBox += 1;
        endHug();
      } else {
        const called = aunts.filter((aunt) => aunt.dizzy <= 0 && gap(aunt, me) < rule.callRadius);
        for (const aunt of called) aunt.run = rule.runSeconds;
        out.calls += 1;
        if (called.length === 0) out.emptyCalls += 1;
      }
    }
    if (me.hug.length === 0 && order.to) {
      const way = toward(me, order.to);
      const speed = speedOf(rule, me.pile);
      me.x = between(me.x + way.x * speed * STEP, 50, 1230);
      me.y = between(me.y + way.y * speed * STEP, 186, 570);
    }
    for (const aunt of aunts) {
      aunt.dizzy -= STEP;
      aunt.run -= STEP;
      if (me.hug.includes(aunt)) {
        aunt.box -= STEP;
        if (aunt.box <= 0) { me.pile += 1; hugBoxes += 1; out.given += 1; aunt.box = rule.boxSeconds; }
      } else if (aunt.dizzy <= 0) {
        // noticeRadius 大于 0 时，未被呼叫且距离更远的 aunt 走回自己的位置
        const isHomeward = rule.noticeRadius > 0 && aunt.run <= 0 && gap(aunt, me) > rule.noticeRadius;
        const way = toward(aunt, isHomeward ? aunt.home : me);
        const speed = aunt.run > 0 ? rule.runSpeed : rule.strollSpeed;
        aunt.x += way.x * speed * STEP;
        aunt.y += way.y * speed * STEP;
        if (rule.gateX > 0) aunt.x = Math.min(aunt.x, rule.gateX);
        const canReach = rule.gateX === 0 || me.x < rule.gateX;
        if (canReach && safe <= 0 && gap(aunt, me) < rule.hugDistance) {
          if (me.hug.length === 0) {
            squeezeAt = time + rule.squeezeFrom + world() * rule.squeezeSpread;
            me.hugStart = time;
            hugBoxes = 0;
            isCounted = false;
          } else if (!me.isWarned) squeezeAt = Math.max(time + rule.warningSeconds, squeezeAt - rule.joinHaste);
          me.hug.push(aunt);
          aunt.run = 0;
          aunt.box = rule.firstBoxSeconds > 0 ? rule.firstBoxSeconds : rule.boxSeconds;
          if (rule.firstBoxSeconds === 0) { me.pile += 1; hugBoxes += 1; out.given += 1; }
        }
      }
    }
    if (me.hug.length >= 2 && hugBoxes >= 3 && !isCounted) { isCounted = true; out.moments.push(time); }
    if (me.hug.length > 0) {
      me.isWarned = time >= squeezeAt - rule.warningSeconds;
      if (time >= squeezeAt) {
        const lost = Math.ceil(me.pile / 2);
        me.pile -= lost;
        out.spilled += lost;
        out.squeezes += 1;
        if (lost > 0 && out.firstLoss < 0) out.firstLoss = time;
        endHug();
      }
    }
    if (me.pile > 0 && gap(me, car) < rule.carRadius) { out.loaded += me.pile; me.pile = 0; out.loads += 1; }
    out.xMean += me.x / ticks;
    out.seconds = time + STEP;
  }
  out.pile = me.pile;
  return out;
}
