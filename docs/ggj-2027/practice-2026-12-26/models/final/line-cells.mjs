// pitch 3 的检查 model：node check.mjs '<RULE 的 JSON>' '<HAND 的 JSON>' <act 的名字>
import { createRandom, between, clamp, runCell, reportCell, reportIdle, reportMoment, reportScores } from "../lib.mjs";

const STEP = 1 / 60;
const RULE = {
  roundSeconds: 60, lineLength: 1000, walkSpeed: 160, tossPoints: 2, echoPoints: 1, hopSeconds: 0.42, slamSeconds: 0.1,
  landRestSeconds: 0.15, bumpSpeed: 560, hangSeconds: 1.2, climbSeconds: 0.5, safeSeconds: 0.6, catGap: 120, startOffset: 250,
  openingSeconds: 0.7, postGap: 0,
};
// reactSeconds：从看见落地到手指能动的时间
const HAND = { leadSeconds: 0.2, leadSpread: 0.07, seenFront: 0.92, seenBehind: 0.8, reactSeconds: 0.25 };
Object.assign(RULE, JSON.parse(process.argv[2] ?? "{}"));
Object.assign(HAND, JSON.parse(process.argv[3] ?? "{}"));

const act = { dodge: true, attack: "designer", goal: 110 };
const far = { dodge: true, attack: "ahead", goal: 110, slam: true };
const PLANS = {
  act, far,
  never: { still: true },
  answer: { dodge: true, owed: true, goal: 110 },
  answerNow: { answerNow: true, goal: 110 },
  behind: { ...act, behind: true },
  // card G-36 的计划
  dodgeOnly: { dodge: true, goal: 110 },
  dodgeSlam: { dodge: true, goal: 110, slam: true },
  post: { ...act, goal: 500 },
  farPost: { ...far, goal: 500 },
  dodgePost: { dodge: true, goal: 500 },
  crowd: { ...act, goal: "crowd" },
  take: { attack: "always", goal: 110 },
  always: { dodge: true, attack: "always", goal: 110 },
  leadThenDodge: { ...act, lead: 3 },
  mash: { interval: 1 / 7.5, mode: "a", goal: 110 },
};

// 返回 bump 到达 x 的 [秒数, 第几段]
function arrivals(bump, x) {
  const list = [];
  const direct = (x - bump.x) / (bump.direction * RULE.bumpSpeed);
  if (direct >= 0) list.push([direct, bump.leg]);
  if (bump.leg === 0) {
    const wall = bump.direction > 0 ? RULE.lineLength : 0;
    list.push([(Math.abs(wall - bump.x) + Math.abs(wall - x)) / RULE.bumpSpeed, 1]);
  }
  return list;
}

function playRound(plans, seed, replay = null) {
  // 世界与每只猫的随机数分开，去掉一方的按键时另一方的机会保持不变
  const randoms = [createRandom(seed * 3 + 1), createRandom(seed * 3 + 2)];
  const middle = RULE.lineLength / 2;
  const cats = plans.map((name, index) => ({
    plan: PLANS[name], x: middle + (index ? 1 : -1) * RULE.startOffset, state: "stand", until: RULE.openingSeconds,
    safeUntil: 0, lead: HAND.leadSeconds, owed: 0, seen: new Map(), attackAt: 0, lastPress: 0, hopStart: 0, slammed: false, answerAt: Infinity,
  }));
  let bumps = [];
  let nextId = 0;
  const score = [0, 0], idle = [0, 0], moments = [];
  let leaderAtTen = null;
  const free = (index) => bumps.every((bump) => bump.owner !== index);
  const land = (cat, index, now, noticeAt) => {
    if (free(index)) bumps.push({ id: nextId++, x: cat.x, direction: index ? -1 : 1, leg: 0, owner: index, noticeAt });
    Object.assign(cat, { state: "stand", until: now + RULE.landRestSeconds });
  };
  const decide = (cat, index, now, canPress) => {
    const plan = cat.plan, rival = cats[1 - index], random = randoms[index];
    if (plan.still) return false;
    if (plan.interval && plan.mode === "a") {
      if (now < RULE.openingSeconds || now - cat.lastPress < plan.interval) return false;
      cat.lastPress = now;
      return canPress || cat.state === "hop";
    }
    const last = now >= RULE.roundSeconds - 15;
    if (plan.behind && !last && score[index] >= score[1 - index]) return false;
    if (cat.state === "hang") return canPress;
    const mine = [];
    for (const bump of bumps) {
      if (bump.owner !== index && now < bump.noticeAt) continue;
      for (const [time, leg] of arrivals(bump, cat.x)) {
        const key = bump.id * 2 + leg;
        const isFront = (bump.owner === index) === (leg === 1);
        if (!cat.seen.has(key)) cat.seen.set(key, random() < (isFront ? HAND.seenFront : HAND.seenBehind));
        if (cat.seen.get(key)) mine.push(time);
      }
    }
    mine.sort((a, b) => a - b);
    const next = mine[0] ?? Infinity;
    if (cat.state === "hop") {
      // 第一个 bump 过去之后提前落地，再跳第二个
      const left = cat.until - now;
      return Boolean(plan.slam) && !cat.slammed && now - cat.hopStart > 0.12 && left > RULE.slamSeconds
        && next > RULE.slamSeconds + RULE.landRestSeconds + 0.03 && next < left + RULE.landRestSeconds;
    }
    if (!canPress) return false;
    if (plan.answerNow) {
      if (now < cat.answerAt) return false;
      cat.answerAt = Infinity;
      return true;
    }
    if (plan.dodge && next <= cat.lead) {
      if (!plan.owed) return true;
      if (cat.owed > 0) { cat.owed -= 1; return true; }
      return false;
    }
    let presses = false;
    const distance = Math.abs(rival.x - cat.x) / RULE.bumpSpeed;
    const others = !plan.attack || !free(index) || now < cat.attackAt ? [] : bumps.flatMap((bump) => arrivals(bump, rival.x).map(([time]) => time));
    const hit = RULE.hopSeconds + distance;
    const holds = plan.lead && score[index] - score[1 - index] >= plan.lead;
    if (plan.attack === "always") presses = free(index);
    if (plan.attack === "designer" && !holds && next > 1 && now >= cat.attackAt && rival.state !== "hang" && free(index)) {
      presses = others.length === 0 || others.some((time) => hit - time > 0.28 && hit - time < 0.7);
    }
    if (plan.attack === "ahead" && free(index) && now >= cat.attackAt) {
      // 自己落地之后要有时间再跳；对手的保护要已经结束；两个 bump 到达对手的间隔要短
      const isSafe = mine.every((time) => time > RULE.hopSeconds + RULE.landRestSeconds + 0.15);
      const back = rival.state === "hang" ? rival.until - RULE.hangSeconds + RULE.climbSeconds + RULE.safeSeconds : rival.safeUntil;
      const echo = hit + 2 * (index ? rival.x : RULE.lineLength - rival.x) / RULE.bumpSpeed;
      const pairs = (time) => Math.abs(hit - time) > 0.2 && Math.abs(hit - time) < 0.6 || Math.abs(echo - time) > 0.2 && Math.abs(echo - time) < 0.6;
      presses = isSafe && now + hit > back && (others.length === 0 || others.some(pairs));
    }
    if (presses) cat.attackAt = now + between(random, 0.1, 0.3);
    if (!presses && plan.interval && now - cat.lastPress >= plan.interval) {
      presses = next > RULE.hopSeconds + RULE.landRestSeconds + HAND.leadSeconds;
      if (presses) cat.added = (cat.added ?? 0) + 1;
    }
    return presses;
  };
  for (let now = 0; now < RULE.roundSeconds - 1e-9; now += STEP) {
    if (leaderAtTen === null && now >= RULE.roundSeconds - 10) leaderAtTen = Math.sign(score[1] - score[0]);
    cats.forEach((cat, index) => {
      const canPress = (cat.state === "stand" && now >= cat.until)
        || (cat.state === "hang" && now >= cat.until - RULE.hangSeconds + RULE.climbSeconds);
      if (!canPress && (cat.state !== "hop" || cat.slammed || RULE.slamSeconds >= RULE.hopSeconds)) idle[index] += STEP;
      let presses = decide(cat, index, now, canPress);
      if (replay === index && now >= RULE.roundSeconds - 10) presses = false;
      if (presses) {
        cat.lastPress = now;
        cat.lead = HAND.leadSeconds + between(randoms[index], -HAND.leadSpread, HAND.leadSpread);
        cats[1 - index].owed += 1;
        cats[1 - index].answerAt = Math.min(cats[1 - index].answerAt, now + HAND.reactSeconds);
        if (cat.state === "hang") {
          cat.safeUntil = now + RULE.safeSeconds;
          land(cat, index, now, now + HAND.reactSeconds);
        } else if (cat.state === "hop") {
          if (!cat.slammed) Object.assign(cat, { slammed: true, until: Math.min(cat.until, now + RULE.slamSeconds) });
        } else Object.assign(cat, { state: "hop", until: now + RULE.hopSeconds, hopStart: now, slammed: false });
      }
      if (cat.state !== "hang" && !cat.plan.still) {
        const side = index ? 1 : -1;
        const goal = cat.plan.goal === "crowd" ? cats[1 - index].x + side * RULE.catGap : middle + side * cat.plan.goal;
        cat.x += clamp(goal - cat.x, -RULE.walkSpeed * STEP, RULE.walkSpeed * STEP);
        cat.x = clamp(cat.x, RULE.postGap, RULE.lineLength - RULE.postGap);
      }
      if (cat.state === "hop" && now >= cat.until) land(cat, index, now, (cat.slammed ? now : cat.hopStart) + HAND.reactSeconds);
      if (cat.state === "hang" && now >= cat.until) {
        cat.safeUntil = now + RULE.safeSeconds;
        Object.assign(cat, { state: "stand", until: now });
      }
    });
    const overlap = RULE.catGap - cats[1].x + cats[0].x;
    if (overlap > 0) {
      cats[0].x = clamp(cats[0].x - overlap / 2, RULE.postGap, RULE.lineLength);
      cats[1].x = clamp(cats[0].x + RULE.catGap, 0, RULE.lineLength - RULE.postGap);
      cats[0].x = Math.min(cats[0].x, cats[1].x - RULE.catGap);
    }
    for (const bump of bumps) {
      const before = bump.x;
      bump.x += bump.direction * RULE.bumpSpeed * STEP;
      cats.forEach((cat, index) => {
        if (bump.isUsed || before === cat.x || (before - cat.x) * (bump.x - cat.x) > 0 || cat.state !== "stand" || now < cat.safeUntil) return;
        bump.isUsed = true;
        Object.assign(cat, { state: "hang", until: now + RULE.hangSeconds });
        score[1 - index] += bump.owner === index ? RULE.echoPoints : RULE.tossPoints;
        if (bump.owner !== index) moments.push(now);
      });
      if (bump.x <= 0 || bump.x >= RULE.lineLength) {
        if (bump.leg === 1) bump.isUsed = true;
        bump.leg += 1;
        bump.x = clamp(bump.x, 0, RULE.lineLength);
        bump.direction = -bump.direction;
      }
    }
    bumps = bumps.filter((bump) => !bump.isUsed);
  }
  const winner = score[0] === score[1] ? null : Number(score[1] > score[0]);
  return { score, idle, moments, winner, leaderAtTen, added: cats.map((cat) => cat.added ?? 0) };
}

const play = (row, column, rounds = 200) => runCell((plans, seed) => playRound(plans, seed), row, column, rounds);
const show = (row, column, rounds) => { const cell = play(row, column, rounds); reportCell(`${row} / ${column}`, cell); return cell; };
const lead = (cell) => cell.row - cell.column;
console.log(JSON.stringify({ RULE, HAND }));

let best = process.argv[4] ?? "act";
if (!process.argv[4] && lead(show("far", "act")) > 0) best = "far";
// 比 Act 多赢 15 点的计划成为 Act
const ODD = ["act", "far", "dodgeOnly", "dodgeSlam", "post", "farPost", "dodgePost", "crowd", "take", "always", "leadThenDodge", "mash"];
for (let pass = 0; pass < 4; pass += 1) {
  console.log(`-- G-36, Act = ${best}`);
  const rows = ODD.filter((name) => name !== best).map((name) => [name, lead(show(name, best))]).sort((a, b) => b[1] - a[1]);
  if (rows[0][1] < 30 || process.argv[4]) break;
  best = rows[0][0];
}
PLANS.behind = { ...PLANS[best], behind: true };
// 只量时钟行缺的格子，与全部计划两两之间的 E1
const clockNames = [];
for (const interval of [0.1, 0.15, 0.3, 0.42, 0.5, 0.6, 0.7, 1.2, 1.4, 2.9]) {
  for (const mode of ["a", "b"]) {
    const name = `clock-${interval}-${mode}`;
    PLANS[name] = { ...PLANS[best], interval, mode };
    clockNames.push(name);
    for (const column of ["answer", "behind"]) show(name, column);
  }
}
const everyPlan = [best, "answer", "behind", "never", ...clockNames];
let pairCount = 0, endedCount = 0;
everyPlan.forEach((row, index) => {
  for (const column of everyPlan.slice(index)) {
    pairCount += 1;
    endedCount += play(row, column, 100).results.filter((result) => [0, 1, null].includes(result.winner)).length;
  }
});
console.log(`E1: ${pairCount} pairs, ${endedCount} of ${pairCount * 100} rounds ended at ${RULE.roundSeconds} s with a winner or a draw`);
process.exit(0);
console.log(`-- Q5, Act = ${best}`);
const acting = show(best, best);
reportScores("Act / Act", acting);
const waits = ["never", "answer", "answerNow"];
const wait = waits.map((name) => [name, show(name, best).row]).sort((a, b) => b[1] - a[1])[0][0];
console.log(`Wait = ${wait}`);
for (const row of [best, wait, "behind"]) for (const column of [best, wait, "behind"]) show(row, column);
show("never", "never");
for (const interval of [0.1, 0.15, 0.3, 0.42, 0.5, 0.6, 0.7, 1.2, 1.4, 2.9]) {
  const base = PLANS[best];
  PLANS.a = { ...base, interval, mode: "a" };
  PLANS.b = { ...base, interval, mode: "b" };
  const a = play("a", best), b = play("b", best);
  const added = b.results.reduce((sum, result) => sum + Math.max(...result.added), 0) / b.results.length;
  console.log(`clock ${interval} s: a ${a.row / 2} to ${a.column / 2}; b ${b.row / 2} to ${b.column / 2}, added presses ${added.toFixed(1)} a round`);
}
reportMoment("N2", acting);
reportIdle("Q6 Act", acting, RULE.roundSeconds);
reportIdle("Q6 mash", play("mash", "mash"), RULE.roundSeconds);
console.log("-- E1");
const names = [best, wait, "behind", "a", "b", "never"];
let ended = 0;
for (const row of names) for (const column of names) ended += play(row, column, 100).results.filter((result) => result.winner !== undefined).length;
console.log(`E1: ${ended} of ${names.length ** 2 * 100} rounds ended at ${RULE.roundSeconds} s with a winner or a draw`);
let counted = 0, changed = 0, turned = 0;
for (let seed = 1; seed <= 1000; seed += 1) {
  const result = playRound([best, best], seed);
  if (!result.leaderAtTen) continue;
  counted += 1;
  const leader = result.leaderAtTen > 0 ? 1 : 0;
  if (result.winner === leader) continue;
  changed += 1;
  if (playRound([best, best], seed, 1 - leader).winner === leader) turned += 1;
}
console.log(`E2: leader at ten in ${counted}, changed ${changed}, turned by a press ${turned}`);
