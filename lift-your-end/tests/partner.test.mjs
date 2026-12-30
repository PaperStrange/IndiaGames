import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPartner, createPracticePartner } from '../src/partner.js';
import { createRoundState, NO_INPUT, step } from '../src/rules.js';
import { mergeValues } from '../src/tuning.js';
import { playMany } from '../model/play.js';

const STEP_SECONDS = 1 / 60;
const FORWARD = { ...NO_INPUT, x: 1 };
const LIFT = { ...NO_INPUT, lift: true };

// 玩家 1 一直按着 input，返回经过 seconds 秒的全部 { round, decision }
function playWith(input, seconds) {
  const partner = createPartner({ roundName: 'plainStreet', seed: 5 });
  let round = createRoundState('plainStreet', 5);
  const moments = [];
  for (let count = 0; count < seconds / STEP_SECONDS; count += 1) {
    const decision = partner(round);
    moments.push({ round, decision });
    round = step(round, [input, decision], STEP_SECONDS).round;
  }
  return moments;
}

const REACTION_STEPS = 18;

// 普通地玩的人，玩家 1：只看 0.3 秒之前的画面上的位置。turnKey 是转玻璃的键（-1 是 W，1 是 S）。
// goesFirst 的人自己先走过小车道，另一种人保持玻璃竖着，看见搭档走过了小车道才跟过去
function createPlainPerson({ turnKey, goesFirst }) {
  const past = [];
  return (now) => {
    past.push(now);
    if (past.length > REACTION_STEPS + 1) past.shift();
    const seen = past[0];
    if (now.phase !== 'carry' || seen.phase !== 'carry' || seen.direction !== now.direction) return NO_INPUT;
    const { tuning, direction } = now;
    const { radius, walkSpeed } = tuning.worker;
    const forward = (x) => (direction > 0 ? x : tuning.view.width - x);
    const me = { x: forward(now.workers[0].x), y: now.workers[0].y };
    const other = { x: forward(seen.workers[1].x), y: seen.workers[1].y };
    const ordered = direction > 0 ? now.lanes : [...now.lanes].reverse();
    const lanes = ordered.map((lane) => {
      const shape = tuning.vehicles[lane.kind];
      const reach = shape.width / 2 + radius;
      const center = forward(lane.center);
      return { kind: lane.kind, index: now.lanes.indexOf(lane), shape, center, enterX: center - reach, leaveX: center + reach };
    });
    // 车头到达与车尾离开 [top, bottom] 这一段路面还要多少秒
    const timesOf = ({ index, shape }, top, bottom) =>
      seen.vehicles.filter(({ lane }) => lane === index).map(({ y, heading }) => {
        const [near, far] = heading > 0 ? [top - y, bottom - y] : [y - bottom, y - top];
        const seenSeconds = REACTION_STEPS * STEP_SECONDS;
        return { arrival: (near - shape.length / 2) / shape.speed - seenSeconds, departure: (far + shape.length / 2) / shape.speed - seenSeconds };
      });
    const canCross = (lane, backX, top, bottom) => {
      const enterSeconds = Math.max(0, lane.enterX - me.x) / walkSpeed;
      const leaveSeconds = (lane.leaveX - backX) / walkSpeed + 0.15;
      return timesOf(lane, top - radius, bottom + radius).every(({ arrival, departure }) => departure < enterSeconds || arrival > leaveSeconds);
    };
    const top = Math.min(me.y, other.y);
    const bottom = Math.max(me.y, other.y);
    const seesCar = lanes.some((lane) => {
      const isUnder = Math.min(me.x, other.x) < lane.center + lane.shape.width / 2 && Math.max(me.x, other.x) > lane.center - lane.shape.width / 2;
      return lane.kind === 'car' && isUnder && timesOf(lane, top, bottom).some(({ arrival, departure }) => arrival < 0.7 && departure > -0.1);
    });
    const press = (x, y) => ({ x: x * direction, y, lift: seen.workers[1].lifting || seesCar });
    const toward = (from, to) => (Math.abs(to - from) < 12 ? 0 : Math.sign(to - from));

    const isUpright = Math.abs(me.x - other.x) < 60;
    const inside = lanes.find(({ enterX, leaveX }) => me.x > enterX && me.x < leaveX);
    if (inside !== undefined) return press(1, goesFirst && inside.kind === 'car' && !isUpright ? toward(me.y, other.y) : 0);
    const zone = lanes.filter(({ leaveX }) => me.x >= leaveX).length;
    if (zone === lanes.length) return press(1, 0);
    const lane = lanes[zone];
    const kerbX = zone === 0 ? lane.enterX - 14 : (lanes[zone - 1].leaveX + lane.enterX) / 2;
    const isOtherAcross = other.x > lane.center;
    if (lane.kind === 'car' && isOtherAcross) return canCross(lane, me.x, me.y, me.y) ? press(1, toward(me.y, other.y + turnKey * tuning.pane.length)) : press(0, 0);
    if (lane.kind === 'car' && goesFirst) return press(canCross(lane, me.x, me.y, me.y) ? 1 : 0, 0);
    if (!isUpright) return zone === 0 ? press(0, turnKey) : press(toward(me.x, kerbX), 0);
    return press(canCross(lane, Math.min(me.x, other.x), top, bottom) ? 1 : toward(me.x, kerbX), 0);
  };
}

// 打完一局卡车街，truckGap 是卡车之间的秒数
function playTruckStreet({ seed, habits, truckGap }) {
  const start = createRoundState('truckStreet', seed);
  let round = { ...start, tuning: mergeValues(start.tuning, { traffic: { truck: { gapSeconds: truckGap } } }) };
  const person = createPlainPerson(habits);
  const partner = createPartner({ roundName: 'truckStreet', seed });
  while (!round.finished) round = step(round, [person(round), partner(round)], STEP_SECONDS).round;
  return round;
}

test('a person who plays plainly gets a pane across Truck Street beside the partner', () => {
  const seeds = Array.from({ length: 20 }, (unused, index) => index + 1);
  for (const truckGap of [[2.2, 2.5], [2.4, 2.8]]) {
    for (const turnKey of [-1, 1]) {
      for (const goesFirst of [true, false]) {
        const crossed = seeds.filter((seed) => playTruckStreet({ seed, habits: { turnKey, goesFirst }, truckGap }).delivered > 0).length;
        assert.ok(crossed >= 14, `${turnKey < 0 ? 'W' : 'S'}, ${goesFirst ? 'goes first' : 'stays turned'}, trucks ${truckGap}: ${crossed} of 20`);
      }
    }
  }
});

test('the partner helps to turn the glass to the side that the person chose', () => {
  for (const turnKey of [-1, 1]) {
    const partner = createPartner({ roundName: 'truckStreet', seed: 5 });
    let round = createRoundState('truckStreet', 5);
    for (let count = 0; count < 1.5 / STEP_SECONDS; count += 1) round = step(round, [{ ...NO_INPUT, y: turnKey }, partner(round)], STEP_SECONDS).round;
    const [person, other] = round.workers;
    assert.ok((person.y - other.y) * turnKey > 200, `turned ${person.y - other.y}`);
  }
});

test('the partner waits at the kerb until the person walks forward', () => {
  assert.ok(playWith(NO_INPUT, 5).every(({ decision }) => decision.x <= 0));
  assert.ok(playWith(FORWARD, 3).some(({ decision }) => decision.x > 0));
});

test('the partner lifts with the person, after the time a person needs to see it', () => {
  const lifts = playWith(LIFT, 1).map(({ decision }) => decision.lift);
  assert.equal(lifts[0], false);
  assert.ok(lifts.some((lift) => lift));
});

test('on the title the partner repeats the keys of the person', () => {
  const partner = createPracticePartner();
  const heard = Array.from({ length: 40 }, (unused, count) => partner(count === 0 ? FORWARD : NO_INPUT));
  assert.equal(heard.filter((input) => input === FORWARD).length, 1);
  assert.notEqual(heard[0], FORWARD);
});

test('a person who leads wins most rounds of each street with the partner', () => {
  for (const roundName of ['plainStreet', 'rushHour', 'truckStreet']) {
    const { wins } = playMany({ roundName, plan: 'withPartner', people: 'practised', rounds: 40, seed: 1 });
    assert.ok(wins >= 24, `${roundName}: ${wins} of 40`);
  }
});
