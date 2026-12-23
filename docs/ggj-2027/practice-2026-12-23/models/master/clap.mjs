// Pitch C：每个玩家是左右两只手，按键时两只手合拢，两手之间的东西归这个玩家
import { clamp, makeRandom, printTable } from './common.mjs';

export const RULE = {
  width: 1280,
  height: 720,
  roundSeconds: 75,
  moveSpeed: 360,
  closedGap: 40,
  fullGap: 420,
  openSpeed: 260,
  laneHeight: 90,
  flyCount: 16,
  flySpeed: 80,
  catchPoints: [0, 1, 3, 6, 10, 15, 21],
  stolenPerHand: 4,
  safeSeconds: 0.6,
};
const STEP = 1 / 30;
const SEEN_DELAY_STEPS = 6;
const DECISION_STEPS = 4;
const LAST_PART_SECONDS = 15;

const pointsFor = (count) => RULE.catchPoints[Math.min(count, RULE.catchPoints.length - 1)];
const handsOf = (body) => [body.x - body.gap / 2, body.x + body.gap / 2];

function between(point, x, y, gap) {
  return Math.abs(point.x - x) <= gap / 2 && Math.abs(point.y - y) <= RULE.laneHeight / 2;
}

export function playRound(plans, seed) {
  const random = makeRandom(seed);
  const newFly = () => {
    const angle = random() * Math.PI * 2;
    return { x: 40 + random() * 1200, y: 100 + random() * 580, vx: Math.cos(angle) * RULE.flySpeed, vy: Math.sin(angle) * RULE.flySpeed };
  };
  const flies = Array.from({ length: RULE.flyCount }, newFly);
  const bodies = [0, 1].map((index) => ({ x: index === 0 ? 320 : 960, y: 380, gap: RULE.closedGap, safe: 0, goal: { x: index === 0 ? 320 : 960, y: 380 }, presses: 0, answered: 0, lastPress: 0 }));
  const scores = [0, 0];
  const stats = [0, 1].map(() => ({ presses: 0, empty: 0, flies: 0, slaps: 0, stolen: 0, firstSlap: 0 }));
  const history = [];
  let secondsLeft = RULE.roundSeconds;
  let tenBefore = null;

  const handsInLane = (rival, x, y, gap) => (rival.safe > 0 ? 0 : handsOf(rival).filter((handX) => between({ x: handX, y: rival.y }, x, y, gap)).length);

  const clap = (index) => {
    const me = bodies[index];
    const rival = bodies[1 - index];
    let caught = 0;
    for (let position = 0; position < flies.length; position += 1) {
      if (between(flies[position], me.x, me.y, me.gap)) { caught += 1; flies[position] = newFly(); }
    }
    const hands = handsInLane(rival, me.x, me.y, me.gap);
    const stolen = Math.min(scores[1 - index], hands * RULE.stolenPerHand);
    scores[index] += pointsFor(caught) + stolen;
    scores[1 - index] -= stolen;
    if (hands > 0) { rival.gap = RULE.closedGap; rival.safe = RULE.safeSeconds; }
    if (caught > 0 || hands > 0) me.safe = RULE.safeAfterClap ?? RULE.safeSeconds;
    me.gap = RULE.closedGap;
    me.presses += 1;
    me.lastPress = RULE.roundSeconds - secondsLeft;
    me.answered = rival.presses;
    stats[index].presses += 1;
    stats[index].flies += caught;
    stats[index].slaps += hands;
    stats[index].stolen += stolen;
    if (stolen > 0 && stats[index].firstSlap === 0) stats[index].firstSlap = RULE.roundSeconds - secondsLeft;
    if (caught === 0 && hands === 0) stats[index].empty += 1;
  };

  const decide = (index) => {
    const plan = plans[index];
    const option = typeof plan === 'object' ? plan : {};
    const seconds = () => RULE.roundSeconds - secondsLeft;
    const me = bodies[index];
    const seen = history[Math.max(0, history.length - 1 - SEEN_DELAY_STEPS)][1 - index];
    const valueAt = (x, y, gap) => {
      const caught = flies.filter((fly) => between(fly, x, y, gap)).length;
      return pointsFor(caught) + Math.min(scores[1 - index], handsInLane(seen, x, y, gap) * RULE.stolenPerHand) * 1.5;
    };
    // 候选位置：每只飞虫附近、对手的每只手附近，以及现在的位置
    let best = { value: -Infinity, x: me.x, y: me.y };
    const laterGap = Math.min(RULE.fullGap, me.gap + 180);
    const candidates = [me, ...flies, ...handsOf(seen).map((x) => ({ x, y: seen.y }))];
    for (const candidate of candidates) {
      for (const shift of [-120, 0, 120]) {
        const x = clamp(candidate.x + shift, 30, RULE.width - 30);
        const y = candidate.y;
        const travelSeconds = Math.hypot(x - me.x, y - me.y) / RULE.moveSpeed;
        const inRivalLane = seen.gap > 150 && me.safe <= 0 && handsOf(me).some((handX) => between({ x: handX - me.x + x, y }, seen.x, seen.y, seen.gap));
        const apart = option.hide ? (option.hide * Math.hypot(x - seen.x, y - seen.y)) / 1000 : 0;
        const value = valueAt(x, y, option.fullLane ? RULE.fullGap : laterGap) / (0.5 + travelSeconds) - (inRivalLane ? option.fear ?? 4 : 0) + apart;
        if (value > best.value) best = { value, x, y };
      }
    }
    const now = valueAt(me.x, me.y, me.gap);
    const threatened = seen.gap > 200 && me.safe <= 0 && handsOf(me).some((handX) => between({ x: handX, y: me.y }, seen.x, seen.y, seen.gap));
    let good = now >= 6 || (now >= 3 && me.gap > 200) || (now >= 1 && (threatened || me.gap >= RULE.fullGap));
    if (option.minNow) good = now >= option.minNow || (now >= 1 && threatened);
    if (option.rhythm) good = seconds() - me.lastPress >= option.rhythm;
    if (option.last && secondsLeft > option.last) good = good && scores[index] + now < scores[1 - index] + option.margin;
    if (option.still) best = { x: me.x, y: me.y };
    let press = good;
    if (plan === 'mash') press = true;
    if (plan === 'never') press = false;
    if (plan === 'wait') press = good && seen.presses > me.answered;
    if (plan === 'slapper') press = handsInLane(seen, me.x, me.y, me.gap) > 0 && scores[1 - index] > 0;
    if (plan === 'behind' && secondsLeft > LAST_PART_SECONDS) press = good && scores[index] + now < scores[1 - index];
    return { goal: best, press };
  };

  for (let step = 0; secondsLeft > 0; step += 1) {
    history.push(bodies.map((body) => ({ ...body })));
    const order = random() < 0.5 ? [0, 1] : [1, 0];
    for (const index of order) {
      const me = bodies[index];
      if ((step + index * 2) % DECISION_STEPS === 0) {
        const { goal, press } = decide(index);
        if (press) clap(index);
        me.goal = goal;
      }
      const distance = Math.hypot(me.goal.x - me.x, me.goal.y - me.y);
      const travel = Math.min(distance, RULE.moveSpeed * STEP);
      if (distance > 0) {
        me.x += ((me.goal.x - me.x) / distance) * travel;
        me.y += ((me.goal.y - me.y) / distance) * travel;
      }
      me.gap = Math.min(RULE.fullGap, me.gap + RULE.openSpeed * STEP);
      me.safe -= STEP;
    }
    for (const fly of flies) {
      fly.x += fly.vx * STEP;
      fly.y += fly.vy * STEP;
      if (fly.x < 20 || fly.x > RULE.width - 20) fly.vx *= -1;
      if (fly.y < 90 || fly.y > RULE.height - 20) fly.vy *= -1;
      fly.x = clamp(fly.x, 20, RULE.width - 20);
      fly.y = clamp(fly.y, 90, RULE.height - 20);
    }
    if (tenBefore === null && secondsLeft <= 10) tenBefore = [...scores];
    secondsLeft -= STEP;
  }
  return { scores, stats, tenBefore, endedEarly: false };
}

