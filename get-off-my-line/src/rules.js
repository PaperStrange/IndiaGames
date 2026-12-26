// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
//
// round 是 { mode, players, bumps, nextBumpId, secondsLeft, openingSecondsLeft, elapsedSeconds, finished }。
//   players[index]  玩家 index 的猫，形状见 createPlayerState。猫 0 总是在猫 1 的左边
//   bumps           绳子上的 bump，按送出的先后排列：{ id, owner, position, direction, hasTurned }。
//                   owner 是送出它的玩家，折返之后保持不变；direction 是 1（向右）或 -1（向左）；
//                   hasTurned 表示它已经在柱子上折返过
// position 是绳子上的位置，左边的柱子是 0，右边的柱子是 tuning.line.length
import { MODE_PLAYER_COUNTS } from './modes.js';

// 计时器剩下的时间比它更短的时候算作走完，抵消许多次减法的误差
const SMALLEST_SECONDS = 1e-9;

const rivalOf = (index) => 1 - index;
// 从玩家 index 朝向对手的方向
const forwardOf = (index) => (index === 0 ? 1 : -1);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function createPlayerState(position) {
  return {
    position,
    // 'line' 站在绳子上，'air' 在空中，'hang' 挂在绳子下面
    place: 'line',
    airSecondsLeft: 0,
    restSecondsLeft: 0,
    hangSecondsLeft: 0,
    safeSecondsLeft: 0,
    score: 0,
    // 动作键起作用的次数：跳跃，以及挂着的时候翻身回到绳子上
    acts: 0,
    // 自己的 bump 抛下对手的次数，以及对手被他自己的 bump 抛下的次数
    tosses: 0,
    gifts: 0,
    walkedDistance: 0,
  };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id
export function createRoundState(mode, tuning) {
  if (MODE_PLAYER_COUNTS[mode] === undefined) throw new Error(`Unknown mode "${mode}"`);
  const middle = tuning.line.length / 2;
  return {
    mode,
    players: [createPlayerState(middle - tuning.line.startOffset), createPlayerState(middle + tuning.line.startOffset)],
    bumps: [],
    nextBumpId: 1,
    secondsLeft: tuning.roundSeconds,
    openingSecondsLeft: tuning.opening.safeSeconds,
    elapsedSeconds: 0,
    finished: false,
  };
}

// 玩家 index 现在按下动作键有作用：站在绳子上并且这个键不在休息，或者已经挂了 swingSeconds
export function canAct(round, index, tuning) {
  if (round.finished || round.openingSecondsLeft > 0) return false;
  const { place, restSecondsLeft, hangSecondsLeft } = round.players[index];
  if (place === 'line') return restSecondsLeft === 0;
  return place === 'hang' && hangSecondsLeft <= tuning.hang.seconds - tuning.hang.swingSeconds + SMALLEST_SECONDS;
}

// 玩家 index 自己的 bump 还在绳子上，这时候落地不送出新的 bump
export const isOwnBumpOut = (round, index) => round.bumps.some(({ owner }) => owner === index);

function countDown(secondsLeft, seconds) {
  const next = secondsLeft - seconds;
  return next <= SMALLEST_SECONDS ? 0 : next;
}

function advanceTimers(round, seconds) {
  return {
    ...round,
    elapsedSeconds: round.elapsedSeconds + seconds,
    secondsLeft: countDown(round.secondsLeft, seconds),
    openingSecondsLeft: countDown(round.openingSecondsLeft, seconds),
    players: round.players.map((player) => ({
      ...player,
      airSecondsLeft: countDown(player.airSecondsLeft, seconds),
      restSecondsLeft: countDown(player.restSecondsLeft, seconds),
      hangSecondsLeft: countDown(player.hangSecondsLeft, seconds),
      safeSecondsLeft: countDown(player.safeSecondsLeft, seconds),
    })),
  };
}

// 两只猫至少相距 gap，重叠的部分由两只猫平均让开。挂着的猫留在原处，走到尽头的猫停下，这时候另一只猫让开剩下的部分
function keepApart([first, second], { cat: { gap }, line: { walkLow, walkHigh } }) {
  const overlap = gap - (second.position - first.position);
  if (overlap <= 0) return [first, second];
  if (first.place === 'hang') return [first, { ...second, position: first.position + gap }];
  if (second.place === 'hang') return [{ ...first, position: second.position - gap }, second];
  const position = clamp(first.position - overlap / 2, walkLow, walkHigh - gap);
  return [{ ...first, position }, { ...second, position: position + gap }];
}

function walk(players, inputs, seconds, tuning) {
  const { line, cat } = tuning;
  const walked = players.map((player, index) => {
    if (player.place === 'hang') return player;
    const position = clamp(player.position + inputs[index].x * cat.walkSpeed * seconds, line.walkLow, line.walkHigh);
    return { ...player, position, walkedDistance: player.walkedDistance + Math.abs(position - player.position) };
  });
  return keepApart(walked, tuning);
}

// bump 前进 travel。第一次到达柱子时折返，第二次到达的是送出它的玩家自己的柱子，它在那里结束，这时候返回 null
function moveBump(bump, travel, length) {
  const position = bump.position + bump.direction * travel;
  if (position > 0 && position < length) return { ...bump, position };
  if (bump.hasTurned) return null;
  return { ...bump, position: position <= 0 ? -position : 2 * length - position, direction: -bump.direction, hasTurned: true };
}

// 时间前进一步。inputs[index] 是玩家 index 在这一步里的操作 { x, pressed }：
// x 从 -1 到 1，是走动的方向；pressed 表示动作键在这一步里按下了一次，按住不放只算一次。
// 一步里的次序：计时器，按键，走动与距离，落地与爬上来，最后是 bump。所以 bump 与落地在同一步的时候，落地的猫被抛下绳子。
//
// 返回 { round, events }，events 按发生的次序写出这一步里的每一件事：
//   { type: 'hop', player }               跳起
//   { type: 'refused', player }           按下动作键，没有作用
//   { type: 'swing', player }             挂着的猫按键翻身回到绳子上，之后是它的 landing
//   { type: 'landing', player, isSent }   落在绳子上，isSent 表示送出了一个 bump
//   { type: 'climb', player }             没有按键，自己爬上来
//   { type: 'turn', owner, position }     一个 bump 在柱子上折返
//   { type: 'clear', player, owner }      一个 bump 从空中的猫下面经过
//   { type: 'toss', player, owner, scorer, gained }  玩家 player 的猫被 owner 的 bump 抛下绳子，scorer 得到 gained 分
export function advanceRound(before, inputs, tuning) {
  if (before.finished) throw new Error('The round is finished');
  const seconds = tuning.stepSeconds;
  const events = [];
  const round = advanceTimers(before, seconds);
  // round 与它的 players 是这一步自己的对象，下面直接写入
  const { players } = round;

  const land = (index, protection) => {
    const isSent = !isOwnBumpOut(round, index);
    if (isSent) {
      const bump = { id: round.nextBumpId, owner: index, position: players[index].position, direction: forwardOf(index), hasTurned: false };
      round.bumps = [...round.bumps, bump];
      round.nextBumpId += 1;
    }
    Object.assign(players[index], { place: 'line', airSecondsLeft: 0, hangSecondsLeft: 0, restSecondsLeft: tuning.hop.restSeconds, ...protection });
    events.push({ type: 'landing', player: index, isSent });
  };
  const PROTECTION = { safeSecondsLeft: tuning.protection.seconds };

  inputs.forEach(({ pressed }, index) => {
    if (!pressed) return;
    if (!canAct(round, index, tuning)) {
      events.push({ type: 'refused', player: index });
      return;
    }
    const player = players[index];
    player.acts += 1;
    if (player.place === 'hang') {
      events.push({ type: 'swing', player: index });
      land(index, PROTECTION);
      return;
    }
    Object.assign(player, { place: 'air', airSecondsLeft: tuning.hop.seconds });
    events.push({ type: 'hop', player: index });
  });

  walk(players, inputs, seconds, tuning).forEach((player, index) => {
    players[index] = player;
  });

  players.forEach((player, index) => {
    if (player.place === 'air' && player.airSecondsLeft === 0) land(index, {});
    else if (player.place === 'hang' && player.hangSecondsLeft === 0) {
      Object.assign(player, { place: 'line', ...PROTECTION });
      events.push({ type: 'climb', player: index });
    }
  });

  const previousPositions = new Map(round.bumps.map(({ id, position }) => [id, position]));
  const moved = round.bumps.map((bump) => moveBump(bump, tuning.bump.speed * seconds, tuning.line.length));
  moved.forEach((bump, order) => {
    if (bump !== null && bump.hasTurned && !round.bumps[order].hasTurned) {
      events.push({ type: 'turn', owner: bump.owner, position: bump.direction === 1 ? 0 : tuning.line.length });
    }
  });

  // bump 与猫都在移动，所以比较的是 bump 相对于猫的位置：它在这一步里换了一侧，就是到达了这只猫。
  // 猫能站的位置离柱子至少 walkLow，所以折返的那一步里没有猫
  const reaches = (bump, index) => {
    if (bump.owner === index && !bump.hasTurned) return false;
    const relativeBefore = previousPositions.get(bump.id) - before.players[index].position;
    const relativeAfter = bump.position - players[index].position;
    return relativeBefore !== 0 && relativeBefore * relativeAfter <= 0;
  };
  const arrivedBumps = moved.filter((bump) => bump !== null);
  const used = new Set();
  // bumps 按送出的先后排列，find 得到的是较早的一个；同一步里到达的另一个从挂着的猫上面经过
  players.forEach((player, index) => {
    if (player.place === 'air') {
      for (const { owner } of arrivedBumps.filter((bump) => reaches(bump, index))) events.push({ type: 'clear', player: index, owner });
      return;
    }
    if (player.place !== 'line' || player.safeSecondsLeft > 0) return;
    const bump = arrivedBumps.find((candidate) => reaches(candidate, index));
    if (bump === undefined) return;
    used.add(bump.id);
    const isOwn = bump.owner === index;
    const gained = isOwn ? tuning.toss.ownPoints : tuning.toss.rivalPoints;
    const scorer = players[rivalOf(index)];
    scorer.score += gained;
    scorer[isOwn ? 'gifts' : 'tosses'] += 1;
    Object.assign(player, { place: 'hang', hangSecondsLeft: tuning.hang.seconds, restSecondsLeft: 0 });
    events.push({ type: 'toss', player: index, owner: bump.owner, scorer: rivalOf(index), gained });
  });
  round.bumps = arrivedBumps.filter(({ id }) => !used.has(id));
  return { round, events };
}

// 一局还在进行时返回 null。只有时钟能结束一局
export const roundEndReason = (round) => (round.secondsLeft === 0 ? 'timeUp' : null);

// 分数高的玩家的编号，分数相同时是平局，返回 null
export function roundWinner({ players: [first, second] }) {
  if (first.score === second.score) return null;
  return first.score > second.score ? 0 : 1;
}

export function roundResult(round, reason) {
  return {
    reason,
    mode: round.mode,
    players: round.players.map(({ score, tosses, gifts }) => ({ score, tosses, gifts })),
    winner: roundWinner(round),
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
