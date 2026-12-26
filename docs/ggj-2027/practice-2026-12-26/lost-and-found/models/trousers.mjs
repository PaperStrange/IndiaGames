import { STEP, WIDTH, HEIGHT, createRandom, distance, clampToRoom, moveTowards, compare, momentShare, mean } from './lib.mjs';

export const RULE = {
  cycles: 6,
  daySeconds: 5,
  nightSeconds: 7,
  trousersPoints: 2,
  otherPoints: 1,
  lastNightFactor: 2,
  daySpeed: 420,
  nightSpeed: 300,
  lightRadius: 90,
  reach: 60,
  dropPauseSeconds: 0.5,
  pressPauseSeconds: 0.5,
  throwLength: 380,
};
// 对人的假设：看见对方藏衣服时位置记忆的误差，以及反应时间
const HUMAN = { busyMemory: 120, lyingMemory: 60, thrownMemory: 170, reactionLow: 0.15, reactionHigh: 0.4 };

// plan: act / wait（每次只回应对方的一次按键）/ never / dropAtOnce（白天立刻把衣服全部放下）
export function playRound(plans, seed) {
  const random = createRandom(seed);
  const players = [
    { x: 320, y: 360 },
    { x: 960, y: 360 },
  ];
  players.forEach((player, index) => Object.assign(player, { index, plan: plans[index], pause: 0, credit: 0, spot: null, delay: 0 }));
  // garment.owner 是衣服的主人；state 为 held（在对方手里）、lying、worn
  const garments = [];
  for (const owner of [0, 1]) for (const kind of ['trousers', 'boots', 'hat']) garments.push({ owner, kind, state: 'held', x: 0, y: 0, memory: { x: 0, y: 0 } });
  const score = [0, 0];
  const hidden = [];
  const found = [];
  const thrown = [];
  const turned = [];
  const keyOff = [0, 0];
  let time = 0;
  const remember = (garment, deviation) => {
    garment.memory = clampToRoom({ x: garment.x + random.gauss(deviation), y: garment.y + random.gauss(deviation) });
  };
  const farSpot = (rival) => {
    let best = null;
    for (let i = 0; i < 4; i += 1) {
      const spot = { x: random.between(60, WIDTH - 60), y: random.between(60, HEIGHT - 60) };
      if (!best || distance(spot, rival) > distance(best, rival)) best = spot;
    }
    return best;
  };
  const canPress = (player) => player.pause <= 0 && player.plan !== 'never' && (player.plan !== 'wait' || player.credit > 0);
  const press = (player, pause) => {
    player.pause = pause;
    player.credit = 0;
    player.pressed = true;
    player.delay = random.between(HUMAN.reactionLow, HUMAN.reactionHigh);
  };

  for (let cycle = 0; cycle < RULE.cycles; cycle += 1) {
    // 白天：把对方的衣服放到房间里
    for (let t = 0; t < RULE.daySeconds - 1e-9; t += STEP) {
      time += STEP;
      for (const player of players) {
        player.pause -= STEP;
        if (player.pause > 0) keyOff[player.index] += STEP;
        const rival = players[1 - player.index];
        const inHand = garments.filter((garment) => garment.owner === rival.index && garment.state === 'held');
        if (inHand.length === 0) {
          const mine = garments.filter((garment) => garment.owner === player.index && garment.state === 'lying');
          if (mine.length > 0) moveTowards(player, mine[0].memory, RULE.daySpeed * STEP);
          continue;
        }
        if (player.plan === 'dropAtOnce') player.spot = { x: player.x, y: player.y };
        else if (!player.spot) player.spot = farSpot(rival);
        if (player.pause <= 0) moveTowards(player, player.spot, RULE.daySpeed * STEP);
        const late = t > RULE.daySeconds - 0.6 * inHand.length;
        if ((distance(player, player.spot) < 5 || late) && canPress(player)) {
          Object.assign(inHand[0], { state: 'lying', x: player.x, y: player.y });
          remember(inHand[0], HUMAN.busyMemory);
          player.spot = null;
          press(player, RULE.dropPauseSeconds);
        }
      }
      for (const player of players) if (player.pressed) { player.pressed = false; players[1 - player.index].credit = 1; }
    }
    // 天黑时还在手里的衣服落在脚边
    for (const garment of garments) {
      if (garment.state !== 'held') continue;
      const holder = players[1 - garment.owner];
      Object.assign(garment, { state: 'lying', x: holder.x, y: holder.y });
      remember(garment, HUMAN.lyingMemory);
    }
    const nightStart = time;
    const outOfLight = garments.filter((garment) => garment.kind === 'trousers' && distance(garment, players[garment.owner]) > RULE.lightRadius);
    players.forEach((player) => { player.spot = null; player.pause = random.between(0.2, 0.5); player.delay = 0; });
    // 夜晚：找自己的衣服，把对方的衣服扔远
    for (let t = 0; t < RULE.nightSeconds - 1e-9; t += STEP) {
      time += STEP;
      // 天黑一秒之后，裤子仍然没有穿上，也不在主人的光圈里
      if (t < 1 && t + STEP >= 1) {
        for (const garment of outOfLight) if (garment.state === 'lying' && distance(garment, players[garment.owner]) > RULE.lightRadius) hidden.push(nightStart + 1);
      }
      const allWorn = garments.every((garment) => garment.state === 'worn');
      for (const player of players) if (allWorn || player.pause > 0) keyOff[player.index] += STEP;
      const order = random.next() < 0.5 ? players : [players[1], players[0]];
      for (const player of order) {
        player.pause -= STEP;
        player.delay -= STEP;
        const rival = players[1 - player.index];
        if (player.pause > 0) continue;
        const mine = garments.filter((garment) => garment.owner === player.index && garment.state === 'lying');
        const theirs = garments.filter((garment) => garment.owner === rival.index && garment.state === 'lying');
        const seen = (garment) => players.some((other) => distance(other, garment) < RULE.lightRadius);
        for (const garment of mine) {
          if (seen(garment)) garment.memory = { x: garment.x, y: garment.y };
          // 到了记忆中的位置却没有看见：在附近换一个位置继续找
          else if (distance(player, garment.memory) < 10) garment.memory = clampToRoom({ x: garment.memory.x + random.gauss(170), y: garment.memory.y + random.gauss(170) });
        }
        const near = (list) => list.slice().sort((a, b) => distance(player, a.memory) - distance(player, b.memory))[0];
        const reachable = (list) => list.find((garment) => distance(player, garment) < RULE.reach);
        const own = reachable(mine);
        const other = reachable(theirs);
        if (own && canPress(player) && player.delay <= 0) {
          own.state = 'worn';
          found.push(time);
          press(player, RULE.pressPauseSeconds);
          continue;
        }
        if (other && canPress(player) && player.delay <= 0) {
          const angle = Math.atan2(player.y - rival.y, player.x - rival.x) + random.gauss(0.5);
          other.x += Math.cos(angle) * RULE.throwLength;
          other.y += Math.sin(angle) * RULE.throwLength;
          clampToRoom(other, 60);
          remember(other, HUMAN.thrownMemory);
          thrown.push(time);
          press(player, RULE.pressPauseSeconds);
          continue;
        }
        if (mine.length > 0) moveTowards(player, near(mine).memory, RULE.nightSpeed * STEP);
        else if (theirs.length > 0) {
          // 自己穿好之后，守住离对方最近的那一件
          const target = theirs.slice().sort((a, b) => distance(rival, a) - distance(rival, b))[0];
          moveTowards(player, target, RULE.nightSpeed * STEP);
        }
      }
      for (const player of players) if (player.pressed) { player.pressed = false; players[1 - player.index].credit = 1; }
    }
    // 天亮：每件穿在身上的衣服得一分，然后回到对方手里；没有找到的衣服留在原地
    const before = Math.sign(score[0] - score[1]);
    for (const garment of garments) {
      if (garment.state === 'worn') { score[garment.owner] += (garment.kind === 'trousers' ? RULE.trousersPoints : RULE.otherPoints) * (cycle === RULE.cycles - 1 ? RULE.lastNightFactor : 1); garment.state = 'held'; }
      else remember(garment, HUMAN.lyingMemory);
    }
    if (cycle === RULE.cycles - 1 && before !== 0 && Math.sign(score[0] - score[1]) !== before) turned.push(time);
    players.forEach((player) => { player.pause = 0; });
  }
  return { score, hidden, found, thrown, turned, keyOff, seconds: time };
}

console.log(JSON.stringify(RULE));
for (const [a, b] of [['act', 'act'], ['act', 'wait'], ['act', 'never'], ['wait', 'wait'], ['act', 'dropAtOnce']]) {
  const cell = compare(playRound, a, b);
  console.log(a, 'against', b, '| win', cell.winA, '| lose', cell.winB, '| draw', cell.draw,
    '| points', cell.points.join(' : '), '| seconds', mean(cell.results.map((result) => result.seconds)), '| key off, mean of the larger value', mean(cell.results.map((result) => Math.max(...result.keyOff))));
  if (a === 'act' && b === 'act') {
    for (const key of ['hidden', 'found', 'thrown', 'turned']) console.log('  ', key, JSON.stringify(momentShare(cell.results, key)));
  }
}
