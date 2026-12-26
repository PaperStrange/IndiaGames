import { STEP, WIDTH, HEIGHT, createRandom, distance, clampToRoom, compare, momentShare, mean } from './lib.mjs';

export const RULE = {
  roundSeconds: 75,
  openingSeconds: 0.7,
  bodySpeed: 360,
  carrySpeed: 320,
  headSpeed: 160,
  dashSpeed: 1100,
  dashSeconds: 0.2,
  dashPauseSeconds: 0.9,
  hitRadius: 50,
  touchRadius: 45,
  knockSpeed: 750,
  rollDamping: 1.7,
  freeRollSeconds: 0.5,
  stumbleSeconds: 0.5,
  stumbleSpeed: 160,
  protectSeconds: 1.2,
  pointsPerSecond: 1,
};
const HUMAN = { reactionLow: 0.05, reactionHigh: 0.35, aim: 0.2, dashRange: 190 };

// head.at 为 neck（在自己脖子上）、loose（在地上滚）、arm（夹在对方胳膊下）
// plan: act / wait（走位与 act 相同，但每次只回应对方的一次按键）/ still（站着，只回应）/ never（站着，从不按键）
export function playRound(plans, seed) {
  const random = createRandom(seed);
  const players = [0, 1].map((index) => ({
    index, plan: plans[index], x: index ? 1080 : 200, y: 360, angle: 0, dash: 0, pause: RULE.openingSeconds, protect: 0, stumble: 0,
    delay: null, credit: false, struck: false, head: { at: 'neck', x: 0, y: 0, vx: 0, vy: 0, free: 0 },
  }));
  const score = [0, 0];
  const events = { off: [], carried: [], both: [], backOn: [] };
  const keyOff = [0, 0];
  let leaderAtTen = null;

  const chooseTarget = (player, rival) => {
    const loose = [player.head, rival.head].filter((head) => head.at === 'loose').sort((a, b) => distance(player, a) - distance(player, b));
    if (loose.length > 0) return { point: loose[0], attack: false };
    if (player.head.at === 'neck' && rival.head.at === 'arm') {
      // 夹着对方的头逃跑：远离对方，同时避开墙角
      const away = Math.atan2(player.y - rival.y, player.x - rival.x);
      const point = { x: player.x + Math.cos(away) * 200 + (WIDTH / 2 - player.x) * 0.45, y: player.y + Math.sin(away) * 200 + (HEIGHT / 2 - player.y) * 0.45 };
      return { point, attack: false };
    }
    return { point: rival, attack: rival.protect <= 0.1 };
  };
  const knockOff = (head, from, angle) => {
    Object.assign(head, { at: 'loose', x: from.x, y: from.y, vx: Math.cos(angle) * RULE.knockSpeed, vy: Math.sin(angle) * RULE.knockSpeed, free: RULE.freeRollSeconds });
  };

  for (let time = STEP; time <= RULE.roundSeconds + 1e-9; time += STEP) {
    if (leaderAtTen === null && time >= RULE.roundSeconds - 10) leaderAtTen = Math.sign(score[0] - score[1]);
    const wishes = players.map((player) => {
      const { point, attack } = chooseTarget(player, players[1 - player.index]);
      return { angle: Math.atan2(point.y - player.y, point.x - player.x), gap: distance(player, point), attack };
    });
    players.forEach((player, index) => {
      const wish = wishes[index];
      const rival = players[1 - index];
      for (const clock of ['pause', 'protect', 'dash', 'stumble']) player[clock] -= STEP;
      if (player.pause > 0) keyOff[index] += STEP;
      const ready =player.pause <= 0 && wish.attack && wish.gap < HUMAN.dashRange && player.plan !== 'never';
      if (!ready) player.delay = null;
      else player.delay = player.delay === null ? random.between(HUMAN.reactionLow, HUMAN.reactionHigh) : player.delay - STEP;
      if (ready && player.delay <= 0 && (player.plan === 'act' || player.credit)) {
        Object.assign(player, { dash: RULE.dashSeconds, pause: RULE.dashPauseSeconds, angle: wish.angle + random.gauss(HUMAN.aim), credit: false, struck: false, delay: null });
        rival.credit = true;
      }
      const dashing = player.dash > 0;
      const standing = (player.plan === 'still' || player.plan === 'never') && player.head.at === 'neck' && rival.head.at !== 'loose';
      const walk = rival.head.at === 'arm' ? RULE.carrySpeed : RULE.bodySpeed;
      const speed = dashing ? RULE.dashSpeed : standing ? 0 : player.stumble > 0 ? RULE.stumbleSpeed : walk;
      const angle = dashing ? player.angle : wish.angle;
      const length = dashing ? speed * STEP : Math.min(speed * STEP, wish.gap);
      player.x += Math.cos(angle) * length;
      player.y += Math.sin(angle) * length;
      clampToRoom(player);
      // 头在地上时，也朝身体前进的方向走
      const head = player.head;
      if (head.at === 'loose') {
        head.free -= STEP;
        head.x += (head.vx + Math.cos(angle) * RULE.headSpeed) * STEP;
        head.y += (head.vy + Math.sin(angle) * RULE.headSpeed) * STEP;
        head.vx *= Math.exp(-RULE.rollDamping * STEP);
        head.vy *= Math.exp(-RULE.rollDamping * STEP);
        if (head.x < 30 || head.x > WIDTH - 30) head.vx *= -0.7;
        if (head.y < 30 || head.y > HEIGHT - 30) head.vy *= -0.7;
        clampToRoom(head);
      }
    });
    // 双方的撞击同时结算；一次撞击让对方身上的每一个头都掉下来
    const hits = players.map((player) => {
      const rival = players[1 - player.index];
      return player.dash > 0 && !player.struck && rival.protect <= 0 && distance(player, rival) < RULE.hitRadius;
    });
    if (hits[0] && hits[1]) events.both.push(time);
    hits.forEach((hit, index) => {
      if (!hit) return;
      const player = players[index];
      const rival = players[1 - index];
      player.struck = true;
      rival.stumble = RULE.stumbleSeconds;
      rival.protect = RULE.protectSeconds;
      if (rival.head.at === 'neck') { knockOff(rival.head, rival, player.angle); events.off.push(time); }
      if (player.head.at === 'arm') knockOff(player.head, rival, player.angle + random.gauss(0.6));
    });
    players.forEach((player) => {
      const rival = players[1 - player.index];
      const head = player.head;
      if (head.at === 'loose' && head.free <= 0) {
        const own = distance(player, head);
        const other = distance(rival, head);
        if (Math.min(own, other) < RULE.touchRadius) {
          head.at = own <= other ? 'neck' : 'arm';
          if (head.at === 'neck') { player.protect = RULE.protectSeconds; events.backOn.push(time); } else events.carried.push(time);
        }
      }
      if (head.at === 'arm') score[rival.index] += RULE.pointsPerSecond * STEP;
    });
  }
  // 屏幕显示整数秒，胜负也按整数秒计算
  const shown = score.map(Math.floor);
  const lateChange = leaderAtTen !== 0 && Math.sign(shown[0] - shown[1]) !== leaderAtTen;
  return { score: shown, lateChange, keyOff, ...events };
}

console.log(JSON.stringify(RULE));
for (const [a, b] of [['act', 'act'], ['act', 'wait'], ['act', 'still'], ['act', 'never'], ['wait', 'wait']]) {
  const cell = compare(playRound, a, b);
  console.log(a, 'against', b, '| win', cell.winA, '| lose', cell.winB, '| draw', cell.draw,
    '| points', cell.points.join(' : '), '| key off, mean of the larger value', mean(cell.results.map((result) => Math.max(...result.keyOff))),'| leader at 10 s before the end does not win %', mean(cell.results.map((result) => (result.lateChange ? 100 : 0))));
  if (a === 'act' && b === 'act') {
    for (const key of ['off', 'carried', 'both', 'backOn']) console.log('  ', key, JSON.stringify(momentShare(cell.results, key)));
  }
}
