import { STEP, WIDTH, HEIGHT, createRandom, distance, clampToRoom, moveTowards, momentShare, mean } from './lib.mjs';

export const RULE = {
  roundSeconds: 60,
  glassesSpeed: 260,
  flashPauseSeconds: 1,
  strideLength: 150,
  strideSeconds: 0.65,
  strideSpeedup: 0.95,
  minStrideSeconds: 0.35,
  footWobble: 55,
  footRadius: 70,
  shadowSeconds: 0.35,
  armLength: 90,
  patSeconds: 1.1,
  patRadius: 65,
  wearSeconds: 1.5,
  sneezeLength: 620,
  cracksToEnd: 3,
};
const HUMAN = { reaction: 0.25, steerError: 25 };

// 同一个 seed 给两种玩法同样的随机事件：男人的随机目标、脚步偏差和喷嚏方向都预先列出
export function playRound(plan, seed) {
  const random = createRandom(seed);
  const events = Array.from({ length: 400 }, () => ({ x: random.between(80, WIDTH - 80), y: random.between(80, HEIGHT - 80), wobbleX: random.gauss(1), wobbleY: random.gauss(1), angle: random.between(0, Math.PI * 2) }));
  const hand = createRandom(seed + 5000);
  const counters = { goal: 0, step: 0, sneeze: 0 };
  const glasses = { x: 900, y: 420, worn: 0, safe: 0, crossed: false };
  const man = { x: 250, y: 300, mode: 'walk', clock: 0.5, goal: null, foot: null, called: false };
  let stride = RULE.strideSeconds;
  let finds = 0;
  let cracks = 0;
  let flashPause = 0.5;
  const near = [];
  const crushed = [];
  const found = [];
  for (let time = STEP; time <= RULE.roundSeconds + 1e-9; time += STEP) {
    flashPause -= STEP;
    glasses.safe -= STEP;
    if (glasses.worn > 0) {
      glasses.worn -= STEP;
      if (glasses.worn <= 0) {
        const { angle } = events[counters.sneeze++];
        glasses.x = man.x + Math.cos(angle) * RULE.sneezeLength;
        glasses.y = man.y + Math.sin(angle) * RULE.sneezeLength;
        clampToRoom(glasses, 60);
        glasses.safe = 0.6;
        Object.assign(man, { mode: 'walk', clock: stride, goal: null, foot: null, called: false });
      }
      continue;
    }
    if (!man.goal) { man.goal = events[200 + (counters.goal++ % 200)]; man.called = false; }
    // 男人：迈步、站定、摸索
    man.clock -= STEP;
    if (man.mode === 'walk') {
      if (!man.foot && man.clock <= RULE.shadowSeconds) {
        const gap = distance(man, man.goal);
        const length = Math.min(RULE.strideLength, Math.max(0, gap - RULE.armLength * 0.5));
        const event = events[counters.step++ % 400];
        man.foot = clampToRoom({
          x: man.x + ((man.goal.x - man.x) / (gap || 1)) * length + event.wobbleX * RULE.footWobble,
          y: man.y + ((man.goal.y - man.y) / (gap || 1)) * length + event.wobbleY * RULE.footWobble,
        });
        man.footSeen = time;
      }
      if (man.clock <= 0) {
        man.x = man.foot.x;
        man.y = man.foot.y;
        const gap = distance(glasses, man);
        if (gap < RULE.footRadius + 50) near.push(time);
        if (gap < RULE.footRadius && glasses.safe <= 0) {
          cracks += 1;
          crushed.push(time);
          glasses.safe = 1;
          if (cracks === RULE.cracksToEnd) break;
        }
        man.foot = null;
        man.clock = stride;
        if (distance(man, man.goal) < RULE.armLength) { man.mode = 'pat'; man.clock = RULE.patSeconds; }
      }
    } else {
      if (distance(glasses, man.goal) < RULE.patRadius && man.clock < RULE.patSeconds - 0.3) {
        finds += 1;
        found.push(time);
        glasses.worn = RULE.wearSeconds;
        stride = Math.max(RULE.minStrideSeconds, stride * RULE.strideSpeedup);
        continue;
      }
      if (man.clock <= 0) Object.assign(man, { mode: 'walk', clock: stride, goal: null });
    }
    // 玩家：闪光叫他过来，躲开脚的影子，再钻到他的手下面
    let target = null;
    const danger = man.foot && time - man.footSeen > HUMAN.reaction - 0.1 && distance(glasses, man.foot) < RULE.footRadius + 30;
    if (danger) {
      const angle = Math.atan2(glasses.y - man.foot.y, glasses.x - man.foot.x) + hand.gauss(0.3);
      target = { x: glasses.x + Math.cos(angle) * 90, y: glasses.y + Math.sin(angle) * 90 };
    } else if (plan === 'act') {
      if (flashPause <= 0 && !man.called && man.mode === 'walk' && man.goal) {
        man.goal = { x: glasses.x, y: glasses.y };
        man.called = true;
        flashPause = RULE.flashPauseSeconds + HUMAN.reaction;
      }
      if (man.called) {
        // 站在目标的远侧等待，男人蹲下后再进入他的手掌范围
        const angle = Math.atan2(man.goal.y - man.y, man.goal.x - man.x);
        const reach = man.mode === 'pat' ? 35 : 95;
        target = { x: man.goal.x + Math.cos(angle) * reach + hand.gauss(HUMAN.steerError), y: man.goal.y + Math.sin(angle) * reach + hand.gauss(HUMAN.steerError) };
      }
    } else if (plan === 'chase' && man.mode === 'pat') target = man.goal;
    if (target) { moveTowards(glasses, target, RULE.glassesSpeed * STEP); clampToRoom(glasses); }
  }
  return { finds, cracks, near, crushed, found };
}

console.log(JSON.stringify(RULE));
const runs = {};
for (const plan of ['act', 'wait', 'chase']) {
  runs[plan] = Array.from({ length: 200 }, (_, index) => playRound(plan, index + 1));
  console.log(plan, '| finds', mean(runs[plan].map((run) => run.finds)), '| cracks', mean(runs[plan].map((run) => run.cracks)),
    '| ended by cracks %', mean(runs[plan].map((run) => (run.cracks >= RULE.cracksToEnd ? 100 : 0))));
}
// wait 从不按键但会躲开脚；chase 从不按键，只追男人自己摸索的位置
for (const other of ['wait', 'chase']) {
  const share = (test) => mean(runs.act.map((run, index) => (test(run.finds, runs[other][index].finds) ? 100 : 0)));
  console.log('act against', other, '| win', share((a, b) => a > b), '| lose', share((a, b) => a < b));
}
for (const key of ['near', 'crushed', 'found']) console.log('  ', key, JSON.stringify(momentShare(runs.act, key)));
