import { STEP, FIELD, clamp, createRandom, directionTo, distance } from './common.js';

const RULE = {
  roundSeconds: 75,
  car: { x: 1130, y: 378 },
  carRadius: 80,
  start: { x: 330, y: 378 },
  aunts: [{ x: 480, y: 250 }, { x: 640, y: 500 }, { x: 760, y: 260 }, { x: 900, y: 480 }],
  walkSpeed: 270,
  slowPerBox: 13,
  slowestSpeed: 110,
  strollSpeed: 50,
  runSpeed: 230,
  runSeconds: 2.5,
  callRadius: 380,
  callPauseSeconds: 0.5,
  hugDistance: 44,
  boxSeconds: 1.5,
  squeezeFrom: 1.3,
  squeezeSpread: 2.2,
  warningSeconds: 0.45,
  dizzySeconds: 2.4,
  safeSeconds: 0.5,
};
const REACTION = 0.3;

function decide(plan, me, world, random) {
  const free = world.aunts.filter((aunt) => aunt.dizzy <= 0);
  const secondsLeft = RULE.roundSeconds - world.time;
  const speed = Math.max(RULE.slowestSpeed, RULE.walkSpeed - RULE.slowPerBox * me.pile);
  const tripSeconds = distance(me, RULE.car) / speed;
  const load = plan === 'act' ? 9 : 6;
  const goesToCar = me.pile > 0 && (me.pile >= load || secondsLeft < tripSeconds + 1.5);
  const target = free.length > 0 && !goesToCar ? free.reduce((a, b) => (distance(me, a) <= distance(me, b) ? a : b)) : RULE.car;
  let steer = directionTo(me, target);
  if (plan === 'stand') return { steer: { x: 0, y: 0 }, press: true };
  if (plan === 'never') return { steer, press: false };
  if (plan === 'clock') return { steer, press: true };
  if (me.hug.length > 0) {
    if (me.warning > 0 && me.answerAt < 0) me.answerAt = world.time + REACTION + random() * 0.2;
    const isDue = me.answerAt >= 0 && world.time >= me.answerAt;
    const isFull = plan === 'act' && (me.pile >= 14 || secondsLeft < tripSeconds + 1.5);
    return { steer, press: isDue || isFull };
  }
  if (plan === 'act' && !goesToCar) {
    const near = free.filter((aunt) => distance(aunt, me) < RULE.callRadius);
    const running = free.filter((aunt) => aunt.run > 0);
    if (running.length > 0) steer = { x: 0, y: 0 };
    return { steer, press: near.length >= 2 && running.length === 0 };
  }
  return { steer, press: false };
}

export function playRound(plan, seed) {
  const random = createRandom(seed);
  const world = { time: 0, aunts: RULE.aunts.map((spot) => ({ ...spot, spot, run: 0, dizzy: 0, box: 0 })) };
  const me = { ...RULE.start, pile: 0, loaded: 0, hug: [], squeezeAt: 0, warning: 0, answerAt: -1, pause: 0, safe: 0 };
  const momentTimes = [];
  let spilled = 0;
  let presses = 0;
  let squeezes = 0;
  let hugBoxes = 0;
  let hasMoment = false;
  const endHug = () => {
    for (const aunt of me.hug) aunt.dizzy = RULE.dizzySeconds;
    me.hug = [];
    me.warning = 0;
    me.answerAt = -1;
    me.safe = RULE.safeSeconds;
  };
  for (let tick = 0; tick < RULE.roundSeconds * 60; tick += 1) {
    world.time = tick * STEP;
    const order = decide(plan, me, world, random);
    me.pause -= STEP;
    me.safe -= STEP;
    if (order.press && me.pause <= 0) {
      me.pause = RULE.callPauseSeconds;
      presses += 1;
      if (me.hug.length > 0) endHug();
      else for (const aunt of world.aunts) if (aunt.dizzy <= 0 && distance(aunt, me) < RULE.callRadius) aunt.run = RULE.runSeconds;
    }
    if (me.hug.length === 0) {
      const speed = Math.max(RULE.slowestSpeed, RULE.walkSpeed - RULE.slowPerBox * me.pile);
      me.x = clamp(me.x + order.steer.x * speed * STEP, FIELD.left + 20, FIELD.right - 20);
      me.y = clamp(me.y + order.steer.y * speed * STEP, FIELD.top + 20, FIELD.bottom - 20);
    }
    for (const aunt of world.aunts) {
      aunt.dizzy -= STEP;
      aunt.run -= STEP;
      if (me.hug.includes(aunt)) {
        aunt.box -= STEP;
        if (aunt.box <= 0) { me.pile += 1; hugBoxes += 1; aunt.box = RULE.boxSeconds; }
        continue;
      }
      if (aunt.dizzy > 0) continue;
      const way = directionTo(aunt, me);
      const speed = aunt.run > 0 ? RULE.runSpeed : RULE.strollSpeed;
      aunt.x += way.x * speed * STEP;
      aunt.y += way.y * speed * STEP;
      if (distance(aunt, me) < RULE.hugDistance && me.safe <= 0) {
        if (me.hug.length === 0) {
          me.squeezeAt = world.time + RULE.squeezeFrom + random() * RULE.squeezeSpread;
          hugBoxes = 0;
          hasMoment = false;
        }
        me.hug.push(aunt);
        me.pile += 1;
        hugBoxes += 1;
        aunt.box = RULE.boxSeconds;
        aunt.run = 0;
      }
    }
    if (me.hug.length >= 2 && hugBoxes >= 3 && !hasMoment) { hasMoment = true; momentTimes.push(world.time); }
    if (me.hug.length > 0) {
      me.warning = world.time >= me.squeezeAt - RULE.warningSeconds ? 1 : 0;
      if (world.time >= me.squeezeAt) {
        const lost = Math.ceil(me.pile / 2);
        me.pile -= lost;
        spilled += lost;
        squeezes += 1;
        endHug();
      }
    }
    if (distance(me, RULE.car) < RULE.carRadius) { me.loaded += me.pile; me.pile = 0; }
  }
  return { loaded: me.loaded, momentTimes, presses, spilled, squeezes };
}

const ROUNDS = 200;
const results = {};
for (const plan of ['act', 'never', 'answer', 'clock', 'stand']) {
  results[plan] = Array.from({ length: ROUNDS }, (_, round) => playRound(plan, 1000 + round));
}
const middleOf = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const good = middleOf(results.act.map((r) => r.loaded));
for (const plan of Object.keys(results)) {
  const list = results[plan];
  const won = results.act.filter((r, i) => r.loaded > list[i].loaded).length;
  const lost = results.act.filter((r, i) => r.loaded < list[i].loaded).length;
  const mean = (key) => (list.reduce((sum, r) => sum + r[key], 0) / ROUNDS).toFixed(1);
  const early = list.filter((r) => r.momentTimes.length > 0 && r.momentTimes[0] <= 15).length;
  const firsts = list.filter((r) => r.momentTimes.length > 0).map((r) => r.momentTimes[0]);
  const times = (list.reduce((sum, r) => sum + r.momentTimes.length, 0) / ROUNDS).toFixed(1);
  console.log(`act v ${plan}: act won ${won / 2}%, lost ${lost / 2}% | ${plan}: middle ${middleOf(list.map((r) => r.loaded))}, good round (${good}) ${list.filter((r) => r.loaded >= good).length / 2}%, presses ${mean('presses')}, spilled ${mean('spilled')}, squeezes ${mean('squeezes')} | moment by 15 s ${early / 2}%, per round ${times}, middle first ${firsts.length > 0 ? middleOf(firsts).toFixed(1) : 'none'}`);
}
