import { createRandom, distance, clamp, moveToward, printTable } from './common.mjs';

const STEP = 0.05;
const ROUND_SECONDS = 75;
const POND = { width: 16, height: 9 };
const START_FLOCK = 16;
const START_LOOSE = 36;
const SPAWN_SECONDS = 0.5;
const MAX_DUCKLINGS = 120;
const WALK_SPEED = 4;
const ROW_SLOWDOWN = 0.1;
const JOIN_REACH = 0.7;
const JOIN_PER_ROW = 0.1;
const HONK_REACH = 2.4;
const HONK_PER_ROW = 0.15;
const BREATH_SECONDS = 0.5;
const HONK_COOLDOWN = 5;
const PHOTO_SECONDS = 15;
const SAFE_SECONDS = 1.5;
const SCATTER_REACH = 3;
const SCATTER_LOCK = 0.7;
const REACTION_SECONDS = 0.25;
const MOMENT_FLOCK = 16;

const PLANS = {
  act: { honkFrom: 9, honks: true },
  atOnce: { honkFrom: 2, honks: true },
  // 等对方的方阵长到 5 乘 5 再 honk
  patient: { honkFrom: 25, honks: true },
  never: { honks: false },
  answer: { honks: false, answers: true },
  stayBehind: { honkFrom: 16, honks: true, holdUntil: 60 },
};

const rowOf = (goose) => Math.floor(Math.sqrt(goose.flock));
const reachOf = (goose) => HONK_REACH + HONK_PER_ROW * rowOf(goose);

function createGoose(x) {
  return { x, y: 4.5, flock: START_FLOCK, honkReadyAt: 1, honkAt: Infinity, safeUntil: 0, answerAt: Infinity, rivalBreathSeenAt: Infinity, target: { x, y: 4.5 }, nextChoiceAt: 0, fleeing: false };
}

const randomPlace = (random) => ({ x: random() * POND.width, y: random() * POND.height, freeAt: 0 });

function chooseTarget(goose, rival, loose, plan, now, random) {
  const hunting = plan.honks && now >= (plan.holdUntil ?? 0) && goose.flock >= (plan.ownFrom ?? 0);
  if (hunting && now >= goose.honkReadyAt - 0.5 && now >= rival.safeUntil - 0.5 && rival.flock >= Math.max(MOMENT_FLOCK, plan.honkFrom) && random() < 0.8) return rival;
  let best = { x: POND.width / 2, y: POND.height / 2 };
  let bestValue = -1;
  for (let sample = 0; sample < 12 && loose.length > 0; sample += 1) {
    const candidate = loose[Math.floor(random() * loose.length)];
    const neighbours = loose.filter((duckling) => distance(duckling, candidate) < 1.5).length;
    const value = neighbours / (1 + distance(goose, candidate));
    if (value > bestValue) [best, bestValue] = [candidate, value];
  }
  return { x: best.x, y: best.y };
}

export function playRound(seed, plans) {
  const random = createRandom(seed);
  const geese = [createGoose(4), createGoose(12)];
  const loose = Array.from({ length: START_LOOSE }, () => randomPlace(random));
  const moments = [];
  const photographed = [0, 0];
  // 按键没有作用的秒数
  const idleSeconds = [0, 0];
  let leadAtTen = 0;
  let bothCollapsed = 0;
  let nextSpawnAt = SPAWN_SECONDS;
  for (let tick = 0; tick < ROUND_SECONDS / STEP; tick += 1) {
    const now = tick * STEP;
    if (Math.abs(now - (ROUND_SECONDS - 10)) < STEP / 2) leadAtTen = Math.sign(photographed[0] - photographed[1]);
    if (now >= nextSpawnAt) {
      nextSpawnAt += SPAWN_SECONDS;
      if (loose.length + geese[0].flock + geese[1].flock < MAX_DUCKLINGS) loose.push(randomPlace(random));
    }
    for (const [side, goose] of geese.entries()) {
      const rival = geese[1 - side];
      const plan = plans[side];
      if (now >= goose.nextChoiceAt) {
        goose.target = chooseTarget(goose, rival, loose, plan, now, random);
        goose.nextChoiceAt = now + 0.3 + random() * 0.4;
      }
      const gap = distance(goose, rival);
      const threatened = rival.honkAt < Infinity && now >= rival.honkAt - BREATH_SECONDS + REACTION_SECONDS && gap < reachOf(rival) + 0.3;
      const speed = WALK_SPEED - ROW_SLOWDOWN * rowOf(goose);
      const target = threatened ? { x: 2 * goose.x - rival.x, y: 2 * goose.y - rival.y } : goose.target;
      moveToward(goose, target, speed * STEP);
      goose.x = clamp(goose.x, 0, POND.width);
      goose.y = clamp(goose.y, 0, POND.height);

      const ready = now >= goose.honkReadyAt && goose.honkAt === Infinity;
      let presses = false;
      if (plan.honks && now >= (plan.holdUntil ?? 0) && goose.flock >= (plan.ownFrom ?? 0)) {
        const worth = rival.flock >= plan.honkFrom && now >= rival.safeUntil - BREATH_SECONDS;
        presses = worth && gap < reachOf(goose) - 0.5 && random() < 0.3;
      }
      if (plan.answers && now >= goose.answerAt) presses = true;
      if (presses && ready) {
        goose.honkAt = now + BREATH_SECONDS;
        goose.honkReadyAt = now + BREATH_SECONDS + HONK_COOLDOWN;
        goose.answerAt = Infinity;
        rival.answerAt = Math.min(rival.answerAt, now + REACTION_SECONDS);
      }
      // 散开的小鸭先锁住 SCATTER_LOCK 秒，再可加入任一方
      const joinReach = JOIN_REACH + JOIN_PER_ROW * rowOf(goose);
      const canGrow = now >= (plan.holdUntil ?? 0) || goose.flock < 9;
      for (let index = loose.length - 1; index >= 0; index -= 1) {
        if (canGrow && now >= loose[index].freeAt && distance(goose, loose[index]) < joinReach) {
          loose.splice(index, 1);
          goose.flock += 1;
        }
      }
    }
    const hits = [];
    for (const [side, goose] of geese.entries()) {
      if (now < goose.honkAt) continue;
      goose.honkAt = Infinity;
      const rival = geese[1 - side];
      if (now >= rival.safeUntil && distance(goose, rival) < reachOf(goose)) hits.push(rival);
    }
    if (hits.length === 2) bothCollapsed += 1;
    for (const goose of hits) {
      const kept = rowOf(goose);
      const lost = goose.flock - kept;
      if (goose.flock >= MOMENT_FLOCK) moments.push(now);
      goose.flock = kept;
      goose.safeUntil = now + SAFE_SECONDS;
      for (let index = 0; index < lost; index += 1) {
        const angle = random() * Math.PI * 2;
        const reach = SCATTER_REACH * Math.sqrt(random());
        loose.push({ x: clamp(goose.x + Math.cos(angle) * reach, 0, POND.width), y: clamp(goose.y + Math.sin(angle) * reach, 0, POND.height), freeAt: now + SCATTER_LOCK });
      }
    }
    for (const [side, goose] of geese.entries()) if (now < goose.honkReadyAt) idleSeconds[side] += STEP;
    // 每 PHOTO_SECONDS 秒拍一张照片，照片里的小鸭全部计入总数
    if ((tick + 1) % Math.round(PHOTO_SECONDS / STEP) === 0) {
      for (const [side, goose] of geese.entries()) photographed[side] += goose.flock;
    }
  }
  return { scores: photographed,moments, leadAtTen, extra: bothCollapsed, idle: Math.max(...idleSeconds) };
}

printTable(playRound, PLANS, [
  ['act', 'never'], ['act', 'answer'], ['act', 'act'], ['patient', 'atOnce'], ['stayBehind', 'act'], ['act', 'atOnce'], ['patient', 'act'],
]);
