// 用法：node check.mjs '{"ignoredHair":1,"hairBusySeconds":0.5}' [table|e1|e2|all]
const RULES = {
  rounds: 200, // 每个组合的局数
  roundSeconds: 60,
  handSeconds: 0.6,
  revealSeconds: 0.4,
  greetingBusySeconds: 0.8,
  hairBusySeconds: 0.8,
  answerBusySeconds: 0.6,
  ignoredGreeting: 3, // 举手的人得分
  answeredGreeting: 1, // 回应的人得分
  answeredHair: 1, // 假装的人得分
  ignoredHair: 0, // 没有上当的人得分
  raiseRestSeconds: 0, // 举手之后，对方没有举手时要等多久才能再举；这段时间仍然可以回应
  keepsPress: 0, // 1：等待中的一次按键被记住，等待结束时手臂立刻举起
  mutualSeconds: 0.15,
  largestLead: 8,
  bikeBusySeconds: 0.8,
  bikePoints: 0, // 被自行车撞到时对方得分
  bikeHitShare: 0.35,
  sightLow: 0.15, // 看见举手到按键，人的误差是假设
  sightHigh: 0.55,
  ...JSON.parse(process.argv[2] ?? '{}'),
};
const PART = process.argv[3] ?? 'all';
const TICK = 0.02;
const ROUNDS = RULES.rounds;

// 随机数只取决于 seed、玩家、用途和时刻，静音重放因此得到同样的随机事件
function chance(seed, player, purpose, tick) {
  let mixed = Math.imul(seed, 374761393) + Math.imul(player + 1, 668265263) + Math.imul(purpose, 1274126177) + Math.imul(tick + 1, 2147483629);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 2246822519);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 3266489917);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}

// 四个结果的平衡：真问候的比例和回应的比例
const total = RULES.ignoredGreeting + RULES.answeredGreeting + RULES.answeredHair + RULES.ignoredHair;
const TRUE_SHARE = (RULES.answeredHair + RULES.ignoredHair) / total;
const ANSWER_SHARE = (RULES.ignoredGreeting + RULES.ignoredHair) / total;
const VALUE = RULES.ignoredGreeting - (RULES.ignoredGreeting + RULES.answeredGreeting) * ANSWER_SHARE;

const PLANS = {
  act: { raise: [0.2, 1.4], answer: 'mix' },
  far: { raise: [0.1, 0.5], answer: 'mix', adapts: true }, // 记住对方最近六次的反应，空手后更早举手
  swift: { raise: [0, 0.2], answer: 'mix', adapts: true }, // 与 far 相同，手臂一空就举
  lock: { raise: [0.1, 0.5], answer: 'mix', adapts: true, locks: true }, // 领先时只理头发，不再回应
  liar: { raise: [0.2, 1.4], answer: 'mix', trueShare: 0 },
  honest: { raise: [0.2, 1.4], answer: 'mix', trueShare: 1 },
  never: { answer: 'none' },
  answerAll: { answer: 'all' },
  read: { answer: 'read' },
  behind: { raise: [0.1, 0.5], answer: 'mix', adapts: true, staysBehind: true },
};
export function clockPlan(interval, kind) {
  if (kind === 'b') return { raise: [0.1, 0.5], answer: 'mix', adapts: true, extra: interval };
  return { clock: interval, clockTrueShare: { tap: 0, hold: 1, mix: TRUE_SHARE }[kind], answer: 'none' };
}

function playRound(plans, seed, mute = {}) {
  const players = [0, 1].map((index) => ({
    freeAt: 0, raiseAt: 0, strict: 0, hand: null,lastPress: -1, readyAt: null, answerAt: null, raisesSeen: [], answersSeen: [], score: 0, dead: 0, pressDead: 0, raises: 0,
    bikes: [0, 1].filter((order) => chance(seed, index, 9, order) < (plans[index].bikeHitShare ?? RULES.bikeHitShare)).map((order) => 12 + 20 * order + 18 * chance(seed, index, 8, order)),
  }));
  const moments = [];
  let scoresAtTen = null;
  const add = (index, points) => {
    players[index].score += points;
    players[index].score = Math.min(players[index].score, players[1 - index].score + RULES.largestLead);
  };
  const ticks = Math.round(RULES.roundSeconds / TICK);
  for (let tick = 0; tick <= ticks; tick += 1) {
    const time = tick * TICK;
    if (scoresAtTen === null && time >= RULES.roundSeconds - 10) scoresAtTen = players.map((player) => player.score);
    players.forEach((player, index) => {
      if (player.bikes.length > 0 && time >= player.bikes[0]) {
        player.bikes.shift();
        add(1 - index, RULES.bikePoints);
        player.freeAt = Math.max(player.freeAt, time + RULES.bikeBusySeconds);
        player.hand = null;
      }
      const hand = player.hand;
      if (!hand || time < hand.start + RULES.handSeconds - 1e-9) return;
      const other = 1 - index;
      player.hand = null;
      player.freeAt = time + (hand.isTrue ? RULES.greetingBusySeconds : RULES.hairBusySeconds);
      player.raiseAt = Math.max(player.freeAt, time + RULES.raiseRestSeconds);
      if (hand.isVoid) return;
      players[other].raisesSeen.push(hand.isTrue ? 1 : 0);
      player.answersSeen.push(hand.answered ? 1 : 0);
      if (hand.isTrue) add(hand.answered ? other : index, hand.answered ? RULES.answeredGreeting : RULES.ignoredGreeting);
      else if (hand.answered) {
        add(index, RULES.answeredHair);
        moments.push(time);
      } else add(other, RULES.ignoredHair);
    });
    // 两位玩家看同一个时刻的画面，再一起生效
    const presses = players.map((player, index) => (mute.player === index && time >= mute.from ? null : decide(plans[index], index, time, tick)));
    players.forEach((player, index) => {
      if (!RULES.keepsPress) return;
      if (players[1 - index].hand || (mute.player === index && time >= mute.from)) player.kept = null;
      else if (!player.hand && time >= player.freeAt && time < player.raiseAt && presses[index]) player.kept = presses[index];
      else if (!player.hand && time >= player.freeAt && time >= player.raiseAt && player.kept) {
        presses[index] ??= player.kept;
        player.kept = null;
      }
    });
    const freeNow = players.map((player) => !player.hand && time >= player.freeAt);
    players.forEach((player, index) => {
      const isDead = !player.hand && (time < player.freeAt || (!RULES.keepsPress && time < player.raiseAt && !players[1 - index].hand));
      if (isDead) player.dead += TICK;
      // strict 还算上松手之后头发动作剩下的时间，松手取 0.1 秒
      if (isDead || (player.hand && !player.hand.isTrue && time > player.hand.start + 0.1)) player.strict += TICK;
    });
    presses.forEach((press, index) => {
      const player = players[index];
      if (press === null) return;
      player.lastPress = time;
      if (!freeNow[index]) return;
      const rival = players[1 - index];
      const rivalHand = rival.hand;
      if (rivalHand && time > rivalHand.start && !rivalHand.isVoid) {
        if (time - rivalHand.start < RULES.mutualSeconds && time >= player.raiseAt) {
          rivalHand.isVoid = true;
          player.hand = { start: time, isTrue: true, isVoid: true };
        } else if (!rivalHand.answered) {
          rivalHand.answered = true;
          player.freeAt = time + RULES.answerBusySeconds;
        }
        return;
      }
      if (time < player.raiseAt) return;
      // 对方举了手，自己的等待就结束
      rival.raiseAt = Math.min(rival.raiseAt, time + RULES.handSeconds);
      const isVoid = !freeNow[1 - index] || (rivalHand !== null && rivalHand.start === time);
      if (rivalHand && rivalHand.start === time) rivalHand.isVoid = true;
      player.hand = { start: time, isTrue: press === 'true', isVoid };
      player.raises += 1;
    });
  }

  function decide(plan, index, time, tick) {
    const me = players[index];
    const rival = players[1 - index];
    const roll = (purpose) => chance(seed, index, purpose, tick);
    if (plan.clock) {
      if (time - me.lastPress < plan.clock - 1e-9) return null;
      return roll(1) < plan.clockTrueShare ? 'true' : 'hair';
    }
    const isIdle = plan.staysBehind && time < RULES.roundSeconds - 15 && me.score >= rival.score;
    const isLocking = plan.locks && me.score > rival.score;
    const recent = (list, prior) => (list.slice(-6).reduce((sum, value) => sum + value, 0) + 4 * prior) / (Math.min(list.length, 6) + 4);
    if (rival.hand) {
      me.readyAt = null;
      if (rival.hand.start === time - TICK || me.answerAt?.hand !== rival.hand) {
        let share = { none: 0, all: 1, mix: ANSWER_SHARE, read: 0 }[plan.answer];
        if (plan.adapts) share = Math.min(1, Math.max(0, ANSWER_SHARE + 1.5 * (recent(me.raisesSeen, TRUE_SHARE) - TRUE_SHARE)));
        if (isIdle || isLocking) share = 0;
        const sight = RULES.sightLow + (RULES.sightHigh - RULES.sightLow) * roll(2);
        const readTime = 0.38 + 0.07 * Math.sqrt(-2 * Math.log(1 - roll(6))) * Math.cos(2 * Math.PI * roll(7));
        let answerTime = roll(3) < share ? rival.hand.start + Math.max(sight, RULES.mutualSeconds) : Infinity;
        if (plan.answer === 'read' && rival.hand.isTrue) answerTime = rival.hand.start + RULES.revealSeconds + readTime;
        me.answerAt = { hand: rival.hand, time: answerTime };
      }
      if (time >= me.answerAt.time) {
        me.answerAt = { hand: rival.hand, time: Infinity };
        return 'answer';
      }
      return null;
    }
    if (!plan.raise || isIdle || me.hand || time < me.freeAt || time < me.raiseAt || time < rival.freeAt) {
      me.readyAt = null;
      return null;
    }
    if (me.readyAt === null) {
      const [low, high] = isLocking ? [0, 0.08] : plan.raise;
      me.readyAt = time + low + (high - low) * roll(4);
    }
    const isExtra = plan.extra && time - me.lastPress >= plan.extra;
    if (time < me.readyAt && !isExtra) return null;
    let share = plan.trueShare ?? TRUE_SHARE;
    if (plan.adapts) share = Math.min(1, Math.max(0, TRUE_SHARE + 1.5 * (ANSWER_SHARE - recent(me.answersSeen, ANSWER_SHARE))));
    if (isLocking) share = 0;
    return roll(5) < share ? 'true' : 'hair';
  }
  return { scores: players.map((player) => player.score), scoresAtTen, moments, dead: players.map((player) => player.dead), strict: players.map((player) => player.strict), raises: players[0].raises + players[1].raises };
}

function compare(first, second, rounds = ROUNDS) {
  const result = { wins: 0, losses: 0, draws: 0, early: 0, moments: 0, times: [], dead: 0, strict: 0, points: 0, raises: 0 };
  for (let round = 0; round < rounds; round += 1) {
    const side = round % 2;
    const played = playRound(side ? [second, first] : [first, second], round + 1);
    const gap = played.scores[side] - played.scores[1 - side];
    if (gap > 0) result.wins += 1;
    else if (gap < 0) result.losses += 1;
    else result.draws += 1;
    if (played.moments[0] <= 15) result.early += 1;
    if (played.moments.length > 0) result.times.push(played.moments[0]);
    result.moments += played.moments.length;
    result.raises += played.raises;
    result.points += played.scores[0] + played.scores[1];
    result.dead = Math.max(result.dead, played.dead[side]);
    result.strict = Math.max(result.strict, played.strict[side]);
  }
  result.times.sort((a, b) => a - b);
  const share = (count) => (100 * count) / rounds;
  return { win: share(result.wins), lose: share(result.losses), draw: share(result.draws), early: share(result.early), moments: result.moments / rounds, median: result.times[Math.floor(result.times.length / 2)] ?? null, dead: result.dead, strict: result.strict, raises: result.raises / rounds, points: result.points / rounds };
}
const show = (name, cell) => console.log(name.padEnd(28), `win ${cell.win.toFixed(1)} lose ${cell.lose.toFixed(1)} draw ${cell.draw.toFixed(1)} | N2 early ${cell.early.toFixed(1)} median ${cell.median?.toFixed(1)} each ${cell.moments.toFixed(1)} | dead of row ${cell.dead.toFixed(1)}s strict ${cell.strict.toFixed(1)}s raises ${cell.raises.toFixed(1)} points ${cell.points.toFixed(1)}`);

console.log('rules', JSON.stringify(RULES));
console.log(`balance: true share ${TRUE_SHARE.toFixed(3)}, answer share ${ANSWER_SHARE.toFixed(3)}, value of a raise ${VALUE.toFixed(3)}`);
const actCells = ['act', 'far', 'swift', 'lock'].map((name) => ({ name, cell: compare(PLANS[name], PLANS.act) }));
const strongest = process.argv[4] ?? actCells.reduce((best, item) => (item.cell.win - item.cell.lose > best.cell.win - best.cell.lose + 10 ? item : best)).name;
const ACT = PLANS[strongest];
const intervals = [...new Set([0.133, RULES.mutualSeconds, RULES.revealSeconds, RULES.handSeconds, RULES.greetingBusySeconds, RULES.hairBusySeconds, RULES.answerBusySeconds, RULES.bikeBusySeconds, RULES.handSeconds + RULES.hairBusySeconds, RULES.handSeconds + RULES.greetingBusySeconds, RULES.raiseRestSeconds, RULES.handSeconds + RULES.raiseRestSeconds].filter((value) => value > 0).map((value) => Number(value.toFixed(3))))].sort((a, b) => a - b);

if (PART === 'call' || PART === 'all') {
  // 呼喊的价值：听到呼喊的人躲开每辆车，没听到的人每次都被撞
  show('called / Act', compare({ ...ACT, bikeHitShare: 0 }, ACT, 1000));
  show('uncalled / Act', compare({ ...ACT, bikeHitShare: 1 }, ACT, 1000));
}
if (PART === 'table' || PART === 'all') {
  actCells.forEach(({ name, cell }) => show(`${name} / act`, cell));
  for (const [first, second] of [['far', 'lock'], ['swift', 'lock'], ['swift', 'far']]) show(`${first} / ${second}`, compare(PLANS[first], PLANS[second]));
  console.log('Act is', strongest);
  const columns = { Act: ACT, never: PLANS.never, answerAll: PLANS.answerAll, read: PLANS.read, behind: PLANS.behind };
  const rows = { ...columns, liar: PLANS.liar, honest: PLANS.honest };
  for (const [rowName, row] of Object.entries(rows)) for (const [columnName, column] of Object.entries(columns)) show(`${rowName} / ${columnName}`, compare(row, column));
  for (const interval of intervals) for (const kind of ['tap', 'hold', 'mix', 'b']) for (const columnName of ['Act', 'never', 'answerAll', 'behind']) if (columnName === 'Act' || process.argv[5] === 'wide') show(`clock ${interval} ${kind} / ${columnName}`, compare(clockPlan(interval, kind), columns[columnName]));
}
if (PART === 'e1' || PART === 'all') {
  // 每一局都由时钟结束；这里确认每个组合都得到胜负或平局，且分数有限
  const plans = { ...PLANS, clockTap: clockPlan(RULES.handSeconds + RULES.hairBusySeconds, 'tap'), clockB: clockPlan(RULES.handSeconds + RULES.hairBusySeconds, 'b'), mash: clockPlan(0.133, 'tap') };
  let pairs = 0;
  let bad = 0;
  for (const first of Object.values(plans)) for (const second of Object.values(plans)) {
    pairs += 1;
    for (let seed = 1; seed <= 100; seed += 1) if (!playRound([first, second], seed).scores.every(Number.isFinite)) bad += 1;
  }
  console.log(`E1 pairs ${pairs}, rounds without a result ${bad}, longest round ${RULES.roundSeconds} s`);
}
if (PART === 'e2' || PART === 'all') {
  for (const name of new Set(['act', 'far', strongest])) {
    let turned = 0;
    let changed = 0;
    for (let seed = 1; seed <= 1000; seed += 1) {
      const round = playRound([PLANS[name], PLANS[name]], seed);
      const [a, b] = round.scoresAtTen;
      if (a === b) continue;
      const leader = a > b ? 0 : 1;
      if (round.scores[leader] > round.scores[1 - leader]) continue;
      changed += 1;
      const replay = playRound([PLANS[name], PLANS[name]], seed, { player: 1 - leader, from: RULES.roundSeconds - 10 });
      if (replay.scores[leader] > replay.scores[1 - leader]) turned += 1;
    }
    console.log(`E2 ${name}: leader does not win ${changed}, turned by a press ${turned} of 1000`);
  }
}
