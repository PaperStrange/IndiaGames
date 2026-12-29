// 用真实的 rules 与 bots 量三项缺陷 D1、D2、D3。用法（在 checkout 的最上层）：
// node docs/ggj-2027/practice-6-2026-12-29/reports/night-4-9/measure.mjs
// seed 固定，所以两次运行的输出相同。证据种类：agent 用 bot 的测量，automated demo QA。
//
// 定义：
//   D1 计入的 throw：这一步里某个玩家的 throws 增加了。被扔者“撞到之前”的位置取这一步开始时的 round。
//      new hole：被扔者这一次飞行发出过 'hole'。inside 到 outside：撞到之前在里面，飞行结束时在外面。
//      一局结束时还在飞的，按最后的位置与已经发出的事件计算。
//   D2 在每一步之后判断。两人之间有没有封闭的墙，用 moveOnFoot 问规则本身：直线走过去会不会被墙挡住。
//   D3 按键周期是 2/15 秒（每秒 7.5 次），按住半个周期。到停止时刻之后不再开始新的一次按下，
//      正在进行的一次照常松开，之后完全由 "Act" 决定。按键期间转向仍然听 "Act"，雪里不转向。
//      free：这一次按下发生时，玩家在这一步开始时已经不在雪里。
//      一次按下的结果跟着它的蓄力与冲撞走到底，即使停止按键之后才结束。
import assert from 'node:assert/strict';
import { createActBot, createAsideBot, createStillBot } from '../../../../../out-you-go/src/bots.js';
import { createRoundState, isWithinWalls, moveOnFoot } from '../../../../../out-you-go/src/rules.js';
import { TUNING } from '../../../../../out-you-go/src/tuning.js';
import { playRound, STEP_SECONDS } from '../../../../../out-you-go/tests/simulate.mjs';

const ROUND_COUNT = 1000;
const FIRST_SEED = 20000;
const PRESS_PERIOD_SECONDS = 2 / 15;
const TAIL_SECONDS = [0.3, 0.15];
const TOUCH_PIXELS = 2 * TUNING.player.radius;

const sum = (values) => values.reduce((total, value) => total + value, 0);
const percent = (count, total) => (total === 0 ? 'none' : `${((100 * count) / total).toFixed(1)}%`);
const highest = (values) => values.reduce((most, value) => Math.max(most, value), -Infinity);
function median(values) {
  const sorted = values.toSorted((one, other) => one - other);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// ---- D1 与 D2 ----

const isApartByWall = (first, second, openings) => moveOnFoot(first, second.x - first.x, second.y - first.y, openings, TUNING).isStopped;

function isSameSpot({ players, openings }) {
  const [first, second] = players;
  if (first.state === 'flying' || second.state === 'flying') return false;
  if (isWithinWalls(first, TUNING) === isWithinWalls(second, TUNING)) return false;
  return Math.hypot(first.x - second.x, first.y - second.y) < TOUCH_PIXELS && isApartByWall(first, second, openings);
}

function measureWalls(bots, start = createRoundState('duo', TUNING)) {
  let before = start;
  // 每个玩家正在进行的、计入成绩的一次飞行
  const flights = [null, null];
  const throws = [];
  let steps = 0;
  let spotSteps = 0;
  let begins = 0;
  let stretch = 0;
  let longest = 0;
  playRound(bots, {
    round: start,
    onStep: ({ round, events }) => {
      for (const [index, player] of round.players.entries()) {
        if (player.throws === before.players[index].throws) continue;
        const victim = 1 - index;
        const stood = before.players[victim];
        flights[victim] = { wasInside: isWithinWalls(stood, TUNING), madeHole: false, wentOut: false, isFinished: false };
        throws.push(flights[victim]);
      }
      for (const [index, flight] of flights.entries()) {
        if (flight === null) continue;
        const player = round.players[index];
        if (events.some(({ id, player: owner }) => id === 'hole' && owner === index)) flight.madeHole = true;
        flight.wentOut = flight.wasInside && !isWithinWalls(player, TUNING);
        flight.isFinished = player.state !== 'flying';
        if (flight.isFinished) flights[index] = null;
      }
      steps += 1;
      if (isSameSpot(round)) {
        spotSteps += 1;
        if (stretch === 0) begins += 1;
        stretch += 1;
        longest = Math.max(longest, stretch);
      } else {
        stretch = 0;
      }
      before = round;
    },
  });
  return { throws, steps, spotSteps, begins, longestSeconds: longest * STEP_SECONDS };
}

// ---- D3 ----

const isPressPhase = (seconds) => (seconds + 1e-6) % PRESS_PERIOD_SECONDS < PRESS_PERIOD_SECONDS / 2;

// 雪里与站起来之后 tailSeconds 内不停地按，其余照 base 决定。返回的 bot 只玩一局
function createMashingBot(base, tailSeconds) {
  let isMashing = false;
  let stopAtSeconds = null;
  let wasPressing = false;
  return (round, index) => {
    const decision = base(round, index);
    const { elapsedSeconds } = round;
    if (round.players[index].state === 'snow') {
      isMashing = true;
      stopAtSeconds = null;
      wasPressing = isPressPhase(elapsedSeconds);
      return { x: 0, y: 0, act: wasPressing };
    }
    if (!isMashing) return decision;
    stopAtSeconds ??= elapsedSeconds + tailSeconds;
    const isBeforeStop = elapsedSeconds < stopAtSeconds - 1e-6;
    const act = isPressPhase(elapsedSeconds) && (isBeforeStop || wasPressing);
    wasPressing = act;
    if (!isBeforeStop && !act) isMashing = false;
    return { ...decision, act };
  };
}

// 返回这一局里每一次在雪里的停留。每次按下是 { isFree, isRefused, gave, result }
function measureSnow(bots, seat, tailSeconds, start = createRoundState('duo', TUNING)) {
  let before = start;
  const stays = [];
  let stay = null;
  let freeUntilSeconds = null;
  let latest = null;
  let runUpPress = null;
  let dashPress = null;
  // 站起来时按键还按着，由雪里的那次按下带出的冲撞
  const carried = [];
  playRound(bots, {
    round: start,
    onStep: ({ round, events, inputs }) => {
      const stood = before.players[seat];
      const player = round.players[seat];
      const own = events.filter((event) => event.player === seat);
      const has = (...ids) => own.find(({ id }) => ids.includes(id));
      if (stood.state === 'snow' && stay === null) {
        stay = { presses: [], stoodUp: false };
        stays.push(stay);
        freeUntilSeconds = null;
      }
      if (inputs[seat].isPressed) {
        const isFree = stood.state !== 'snow';
        latest = { isFree, isRefused: has('refused') !== undefined, gave: null, result: null };
        const isInTail = freeUntilSeconds !== null && before.elapsedSeconds < freeUntilSeconds - 1e-6;
        if (isFree && isInTail) stays.at(-1).presses.push(latest);
      }
      if (has('runUp')) runUpPress = latest;
      const dash = has('dash', 'bigDash');
      if (dash && runUpPress !== null) {
        dashPress = runUpPress;
        dashPress.gave = dash.id === 'dash' ? 'short dash' : 'full dash';
        if (!dashPress.isFree) carried.push(dashPress);
        runUpPress = null;
      }
      const hit = has('push', 'throw');
      const miss = has('miss');
      const isHitByRival = events.some(({ id, player: owner }) => (id === 'push' || id === 'throw') && owner === 1 - seat);
      if (hit) {
        const press = dashPress ?? runUpPress;
        if (press !== null) press.result = hit.id;
      } else if (miss && dashPress !== null) {
        dashPress.result = `miss: ${miss.reason}`;
      } else if (isHitByRival && dashPress !== null) {
        dashPress.result = 'ended by the hit of the rival';
      }
      if (player.state !== 'dashing') dashPress = null;
      if (player.runUpSeconds === 0) runUpPress = null;
      if (has('standUp')) {
        stay.stoodUp = true;
        stay = null;
        freeUntilSeconds = round.elapsedSeconds + tailSeconds;
      }
      before = round;
    },
  });
  return { stays, carried };
}

const PRESS_KINDS = {
  'nothing: refused': (press) => press.gave === null && press.result === null && press.isRefused,
  'nothing: run-up ended without a dash': (press) => press.gave === null && press.result === null && !press.isRefused,
  'throw or push while still holding, no dash': (press) => press.gave === null && press.result !== null,
  'short dash': (press) => press.gave === 'short dash',
  'full dash': (press) => press.gave === 'full dash',
};

// ---- 在手工摆好的局面上检查每一项测量 ----

// players 里的每一项覆盖开局时的同一个玩家
function handRound(players, secondsLeft) {
  const round = createRoundState('duo', TUNING);
  return { ...round, secondsLeft, players: round.players.map((player, index) => ({ ...player, ...players[index] })) };
}

// 第一步松开一个蓄满的冲撞
const releaser = () => createStillBot();

function checkMeasures() {
  const { walls } = TUNING;
  const full = TUNING.runUp.fullSeconds;
  // 两人都在墙的下面，扔出去不经过任何墙
  const outside = handRound([{ x: 500, y: 550, runUpSeconds: full }, { x: 540, y: 550 }], 1);
  const [low] = measureWalls([releaser(), createStillBot()], outside).throws;
  assert.deepEqual(low, { wasInside: false, madeHole: false, wentOut: false, isFinished: true });
  // 两人都在里面，向右扔过没有开口的右墙上部
  const inside = handRound([{ x: 740, y: 320, runUpSeconds: full }, { x: 780, y: 320 }], 1);
  const { throws } = measureWalls([releaser(), createStillBot()], inside);
  assert.deepEqual(throws, [{ wasInside: true, madeHole: true, wentOut: true, isFinished: true }]);

  const overTop = handRound([{ x: 640, y: walls.top - 18 }, { x: 640, y: walls.top + 17 }], 1);
  const spot = measureWalls([createStillBot(), createStillBot()], overTop);
  assert.deepEqual([spot.spotSteps, spot.steps, spot.begins], [60, 60, 1]);
  assert.ok(Math.abs(spot.longestSeconds - 1) < 1e-9);
  // 左边开口处的两人之间没有墙
  const atDoorway = handRound([{ x: walls.left - 10, y: 302 }, { x: walls.left + 15, y: 302 }], 1);
  assert.equal(measureWalls([createStillBot(), createStillBot()], atDoorway).spotSteps, 0);

  // 雪里按键：第 0、8、16、24、32、40 步挖雪，第 44 步结束时站起来。停止时刻是 62/60 或 53/60 秒，
  // 所以 free 之后的按下在第 48、56 步，或者只在第 48 步。第一次是打空的短冲撞，第二次正在冲撞，被拒绝
  const snowed = () => handRound([{ x: 200, y: 560, state: 'snow', stateSecondsLeft: TUNING.snow.seconds }, { x: 1100, y: 560 }], 2);
  const short = { isFree: true, isRefused: false, gave: 'short dash', result: 'miss: small' };
  const refused = { isFree: true, isRefused: true, gave: null, result: null };
  for (const [tailSeconds, expected] of [
    [0.3, [short, refused]],
    [0.15, [short]],
  ]) {
    const { stays, carried } = measureSnow([createMashingBot(createStillBot(), tailSeconds), createStillBot()], 0, tailSeconds, snowed());
    assert.deepEqual(stays, [{ presses: expected, stoodUp: true }]);
    assert.deepEqual(carried, []);
  }
}

// ---- 1000 局 ----

const seeds = Array.from({ length: ROUND_COUNT }, (unused, index) => FIRST_SEED + index);

// 一行：全部局合起来的值，每一局的中位数，每一局的最大值
const row = (name, all, perRound, format) => console.log(`${name} | all rounds ${all} | median of a round ${format(median(perRound))} | highest of a round ${format(highest(perRound))}`);
const asPercent = (value) => `${(100 * value).toFixed(1)}%`;
const asCount = (value) => String(value);
const asSeconds = (value) => `${value.toFixed(3)} s`;

function reportWalls(name, createBot) {
  const rounds = seeds.map((seed) => measureWalls([createBot(seed), createBot(seed)]));
  console.log(`\n${ROUND_COUNT} rounds, "${name}" against "${name}", seeds ${FIRST_SEED} to ${FIRST_SEED + ROUND_COUNT - 1}`);
  const throws = rounds.flatMap((round) => round.throws);
  const withThrows = rounds.filter((round) => round.throws.length > 0);
  console.log(`D1 counted throws ${throws.length}; rounds without one ${ROUND_COUNT - withThrows.length}; still flying at the end of a round ${throws.filter((flight) => !flight.isFinished).length}`);
  for (const [label, key, isTrue] of [
    ['D1 thrown one stood outside before the hit', 'wasInside', false],
    ['D1 throw led to a new hole', 'madeHole', true],
    ['D1 throw moved the thrown one from inside to outside', 'wentOut', true],
  ]) {
    const countOf = (list) => list.filter((flight) => flight[key] === isTrue).length;
    row(label, `${percent(countOf(throws), throws.length)} (${countOf(throws)})`, withThrows.map((round) => countOf(round.throws) / round.throws.length), asPercent);
  }
  const spotSteps = sum(rounds.map((round) => round.spotSteps));
  const steps = sum(rounds.map((round) => round.steps));
  row('D2 share of the seconds of a round', percent(spotSteps, steps), rounds.map((round) => round.spotSteps / round.steps), asPercent);
  const begins = rounds.map((round) => round.begins);
  row('D2 times it begins', `${sum(begins)} (${(sum(begins) / ROUND_COUNT).toFixed(2)} a round)`, begins, asCount);
  const longest = rounds.map((round) => round.longestSeconds);
  row('D2 longest stretch', asSeconds(highest(longest)), longest, asSeconds);
  console.log(`D2 rounds in which it happens ${percent(begins.filter((count) => count > 0).length, ROUND_COUNT)}`);
}

function reportSnow(tailSeconds) {
  const rounds = seeds.map((seed, index) => {
    const seat = index % 2;
    const bots = [createActBot(seed), createActBot(seed)];
    bots[seat] = createMashingBot(bots[seat], tailSeconds);
    return measureSnow(bots, seat, tailSeconds);
  });
  const stays = rounds.flatMap((round) => round.stays);
  const freed = stays.filter((stay) => stay.stoodUp);
  const presses = freed.flatMap((stay) => stay.presses);
  console.log(`\n${ROUND_COUNT} rounds, pressing player (stops ${tailSeconds} s after getting up) against "Act", seat changes each round`);
  console.log(`D3 stays in the snow ${stays.length}; got up ${freed.length}; round ended in the snow ${stays.length - freed.length}`);
  const perStay = freed.map((stay) => stay.presses.length);
  console.log(`D3 presses after being free, a stay | mean ${(presses.length / freed.length).toFixed(2)} | median ${median(perStay)} | highest ${highest(perStay)}`);
  const perRound = (countOf) => rounds.map((round) => countOf(round.stays.filter((stay) => stay.stoodUp).flatMap((stay) => stay.presses)));
  const line = (label, isKind) => {
    const count = presses.filter(isKind).length;
    row(label, `${percent(count, presses.length)} (${count})`, perRound((list) => list.filter(isKind).length), asCount);
  };
  row('D3 presses after being free', String(presses.length), perRound((list) => list.length), asCount);
  for (const [kind, isKind] of Object.entries(PRESS_KINDS)) line(`D3 press gave ${kind}`, isKind);
  const results = [...new Set(presses.map((press) => press.result))].filter((result) => result !== null).toSorted();
  for (const result of results) line(`D3 result of a press: ${result}`, (press) => press.result === result);
  const unfinished = presses.filter((press) => press.gave !== null && press.result === null).length;
  console.log(`D3 dashes from these presses with no result when the round or the dash ended: ${unfinished}`);
  const carried = rounds.flatMap((round) => round.carried);
  console.log(`D3 dashes from a press made in the snow and still held on getting up (outside the presses above): ${carried.length}, ${(carried.length / freed.length).toFixed(2)} a stay`);
  for (const [result, list] of Object.entries(Object.groupBy(carried, (press) => `${press.gave}, ${press.result ?? 'no result'}`)).toSorted()) {
    console.log(`D3 such a dash: ${result} ${percent(list.length, carried.length)} (${list.length})`);
  }
}

checkMeasures();
console.log('Checks on hand-built positions: passed');
reportWalls('Act', createActBot);
reportWalls('Aside', createAsideBot);
for (const tailSeconds of TAIL_SECONDS) reportSnow(tailSeconds);
