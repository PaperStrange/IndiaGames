import { STEP, FIELD, clamp, createRandom, countTurned, describePair, directionTo, distance, runPair } from './common.js';

const RULE = {
  roundSeconds: 60,
  cabin: { left: 460, right: 820, top: 268, bottom: 488 },
  openingHalfWidth: 32,
  cleanFlightHalfWidth: 12,
  bodyRadius: 22,
  walkSpeed: 230,
  holdSpeed: 130,
  fillSeconds: 0.7,
  fullKeepSeconds: 1.5,
  dashSpeed: 640,
  dashSecondsSmall: 0.14,
  dashSecondsFull: 0.38,
  hitDistance: 50,
  recoverSeconds: 0.35,
  smallPushSpeed: 450,
  smallPushSeconds: 0.2,
  throwSpeed: 900,
  throwSeconds: 0.5,
  snowSeconds: 1.2,
  finalSeconds: 10,
  finalFactor: 2,
  digPerPress: 0.12,
  shieldSeconds: 0.6,
};
const REACTION = 0.3;

const isInside = (body) =>
  body.x > RULE.cabin.left && body.x < RULE.cabin.right && body.y > RULE.cabin.top && body.y < RULE.cabin.bottom;

function crossedWall(before, after) {
  const { left, right, top, bottom } = RULE.cabin;
  const part = (wall, a, b) => (wall - a) / (b - a);
  for (const [side, x] of [['left', left], ['right', right]]) {
    if ((before.x - x) * (after.x - x) < 0) {
      const y = before.y + (after.y - before.y) * part(x, before.x, after.x);
      if (y >= top && y <= bottom) return { side, along: y, x, y };
    }
  }
  for (const [side, y] of [['top', top], ['bottom', bottom]]) {
    if ((before.y - y) * (after.y - y) < 0) {
      const x = before.x + (after.x - before.x) * part(y, before.y, after.y);
      if (x >= left && x <= right) return { side, along: x, x, y };
    }
  }
  return null;
}

// 飞行的身体穿墙并留下 opening，其余移动只能经过 opening
function moveBody(body, dx, dy, openings, breaksWalls) {
  const after = {
    x: clamp(body.x + dx, FIELD.left + RULE.bodyRadius, FIELD.right - RULE.bodyRadius),
    y: clamp(body.y + dy, FIELD.top + RULE.bodyRadius, FIELD.bottom - RULE.bodyRadius),
  };
  const wall = crossedWall(body, after);
  if (wall !== null) {
    const isOpen = openings.some((o) => o.side === wall.side && Math.abs(o.along - wall.along) <= (breaksWalls ? RULE.cleanFlightHalfWidth : RULE.openingHalfWidth));
    if (!isOpen && !breaksWalls) return false;
    if (!isOpen) openings.push(wall);
  }
  body.x = after.x;
  body.y = after.y;
  return true;
}

function routeTo(body, goal, openings) {
  if (isInside(body) === isInside(goal)) return directionTo(body, goal);
  const best = openings.reduce((a, b) => (distance(body, a) + distance(a, goal) <= distance(body, b) + distance(b, goal) ? a : b));
  const outward = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }[best.side];
  const sign = isInside(body) ? 1 : -1;
  const lined = outward[0] !== 0 ? Math.abs(body.y - best.y) < 30 : Math.abs(body.x - best.x) < 30;
  const aim = lined ? sign * 40 : -sign * 26;
  const target = { x: best.x + outward[0] * aim, y: best.y + outward[1] * aim };
  // 在屋外绕过墙角
  if (!isInside(body) && !lined) {
    const { left, right, top, bottom } = RULE.cabin;
    const behindVertical = outward[1] !== 0 && body.y > top - 24 && body.y < bottom + 24;
    if (behindVertical) return directionTo(body, { x: body.x < 640 ? left - 40 : right + 40, y: outward[1] < 0 ? top - 40 : bottom + 40 });
    const behindHorizontal = outward[0] !== 0 && body.x > left - 24 && body.x < right + 24;
    if (behindHorizontal) return directionTo(body, { x: outward[0] < 0 ? left - 40 : right + 40, y: body.y < 378 ? top - 40 : bottom + 40 });
  }
  return directionTo(body, target);
}

function decide(plan, me, rival, world, random) {
  const centre = { x: 640, y: 378 };
  const gap = distance(me, rival);
  const rivalFree = rival.state === 'walk' || rival.state === 'recover';
  let steer = isInside(me) ? { x: 0, y: 0 } : routeTo(me, centre, world.openings);
  const near = isInside(rival) === isInside(me) && gap < 420;
  if (isInside(me) && isInside(rival)) steer = me.hold > 0 && gap < 90 ? directionTo(rival, me) : directionTo(me, rival);
  else if (isInside(me)) steer = directionTo(me, centre);
  if (plan === 'stand') return { steer: { x: 0, y: 0 }, hold: Math.floor(world.time * 7.5) % 2 === 0 };
  if (plan === 'never') return { steer, hold: false };
  if (plan === 'answer') {
    const pressed = world.pressTimes[rival.index].some((t) => Math.abs(world.time - t - REACTION) < STEP / 2);
    if (gap < 140 && pressed) steer = directionTo(me, rival);
    return { steer, hold: pressed };
  }
  const wanted = plan === 'quick' ? 0.02 : RULE.fillSeconds;
  const reach = RULE.hitDistance + RULE.dashSpeed * (plan === 'quick' ? RULE.dashSecondsSmall : RULE.dashSecondsFull) * 0.8;
  if (me.hold > 0) {
    if (me.hold >= wanted && rivalFree && rival.shield <= 0 && gap < reach && near && world.time > me.waitUntil) {
      const error = (random() - 0.5) * 0.5;
      const aim = directionTo(me, rival);
      return { steer: { x: aim.x * Math.cos(error) - aim.y * Math.sin(error), y: aim.x * Math.sin(error) + aim.y * Math.cos(error) }, hold: false };
    }
    return { steer, hold: true };
  }
  if (rivalFree && gap < 330 && world.time > me.waitUntil && (plan !== 'quick' || gap < reach)) {
    me.waitUntil = world.time + (plan === 'quick' ? 0 : RULE.fillSeconds + random() * 0.8);
    return { steer, hold: true };
  }
  return { steer, hold: false };
}

export function playRound(plans, seed, silentSeat = -1) {
  const random = createRandom(seed);
  const world = {
    time: 0,
    openings: [{ side: 'left', along: 302, x: 460, y: 302 }, { side: 'right', along: 454, x: 820, y: 454 }],
    pressTimes: [[], []],
  };
  const players = [0, 1].map((index) => ({
    index, x: index === 0 ? 300 : 980, y: index === 0 ? 302 : 454, state: 'walk', left: 0, hold: 0, wasHeld: false, shield: 0,
    dash: { x: index === 0 ? 1 : -1, y: 0 }, power: 0, warm: 0, waitUntil: 0.3 + random() * 0.2, digAt: 0,
  }));
  const momentTimes = [];
  const throws = [0, 0];
  let smallHits = 0;
  let throwsFromInside = 0;
  let lastAlone = -1;
  let leaderBeforeEnd = -1;
  const leader = () => {
    const gap = Math.round((players[0].warm - players[1].warm) * 10);
    return gap === 0 ? lastAlone : gap > 0 ? 0 : 1;
  };
  const release = (me) => {
    const full = me.hold >= RULE.fillSeconds;
    me.power = full ? 1 : 0;
    me.left = full ? RULE.dashSecondsFull : RULE.dashSecondsSmall;
    me.state = 'dash';
    me.hold = 0;
  };
  for (let tick = 0; tick < RULE.roundSeconds * 60; tick += 1) {
    world.time = tick * STEP;
    if (tick === (RULE.roundSeconds - 10) * 60) leaderBeforeEnd = leader();
    const orders = players.map((me) => decide(plans[me.index], me, players[1 - me.index], world, random));
    for (const me of players) {
      const order = orders[me.index];
      if (silentSeat === me.index && world.time >= RULE.roundSeconds - 10) order.hold = false;
      me.shield = Math.max(0, me.shield - STEP);
      const newPress = order.hold && !me.wasHeld;
      if (newPress) world.pressTimes[me.index].push(world.time);
      if (order.steer.x !== 0 || order.steer.y !== 0) if (me.state === 'walk') me.dash = order.steer;
      if (me.state === 'walk') {
        if (order.hold) me.hold += STEP;
        const speed = order.hold ? RULE.holdSpeed : RULE.walkSpeed;
        moveBody(me, order.steer.x * speed * STEP, 0, world.openings, false);
        moveBody(me, 0, order.steer.y * speed * STEP, world.openings, false);
        if (me.hold > RULE.fillSeconds + RULE.fullKeepSeconds) {
          me.hold = 0;
          me.state = 'recover';
          me.left = RULE.recoverSeconds;
        } else if (!order.hold && me.hold > 0) release(me);
      } else {
        me.left -= STEP;
        // 小推不打断蓄力
        if (me.state === 'pushed' && order.hold && me.hold > 0) me.hold += STEP;
        if (me.state === 'dash') moveBody(me, me.dash.x * RULE.dashSpeed * STEP, me.dash.y * RULE.dashSpeed * STEP, world.openings, false);
        if (me.state === 'pushed') moveBody(me, me.dash.x * RULE.smallPushSpeed * STEP, me.dash.y * RULE.smallPushSpeed * STEP, world.openings, false);
        if (me.state === 'thrown') {
          const openingsBefore = world.openings.length;
          moveBody(me, me.dash.x * RULE.throwSpeed * STEP, me.dash.y * RULE.throwSpeed * STEP, world.openings, true);
          // 承诺的瞬间：身体在墙上留下新的洞
          if (world.openings.length > openingsBefore) momentTimes.push(world.time);
        }
        // 人在雪里连按：每秒 5 次
        const isDigging = plans[me.index] !== 'never' && !(silentSeat === me.index && world.time >= RULE.roundSeconds - 10);
        if (me.state === 'snow' && isDigging && world.time >= me.digAt) {
          me.left -= RULE.digPerPress;
          me.digAt = world.time + 0.2;
        }
        if (me.left <= 0) {
          if (me.state === 'thrown') { me.state = 'snow'; me.left = RULE.snowSeconds; }
          else if (me.state === 'dash') { me.state = 'recover'; me.left = RULE.recoverSeconds; }
          else { if (me.state === 'snow') { me.shield = RULE.shieldSeconds; me.dash = directionTo(me, { x: 640, y: 378 }); } me.state = 'walk'; }
        }
      }
      me.wasHeld = order.hold;
    }
    const [one, two] = players;
    if (distance(one, two) < RULE.hitDistance) {
      const strikes = players.map((me) => {
        const other = players[1 - me.index];
        return me.state === 'dash' && other.shield <= 0 && other.state !== 'thrown' && other.state !== 'snow';
      });
      const hit = (me, other, direction) => {
        other.dash = direction;
        if (me.power === 1) other.hold = 0;
        other.state = me.power === 1 ? 'thrown' : 'pushed';
        other.left = me.power === 1 ? RULE.throwSeconds : RULE.smallPushSeconds;
        if (me.power === 1) { throws[me.index] += 1; if (isInside(other)) throwsFromInside += 1; } else smallHits += 1;
      };
      const directions = players.map((me) => ({ ...me.dash }));
      const powers = players.map((me) => me.power);
      if (strikes[0] && strikes[1] && powers[0] === powers[1]) {
        hit(one, two, directions[0]);
        hit(two, one, directions[1]);
      } else {
        const striker = strikes[0] && (!strikes[1] || powers[0] > powers[1]) ? 0 : strikes[1] ? 1 : -1;
        if (striker !== -1) {
          hit(players[striker], players[1 - striker], directions[striker]);
          players[striker].state = 'recover';
          players[striker].left = 0.15;
        }
      }
    }
    const inside = players.map((me) => isInside(me) && me.state !== 'thrown');
    if (inside[0] !== inside[1]) {
      lastAlone = inside[0] ? 0 : 1;
      players[lastAlone].warm += STEP * (world.time >= RULE.roundSeconds - RULE.finalSeconds ? RULE.finalFactor : 1);
    }
  }
  return {
    winner: leader(), momentTimes, leaderBeforeEnd,
    info: { warm0: players[0].warm, warm1: players[1].warm, throws: throws[0] + throws[1], smallHits, openings: world.openings.length, throwsFromInside },
  };
}

const rows = [['act', 'act'], ['act', 'never'], ['act', 'answer'], ['act', 'quick'], ['act', 'stand'], ['never', 'never']];
for (const [a, b] of rows) console.log(describePair(`${a} v ${b}`, runPair(playRound, a, b, 200), 200));
console.log(countTurned(playRound, ['act', 'act'], 1000));
