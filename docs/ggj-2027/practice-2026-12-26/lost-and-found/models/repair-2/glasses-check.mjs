import { STEP, WIDTH, HEIGHT, createRandom, distance, clampToRoom, moveTowards, momentShare, mean } from '../lib.mjs';

// 用法：node glasses-check.mjs '{"keyAlways":true,"shadowSeconds":0.5}' [part]
// keyAlways 为 true 时使用修改后的按键规则；其余字段直接替换规则数值
const RULE = {
  roundSeconds: 60, glassesSpeed: 260, flashPauseSeconds: 1, strideLength: 150, strideSeconds: 0.65, strideSpeedup: 0.95,
  minStrideSeconds: 0.35, footWobble: 55, footRadius: 70, shadowSeconds: 0.35, armLength: 90, patSeconds: 1.1, patDelaySeconds: 0.3,
  patRadius: 65, wearSeconds: 1.5, sneezeLength: 620, landSafeSeconds: 0.6, crackSafeSeconds: 1, crackPrice: 1,
  fullFlight: false, keyAlways: false, hurryLength: 150, hurryWobble: 55, kneelCallRadius: 150, noseLockSeconds: 0.3,
  reaction: 0.25, steerError: 25, recallSeconds: 1.5, cornerDelaySeconds: 0,
  ...JSON.parse(process.argv[2] ?? '{}'),
};
const part = process.argv[3] ?? 'all';
const angleTo = (from, to) => Math.atan2(to.y - from.y, to.x - from.x);
const beside = (point, angle, length) => ({ x: point.x + Math.cos(angle) * length, y: point.y + Math.sin(angle) * length });

// 飞行的落点。fullFlight 为 true：总是离男人 sneezeLength，方向转到最近的、落点离墙至少 60 px 的方向；否则墙会缩短飞行
const insideRoom = (point) => point.x >= 60 && point.x <= WIDTH - 60 && point.y >= 60 && point.y <= HEIGHT - 60;
function landing(man, angle) {
  if (!RULE.fullFlight) return clampToRoom(beside(man, angle, RULE.sneezeLength), 60);
  for (let turn = 0; turn <= Math.PI; turn += Math.PI / 360) {
    for (const side of [1, -1]) {
      const place = beside(man, angle + side * turn, RULE.sneezeLength);
      if (insideRoom(place)) return place;
    }
  }
  throw new Error(`no landing place from ${man.x}, ${man.y}`);
}
const CORNERS = [60, WIDTH - 60].flatMap((x) => [60, HEIGHT - 60].map((y) => ({ x, y })));

// 跳进角落：一落到鼻子上就尽早跳走。short 选择落点最近的方向，其余朝最近的角落跳；stay 在闪光处等，aside 站到旁边
function cornerPlan(view, plan) {
  const { man, glasses, keyWorks } = view;
  if (glasses.worn > 0) {
    const nearest = CORNERS.slice().sort((a, b) => distance(man, a) - distance(man, b))[0];
    let leapAngle = angleTo(man, nearest);
    if (plan.short) {
      const options = Array.from({ length: 48 }, (_, i) => (i * Math.PI) / 24).map((angle) => ({ angle, length: distance(man, landing(man, angle)) }));
      leapAngle = options.sort((a, b) => a.length - b.length)[0].angle;
    }
    // cornerDelaySeconds：键在鼻子上可用之后，手晚多久才按；Act 固定为 0.1
    return { press: keyWorks && view.time - view.wornAt > RULE.noseLockSeconds + RULE.cornerDelaySeconds, leapAngle };
  }
  if (man.mode === 'walk' && !man.called) return { press: keyWorks };
  if (man.mode === 'walk' && plan.aside) return actPlan(view, true);
  return { target: man.goal, press: man.mode === 'pat' && keyWorks && distance(glasses, man.goal) > RULE.patRadius && distance(man, glasses) < RULE.kneelCallRadius };
}

// 每个 plan 返回 { target, press, leapAngle }；躲开影子由 dodge 统一处理
function actPlan(view, lookAhead) {
  const { man, glasses, hand, keyWorks, time } = view;
  const gap = distance(man, glasses);
  if (glasses.worn > 0) {
    // 选择最近的墙，落点近，下一次重逢就快
    const nearWall = [0, 1, 2, 3].map((quarter) => (quarter * Math.PI) / 2 + 0.4)
      .map((angle) => ({ angle, length: distance(man, landing(man, angle)) }))
      .filter((option) => option.length > 230).sort((a, b) => a.length - b.length)[0];
    return { press: RULE.keyAlways && keyWorks && time - view.wornAt > RULE.noseLockSeconds + 0.1, leapAngle: nearWall ? nearWall.angle + hand.gauss(0.2) : 0 };
  }
  if (man.mode === 'pat') {
    const away = distance(glasses, man.goal);
    return { target: beside(man.goal, angleTo(man.goal, glasses), 25), press: RULE.keyAlways && keyWorks && away > 150 && gap < RULE.kneelCallRadius };
  }
  if (!man.called) {
    // lookAhead：先朝男人走近，再闪光，让他少走几步
    if (lookAhead && gap > 420) return { target: man };
    return { press: keyWorks };
  }
  const line = angleTo(man, man.goal);
  if (RULE.keyAlways && lookAhead && distance(man, man.goal) > 330) {
    const closer = distance(man, man.goal) - gap;
    return { target: beside(man, line, 260), press: keyWorks && gap > 240 && closer > 110 };
  }
  // designer 的站位在目标后方 95 px；lookAhead 站在路线侧面 105 px
  const side = Math.sin(angleTo(man.goal, glasses) - line) >= 0 ? 1 : -1;
  const spot = lookAhead ? beside(man.goal, line + side * 0.9, RULE.standOff ?? 110) : beside(man.goal, line, 95);
  return { target: spot };
}

function decide(plan, view) {
  const { man, keyWorks, time, lastPress, glasses } = view;
  if (plan.kind === 'none') return {};
  if (plan.kind === 'dodge') return {};
  if (plan.kind === 'chase') return man.mode === 'pat' ? { target: man.goal } : {};
  if (plan.kind === 'corner') return cornerPlan(view, plan);
  if (plan.kind === 'late') return time < RULE.roundSeconds - 15 ? {} : actPlan(view, plan.lookAhead);
  const move = actPlan(view, plan.lookAhead);
  const harmless = glasses.worn > 0 || (man.mode === 'walk' && (!man.called || (RULE.keyAlways && distance(man, glasses) > 240)));
  // 修改后的规则里，lookAhead 在男人还远而且 recallSeconds 没有闪光时再叫他一次
  if (RULE.keyAlways && plan.lookAhead && keyWorks && harmless && time - lastPress >= RULE.recallSeconds) move.press = true;
  if (plan.kind === 'act') return move;
  const due = time - lastPress >= plan.interval - 1e-9;
  if (plan.kind === 'clockA') return { ...move, press: due };
  return { ...move, press: move.press || (due && keyWorks && harmless) };
}

export function playRound(plan, seed, copy = 0, muteFrom = Infinity) {
  const random = createRandom(seed);
  const events = Array.from({ length: 400 }, () => ({ x: random.between(80, WIDTH - 80), y: random.between(80, HEIGHT - 80), wobbleX: random.gauss(1), wobbleY: random.gauss(1), angle: random.between(0, Math.PI * 2) }));
  const hand = createRandom(seed + 5000 + copy * 100000);
  const counters = { goal: 0, step: 0, sneeze: 0 };
  const glasses = { x: 900, y: 420, worn: 0, safe: 0 };
  const man = { x: 250, y: 300, mode: 'walk', clock: 0.5, goal: null, foot: null, called: false, hurry: false, kneltFor: 0 };
  let stride = RULE.strideSeconds;
  let pause = 0.5;
  let lastPress = 0;
  let wornAt = 0;
  let aim = null;
  let deadRun = 0;
  const log = { finds: 0, cracks: 0, near: [], missed: [], crushed: [], found: [], presses: 0, dead: 0, longestDead: 0, end: RULE.roundSeconds, pointsAt50: 0 };
  const leave = (angle) => {
    Object.assign(glasses, landing(man, angle), { worn: 0, safe: RULE.landSafeSeconds });
    Object.assign(man, { mode: 'walk', clock: Math.max(stride, RULE.shadowSeconds), goal: null, foot: null, called: false, hurry: false });
  };
  for (let time = STEP; time <= RULE.roundSeconds + 1e-9; time += STEP) {
    pause -= STEP;
    glasses.safe -= STEP;
    if (!man.goal && glasses.worn <= 0) { man.goal = events[200 + (counters.goal++ % 200)]; man.called = false; }
    const ruleOpen = RULE.keyAlways
      ? glasses.worn <= 0 || time - wornAt >= RULE.noseLockSeconds
      : glasses.worn <= 0 && man.mode === 'walk' && !man.called;
    const keyWorks = pause <= 0 && ruleOpen;
    deadRun = keyWorks ? 0 : deadRun + STEP;
    if (!keyWorks) log.dead += STEP;
    log.longestDead = Math.max(log.longestDead, deadRun);
    // 手的误差每 0.3 s 更新一次
    if (!aim || time - aim.time > 0.3) aim = { time, x: hand.gauss(RULE.steerError), y: hand.gauss(RULE.steerError) };
    const move = decide(plan, { man, glasses, hand, keyWorks, time, lastPress, wornAt });
    if (move.press && time < muteFrom) {
      lastPress = time;
      if (keyWorks) {
        log.presses += 1;
        pause = RULE.flashPauseSeconds;
        if (glasses.worn > 0) leave(move.leapAngle);
        else {
          const place = { x: glasses.x, y: glasses.y };
          if (man.mode === 'pat' && distance(man, glasses) < RULE.kneelCallRadius) { man.goal = place; man.kneltFor = 0; man.clock = RULE.patSeconds; } else {
            if (man.mode === 'pat') Object.assign(man, { mode: 'walk', clock: stride, foot: null });
            man.goal = place;
            man.called = true;
            if (RULE.keyAlways) {
              man.hurry = true;
              if (!man.foot) man.clock = Math.min(man.clock, RULE.shadowSeconds);
            }
          }
        }
        continue;
      }
    }
    if (glasses.worn > 0) {
      glasses.worn -= STEP;
      if (glasses.worn <= 0) leave(events[counters.sneeze++].angle);
      continue;
    }
    man.clock -= STEP;
    if (man.mode === 'walk') {
      if (!man.foot && man.clock <= RULE.shadowSeconds) {
        const gap = distance(man, man.goal);
        const length = Math.min(man.hurry ? RULE.hurryLength : RULE.strideLength, Math.max(0, gap - RULE.armLength * 0.5));
        const wobble = man.hurry ? RULE.hurryWobble : RULE.footWobble;
        const event = events[counters.step++ % 400];
        man.foot = clampToRoom({ x: man.x + ((man.goal.x - man.x) / (gap || 1)) * length + event.wobbleX * wobble, y: man.y + ((man.goal.y - man.y) / (gap || 1)) * length + event.wobbleY * wobble });
        man.footSeen = time;
        man.hurry = false;
      }
      if (man.clock <= 0) {
        Object.assign(man, { x: man.foot.x, y: man.foot.y, foot: null, clock: stride });
        const gap = distance(glasses, man);
        const cracked = gap < RULE.footRadius && glasses.safe <= 0;
        if (gap < RULE.footRadius + 50) { log.near.push(time); if (!cracked) log.missed.push(time); }
        if (cracked) {
          log.cracks += 1;
          log.crushed.push(time);
          glasses.safe = RULE.crackSafeSeconds;
          // 一局总是持续到时钟结束；每次裂开减去 crackPrice 个标记，最低为 0。log.finds 是标记数，log.found 是重逢时刻
          log.finds = Math.max(0, log.finds - RULE.crackPrice);
          if (time <= 50) log.pointsAt50 = log.finds;
        }
        if (distance(man, man.goal) < RULE.armLength) Object.assign(man, { mode: 'pat', clock: RULE.patSeconds, kneltFor: 0 });
      }
    } else {
      man.kneltFor += STEP;
      if (distance(glasses, man.goal) < RULE.patRadius && man.kneltFor > RULE.patDelaySeconds) {
        log.finds += 1;
        log.found.push(time);
        if (time <= 50) log.pointsAt50 = log.finds;
        glasses.worn = RULE.wearSeconds;
        wornAt = time;
        stride = Math.max(RULE.minStrideSeconds, stride * RULE.strideSpeedup);
        continue;
      }
      if (man.clock <= 0) Object.assign(man, { mode: 'walk', clock: stride, goal: null });
    }
    if (plan.kind === 'none') continue;
    const danger = man.foot && time - man.footSeen >= RULE.reaction && distance(glasses, man.foot) < RULE.footRadius + 30;
    const target = danger ? beside(glasses, angleTo(man.foot, glasses) + aim.x / 80, 90)
      : move.target && { x: move.target.x + aim.x, y: move.target.y + aim.y };
    if (target) { moveTowards(glasses, target, RULE.glassesSpeed * STEP); clampToRoom(glasses); }
  }
  return log;
}

const runs = (plan, rounds = 200, copy = 0) => Array.from({ length: rounds }, (_, index) => playRound(plan, index + 1, copy));
const share = (list) => mean(list.map((hit) => (hit ? 100 : 0)));
const versus = (rows, columns) => `${share(rows.map((run, i) => run.finds > columns[i].finds))} : ${share(rows.map((run, i) => run.finds < columns[i].finds))}`;
const describe = (rows) => `points ${mean(rows.map((run) => run.finds))} cracks ${mean(rows.map((run) => run.cracks))} reunions ${mean(rows.map((run) => run.found.length))} shortest ${Math.min(...rows.map((run) => run.end))} s key idle ${mean(rows.map((run) => run.dead))} s = ${mean(rows.map((run) => (100 * run.dead) / run.end))}% longest ${mean(rows.map((run) => run.longestDead))} s max ${Math.max(...rows.map((run) => run.longestDead)).toFixed(2)} presses ${mean(rows.map((run) => run.presses))}`;

console.log(JSON.stringify(RULE));
const designer = { kind: 'act', lookAhead: false };
const farther = { kind: 'act', lookAhead: true };
const first = runs(designer);
const second = runs(farther);
console.log('designer Act | ', describe(first));
console.log('second Act   | ', describe(second), '| against designer Act', versus(second, first));
const lookAhead = share(second.map((run, i) => run.finds > first[i].finds)) > share(second.map((run, i) => run.finds < first[i].finds));
const act = lookAhead ? second : first;
const actKind = { kind: 'act', lookAhead };
const again = runs(actKind, 200, 1);
console.log('Act is', lookAhead ? 'second' : 'designer', '| Act against Act with other hand errors', versus(again, act));
for (const key of ['near', 'missed', 'crushed', 'found']) console.log('  N2', key, JSON.stringify(momentShare(act, key)));

const cornerKinds = { 'corner, stays': { kind: 'corner' }, 'corner, aside': { kind: 'corner', aside: true }, 'shortest leap, stays': { kind: 'corner', short: true }, 'shortest leap, aside': { kind: 'corner', short: true, aside: true } };
const waiting = runs({ kind: 'chase' });
for (const [name, plan] of Object.entries(cornerKinds)) {
  const rows = runs(plan);
  console.log(name, '| against Act', versus(rows, act), '| against Wait', versus(rows, waiting), '| ', describe(rows), '| near', JSON.stringify(momentShare(rows, 'missed')));
}

if (part !== 'short') {
  const others = { 'never presses, dodges': { kind: 'dodge' }, 'never presses, runs to the hands': { kind: 'chase' }, 'nothing at all': { kind: 'none' }, 'late, Act in the last 15 s': { kind: 'late', lookAhead } };
  const saved = {};
  for (const [name, plan] of Object.entries(others)) {
    saved[name] = runs(plan);
    console.log(name, '| ', describe(saved[name]), '| against Act', versus(saved[name], act));
  }
  console.log('late against runs to the hands', versus(saved['late, Act in the last 15 s'], saved['never presses, runs to the hands']));
}
// growthSteps：第几次重逢后步伐到达 minStrideSeconds；一步与整个增长的时间取自 Act 的平均值
const growthSteps = Math.ceil(Math.log(RULE.minStrideSeconds / RULE.strideSeconds) / Math.log(RULE.strideSpeedup));
const grown = act.filter((run) => run.found.length >= growthSteps);
const growthSeconds = mean(grown.map((run) => run.found[growthSteps - 1]));
const stepSeconds = mean(grown.map((run) => run.found[growthSteps - 1] / growthSteps));
console.log(`growth: ${growthSteps} reunions, one step ${stepSeconds} s, whole ${growthSeconds} s, reached in ${grown.length} of ${act.length} rounds`);
const intervals = part === 'short' ? [1 / 7.5] : part === 'growth' ? [stepSeconds, growthSeconds] : [...new Set([1 / 7.5, RULE.shadowSeconds, RULE.flashPauseSeconds, RULE.strideSeconds, RULE.minStrideSeconds, RULE.patDelaySeconds, RULE.patSeconds, RULE.wearSeconds, RULE.crackSafeSeconds, RULE.landSafeSeconds])];
for (const interval of intervals) {
  const a = runs({ kind: 'clockA', lookAhead, interval }, 200, 1);
  const b = runs({ kind: 'clockB', lookAhead, interval }, 200, 1);
  console.log(`clock ${interval.toFixed(2)} s | a ${versus(a, act)} | b ${versus(b, act)} | a: ${describe(a)}`);
}
if (part === 'all') {
  const kinds = [designer, farther, ...Object.values(cornerKinds),{ kind: 'dodge' }, { kind: 'chase' }, { kind: 'none' }, { kind: 'late', lookAhead }];
  kinds.push(...intervals.flatMap((interval) => ['clockA', 'clockB'].map((kind) => ({ kind, lookAhead, interval }))));
  console.log('E1 longest round',Math.max(...kinds.flatMap((plan) => runs(plan, 100).map((run) => run.end))).toFixed(2), 's');
  // E2 的替代：同样的随机事件，这一局对自己的上一局；落后的一方在最后十秒不按键再重放
  let changed = 0;
  let turned = 0;
  let fewer = 0;
  let leaders = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const pair = [playRound(actKind, seed, 0), playRound(actKind, seed, 1)];
    const silent = playRound(actKind, seed, 0, 50);
    if (silent.finds < pair[0].finds) fewer += 1;
    if (pair[0].pointsAt50 === pair[1].pointsAt50) continue;
    leaders += 1;
    const leader = pair[0].pointsAt50 > pair[1].pointsAt50 ? 0 : 1;
    if (pair[leader].finds > pair[1 - leader].finds) continue;
    changed += 1;
    if (pair[leader].finds > playRound(actKind, seed, 1 - leader, 50).finds) turned += 1;
  }
  console.log(`E2 this round against the own earlier round: leader at 50 s in ${leaders} of 1000, did not win ${changed}, turned by a press ${turned}; rounds in which the presses after 50 s add points ${fewer}`);
}
