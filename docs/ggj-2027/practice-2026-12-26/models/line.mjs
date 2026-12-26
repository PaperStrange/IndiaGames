// "Get Off My Line"：两只猫站在一根晾衣绳上，每次落地送出两个 bump，bump 在柱子上反射一次
import { STEP_SECONDS, between, clamp, createRandom, reportCell, reportIdle, reportMoment, reportScores, runCell } from "./lib.mjs";

const RULE = {
  roundSeconds: 60,
  lineLength: 1000,
  walkSpeed: 160,
  tossPoints: 2,
  echoPoints: 1,
  hopSeconds: 0.42,
  slamSeconds: 0.1,
  landRestSeconds: 0.15,
  bumpSpeed: 560,
  bumpReach: 22,
  bounces: 1,
  hangSeconds: 1.2,
  climbSeconds: 0.5,
  safeSeconds: 0.6,
  catGap: 120,
  startOffset: 250,
  openingSeconds: 0.7,
};
// 看漏的机会是 model 的假设：从背后来的 bump 更容易看漏
const HAND = { leadSeconds: 0.2, leadSpread: 0.07, seenFront: 0.92, seenBehind: 0.8, clearSeconds: 1, followLow: 0.28, followHigh: 0.7 };

// bump 到达 x 的秒数，反射之后的那一次也算
function arrivals(bump, x) {
  const direct = (x - bump.x) / (bump.direction * RULE.bumpSpeed);
  const times = direct >= 0 ? [direct] : [];
  if (bump.bounces > 0) {
    const wall = bump.direction > 0 ? RULE.lineLength : 0;
    times.push((Math.abs(wall - bump.x) + Math.abs(wall - x)) / RULE.bumpSpeed);
  }
  return times;
}

function playRound(plans, seed) {
  const random = createRandom(seed);
  const middle = RULE.lineLength / 2;
  const cats = plans.map((plan, index) => ({
    plan, x: middle + (index === 0 ? -1 : 1) * RULE.startOffset, state: "stand", until: RULE.openingSeconds, safeUntil: 0,
    lead: HAND.leadSeconds, answersOwed: 0, seen: new Map(), attackAt: 0, nextMashAt: 0,
  }));
  let bumps = [];
  let nextBumpId = 0;
  const score = [0, 0];
  const idle = [0, 0];
  const moments = [];
  const land = (cat, index, now) => {
    // 只朝对手的方向送出，从对手背后的柱子反射回来
    // 自己的 bump 还在绳上时，落地不再送出新的
    if (bumps.every((bump) => bump.owner !== index)) bumps.push({ id: nextBumpId++, x: cat.x, direction: index === 0 ? 1 : -1, bounces: RULE.bounces, owner: index });
    Object.assign(cat, { state: "stand", until: now + RULE.landRestSeconds });
  };
  for (let now = 0; now < RULE.roundSeconds; now += STEP_SECONDS) {
    cats.forEach((cat, index) => {
      const rival = cats[1 - index];
      const canPress = (cat.state === "stand" && now >= cat.until) || (cat.state === "hang" && now >= cat.until - RULE.hangSeconds + RULE.climbSeconds);
      // 在空中按键会提前落地，所以空中的键也有作用
      if (!canPress && cat.state !== "hop") idle[index] += STEP_SECONDS;
      const mine = [];
      for (const bump of bumps) {
        for (const time of arrivals(bump, cat.x)) {
          const key = `${bump.id}:${bump.bounces}`;
          if (!cat.seen.has(key)) {
            const isFront = Math.sign(bump.x - cat.x) === Math.sign(rival.x - cat.x);
            cat.seen.set(key, random() < (isFront ? HAND.seenFront : HAND.seenBehind));
          }
          if (cat.seen.get(key)) mine.push(time);
        }
      }
      const next = mine.length === 0 ? Infinity : Math.min(...mine);
      let presses = false;
      if (canPress && cat.state === "hang") presses = cat.plan !== "never";
      else if (canPress && next <= cat.lead) {
        if (cat.plan === "act") presses = true;
        if (cat.plan === "answer" && cat.answersOwed > 0) { presses = true; cat.answersOwed -= 1; }
      } else if (canPress && cat.plan === "act" && next > HAND.clearSeconds && now >= cat.attackAt && rival.state !== "hang"
        && bumps.every((bump) => bump.owner !== index)) {
        // 落地后的 bump 紧跟在另一个 bump 后面到达对手，对手一次跳不过两个；绳子安静时先送出第一个
        const hit = RULE.hopSeconds + Math.abs(rival.x - cat.x) / RULE.bumpSpeed;
        const others = bumps.flatMap((bump) => arrivals(bump, rival.x));
        presses = others.length === 0 || others.some((time) => hit - time > HAND.followLow && hit - time < HAND.followHigh);
        if (presses) cat.attackAt = now + between(random, 0.1, 0.3);
      }
      if (cat.plan === "mash" && now >= cat.nextMashAt) {
        cat.nextMashAt = now + 1 / 7.5;
        presses = canPress;
        if (cat.state === "hop") cat.until = Math.min(cat.until, now + RULE.slamSeconds);
      }
      if (presses) {
        cat.lead = HAND.leadSeconds + between(random, -HAND.leadSpread, HAND.leadSpread);
        rival.answersOwed += 1;
        if (cat.state === "hang") {
          cat.safeUntil = now + RULE.safeSeconds;
          land(cat, index, now);
        } else Object.assign(cat, { state: "hop", until: now + RULE.hopSeconds });
      }
      // 两只猫都向中间靠，路程短，对手的时间就短
      if (cat.state !== "hang" && cat.plan !== "never") {
        const goal = middle + (index === 0 ? -1 : 1) * 110;
        cat.x += clamp(goal - cat.x, -1, 1) * RULE.walkSpeed * STEP_SECONDS;
      }
      if (cat.state === "hop" && now >= cat.until) land(cat, index, now);
      if (cat.state === "hang" && now >= cat.until) {
        cat.safeUntil = now + RULE.safeSeconds;
        Object.assign(cat, { state: "stand", until: now });
      }
    });
    if (cats[1].x - cats[0].x < RULE.catGap) {
      const push = (RULE.catGap - cats[1].x + cats[0].x) / 2;
      cats[0].x -= push;
      cats[1].x += push;
    }
    for (const bump of bumps) {
      const before = bump.x;
      bump.x += bump.direction * RULE.bumpSpeed * STEP_SECONDS;
      cats.forEach((cat, index) => {
        const crosses = (before - cat.x) * (bump.x - cat.x) <= 0 && before !== cat.x;
        if (!crosses || cat.state !== "stand" || now < cat.safeUntil || bump.bounces < 0) return;
        // bump 把猫抛出去之后就消失
        bump.bounces = -1;
        Object.assign(cat, { state: "hang", until: now + RULE.hangSeconds });
        score[1 - index] += bump.owner === index ? RULE.echoPoints : RULE.tossPoints;
        if (bump.owner !== index) moments.push(now);
      });
      if (bump.x < 0 || bump.x > RULE.lineLength) {
        bump.bounces -= 1;
        bump.x = clamp(bump.x, 0, RULE.lineLength);
        bump.direction = -bump.direction;
      }
    }
    bumps = bumps.filter((bump) => bump.bounces >= 0);
  }
  return { score, idle, moments, winner: score[0] === score[1] ? null : Number(score[1] > score[0]) };
}

Object.assign(RULE, JSON.parse(process.argv[2] ?? "{}"));
Object.assign(HAND, JSON.parse(process.argv[3] ?? "{}"));
console.log(JSON.stringify({ RULE, HAND }));
const cell = (row, column) => runCell(playRound, row, column, 200);
const acting = cell("act", "act");
reportCell("Act / Act", acting);
reportScores("Act / Act", acting);
for (const rival of ["never", "answer", "mash"]) reportCell(`N1 Act / ${rival}`, cell("act", rival));
reportCell("never / never", cell("never", "never"));
reportMoment("N2 toss by the rival's bump", acting);
reportIdle("Q6 Act", acting, RULE.roundSeconds);
reportIdle("Q6 7.5 presses a second", cell("mash", "mash"), RULE.roundSeconds);
