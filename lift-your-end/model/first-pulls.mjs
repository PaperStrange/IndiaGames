// 第一次被搭档拖动：两种做法的表格。node lift-your-end/model/first-pulls.mjs [坐下来的次数]
// before 是 0.1.0，closedLane 是第一局开头关着的车道，pullArrow 是玻璃上的箭头，both 是两种一起。
// 每一次坐下来是连续的五局，次序与让出的玻璃来自 src/sitting.js，已经被拖动过的次数带到下一局。
// src/rules.js 有了 closedLane 之后，这里直接使用它；在那之前由 stepClosed 做同样的事。
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';
import { createWorkerBot, PEOPLE, STEP_SECONDS } from '../src/bots.js';
import { bestPlanFor } from '../src/partner.js';
import { createRoundState, nextRandom, NO_INPUT, paneCrossesVehicle, step } from '../src/rules.js';
import { afterRound, createSitting, panesGivenIn, roundNameAt } from '../src/sitting.js';
import { mergeValues, ROUNDS, TUNING } from '../src/tuning.js';
import { AFTER } from './truck-values.mjs';

const SEED = 20261230;
const ROUNDS_A_SITTING = 5;
const PAIRS = ['strangers', 'clumsyStrangers'];

// 与 src/tuning.js 的 TUNING.closedLane 相同
const CLOSED_LANE = TUNING.closedLane ?? { fieldRight: 575, pullDistance: 60, longestSeconds: 20 };
const isBuilt = TUNING.closedLane !== undefined;

// 被拖动而吃惊的人，全部是假设的数值。
//   surpriseSeconds   第一次被拖动之后，这么久不按自己的打算走
//   keptPerPull       每遇到过一次，下一次的时间乘以这个数
//   pushBackShare     这段时间里朝相反方向走的比例，其余的人站住、松开全部的键
//   arrowFactor       看见箭头的人，吃惊的时间乘以这个数
//   feltSpeed         自己这一端沿着玻璃的速度与自己的按键相差这么多（全速的比例），才算被拖动
//   calmSeconds       上一次拖动结束这么久之后，新的拖动才算另一次
const SURPRISE = { surpriseSeconds: 0.8, keptPerPull: 0.7, pushBackShare: 0.5, arrowFactor: 0.6, feltSpeed: 0.35, calmSeconds: 0.5 };
// 关着的车道旁边，一个人读完那一句话并开始拖动所用的时间，假设的数值
const READING_SECONDS = [2, 6];
// 一辆车在这么多秒之内会碰到玻璃或人，才算它能够打碎玻璃
const DANGER_SECONDS = 2;

const WAYS = {
  before: { closes: false, arrow: false },
  closedLane: { closes: true, arrow: false },
  pullArrow: { closes: false, arrow: true },
  both: { closes: true, arrow: true },
};

function createDice(seed) {
  let current = seed >>> 0;
  return () => {
    const { value, seed: next } = nextRandom(current);
    current = next;
    return value;
  };
}

// 一辆车此刻压着玻璃，或者 DANGER_SECONDS 之内会开到玻璃经过的那一段路面
function isInDanger(round) {
  const { workers, tuning } = round;
  const [left, right] = workers.map(({ x }) => x).toSorted((one, two) => one - two);
  const { radius } = tuning.worker;
  const low = Math.min(...workers.map(({ y }) => y)) - radius;
  const high = Math.max(...workers.map(({ y }) => y)) + radius;
  return round.vehicles.some((vehicle) => {
    const { width, length, speed } = tuning.vehicles[vehicle.kind];
    const { center } = round.lanes[vehicle.lane];
    if (right + radius <= center - width / 2 || left - radius >= center + width / 2) return false;
    if (paneCrossesVehicle(workers, vehicle, round)) return true;
    const front = vehicle.y + (vehicle.heading * length) / 2;
    const rear = vehicle.y - (vehicle.heading * length) / 2;
    const distance = vehicle.heading > 0 ? low - front : front - high;
    const isPast = vehicle.heading > 0 ? rear > high : rear < low;
    return !isPast && distance / speed < DANGER_SECONDS;
  });
}

// 沿着玻璃，指向玩家 2：玻璃的速度，与玩家 player 自己要求的速度，都是全速的比例
function speedsAlong(round, inputs, player) {
  const { along, velocityX, velocityY } = round.pose;
  const { x, y } = inputs[player];
  const size = Math.max(1, Math.hypot(x, y));
  return { pane: (velocityX * along.x + velocityY * along.y) / round.tuning.worker.walkSpeed, own: (x * along.x + y * along.y) / size };
}

// 把 decide 换成会吃惊的人。memory.pulls 是这个人至今被拖动过的次数，在一次坐下来里一直保留
function createSurprisedPerson({ player, memory, seed, scale, kept, hasArrow }) {
  const draw = createDice(seed);
  let calmSecondsLeft = 0;
  let surprisedSecondsLeft = 0;
  let waitSecondsLeft = 0;
  let pushes = 0;
  return (round, wanted, lastInputs, person, notePull) => {
    if (round.phase !== 'carry') {
      surprisedSecondsLeft = 0;
      waitSecondsLeft = 0;
      return NO_INPUT;
    }
    const { pane, own } = speedsAlong(round, lastInputs, player);
    // 自己往前走而搭档站着时，玻璃是一半的速度，这不是被拖动：只算比自己的按键更快，或者方向相反的移动
    const pulledBy = own === 0 ? pane : (pane - own) * (Math.sign(pane) === -Math.sign(own) ? 1 : 0);
    const isPulled = Math.abs(pulledBy) > SURPRISE.feltSpeed;
    if (isPulled && calmSecondsLeft <= 0) {
      const seconds = scale * SURPRISE.surpriseSeconds * kept ** memory.pulls * (hasArrow ? SURPRISE.arrowFactor : 1);
      memory.pulls += 1;
      notePull(player);
      waitSecondsLeft = person.reactionSeconds;
      surprisedSecondsLeft = seconds;
      pushes = draw() < SURPRISE.pushBackShare ? -Math.sign(pulledBy) : 0;
    }
    calmSecondsLeft = isPulled ? SURPRISE.calmSeconds : calmSecondsLeft - STEP_SECONDS;
    if (waitSecondsLeft > 0) {
      waitSecondsLeft -= STEP_SECONDS;
      return wanted;
    }
    if (surprisedSecondsLeft <= 0) return wanted;
    surprisedSecondsLeft -= STEP_SECONDS;
    const { along } = round.pose;
    const toKey = (value) => (Math.abs(value) < 0.4 ? 0 : Math.sign(value));
    return { x: toKey(along.x * pushes), y: toKey(along.y * pushes), lift: false };
  };
}

// 玩家 2 先拖，然后是玩家 1。两个人都拖过之后返回 -1
const pullerOf = (pulledDistances) => [1, 0].find((player) => pulledDistances[player] < CLOSED_LANE.pullDistance) ?? -1;

// 关着车道的时候每个人的打算：轮到自己之后读完那一句话，朝离开搭档的方向走，那一边没有地方的时候换一边
function createPuller(player, draw) {
  const [low, high] = READING_SECONDS;
  let readingSecondsLeft = low + (high - low) * draw();
  let direction = player === 0 ? -1 : 1;
  return ({ round, pulledDistances }) => {
    if (pullerOf(pulledDistances) !== player) return NO_INPUT;
    readingSecondsLeft -= STEP_SECONDS;
    if (readingSecondsLeft > 0) return NO_INPUT;
    const room = direction < 0 ? round.workers[0].x : CLOSED_LANE.fieldRight - round.workers[1].x;
    if (room < 24) direction = -direction;
    return { x: direction, y: 0, lift: false };
  };
}

// 车道关着的一步：第一条车道没有车，时钟停着，场地到第一座岛为止，玻璃不会滑落。
// 轮到的人沿着玻璃走、搭档没有朝同一个方向走的时候，玻璃移动的距离记在他的名下
function stepClosed(state, inputs) {
  const { round, closedSeconds, pulledDistances } = state;
  const closedTuning = mergeValues(round.tuning, { field: { right: CLOSED_LANE.fieldRight }, lift: { slideSeconds: Infinity, creakSeconds: Infinity } });
  const lanes = round.lanes.map((lane, index) => (index === 0 ? { ...lane, nextVehicleSeconds: Infinity } : lane));
  const result = step({ ...round, tuning: closedTuning, lanes }, inputs, STEP_SECONDS).round;
  const pulled = pulledDistances.map((distance, player) => {
    if (pullerOf(pulledDistances) !== player) return distance;
    const { pane, own } = speedsAlong(result, inputs, player);
    const partner = speedsAlong(result, inputs, 1 - player).own;
    const pulls = own * pane > 0 && partner * pane <= 0;
    return distance + (pulls ? Math.abs(pane) * round.tuning.worker.walkSpeed * STEP_SECONDS : 0);
  });
  const seconds = closedSeconds + STEP_SECONDS;
  const isOpen = pullerOf(pulled) === -1 || seconds >= CLOSED_LANE.longestSeconds;
  const lanesAfter = result.lanes.map((lane, index) => (index === 0 ? { ...lane, nextVehicleSeconds: round.lanes[0].nextVehicleSeconds } : lane));
  return {
    round: { ...result, tuning: round.tuning, lanes: lanesAfter, secondsLeft: round.secondsLeft, elapsedSeconds: round.elapsedSeconds },
    closedSeconds: seconds,
    pulledDistances: pulled,
    isOpen,
  };
}

// src/rules.js 自己带有 closedLane 时使用它，数值从 round.closedLane 读出
function stepBuilt(state, inputs) {
  const { round } = step(state.round, inputs, STEP_SECONDS);
  const { pulledDistances } = round.closedLane ?? { pulledDistances: state.pulledDistances };
  return { round, closedSeconds: state.closedSeconds + STEP_SECONDS, pulledDistances, isOpen: round.closedLane === null };
}

function playRound({ roundName, people, seed, panesGiven, way, scale, kept, memories, closes }) {
  const person = PEOPLE[people];
  const plan = bestPlanFor(roundName);
  const delaySteps = Math.round(person.reactionSeconds / STEP_SECONDS);
  const bots = [0, 1].map((player) => createWorkerBot({ plan, player, seed: seed * 7 + player * 104729, person }));
  const reactions = [0, 1].map((player) => createSurprisedPerson({ player, memory: memories[player], seed: seed * 11 + player * 7907, scale, kept, hasArrow: WAYS[way].arrow }));
  const draw = createDice(seed * 17 + 3);
  const pullers = [0, 1].map((player) => createPuller(player, draw));
  let closed = closes
    ? { round: isBuilt ? createRoundState(roundName, seed, [], panesGiven, true) : createRoundState(roundName, seed, [], panesGiven), closedSeconds: 0, pulledDistances: [0, 0], isOpen: false }
    : null;
  let round = closed?.round ?? createRoundState(roundName, seed, [], panesGiven);
  let past = [round];
  let inputs = [NO_INPUT, NO_INPUT];
  const report = { pulls: [], earlySmashes: 0, closedSeconds: 0 };
  while (!round.finished) {
    const isClosed = closed !== null && !closed.isOpen;
    const seen = past.length > delaySteps ? past[past.length - 1 - delaySteps] : past[0];
    const notePull = (player) => report.pulls.push({ player, isInDanger: isInDanger(round) });
    const wanted = isClosed ? pullers.map((decide) => decide(closed)) : bots.map((decide) => decide(seen, round));
    inputs = reactions.map((react, player) => react(round, wanted[player], inputs, person, notePull));
    if (isClosed) {
      closed = isBuilt ? stepBuilt(closed, inputs) : stepClosed(closed, inputs);
      round = closed.round;
      if (closed.isOpen) {
        report.closedSeconds = closed.closedSeconds;
        past = [];
      }
    } else {
      const result = step(round, inputs, STEP_SECONDS);
      round = result.round;
      if (round.tuning.roundSeconds - round.secondsLeft <= 15) report.earlySmashes += result.events.filter(({ type }) => type === 'smash').length;
    }
    past.push(round);
    if (past.length > 60) past.shift();
  }
  return { round, report };
}

function playSittings({ way, people, scale, kept, sittings }) {
  const total = { wins: Array(ROUNDS_A_SITTING).fill(0), openingPulls: 0, dangerousPulls: 0, earlySmashes: 0, closedSeconds: [] };
  for (let number = 0; number < sittings; number += 1) {
    let sitting = createSitting();
    const memories = [{ pulls: 0 }, { pulls: 0 }];
    for (let index = 0; index < ROUNDS_A_SITTING; index += 1) {
      const isFirst = index === 0;
      const { round, report } = playRound({
        roundName: roundNameAt(index),
        people,
        seed: SEED + number * 7919 + index * 1299709,
        panesGiven: panesGivenIn(sitting),
        way,
        scale,
        kept,
        memories,
        closes: isFirst && WAYS[way].closes,
      });
      sitting = afterRound(sitting, { won: round.won, delivered: round.delivered, learned: [[], []] });
      total.wins[index] += round.won ? 1 : 0;
      if (!isFirst) continue;
      // 每个人第一次被拖动
      const openingPulls = [0, 1].map((player) => report.pulls.find((pull) => pull.player === player)).filter((pull) => pull !== undefined);
      total.openingPulls += openingPulls.length;
      total.dangerousPulls += openingPulls.filter((pull) => pull.isInDanger).length;
      total.earlySmashes += report.earlySmashes;
      total.closedSeconds.push(report.closedSeconds);
    }
  }
  return total;
}

function printTable(cells, totals, sittings) {
  console.log(`Command: \`node lift-your-end/model/first-pulls.mjs ${sittings}\`, seed ${SEED}, ${sittings} sittings of ${ROUNDS_A_SITTING} rounds a row.\n`);
  console.log('| Surprise | Pair | Way | First round won | Opening pulls while a vehicle could break the glass | Smashes in the first 15 s | Won of the opening five | Round 1 to round 5 | Closed lane: half open by, nine tenths by (s) |');
  console.log('|---|---|---|---|---|---|---|---|---|');
  cells.forEach(({ way, people, scale, kept }, index) => {
    const { wins, openingPulls, dangerousPulls, earlySmashes, closedSeconds } = totals[index];
    const share = (count, of) => `${((100 * count) / of).toFixed(0)}%`;
    const inOrder = closedSeconds.toSorted((one, two) => one - two);
    const at = (part) => inOrder[Math.floor(inOrder.length * part)].toFixed(1);
    const row = [
      scale === 0 ? 'none' : `${(scale * SURPRISE.surpriseSeconds).toFixed(1)} s, times ${kept} a pull`,
      people,
      way,
      share(wins[0], sittings),
      share(dangerousPulls, openingPulls),
      (earlySmashes / sittings).toFixed(2),
      (wins.reduce((sum, count) => sum + count, 0) / sittings).toFixed(2),
      wins.map((count) => share(count, sittings)).join(', '),
      WAYS[way].closes ? `${at(0.5)}, ${at(0.9)}` : 'none',
    ];
    console.log(`| ${row.join(' | ')} |`);
  });
}

if (isMainThread) {
  const sittings = Number(process.argv[2] ?? 600);
  // 假设的数值、它的一半与两倍、忘得更慢的人、从不吃惊的人
  const { keptPerPull } = SURPRISE;
  const people = [{ scale: 1, kept: keptPerPull }, { scale: 0.5, kept: keptPerPull }, { scale: 2, kept: keptPerPull }, { scale: 1, kept: 0.85 }, { scale: 0, kept: keptPerPull }];
  const cells = people.flatMap((values) => PAIRS.flatMap((pair) => Object.keys(WAYS).filter((way) => values.scale > 0 || !WAYS[way].arrow).map((way) => ({ ...values, way, people: pair, sittings }))));
  const totals = [];
  let nextCell = 0;
  let done = 0;
  for (let count = 0; count < Math.min(availableParallelism(), cells.length); count += 1) {
    const worker = new Worker(new URL(import.meta.url));
    const giveCell = () => {
      worker.postMessage(nextCell < cells.length ? { index: nextCell, cell: cells[nextCell] } : null);
      nextCell += 1;
    };
    worker.on('message', ({ index, total }) => {
      totals[index] = total;
      done += 1;
      giveCell();
      if (done === cells.length) printTable(cells, totals, sittings);
    });
    giveCell();
  }
} else {
  ROUNDS.truckStreet = AFTER;
  parentPort.on('message', (job) => {
    if (job === null) parentPort.close();
    else parentPort.postMessage({ index: job.index, total: playSittings(job.cell) });
  });
}
