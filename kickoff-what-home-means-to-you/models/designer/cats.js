import { STEP, FIELD, clamp, createRandom, countTurned, describePair, directionTo, distance, runPair } from './common.js';

const RULE = {
  roundSeconds: 75,
  mats: [{ x: 230, y: 378 }, { x: 1050, y: 378 }],
  matRadius: 95,
  walkSpeed: 260,
  callRadius: 170,
  callPauseSeconds: 1.2,
  earsSeconds: 2.5,
  catsPerCall: 3,
  followSeconds: 5,
  catSpeed: 300,
  catGap: 46,
  strollSpeed: 40,
};
const REACTION = 0.3;

const isOnMat = (cat, seat) => distance(cat, RULE.mats[seat]) < RULE.matRadius;

function pickTarget(me, world) {
  let best = null;
  let bestValue = 0;
  for (const cat of world.cats) {
    if (cat.lives === me.index || cat.follows === me.index) continue;
    const cluster = world.cats.filter((other) => other.lives !== me.index && other.follows !== me.index && distance(other, cat) < 120).length;
    const value = (cluster + (cat.lives !== -1 ? 0.5 : 0)) / (distance(me, cat) + distance(cat, RULE.mats[me.index]) + 150);
    if (value > bestValue) { bestValue = value; best = cat; }
  }
  return best;
}

function decide(plan, me, rival, world, random) {
  const mat = RULE.mats[me.index];
  if (plan === 'stand') return { steer: { x: 0, y: 0 }, press: true };
  const followers = world.cats.filter((cat) => cat.follows === me.index);
  const secondsLeft = RULE.roundSeconds - world.time;
  if (world.time >= me.lookAt) {
    me.target = pickTarget(me, world);
    me.lookAt = world.time + 0.3;
  }
  const mustReturn = followers.length > 0 && (followers.length >= 2 || secondsLeft < distance(me, mat) / RULE.walkSpeed + 1.5);
  let goal = mustReturn || me.target === null ? mat : me.target;
  if (followers.length > 0 && distance(me, mat) < 260) goal = mat;
  const steer = distance(me, goal) < 25 ? { x: 0, y: 0 } : directionTo(me, goal);
  if (plan === 'never') return { steer, press: false };
  if (plan === 'answer') return { steer, press: world.pressTimes[rival.index].some((t) => Math.abs(world.time - t - REACTION) < STEP / 2) };
  if (plan === 'clock') return { steer, press: true };
  const inReach = world.cats.filter((cat) => distance(cat, me) < RULE.callRadius - 15 && cat.ears <= 0);
  const gain = inReach.filter((cat) => cat.lives !== me.index && cat.follows !== me.index).length;
  if (gain > 0 && me.seenAt < 0) me.seenAt = world.time + REACTION + random() * 0.1;
  if (gain === 0) me.seenAt = -1;
  const press = me.seenAt >= 0 && world.time >= me.seenAt;
  if (press) me.seenAt = -1;
  return { steer, press };
}

export function playRound(plans, seed, silentSeat = -1) {
  const random = createRandom(seed);
  const world = { time: 0, cats: [], pressTimes: [[], []] };
  const addCat = (x, y, lives) => world.cats.push({ x, y, lives, follows: -1, left: 0, ears: 0, from: -1, heading: random() * 6.28 });
  for (const seat of [0, 1]) {
    const inward = seat === 0 ? 1 : -1;
    addCat(RULE.mats[seat].x - inward * 20, 340, seat);
    addCat(RULE.mats[seat].x - inward * 20, 416, seat);
    addCat(RULE.mats[seat].x + inward * 140, 378, -1);
  }
  for (let i = 0; i < 3; i += 1) addCat(640 + (random() - 0.5) * 60, 248 + i * 130, -1);
  const players = [0, 1].map((index) => ({ index, x: RULE.mats[index].x, y: 378, pause: 0, target: null, lookAt: random() * 0.3, seenAt: -1 }));
  const momentTimes = [];
  const presses = [0, 0];
  let moved = 0;
  let leaderBeforeEnd = -1;
  const leader = () => {
    const count = (key, seat) => world.cats.filter((cat) => cat[key] === seat).length;
    const gap = count('lives', 0) - count('lives', 1) || count('follows', 0) - count('follows', 1);
    return gap === 0 ? -1 : gap > 0 ? 0 : 1;
  };
  for (let tick = 0; tick < RULE.roundSeconds * 60; tick += 1) {
    world.time = tick * STEP;
    if (tick === (RULE.roundSeconds - 10) * 60) leaderBeforeEnd = leader();
    const orders = players.map((me) => decide(plans[me.index], me, players[1 - me.index], world, random));
    const callers = [];
    for (const me of players) {
      const order = orders[me.index];
      if (silentSeat === me.index && world.time >= RULE.roundSeconds - 10) order.press = false;
      me.x = clamp(me.x + order.steer.x * RULE.walkSpeed * STEP, FIELD.left + 20, FIELD.right - 20);
      me.y = clamp(me.y + order.steer.y * RULE.walkSpeed * STEP, FIELD.top + 20, FIELD.bottom - 20);
      me.pause -= STEP;
      if (order.press && me.pause <= 0) {
        me.pause = RULE.callPauseSeconds;
        presses[me.index] += 1;
        world.pressTimes[me.index].push(world.time);
        me.heardBy = world.cats
          .filter((cat) => distance(cat, me) < RULE.callRadius && cat.ears - STEP <= 0 && cat.lives !== me.index)
          .sort((a, b) => distance(a, me) - distance(b, me))
          .slice(0, RULE.catsPerCall);
        callers.push(me);
      }
    }
    for (const cat of world.cats) {
      cat.ears -= STEP;
      const heard = callers.filter((me) => me.heardBy.includes(cat));
      if (heard.length > 0) {
        const me = heard.reduce((a, b) => (distance(a, cat) <= distance(b, cat) ? a : b));
        if (cat.lives === 1 - me.index) momentTimes.push(world.time);
        cat.follows = me.index;
        cat.lives = -1;
        cat.left = RULE.followSeconds;
        cat.ears = RULE.earsSeconds;
      }
      if (cat.follows !== -1) {
        const me = players[cat.follows];
        cat.left -= STEP;
        if (distance(cat, me) > RULE.catGap) {
          const way = directionTo(cat, me);
          cat.x += way.x * RULE.catSpeed * STEP;
          cat.y += way.y * RULE.catSpeed * STEP;
        }
        if (isOnMat(cat, me.index)) { cat.lives = me.index; cat.follows = -1; moved += 1; }
        else if (cat.left <= 0) cat.follows = -1;
      } else if (cat.lives === -1) {
        cat.heading += (random() - 0.5) * 0.2;
        cat.x = clamp(cat.x + Math.cos(cat.heading) * RULE.strollSpeed * STEP, FIELD.left + 60, FIELD.right - 60);
        cat.y = clamp(cat.y + Math.sin(cat.heading) * RULE.strollSpeed * STEP, FIELD.top + 40, FIELD.bottom - 40);
      }
    }
  }
  return {
    winner: leader(), momentTimes, leaderBeforeEnd,
    info: {
      lives0: world.cats.filter((cat) => cat.lives === 0).length, lives1: world.cats.filter((cat) => cat.lives === 1).length,
      presses0: presses[0], presses1: presses[1], moved,
    },
  };
}

const rows = [['act', 'act'], ['act', 'never'], ['act', 'answer'], ['act', 'clock'], ['act', 'stand'], ['never', 'never']];
for (const [a, b] of rows) console.log(describePair(`${a} v ${b}`, runPair(playRound, a, b, 200), 200));
console.log(countTurned(playRound, ['act', 'act'], 1000));
