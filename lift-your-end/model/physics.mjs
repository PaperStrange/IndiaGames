// 检查搬运的物理：node lift-your-end/model/physics.mjs [局数]
import { createRandomBot, STEP_SECONDS } from '../src/bots.js';
import { createRoundState, step } from '../src/rules.js';
import { ROUND_ORDER, TUNING } from '../src/tuning.js';
import { countOverlaps } from './play.js';

const SEED = 4071;
const rounds = Number(process.argv[2] ?? 1000);
const found = { carryJump: 0, smashedJump: 0, overlaps: 0, lengthError: 0, outside: 0, newPaneJumps: 0, steps: 0, unevenRepeats: 0 };

function distanceBetween(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function compareStep(before, after, events) {
  found.steps += 1;
  found.overlaps += countOverlaps(after);
  const { field, worker, pane } = after.tuning;
  const isOutside = ({ x, y }) => x < field.left + worker.radius - 1e-6 || x > field.right - worker.radius + 1e-6 || y < field.top + worker.radius - 1e-6 || y > field.bottom - worker.radius + 1e-6;
  found.outside += after.workers.filter(isOutside).length;
  if (after.phase === 'carry') found.lengthError = Math.max(found.lengthError, Math.abs(distanceBetween(...after.workers) - pane.length));
  if (before.phase === 'smashed' && events.some((event) => event.type === 'newPane')) {
    found.newPaneJumps += 1;
    return;
  }
  const jump = Math.max(...after.workers.map((moved, player) => distanceBetween(moved, before.workers[player])));
  const key = before.phase === 'smashed' ? 'smashedJump' : 'carryJump';
  found[key] = Math.max(found[key], jump);
}

function playRandomRound(roundName, seed) {
  const bots = [createRandomBot(seed + 1), createRandomBot(seed + 2)];
  let round = createRoundState(roundName, seed);
  while (!round.finished) {
    const result = step(round, bots.map((decide) => decide()), STEP_SECONDS);
    compareStep(round, result.round, result.events);
    round = result.round;
  }
  return JSON.stringify(round);
}

// 两人沿着玻璃对拉，以及往相反的方向横着走：站在没有车的路边，逐步量移动
function measureTug(inputs, seconds) {
  let round = createRoundState('plainStreet', SEED);
  const pose = { ...round.pose, x: 157, y: 470, along: { x: 0, y: 1 } };
  round = { ...round, pose };
  let largest = 0;
  let turns = 0;
  let lastStep = { x: 0, y: 0 };
  for (let count = 0; count < seconds * 60; count += 1) {
    const before = round.workers[0];
    round = step(round, inputs, STEP_SECONDS).round;
    if (count === 0) continue;
    const moved = { x: round.workers[0].x - before.x, y: round.workers[0].y - before.y };
    largest = Math.max(largest, Math.hypot(moved.x, moved.y));
    if (moved.x * lastStep.x + moved.y * lastStep.y < -1e-9) turns += 1;
    lastStep = moved;
  }
  return { largest, turns, smashed: round.smashed };
}

for (let count = 0; count < rounds; count += 1) {
  const roundName = ROUND_ORDER[count % ROUND_ORDER.length];
  const first = playRandomRound(roundName, SEED + count * 31);
  if (count % 50 === 0 && first !== playRandomRound(roundName, SEED + count * 31)) found.unevenRepeats += 1;
}
const apart = measureTug([{ x: 0, y: -1, lift: false }, { x: 0, y: 1, lift: false }], 5);
const slanted = measureTug([{ x: -1, y: -1, lift: false }, { x: 1, y: 1, lift: false }], 5);

console.log(`Command: \`node lift-your-end/model/physics.mjs ${rounds}\`, seed ${SEED}, random keys for both players, the three streets in turn.\n`);
console.log('| Measure | Value |');
console.log('|---|---|');
console.log(`| Steps of 1/60 s | ${found.steps} |`);
console.log(`| Largest move of a worker in one step while carrying (px); a walk at full speed is ${(TUNING.worker.walkSpeed / 60).toFixed(2)} | ${found.carryJump.toFixed(3)} |`);
console.log(`| Largest move in one step while a knocked worker slides to the kerb (px) | ${found.smashedJump.toFixed(3)} |`);
console.log(`| New pane after a smash, both workers placed at the glass shop (named event, outside the two rows above) | ${found.newPaneJumps} |`);
console.log(`| Overlaps of a worker with a car or truck | ${found.overlaps} |`);
console.log(`| Workers outside the field | ${found.outside} |`);
console.log(`| Largest difference between the distance of the workers and the length of the pane (px) | ${found.lengthError.toExponential(1)} |`);
console.log(`| Both pull straight apart for 5 s: largest move in one step (px), changes of direction | ${apart.largest.toFixed(3)}, ${apart.turns} |`);
console.log(`| Both pull apart at a slant for 5 s: largest move in one step (px), changes of direction | ${slanted.largest.toFixed(3)}, ${slanted.turns} |`);
console.log(`| Repeats with the same seed and keys that ended differently | ${found.unevenRepeats} |`);
