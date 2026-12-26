// 第二个 model：对手的位置和呼吸晚 0.2 到 0.35 秒才看见；被吹走的人在 flySeconds 内滑开
import { between, clamp, createRandom } from "../lib.mjs";

const DT = 1 / 30;

const RULE = {
  roundSeconds: 75, width: 1000, height: 520, walkSpeed: 300, breathWalkSpeed: 170, startGerms: 10, growSeconds: 5,
  fullBreathSeconds: 2.5, holdSeconds: 1.5, smallReach: 130, fullReach: 280, smallGerms: 1, fullGerms: 5,
  sneezeRestSeconds: 0.8, tumbleSeconds: 0.8, safeSeconds: 0.8, blowDistance: 160, startOffset: 250, openingSeconds: 0.7,
  flySeconds: 0.3, canSneezeInTumble: true, missGerms: 0, isChainExact: false,
  puddleGerms: 0, puddleSeconds: 10, puddleDistance: 200, puddleRadius: 45, puddleSeenShare: 0.7,
};
Object.assign(RULE, JSON.parse(process.argv[2] ?? "{}"));
const PART = process.argv[3] ?? "all";
const HALF_ANGLE = Math.PI / 6;
const EIGHTH = Math.PI / 4;
const gap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// evade: 对手快吸满时躲开；keep: 自己没吸满时想保持的距离；releaseAt: 吸到几成就放；flee: 领先时只逃
const PLANS = {
  designer: { releaseAt: 1, keep: 0 },
  dodge300: { releaseAt: 1, keep: 300, evade: true },
  dodge380: { releaseAt: 1, keep: 380, evade: true },
  dodge450: { releaseAt: 1, keep: 450, evade: true },
  dodgeOnly: { releaseAt: 1, keep: 0, evade: true },
  careful: { releaseAt: 1, keep: 380, evade: true, evadeFull: true },
  counter: { releaseAt: 1, keep: 380, evade: true, startOnRest: true },
  counter320: { releaseAt: 1, keep: 320, evade: true, startOnRest: true },
  hitAndRun: { releaseAt: 1, keep: 0, evade: true, flee: true },
  hitAndRunPlain: { releaseAt: 1, keep: 0, flee: true },
  never: { never: true, evade: true, keep: 380 },
  accept: { never: true, accept: true },
  answer: { releaseAt: 1, answer: true, evade: true, keep: 380 },
  behind: { releaseAt: 1, keep: 0, late: true },
  quick: { releaseAt: 0, keep: 0 },
  prep20: { releaseAt: 0.2, keep: 0 }, prep40: { releaseAt: 0.4, keep: 0 },
  prep60: { releaseAt: 0.6, keep: 0 }, prep80: { releaseAt: 0.8, keep: 0 },
  burst: { releaseAt: 9, keep: 0 },
  mash: { mash: true, keep: 0 },
  // 满的喷嚏打中之后，一直追着放小喷嚏，直到有一个没打中；behind 只在对手背对时追
  chain320: { releaseAt: 1, keep: 320, evade: true, startOnRest: true, chain: "any" },
  chain320Behind: { releaseAt: 1, keep: 320, evade: true, startOnRest: true, chain: "behind" },
  chainWalk: { releaseAt: 1, keep: 0, chain: "any" },
  chainWalkBehind: { releaseAt: 1, keep: 0, chain: "behind" },
};

function playRound(planA, planB, seed, mutedIndex = -1) {
  const people = [planA, planB].map((plan, index) => ({
    plan, random: createRandom(seed * 7 + index * 3 + 1), x: RULE.width / 2 + (index ? 1 : -1) * RULE.startOffset, y: RULE.height / 2,
    facing: index ? Math.PI : 0, germs: RULE.startGerms, breathAt: null, restUntil: RULE.openingSeconds, tumbleUntil: 0, safeUntil: 0,
    move: null, replanAt: 0, vx: 0, vy: 0, flyUntil: 0, owed: 0, idle: 0, sneezes: 0, fulls: 0, hits: 0, past: [], sinceExtra: 0,
    isChaining: false, chainedAt: 0, chains: [],
  }));
  const order = createRandom(seed * 7 + 5);
  const moments = [];
  let puddles = [], stepped = 0;
  let lastHit = null, growAt = RULE.growSeconds, leaderAtTen = null, noHitSince = 0, longestQuiet = 0;
  const breathOf = (p, now) => (p.breathAt === null ? 0 : clamp((now - p.breathAt) / RULE.fullBreathSeconds, 0, 1));
  const reachOf = (b) => RULE.smallReach + (RULE.fullReach - RULE.smallReach) * b;
  const leader = () => (people[0].germs === people[1].germs ? lastHit : Number(people[1].germs < people[0].germs));

  function sneeze(index, now) {
    const p = people[index], r = people[1 - index], b = breathOf(p, now);
    p.breathAt = null; p.restUntil = now + RULE.sneezeRestSeconds; p.sneezes += 1;
    if (b >= 1) p.fulls += 1;
    const d = Math.hypot(r.x - p.x, r.y - p.y), a = d === 0 ? p.facing : Math.atan2(r.y - p.y, r.x - p.x);
    if (d > reachOf(b) || gap(a, p.facing) > HALF_ANGLE || now < r.safeUntil) {
      p.isChaining = false;
      p.germs += RULE.missGerms;
      if (b >= 1 && RULE.puddleGerms > 0) {
        puddles.push({
          x: clamp(p.x + Math.cos(p.facing) * RULE.puddleDistance, 0, RULE.width), y: clamp(p.y + Math.sin(p.facing) * RULE.puddleDistance, 0, RULE.height),
          from: now + 0.3, until: now + RULE.puddleSeconds, seenBy: people.map((person) => person.random() < RULE.puddleSeenShare),
        });
      }
      return;
    }
    const given = Math.min(p.germs, b >= 1 ? RULE.fullGerms : RULE.smallGerms);
    p.germs -= given; r.germs += given; lastHit = index;
    r.isChaining = false;
    const chain = p.plan.late ? ACT.chain : p.plan.chain;
    if (chain) {
      if (b >= 1) p.chains.push(0);
      else if (p.isChaining) p.chains[p.chains.length - 1] += 1;
      const isBehind = gap(r.facing, a) < Math.PI / 2;
      p.isChaining = (b >= 1 || p.isChaining) && (chain === "any" || isBehind);
      p.chainedAt = now;
    }
    longestQuiet = Math.max(longestQuiet, now - noHitSince); noHitSince = now;
    r.tumbleUntil = now + RULE.tumbleSeconds; r.safeUntil = now + RULE.safeSeconds; r.flyUntil = now + RULE.flySeconds;
    r.vx = Math.cos(a) * RULE.blowDistance / RULE.flySeconds; r.vy = Math.sin(a) * RULE.blowDistance / RULE.flySeconds;
    if (b >= 1) { moments.push(now); p.hits += 1; }
  }

  const meetsPuddle = (p, angle, speed) => puddles.some((puddle) => puddle.seenBy[p.index] && [0.15, 0.4].some((seconds) => Math.hypot(
    p.x + Math.cos(angle) * speed * seconds - puddle.x, p.y + Math.sin(angle) * speed * seconds - puddle.y) < RULE.puddleRadius + 5));

  // 八个方向里选 0.4 秒后离对手最远、又不贴墙的一个
  function away(p, seen) {
    const speed = p.breathAt === null ? RULE.walkSpeed : RULE.breathWalkSpeed;
    let best = 0, bestValue = -Infinity;
    for (let k = 0; k < 8; k += 1) {
      const x = clamp(p.x + Math.cos(k * EIGHTH) * speed * 0.4, 0, RULE.width), y = clamp(p.y + Math.sin(k * EIGHTH) * speed * 0.4, 0, RULE.height);
      const wall = Math.min(x, RULE.width - x, 150) + Math.min(y, RULE.height - y, 150);
      const value = Math.hypot(x - seen.x, y - seen.y) + 0.45 * wall + 8 * p.random() - (meetsPuddle(p, k * EIGHTH, speed) ? 120 : 0);
      if (value > bestValue) { bestValue = value; best = k; }
    }
    return best * EIGHTH;
  }

  // 看见的水坑挡在前面时，偏开 45 度
  function decide(p, r, now) {
    const wish = choose(p, r, now);
    if (puddles.length > 0 && wish.move !== null && wish.hold && meetsPuddle(p, wish.move, RULE.breathWalkSpeed)) {
      wish.move += meetsPuddle(p, wish.move + EIGHTH, RULE.breathWalkSpeed) ? -EIGHTH : EIGHTH;
    }
    return wish;
  }

  function choose(p, r, now) {
    let plan = p.plan;
    if (plan.late) plan = now < RULE.roundSeconds - 15 ? PLANS.never : ACT;
    const lag = between(p.random, 0.2, 0.35);
    const seen = r.past[Math.max(0, Math.round(now / DT) - Math.round(lag / DT)) % 32];
    const d = Math.hypot(seen.x - p.x, seen.y - p.y);
    const to = Math.round(Math.atan2(seen.y - p.y, seen.x - p.x) / EIGHTH) * EIGHTH;
    const b = breathOf(p, now);
    const rivalAge = seen.breathAt === null ? 0 : now - seen.breathAt;
    const danger = rivalAge > RULE.fullBreathSeconds - 0.6 && d < RULE.fullReach + 60;
    const reaches = d < reachOf(b) * 0.9 && now >= seen.safeUntil && gap(to, p.facing) < 0.1;
    if (p.isChaining && now - p.chainedAt > 2.5) p.isChaining = false;
    if (p.isChaining) {
      // 他自己吹走了对手，知道对手停在哪里、保护什么时候结束；对手能走动之后，位置照常晚看见
      // isChainExact：全程没有延迟，是人手做不到的上限
      const place = RULE.isChainExact || now < r.tumbleUntil ? r : seen;
      const straight = Math.round(Math.atan2(place.y - p.y, place.x - p.x) / EIGHTH) * EIGHTH;
      const lands = Math.hypot(place.x - p.x, place.y - p.y) < reachOf(b) * 0.9 && now >= r.safeUntil && gap(straight, p.facing) < 0.1;
      return { move: straight, hold: p.breathAt === null || !lands };
    }
    if (plan.accept) return { move: null, hold: false };
    if (plan.never || (plan.flee && leader() === p.index)) return { move: d < 480 ? away(p, seen) : null, hold: false };
    if (plan.mash) return { move: to, hold: p.breathAt === null };
    if (plan.every !== undefined) {
      const flees = b < 1 && ((ACT.keep && d < ACT.keep) || (ACT.evade && danger));
      return { move: flees ? away(p, seen) : to, hold: p.breathAt === null || now - p.breathAt < plan.every };
    }
    if (plan.extra !== undefined && p.breathAt !== null && now - p.restUntil + RULE.sneezeRestSeconds >= plan.extra && b < 0.5 && reaches) { p.sinceExtra += 1; return { move: to, hold: false }; }
    if (p.breathAt !== null && b >= plan.releaseAt && reaches) return { move: to, hold: false };
    let hold = true;
    if (plan.answer && p.breathAt === null) { hold = p.owed > 0; if (hold) p.owed = 0; }
    if (plan.startOnRest && p.breathAt === null) hold = seen.breathAt === null || d > 420;
    const ready = b >= plan.releaseAt;
    // 被喊的人：脸色出现 plan.call 秒后开始躲开
    const called = plan.call !== undefined && r.breathAt !== null && now - r.breathAt >= plan.shownAt + plan.call && d < RULE.fullReach + 60;
    if (called && !ready) return { move: away(p, seen), hold };
    if (plan.evade && danger && (!ready || plan.evadeFull)) return { move: away(p, seen), hold };
    if (!ready && d < plan.keep) return { move: away(p, seen), hold };
    return { move: to, hold };
  }

  people.forEach((p, i) => { p.index = i; });
  for (let step = 0; step * DT < RULE.roundSeconds; step += 1) {
    const now = step * DT;
    if (now >= growAt) { growAt += RULE.growSeconds; for (const p of people) p.germs += 1; }
    if (leaderAtTen === null && now >= RULE.roundSeconds - 10) { leaderAtTen = leader() ?? -1; if (mutedIndex >= 0) people[mutedIndex].breathAt = null; }
    for (const p of people) p.past[step % 32] = { x: p.x, y: p.y, breathAt: p.breathAt, safeUntil: p.safeUntil };
    if (puddles.length > 0) {
      puddles = puddles.filter((puddle) => {
        if (now < puddle.from) return true;
        for (const p of people) if (Math.hypot(p.x - puddle.x, p.y - puddle.y) < RULE.puddleRadius) { p.germs += RULE.puddleGerms; stepped += 1; return false; }
        return now < puddle.until;
      });
    }
    const first = order() < 0.5 ? 0 : 1;
    for (const index of [first, 1 - first]) {
      const p = people[index], r = people[1 - index];
      if (now < p.restUntil) p.idle += DT;
      if (now >= p.replanAt) {
        p.replanAt = now + between(p.random, 0.07, 0.15);
        const { move, hold } = decide(p, r, now);
        p.move = move;
        const muted = index === mutedIndex && now >= RULE.roundSeconds - 10;
        if (!muted) {
          if (hold && p.breathAt === null && now >= p.restUntil) { p.breathAt = now; r.owed = 1; }
          else if (!hold && p.breathAt !== null && (RULE.canSneezeInTumble || now >= p.tumbleUntil)) sneeze(index, now);
        }
      }
      if (p.breathAt !== null && now - p.breathAt >= RULE.fullBreathSeconds + RULE.holdSeconds) sneeze(index, now);
      if (now < p.flyUntil) { p.x = clamp(p.x + p.vx * DT, 0, RULE.width); p.y = clamp(p.y + p.vy * DT, 0, RULE.height); }
      else if (p.move !== null && now >= p.tumbleUntil) {
        const speed = p.breathAt === null ? RULE.walkSpeed : RULE.breathWalkSpeed;
        p.facing = p.move; p.x = clamp(p.x + Math.cos(p.move) * speed * DT, 0, RULE.width); p.y = clamp(p.y + Math.sin(p.move) * speed * DT, 0, RULE.height);
      }
    }
  }
  return { winner: leader(), leaderAtTen, moments, stepped,
    people: people.map(({ idle, fulls, hits, sinceExtra, chains }) => ({ idle, fulls, hits, sinceExtra, chains })), longestQuiet: Math.max(longestQuiet, RULE.roundSeconds - noHitSince) };
}

function cell(a, b, rounds = 200) {
  const out = { win: 0, loss: 0, draw: 0, results: [] };
  for (let i = 0; i < rounds; i += 1) {
    const swap = i % 2;
    const r = swap ? playRound(b, a, i + 1) : playRound(a, b, i + 1);
    if (r.winner === null) out.draw += 1; else if (r.winner === swap) out.win += 1; else out.loss += 1;
    out.results.push(r);
  }
  out.text = `${(100 * out.win / rounds).toFixed(1)} / ${(100 * out.loss / rounds).toFixed(1)} (draw ${(100 * out.draw / rounds).toFixed(1)})`;
  out.lead = 100 * (out.win - out.loss) / rounds;
  return out;
}
const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;

console.log("RULE", JSON.stringify(RULE));
const candidates = ["designer", "dodge300", "dodge380", "dodge450", "dodgeOnly", "careful", "counter", "counter320","hitAndRun", "hitAndRunPlain", "quick", "prep20", "prep40", "prep60", "prep80", "burst", "accept", "mash", "chain320", "chain320Behind", "chainWalk", "chainWalkBehind"];
// 几个 plan 互相克制，所以 Act 取最差的一格 lead 最高的那个；第四个参数直接指定
const contenders = ["designer", "dodge300", "dodge380", "counter", "counter320", "quick"];
let actName = process.argv[4];
if (actName === undefined) {
  const worst = contenders.map((n) => {
    const leads = contenders.map((m) => (m === n ? 0 : cell(PLANS[n], PLANS[m], 60).lead));
    console.log(`lead of ${n} over ${contenders.join(", ")}: ${leads.map((v) => v.toFixed(0)).join(", ")}`);
    return [n, Math.min(...leads)];
  });
  actName = worst.sort((x, y) => y[1] - x[1])[0][0];
}
let ACT = PLANS[actName];
console.log("ACT =", actName);
if (PART === "chain") {
  for (const name of ["chain320", "chain320Behind", "chainWalk", "chainWalkBehind"]) {
    const measured = cell(PLANS[name], ACT);
    const lengths = measured.results.flatMap((r) => r.people).flatMap((p) => p.chains);
    console.log(`${name} vs Act: ${measured.text}; full hits ${lengths.length}, followed by an early hit ${(100 * lengths.filter((n) => n > 0).length / lengths.length).toFixed(1)}%, `
      + `early hits after a full one, mean ${mean(lengths).toFixed(2)}, longest ${Math.max(...lengths)}`);
  }
  process.exit(0);
}
if (PART === "call") {
  for (const shownAt of [2.5, 1.0]) {
    const uncalled = cell({ ...ACT, evade: false }, ACT);
    console.log(`shown at breath ${shownAt} s, uncalled: ${uncalled.text}`);
    for (const call of [0.5, 1, 1.5, 2, 2.5, 3]) {
      const called = cell({ ...ACT, evade: false, call, shownAt }, ACT);
      console.log(`  delay ${call}: ${called.text}, gain ${((called.win - uncalled.win) / 2).toFixed(1)}`);
    }
  }
  process.exit(0);
}
if (PART === "duel") process.exit(0);
if (PART === "e2") { reportTurned(); process.exit(0); }
if (PART === "e1") { reportEnds(); process.exit(0); }
console.log("-- plans of G-36 against Act: wins / losses");
for (const n of candidates) console.log(n.padEnd(15), cell(PLANS[n], ACT).text);
const waits = ["never", "answer"].map((n) => [n, cell(PLANS[n], ACT)]).sort((x, y) => y[1].win - x[1].win);
const WAIT = PLANS[waits[0][0]];
console.log("-- Q5. Wait =", waits[0][0]);
const table = { Act: ACT, never: PLANS.never, answer: PLANS.answer, behind: PLANS.behind };
for (const r of Object.keys(table)) for (const c of Object.keys(table)) console.log(`${r} vs ${c}:`, cell(table[r], table[c]).text);
const actSelf = cell(ACT, ACT);
let clockPlans = [];
for (const every of [0.7, 0.8, 1.2, 1.5, 2.5, 4, 5]) {
  const a = { every }, b = { ...ACT, extra: every }, ca = cell(a, ACT), cb = cell(b, ACT);
  const added = mean(cb.results.map((r) => r.people[0].sinceExtra + r.people[1].sinceExtra));
  const useA = ca.win >= cb.win;
  clockPlans.push([`clock${every}`, useA ? a : b]);
  console.log(`By the clock ${every} s: a ${ca.text}; b ${cb.text}, added presses ${added.toFixed(1)} a round; stronger ${useA ? "a" : "b"}`);
  for (const other of ["answer", "never", "behind"]) console.log(`   vs ${other}:`, cell(useA ? a : b, PLANS[other]).text);
}
const firsts = actSelf.results.map((r) => r.moments[0] ?? 99).sort((x, y) => x - y);
console.log(`-- N2 within 15 s ${100 * firsts.filter((s) => s <= 15).length / 200}%, times ${mean(actSelf.results.map((r) => r.moments.length)).toFixed(1)}, first (middle) ${firsts[100].toFixed(1)} s`);
const shares = actSelf.results.flatMap((r) => r.people).filter((p) => p.fulls);
console.log(`full sneezes that miss ${(100 * (1 - mean(shares.map((p) => p.hits / p.fulls)))).toFixed(1)}%, longest time without a hit, mean ${mean(actSelf.results.map((r) => r.longestQuiet)).toFixed(1)} s; puddles stepped into ${mean(actSelf.results.map((r) => r.stepped)).toFixed(1)} a round`);
if (PART === "short") process.exit(0);
console.log("Act / quick", cell(ACT, PLANS.quick).text);
for (const [n, c] of [["Act", actSelf], ["mash", cell(PLANS.mash, PLANS.mash)]]) {
  // 滚动时按键仍有用，所以只有 rest 算作没有作用
  const worst = c.results.map((r) => Math.max(...r.people.map((p) => p.idle)));
  console.log(`Q6 ${n}: ${mean(worst).toFixed(1)} s (${(100 * mean(worst) / RULE.roundSeconds).toFixed(1)}%), highest ${Math.max(...worst).toFixed(1)}`);
}
if (PART === "all") { reportEnds(); reportTurned(); }

function reportEnds() {
const clocks = [0.7, 0.8, 1.2, 1.5, 2.5, 4, 5].flatMap((every) => [[`clock${every}a`, { every }], [`clock${every}b`, { ...ACT, extra: every }]]);
const all = [["Act", ACT], ["never", PLANS.never], ["answer", PLANS.answer], ["behind", PLANS.behind], ["designer", PLANS.designer], ...clocks];
let pairs = 0, rounds = 0;
for (let i = 0; i < all.length; i += 1) for (let j = i; j < all.length; j += 1) {
  pairs += 1;
  for (const r of cell(all[i][1], all[j][1], 100).results) { rounds += 1; if (![0, 1, null].includes(r.winner)) throw new Error("no result"); }
}
console.log(`E1: ${pairs} pairs, ${rounds} rounds, all end at ${RULE.roundSeconds} s with a winner or a draw`);
}

function reportTurned() {
let changed = 0, turned = 0, counted = 0;
for (let i = 1; i <= 1000; i += 1) {
  const r = playRound(ACT, ACT, i);
  if (r.leaderAtTen < 0) continue;
  counted += 1;
  if (r.winner === r.leaderAtTen) continue;
  changed += 1;
  if (playRound(ACT, ACT, i, 1 - r.leaderAtTen).winner === r.leaderAtTen) turned += 1;
}
console.log(`E2: ${counted} rounds with a leader, ${changed} changed, ${turned} turned by a press`);
}
