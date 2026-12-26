// "Bless You!"：打喷嚏把自己的 germ 交给对手，结束时 germ 少的人赢
import { STEP_SECONDS, between, clamp, createRandom, reportCell, reportIdle, reportMoment, reportScores, runCell } from "./lib.mjs";

const RULE = {
  roundSeconds: 75,
  field: { width: 1000, height: 520 },
  walkSpeed: 300,
  breathWalkSpeed: 170,
  startGerms: 10,
  growSeconds: 5,
  fullBreathSeconds: 2.5,
  holdSeconds: 1.5,
  smallReach: 130,
  fullReach: 280,
  halfAngle: Math.PI / 6,
  smallGerms: 1,
  fullGerms: 5,
  sneezeRestSeconds: 0.8,
  tumbleSeconds: 0.8,
  blowDistance: 160,
  safeSeconds: 0.8,
  startOffset: 250,
  openingSeconds: 0.7,
};
const HAND = { answerLow: 0.22, answerHigh: 0.4, turnSeconds: 0.12, reachMargin: 0.85 };

const quantise = (angle) => Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
const angleGap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const breathOf = (player, now) => clamp((now - player.breathAt) / RULE.fullBreathSeconds, 0, 1);
const reachOf = (breath) => RULE.smallReach + (RULE.fullReach - RULE.smallReach) * breath;
const germsOf = (breath) => (breath >= 1 ? RULE.fullGerms : RULE.smallGerms);

function playRound(plans, seed) {
  const random = createRandom(seed);
  const { width, height } = RULE.field;
  const people = plans.map((plan, index) => ({
    plan, x: width / 2 + (index === 0 ? -1 : 1) * RULE.startOffset, y: height / 2, facing: index === 0 ? 0 : Math.PI,
    germs: RULE.startGerms, breathAt: null, restUntil: RULE.openingSeconds, tumbleUntil: 0, safeUntil: 0, replanAt: 0,
    moveAngle: null, answerDelay: between(random, HAND.answerLow, HAND.answerHigh), answersOwed: 0, side: random() < 0.5 ? 1 : -1, tapAt: 0,
  }));
  const idle = [0, 0];
  const moments = [];
  let growAt = RULE.growSeconds;
  let lastHitBy = null;

  const sneeze = (person, index, now) => {
    const breath = breathOf(person, now);
    const rival = people[1 - index];
    person.breathAt = null;
    person.restUntil = now + RULE.sneezeRestSeconds;
    person.answerDelay = between(random, HAND.answerLow, HAND.answerHigh);
    person.side = random() < 0.5 ? 1 : -1;
    const distance = Math.hypot(rival.x - person.x, rival.y - person.y);
    const angle = Math.atan2(rival.y - person.y, rival.x - person.x);
    if (distance > reachOf(breath) || angleGap(angle, person.facing) > RULE.halfAngle || now < rival.safeUntil) return;
    lastHitBy = index;
    const given = Math.min(person.germs, germsOf(breath));
    person.germs -= given;
    rival.germs += given;
    // 吸到一半的一口气留着，对手的键照常有用
    rival.tumbleUntil = now + RULE.tumbleSeconds;
    rival.safeUntil = now + RULE.safeSeconds;
    rival.x = clamp(rival.x + Math.cos(angle) * RULE.blowDistance, 0, width);
    rival.y = clamp(rival.y + Math.sin(angle) * RULE.blowDistance, 0, height);
    if (breath >= 1) moments.push(now);
  };

  // plan 决定：朝哪里走、是否按着键
  const decide = (person, rival, now) => {
    const distance = Math.hypot(rival.x - person.x, rival.y - person.y);
    const angle = Math.atan2(rival.y - person.y, rival.x - person.x);
    const breath = person.breathAt === null ? 0 : breathOf(person, now);
    const rivalBreath = rival.breathAt === null ? 0 : breathOf(rival, now);
    const isThreatened = rival.breathAt !== null && now - rival.breathAt > person.answerDelay && distance < reachOf(rivalBreath) + 50;
    const canHit = distance < reachOf(breath) * HAND.reachMargin && now >= rival.safeUntil && angleGap(quantise(angle), person.facing) < 0.1;
    if (person.plan === "never") return { move: isThreatened || distance < 380 ? awayFrom(person, angle, distance) : null, hold: false };
    if (person.plan === "answer") {
      if (person.breathAt !== null) return { move: angle, hold: !canHit };
      if (person.answersOwed > 0 && distance < 300) { person.answersOwed -= 1; return { move: angle, hold: true }; }
      return { move: isThreatened ? awayFrom(person, angle, distance) : null, hold: false };
    }
    // quick：靠近就立刻放一个小喷嚏；chase：吸着气一直追，一够得到就放
    if (person.plan === "quick") return { move: angle, hold: person.breathAt === null && distance < RULE.smallReach * HAND.reachMargin && now >= rival.safeUntil };
    if (person.plan === "chase") return { move: angle, hold: person.breathAt === null || !canHit };
    // press：一直追，吸满才放
    if (person.plan === "press") return { move: angle, hold: breath < 1 || !canHit };
    if (person.plan === "mash") return { move: angle, hold: person.breathAt === null };
    // act：在对手够不到的地方吸满，走近，再放出去；对手快吸满时向旁边走
    if (person.breathAt === null) return { move: isThreatened ? awayFrom(person, angle, distance) : distance > 420 ? angle : angle + Math.PI, hold: true };
    if (breath >= 1) return { move: angle, hold: !canHit };
    if (rivalBreath > breath && canHit) return { move: angle, hold: false };
    return { move: distance < 360 ? awayFrom(person, angle, distance) : angle, hold: true };
  };

  // 向旁边与后面走；靠墙时换一边
  function awayFrom(person, angle, distance) {
    const wish = angle + Math.PI - person.side * (distance < 220 ? 0.6 : 1.1);
    const aheadX = person.x + Math.cos(wish) * 90;
    const aheadY = person.y + Math.sin(wish) * 90;
    if (aheadX < 0 || aheadX > width || aheadY < 0 || aheadY > height) {
      const toMiddle = Math.atan2(height / 2 - person.y, width / 2 - person.x);
      return angleGap(toMiddle, angle) < 0.6 ? toMiddle + person.side * 0.9 : toMiddle;
    }
    return wish;
  }

  for (let now = 0; now < RULE.roundSeconds; now += STEP_SECONDS) {
    if (now >= growAt) { growAt += RULE.growSeconds; for (const person of people) person.germs += 1; }
    for (const index of random() < 0.5 ? [0, 1] : [1, 0]) {
      const person = people[index];
      const rival = people[1 - index];
      if (now < person.restUntil) idle[index] += STEP_SECONDS;
      if (now < person.replanAt) { walk(person, now); continue; }
      person.replanAt = now + HAND.turnSeconds * between(random, 0.6, 1.4);
      const { move, hold } = decide(person, rival, now);
      person.moveAngle = move === null ? null : quantise(move);
      if (hold && person.breathAt === null && now >= person.restUntil) { person.breathAt = now; rival.answersOwed = 1; }
      else if (!hold && person.breathAt !== null) sneeze(person, index, now);
      walk(person, now);
    }
    people.forEach((person, index) => {
      if (person.breathAt !== null && now - person.breathAt >= RULE.fullBreathSeconds + RULE.holdSeconds) sneeze(person, index, now);
    });
  }

  function walk(person, now) {
    if (person.moveAngle === null || now < person.tumbleUntil) return;
    const speed = person.breathAt === null ? RULE.walkSpeed : RULE.breathWalkSpeed;
    person.facing = person.moveAngle;
    person.x = clamp(person.x + Math.cos(person.moveAngle) * speed * STEP_SECONDS, 0, width);
    person.y = clamp(person.y + Math.sin(person.moveAngle) * speed * STEP_SECONDS, 0, height);
  }

  const score = people.map((person) => person.germs);
  // germ 一样多时，最后打中对手的人赢
  return { score, idle, moments, winner: score[0] === score[1] ? lastHitBy : Number(score[1] < score[0]) };
}

Object.assign(RULE, JSON.parse(process.argv[2] ?? "{}"));
Object.assign(HAND, JSON.parse(process.argv[3] ?? "{}"));
console.log(JSON.stringify({ RULE, HAND }));
// 第三个参数选出当作 "Act" 的 plan
const ACT = process.argv[4] ?? "press";
const named = (plan) => (plan === "act" ? ACT : plan === "designer" ? "act" : plan);
const cell = (row, column) => runCell(playRound, named(row), named(column), 200);
const acting = cell("act", "act");
reportCell("Act / Act", acting);
reportScores("Act / Act (germs)", acting);
for (const rival of ["never", "answer", "chase", "designer", "press"]) reportCell(`N1 Act / ${rival}`, cell("act", rival));
reportCell("Preparation: full breath / quick", cell("act", "quick"));
reportCell("Act / mash", cell("act", "mash"));
reportCell("never / never", cell("never", "never"));
reportMoment("N2 full sneeze that hits", acting);
reportIdle("Q6 Act", acting, RULE.roundSeconds);
reportIdle("Q6 7.5 presses a second", cell("mash", "mash"), RULE.roundSeconds);
