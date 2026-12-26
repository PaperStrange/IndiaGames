import { createRandom, distance, moveToward } from './common.mjs';

const STEP = 0.05;
const ROUNDS = 200;
const ROUND_SECONDS = 75;
const DOOR = { x: 0, y: 4.5 };
const TABLES = [{ x: 4, y: 2 }, { x: 4, y: 7 }, { x: 9, y: 4.5 }, { x: 14, y: 2 }, { x: 14, y: 7 }];
const GUEST_SPEED = 4;
const GRANDMA_SPEED = 2.2;
const GRANDMA_SPEED_GAIN = 0.12;
const HUG_REACH = 0.8;
const HUG_SECONDS = 2;
const HUG_WRIGGLE = 0.15;
const HUG_LOSS_SHARE = 0.25;
const GRANDMA_FIRST_AT = 4;
const GRANDMA_REST = [2, 4];
const PULL_PER_PRESS = 0.5;
const PRESSES_PER_SECOND = 5;
const MAX_DEPTH = 6;
const SLICES_BASE = 1;
const SLICES_PER_DEPTH = 1.5;
const PLATE_SLICES = 20;
const TARGET_SLICES = 50;
const MOMENT_DISTANCE = 3;

const PLANS = {
  act: { presses: 'judge', margin: [0.1, 0.9] },
  timid: { presses: 'judge', margin: [2.5, 3] },
  greedy: { presses: 'judge', margin: [-0.6, 0] },
  never: { presses: 'none' },
  answer: { presses: 'answer' },
};

// 每回合两个计划使用同一 seed；机会事件取自独立的序列
function playRound(seed, plan) {
  const events = createRandom(seed);
  const hands = createRandom(seed + 50000);
  const restTimes = Array.from({ length: 40 }, () => GRANDMA_REST[0] + events() * (GRANDMA_REST[1] - GRANDMA_REST[0]));
  const guest = { x: 1, y: 4.5, depth: 0, slices: 0, table: 2, hugUntil: 0, pressReadyAt: 0, pulling: false, freed: true };
  const grandma = { x: 15, y: 4.5, walkFrom: GRANDMA_FIRST_AT, walks: 0 };
  const cakeLeft = TABLES.map(() => PLATE_SLICES);
  const moments = [];
  let hugs = 0;
  let inMoment = false;
  let margin = 0.5;
  let answerPresses = 0;
  let turned = false;
  let longestStuck = 0;
  const newMargin = () => (plan.margin ? plan.margin[0] + hands() * (plan.margin[1] - plan.margin[0]) : 0);
  margin = newMargin();
  for (let tick = 0; tick < ROUND_SECONDS / STEP; tick += 1) {
    const now = tick * STEP;
    const left = ROUND_SECONDS - now;
    const grandmaSpeed = GRANDMA_SPEED + GRANDMA_SPEED_GAIN * grandma.walks;
    const walking = now >= grandma.walkFrom;
    if (walking && !turned) {
      turned = true;
      answerPresses += 1;
    }
    if (walking && now >= guest.hugUntil) moveToward(grandma, guest, grandmaSpeed * STEP);
    const gap = distance(guest, grandma);
    if (now < guest.hugUntil) {
      if (plan.presses === 'judge' && now >= guest.pressReadyAt) {
        guest.pressReadyAt = now + 1 / PRESSES_PER_SECOND;
        guest.hugUntil -= HUG_WRIGGLE;
      }
      continue;
    }
    if (walking && gap < HUG_REACH) {
      hugs += 1;
      guest.slices -= Math.floor(guest.slices * HUG_LOSS_SHARE);
      guest.hugUntil = now + HUG_SECONDS;
      guest.depth = 0;
      guest.pulling = true;
      grandma.walks += 1;
      grandma.walkFrom = now + HUG_SECONDS + restTimes[grandma.walks];
      turned = false;
      inMoment = false;
      continue;
    }
    const place = guest.table < 0 ? DOOR : TABLES[guest.table];
    const standing = distance(guest, place) < 0.05;
    if (guest.depth > 0) {
      longestStuck = Math.max(longestStuck, guest.depth);
      if (walking && gap < MOMENT_DISTANCE && !inMoment) {
        inMoment = true;
        moments.push(now);
      }
    }
    const pullSeconds = guest.depth / (PULL_PER_PRESS * PRESSES_PER_SECOND - 1);
    if (plan.presses === 'judge' && standing && guest.table >= 0 && !guest.pulling) {
      const arrival = walking ? (gap - HUG_REACH) / grandmaSpeed : Infinity;
      const homeward = distance(guest, DOOR) / GUEST_SPEED + pullSeconds + 2;
      guest.pulling = arrival < pullSeconds + margin || left < homeward || cakeLeft[guest.table] <= 0;
    }
    if (standing && guest.table >= 0) {
      if (cakeLeft[guest.table] > 0) {
        const bite = Math.min(cakeLeft[guest.table], (SLICES_BASE + SLICES_PER_DEPTH * guest.depth) * STEP);
        cakeLeft[guest.table] -= bite;
        guest.slices += bite;
      }
      guest.depth = Math.min(MAX_DEPTH, guest.depth + STEP);
      const presses = plan.presses === 'judge' ? guest.pulling : plan.presses === 'answer' && answerPresses > 0;
      if (presses && now >= guest.pressReadyAt) {
        guest.pressReadyAt = now + 1 / PRESSES_PER_SECOND;
        guest.depth -= PULL_PER_PRESS;
        answerPresses -= 1;
      }
    }
    if (guest.depth <= 0 && (guest.pulling || (standing && plan.presses === 'answer'))) {
      guest.depth = 0;
      guest.pulling = false;
      margin = newMargin();
      if (inMoment) inMoment = false;
      // 只有在 MOMENT_DISTANCE 内逃脱，Grandma 才停下休息；否则继续跟来
      if (walking && gap < MOMENT_DISTANCE) {
        grandma.walks += 1;
        grandma.walkFrom = now + restTimes[grandma.walks];
        turned = false;
      }
      if (guest.table >= 0) cakeLeft[guest.table] = PLATE_SLICES;
      const homeTime = distance(guest, DOOR) / GUEST_SPEED + 4.5;
      const choices = TABLES.map((table, index) => ({ index, value: distance(table, grandma) - 0.6 * distance(table, guest) })).filter(({ index }) => index !== guest.table);
      choices.sort((a, b) => b.value - a.value);
      guest.table = plan.presses === 'judge' && left < homeTime ? -1 : choices[0].index;
    }
    const goal = guest.table < 0 ? DOOR : TABLES[guest.table];
    if (guest.depth <= 0) moveToward(guest, goal, GUEST_SPEED * STEP);
    // 到门口即上 taxi，回合结束
    if (guest.table < 0 && distance(guest, DOOR) < 0.05) break;
  }
  const home = distance(guest, DOOR) < 0.5;
  return { slices: home ? Math.floor(guest.slices) : 0, eaten: guest.slices, home, hugs, moments, longestStuck };
}

const results = Object.fromEntries(Object.entries(PLANS).map(([name, plan]) => [name, Array.from({ length: ROUNDS }, (_, index) => playRound(1000 + index, plan))]));
const share = (list, test) => `${((100 * list.filter(test).length) / list.length).toFixed(1)}%`;
const mean = (list, read) => (list.reduce((sum, item) => sum + read(item), 0) / list.length).toFixed(1);
const table = {};
for (const [name, list] of Object.entries(results)) {
  const firsts = list.filter(({ moments }) => moments.length > 0).map(({ moments }) => moments[0]).sort((a, b) => a - b);
  table[name] = {
    actBetter: share(list, (round) => results.act[list.indexOf(round)].slices > round.slices),
    actWorse: share(list, (round) => results.act[list.indexOf(round)].slices < round.slices),
    meanSlices: mean(list, ({ slices }) => slices),
    meanEaten: mean(list, ({ eaten }) => eaten),
    reachesTarget: share(list, ({ slices }) => slices >= TARGET_SLICES),
    home: share(list, ({ home }) => home),
    hugs: mean(list, ({ hugs }) => hugs),
    momentHeld: share(list, ({ moments }) => moments.length > 0),
    momentBy15: share(list, ({ moments }) => moments.length > 0 && moments[0] <= 15),
    momentsPerRound: mean(list, ({ moments }) => moments.length),
    medianFirst: firsts.length > 0 ? firsts[Math.floor(firsts.length / 2)].toFixed(1) : 'none',
  };
}
console.table(table);
