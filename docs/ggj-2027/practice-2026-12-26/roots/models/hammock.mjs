import { createRandom, distance, clamp, moveToward, printTable } from './common.mjs';

const STEP = 0.05;
const DAY_SECONDS = 9;
const NIGHT_SECONDS = 6;
const CYCLES = 5;
const ROUND_SECONDS = CYCLES * (DAY_SECONDS + NIGHT_SECONDS);
const FIELD = { width: 16, depth: 7 };
const TRUNKS = [{ x: 5, y: 0 }, { x: 11, y: 0 }];
const START_FEET = 3;
const MAX_FEET = 30;
const TIP_SPEED = 4;
const BITE_REACH = 1.5;
const BITE_COOLDOWN = 2.5;
const BITE_OWN_COST = 4;
const BITE_RATIO = 0.75;
const BITE_PAUSE = 0.4;
const SWING_HALF = 1;
const HEAVE_COOLDOWN = 0.8;
const HEAVE_TEAR_OWN = 1;
const HEAVE_TEAR_RIVAL = 2;
const HEAVE_WRONG_TEAR = 3;
const TOPPLE_PULL = 4;
const TOPPLE_SECONDS = 1.5;
const HAMMOCK_LIMIT = 8;
const DAWN_FEET = 6;
// 承诺的时刻：一口咬掉至少一半，且至少 6 格
const MOMENT_CELLS = 6;

const PLANS = {
  act: { bites: true, biteFrom: 8, heaves: 'swing' },
  atOnce: { bites: true, biteFrom: 1, heaves: 'swing' },
  // 先把自己的 foot 长到 12 格，再 bite
  prepared: { bites: true, biteFrom: 8, ownFrom: 12, heaves: 'swing' },
  never: { bites: false, heaves: 'none' },
  answer: { bites: false, heaves: 'answer' },
  growOnly: { bites: false, heaves: 'swing' },
  mash: { bites: true, biteFrom: 1, heaves: 'mash' },
};

function createTree(side) {
  const feet = [];
  for (let depth = 1; depth <= START_FEET; depth += 1) feet.push({ x: TRUNKS[side].x, y: depth });
  return { feet, tip: { ...feet.at(-1) }, biteReadyAt: 0, pausedUntil: 0, heaveReadyAt: 0, downUntil: 0, wander: null, nextChoiceAt: 0, answerAt: Infinity, plannedHeaveAt: 0 };
}

function cutFeet(tree, keep) {
  tree.feet.length = Math.max(START_FEET, Math.min(tree.feet.length, keep));
  tree.tip = { ...tree.feet.at(-1) };
}

// 第一格可咬的 foot：离树干越近，咬掉越多；树干旁的 START_FEET 格受保护
function bestBite(tree, rival) {
  for (let index = START_FEET; index < rival.feet.length; index += 1) {
    if (distance(tree.tip, rival.feet[index]) <= BITE_REACH) return index;
  }
  return -1;
}

function chooseTarget(tree, rival, plan, random) {
  if (plan.bites && rival.feet.length - START_FEET >= plan.biteFrom && random() < 0.75) {
    const reachable = rival.feet.slice(START_FEET, START_FEET + 4);
    return reachable[Math.floor(random() * reachable.length)];
  }
  return { x: random() * FIELD.width, y: 1 + random() * (FIELD.depth - 1) };
}

export function playRound(seed, plans) {
  const random = createRandom(seed);
  const trees = [createTree(0), createTree(1)];
  const moments = [];
  let hammock = 0;
  let leadAtTen = 0;
  let topples = 0;
  // 按键没有作用的秒数
  const idleSeconds = [0, 0];
  for (let tick = 0; tick < ROUND_SECONDS / STEP; tick += 1) {
    const now = tick * STEP;
    if (Math.abs(now - (ROUND_SECONDS - 10)) < STEP / 2) leadAtTen = Math.sign(hammock);
    const inCycle = now % (DAY_SECONDS + NIGHT_SECONDS);
    for (const [side, tree] of trees.entries()) {
      const dayIdle = now < tree.biteReadyAt || tree.feet.length < START_FEET + BITE_OWN_COST;
      const nightIdle = now < tree.heaveReadyAt || now < tree.downUntil;
      if (inCycle < DAY_SECONDS ? dayIdle : nightIdle) idleSeconds[side] += STEP;
    }
    const order = random() < 0.5 ? [0, 1] : [1, 0];
    if (inCycle < DAY_SECONDS) {
      const bites = [];
      const biters = [];
      // 天亮时每棵树有 START_FEET 至 DAWN_FEET 格
      for (const [side, tree] of trees.entries()) {
        if (inCycle < STEP / 2 && tree.feet.length > DAWN_FEET) cutFeet(tree, DAWN_FEET);
        if (tree.feet.length >= START_FEET) continue;
        tree.feet = createTree(side).feet;
        tree.tip = { ...tree.feet.at(-1) };
      }
      for (const side of order) {
        const tree = trees[side];
        const rival = trees[1 - side];
        const plan = plans[side];
        if (now >= tree.nextChoiceAt) {
          tree.wander = chooseTarget(tree, rival, plan, random);
          tree.nextChoiceAt = now + 0.4 + random() * 0.5;
        }
        if (now >= tree.pausedUntil) {
          moveToward(tree.tip, tree.wander, TIP_SPEED * STEP);
          tree.tip.y = clamp(tree.tip.y, 0.5, FIELD.depth);
          if (distance(tree.tip, tree.feet.at(-1)) >= 1 && tree.feet.length < MAX_FEET) tree.feet.push({ ...tree.tip });
        }
        let presses = false;
        if (plan.bites) {
          const index = bestBite(tree, rival);
          const strong = tree.feet.length >= Math.max(plan.ownFrom ?? 0, BITE_RATIO * rival.feet.length);
          presses = strong && index >= 0 && rival.feet.length - index >= plan.biteFrom && random() < 0.25;
        }
        if (plan.heaves === 'answer' && now >= tree.answerAt) {
          presses = true;
          tree.answerAt = Infinity;
        }
        // 付得起 BITE_OWN_COST 才能 bite
        if (presses && now >= tree.biteReadyAt && tree.feet.length >= START_FEET + BITE_OWN_COST) {
          tree.biteReadyAt = now + BITE_COOLDOWN;
          tree.pausedUntil = now + BITE_PAUSE;
          rival.answerAt = Math.min(rival.answerAt, now + 0.35);
          const index = bestBite(tree, rival);
          if (index >= 0 && tree.feet.length >= BITE_RATIO * rival.feet.length) bites.push([rival, index]);
          biters.push(tree);
        }
      }
      // 每次 bite 自己也少 BITE_OWN_COST 格
      for (const biter of biters) cutFeet(biter, biter.feet.length - BITE_OWN_COST);
      for (const [bitten, index] of bites) {
        const lost = Math.max(0, bitten.feet.length - index);
        if (lost >= MOMENT_CELLS && lost >= bitten.feet.length / 2) moments.push(now);
        cutFeet(bitten, index);
      }
    } else {
      const nightTime = inCycle - DAY_SECONDS;
      const swingSide = Math.floor(nightTime / SWING_HALF) % 2;
      const swingAge = nightTime % SWING_HALF;
      for (const side of order) {
        const tree = trees[side];
        const rival = trees[1 - side];
        const plan = plans[side];
        const direction = side === 0 ? -1 : 1;
        if (now < tree.downUntil || now < tree.heaveReadyAt) continue;
        let presses = false;
        // 人的反应：秋千转向后约 0.1 至 0.4 秒按键
        if (plan.heaves === 'swing') presses = swingSide === side && swingAge >= 0.1 && random() < 0.18;
        if (plan.heaves === 'mash') presses = true;
        if (plan.heaves === 'answer' && now >= tree.answerAt) presses = true;
        if (!presses) continue;
        tree.answerAt = Infinity;
        tree.heaveReadyAt = now + HEAVE_COOLDOWN;
        rival.answerAt = Math.min(rival.answerAt, now + 0.35);
        if (swingSide === side) {
          hammock = clamp(hammock + direction, -HAMMOCK_LIMIT, HAMMOCK_LIMIT);
          tree.feet.length = Math.max(0, tree.feet.length - HEAVE_TEAR_OWN);
          // 倒下的树不再被撕掉 feet
          if (now >= rival.downUntil) rival.feet.length = Math.max(0, rival.feet.length - HEAVE_TEAR_RIVAL);
        } else {
          tree.feet.length = Math.max(0, tree.feet.length - HEAVE_WRONG_TEAR);
        }
        for (const [index, candidate] of trees.entries()) {
          if (candidate.feet.length > 0 || now < candidate.downUntil) continue;
          topples += 1;
          hammock = clamp(hammock + (index === 0 ? 1 : -1) * TOPPLE_PULL, -HAMMOCK_LIMIT, HAMMOCK_LIMIT);
          candidate.feet = createTree(index).feet;
          candidate.downUntil = now + TOPPLE_SECONDS;
        }
      }
      for (const tree of trees) if (tree.feet.length > 0) tree.tip = { ...tree.feet.at(-1) };
    }
  }
  return { scores: [-hammock, hammock], moments, leadAtTen: -leadAtTen, extra: topples, idle: Math.max(...idleSeconds) };
}

printTable(playRound, PLANS, [
  ['act', 'never'], ['act', 'answer'], ['act', 'act'], ['prepared', 'atOnce'], ['act', 'growOnly'], ['act', 'mash'], ['act', 'atOnce'], ['prepared', 'act'],
]);
