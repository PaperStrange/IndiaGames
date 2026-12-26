import { createRandom, comparePlans, countTurnedRounds } from './shared.mjs';

export const RULES = {
  roundSeconds: 60,
  greetingSeconds: 0.6, // 举手到问候生效
  revealSeconds: 0.4, // 从这一刻起能看出是问候还是理头发
  armBusySeconds: 0.8, // 问候或假动作之后手臂的占用
  answerBusySeconds: 0.6,
  ignoredGreeting: 3,
  answeredGreeting: 1,
  answeredPretence: 1,
  largestLead: 8,
  bikesPerPlayer: 2,
  bikeBusySeconds: 0.8,
};

// 人的误差是假设，数值取自 card G-33 的模型
const HUMAN = { trueShare: 0.2, answerShare: 0.6, sight: [0.15, 0.55], readMean: 0.38, readDeviation: 0.07, nextRaise: [0.2, 1.4], missBike: 0.35 };

const PLANS = {
  act: { raises: true, answerShare: HUMAN.answerShare },
  never: { raises: false, answerShare: 0 },
  answer: { raises: false, answerShare: 1 },
  read: { raises: false, answerShare: 'read' },
  honest: { raises: true, answerShare: HUMAN.answerShare, trueShare: 1 },
  liar: { raises: true, answerShare: HUMAN.answerShare, trueShare: 0 },
};

export function playRound(plans, seed, options = {}) {
  const random = createRandom(seed);
  const muted = (index, time) => options.mutedPlayer === index && time >= options.muteFrom;
  const freeAt = [0, 0];
  const nextRaise = [random.between(0.3, 1.7), random.between(0.3, 1.7)];
  const bikes = [0, 1].map(() => Array.from({ length: RULES.bikesPerPlayer }, (_, order) => ({
    time: random.between(12 + order * 20, 30 + order * 20), hit: random.next() < HUMAN.missBike,
  })));
  const result = { scores: [0, 0], scoresAtTen: null, moments: [], longestOff: RULES.armBusySeconds, offSeconds: bikes.map((list) => list.filter((bike) => bike.hit).length * RULES.bikeBusySeconds) };
  const add = (index, points, time) => {
    if (time > RULES.roundSeconds) return;
    result.scores[index] += points;
    // 领先上限：围观的人只有八个
    const lead = result.scores[index] - result.scores[1 - index];
    if (lead > RULES.largestLead) result.scores[index] -= lead - RULES.largestLead;
  };
  const blockedByBike = (index, time) => bikes[index].some((bike) => bike.hit && time >= bike.time && time < bike.time + RULES.bikeBusySeconds);

  while (true) {
    const raiser = nextRaise[0] <= nextRaise[1] ? 0 : 1;
    const start = nextRaise[raiser];
    if (start >= RULES.roundSeconds) break;
    if (result.scoresAtTen === null && start >= RULES.roundSeconds - 10) result.scoresAtTen = [...result.scores];
    const other = 1 - raiser;
    const plan = PLANS[plans[raiser]];
    // 固定次数的随机数，让静音重放得到同样的随机事件
    const roll = { truth: random.next(), answer: random.next(), sight: random.between(...HUMAN.sight), read: HUMAN.readMean + random.normal(HUMAN.readDeviation), wait: random.between(...HUMAN.nextRaise), otherWait: random.between(...HUMAN.nextRaise) };
    nextRaise[raiser] = start + RULES.greetingSeconds + RULES.armBusySeconds + roll.wait;
    if (!plan.raises || muted(raiser, start)) continue;
    if (blockedByBike(raiser, start)) {
      nextRaise[raiser] = start + RULES.bikeBusySeconds;
      continue;
    }
    // 对方的手臂在忙时问候没有得分，所以举手的人等到对方空出手来
    if (freeAt[other] > start) {
      nextRaise[raiser] = freeAt[other] + 0.1 + roll.sight / 2;
      continue;
    }
    freeAt[raiser] = start + RULES.greetingSeconds + RULES.armBusySeconds;
    result.offSeconds[raiser] += RULES.armBusySeconds;
    const isTrue = roll.truth < (plan.trueShare ?? HUMAN.trueShare);
    const answerPlan = PLANS[plans[other]].answerShare;
    const canAnswer = freeAt[other] <= start && !blockedByBike(other, start) && !muted(other, start);
    // 两只手几乎同时举起：互相问候，没有得分
    if (PLANS[plans[other]].raises && !muted(other, nextRaise[other]) && nextRaise[other] - start < 0.15 && canAnswer) {
      freeAt[other] = start + RULES.greetingSeconds + RULES.armBusySeconds;
      nextRaise[other] = freeAt[other] + roll.otherWait;
      continue;
    }
    let answerAt = Infinity;
    if (canAnswer && answerPlan === 'read') answerAt = isTrue ? start + RULES.revealSeconds + roll.read : Infinity;
    else if (canAnswer && roll.answer < answerPlan) answerAt = start + roll.sight;
    const end = start + RULES.greetingSeconds;
    const answered = answerAt <= end;
    if (isTrue) add(answered ? other : raiser, answered ? RULES.answeredGreeting : RULES.ignoredGreeting, end);
    else if (answered) {
      add(raiser, RULES.answeredPretence, end);
      if (end <= RULES.roundSeconds) result.moments.push(end);
    }
    if (answered) {
      freeAt[other] = answerAt + RULES.answerBusySeconds;
      result.offSeconds[other] += RULES.answerBusySeconds;
    }
    nextRaise[other] = Math.max(nextRaise[other], answered ? freeAt[other] + 0.1 : end + 0.05);
  }
  result.scoresAtTen ??= [...result.scores];
  return result;
}

const pairs = [['act', 'act'], ['act', 'never'], ['act', 'answer'], ['act', 'read'], ['act', 'honest'], ['act', 'liar'],['never', 'never'], ['answer', 'answer']];
console.table(pairs.map(([first, second]) => comparePlans(playRound, first, second, 200)));
const offByRound = Array.from({ length: 200 }, (_, index) => Math.max(...playRound(['act', 'act'], index + 1).offSeconds));
console.log('Q6 act, most seconds with a busy arm:', Math.max(...offByRound).toFixed(1));
console.log('E2 turned:', countTurnedRounds(playRound, 'act', RULES.roundSeconds, 1000));
