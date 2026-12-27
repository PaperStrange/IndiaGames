// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。规则的来源是 pitches.md 的 Pitch C。
// 一局的状态是一个对象（round），advanceRound 返回新的 round，传入的 round 保持不变。
// 一局里没有随机：同样的操作得到同样的一局。时刻用步数表示，一步是 1 / STEPS_PER_SECOND 秒。
//
// 草坪是两个长度为 columns × rows 的 array，格子的编号是 row × columns + column：
//   owner[cell]  这个格子属于哪个玩家，0 或 1。洞里的格子保留它原来的主人，直到洞闭合
//   open[cell]   盖住这个格子的洞的 id，0 表示格子是闭合的。两个玩家的洞都盖住的格子属于后撕的一个，
//                同一个玩家的两个洞都盖住的格子属于先撕的一个，所以每个洞都在自己的时刻闭合
// 两个 array 只在改变的那一步复制，没有改变时前后两个 round 共用它们。
import { MODE_PLAYER_COUNTS } from './modes.js';
import { STEPS_PER_SECOND } from './steps.js';

export const PLAYER_COUNT = 2;
export const toSteps = (seconds) => Math.round(seconds * STEPS_PER_SECOND);
export const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));

export const cellCount = ({ field }) => field.columns * field.rows;
export const roundSteps = (tuning) => toSteps(tuning.roundSeconds);
export const holeSteps = (tuning) => toSteps(tuning.hole.openSeconds);

// 对中心离 (x, y) 不超过 radius 的每一个格子执行 visit(cell, squaredDistance)
export function visitCells({ x, y }, radius, { field }, visit) {
  const { left, top, columns, rows, cellSize } = field;
  const firstColumn = Math.max(0, Math.ceil((x - radius - left) / cellSize - 0.5));
  const lastColumn = Math.min(columns - 1, Math.floor((x + radius - left) / cellSize - 0.5));
  const firstRow = Math.max(0, Math.ceil((y - radius - top) / cellSize - 0.5));
  const lastRow = Math.min(rows - 1, Math.floor((y + radius - top) / cellSize - 0.5));
  for (let row = firstRow; row <= lastRow; row += 1) {
    for (let column = firstColumn; column <= lastColumn; column += 1) {
      const dx = left + (column + 0.5) * cellSize - x;
      const dy = top + (row + 0.5) * cellSize - y;
      const squaredDistance = dx * dx + dy * dy;
      if (squaredDistance <= radius * radius) visit(row * columns + column, squaredDistance);
    }
  }
}

// 洞边上玩家 1 的格子比玩家 2 的多几个，负数表示玩家 2 的更多。打开着的格子不计入
export function rimLead({ owner, open }, hole, tuning) {
  const { radius, rimRadius } = tuning.hole;
  let lead = 0;
  visitCells(hole, rimRadius, tuning, (cell, squaredDistance) => {
    if (squaredDistance > radius * radius && open[cell] === 0) lead += owner[cell] === 0 ? 1 : -1;
  });
  return lead;
}

const colourOfLead = (lead) => (lead === 0 ? null : lead > 0 ? 0 : 1);

// 洞现在闭合时会变成哪个玩家的颜色；两种颜色在洞边一样多时是 null，每个格子保留原来的颜色
export const colourAhead = (lawn, hole, tuning) => colourOfLead(rimLead(lawn, hole, tuning));

// 以下两个函数直接改变 lawn，它是 { owner, open }，调用的一方先复制需要保留的 array

const holeIdsOf = (holes, index) => holes.filter(({ player }) => player === index).map(({ id }) => id);

// openHoles 是已经打开着的洞；hole 不占用同一个玩家的洞里的格子
export function openHole(lawn, hole, openHoles, tuning) {
  const ownIds = holeIdsOf(openHoles, hole.player);
  visitCells(hole, tuning.hole.radius, tuning, (cell) => {
    if (!ownIds.includes(lawn.open[cell])) lawn.open[cell] = hole.id;
  });
}

// 返回 { colour, closedCount, changedCells }：闭合之后的颜色（null 是保留原来的颜色）、闭合了几个格子、换了主人的格子
export function closeHole(lawn, hole, tuning) {
  const colour = colourAhead(lawn, hole, tuning);
  const changedCells = [];
  let closedCount = 0;
  visitCells(hole, tuning.hole.radius, tuning, (cell) => {
    if (lawn.open[cell] !== hole.id) return;
    lawn.open[cell] = 0;
    closedCount += 1;
    if (colour === null || lawn.owner[cell] === colour) return;
    lawn.owner[cell] = colour;
    changedCells.push(cell);
  });
  return { colour, closedCount, changedCells };
}

export const holeCentre = ({ x, y, faceX, faceY }, { hole }) => ({ x: x + faceX * hole.reach, y: y + faceY * hole.reach });

// 玩家 index 现在撕洞，并且洞边从此不变时，他会赢得对方的几个格子
export function gainAt({ owner, open, holes, players }, index, tuning) {
  const centre = holeCentre(players[index], tuning);
  const lead = rimLead({ owner, open }, centre, tuning);
  if (colourOfLead(lead) !== index) return 0;
  const ownIds = holeIdsOf(holes, index);
  let gain = 0;
  visitCells(centre, tuning.hole.radius, tuning, (cell) => {
    if (owner[cell] !== index && !ownIds.includes(open[cell])) gain += 1;
  });
  return gain;
}

function createPlayer(index, { gardener }) {
  return {
    x: gardener.startX[index],
    y: gardener.startY,
    velocityX: 0,
    velocityY: 0,
    // 最近一次转向的方向，长度是 1
    faceX: index === 0 ? 1 : -1,
    faceY: 0,
    // 从这一步起动作键有作用；这一步之前玩家踉跄
    readyAtStep: 0,
    tumbleUntilStep: 0,
    // 以下的数量只用于教学、画面与结算
    rips: 0,
    // 自己撕开的洞里，闭合时为自己赢得格子的有几个
    wonHoles: 0,
    // 最近一个没有为他赢得格子的洞：{ atStep, reason }，reason 见 missReason；还没有时是 null
    miss: null,
    refusals: 0,
    tosses: 0,
    falls: 0,
    wonCells: 0,
  };
}

export function createRoundState(mode, tuning) {
  if (MODE_PLAYER_COUNTS[mode] !== PLAYER_COUNT) throw new Error(`Mode "${mode}" has no two players`);
  const { field, border, gardener } = tuning;
  if (gardener.startX.length !== PLAYER_COUNT || border.shifts.length !== field.rows) throw new Error('tuning.js gives no place for every player and every row');
  const owner = Array.from({ length: cellCount(tuning) }, (unused, cell) => {
    const cellX = field.left + ((cell % field.columns) + 0.5) * field.cellSize;
    return cellX < border.x + border.shifts[Math.floor(cell / field.columns)] ? 0 : 1;
  });
  return {
    mode,
    stepCount: 0,
    finished: false,
    owner,
    open: owner.map(() => 0),
    // 打开着的洞，先撕的在前：{ id, player, x, y, bornAtStep }
    holes: [],
    lastHoleId: 0,
    players: [0, 1].map((index) => createPlayer(index, tuning)),
  };
}

export const secondsLeft = ({ stepCount }, { roundSeconds }) => Math.max(0, roundSeconds - stepCount / STEPS_PER_SECOND);
export const canRip = ({ stepCount, players }, index) => stepCount >= players[index].readyAtStep;
// 玩家 index 刚刚撕开一个洞，用来画出他的动作
const RIP_POSE_STEPS = 12;
export const isRipping = ({ stepCount, players }, index, { hole }) =>
  players[index].rips > 0 && players[index].readyAtStep - stepCount > toSteps(hole.restSeconds) - RIP_POSE_STEPS;
export const isTumbling = ({ stepCount, players }, index) => stepCount < players[index].tumbleUntilStep;

// 每个玩家的格子的数量。打开着的格子算作它原来的颜色
export function countCells({ owner }) {
  const first = owner.reduce((count, player) => count + (player === 0 ? 1 : 0), 0);
  return [first, owner.length - first];
}

export function leaderOf(round) {
  const [first, second] = countCells(round);
  return colourOfLead(first - second);
}

// 每个玩家占草坪的百分比，两个数的和是 100。领先的玩家的数字向上取整，所以领先一格也写成 51 比 49
export function lawnShares(round) {
  const counts = countCells(round);
  const larger = Math.ceil((Math.max(...counts) / round.owner.length) * 100);
  return counts[0] >= counts[1] ? [larger, 100 - larger] : [100 - larger, larger];
}

function movePlayer(player, index, round, { x, y, aim }, { field, gardener, toss }) {
  const length = Math.hypot(x, y);
  const speed = gardener.speed * (isTumbling(round, index) ? toss.tumbleSpeedFactor : 1);
  const velocityX = x * speed;
  const velocityY = y * speed;
  const { edgeMargin } = gardener;
  const face = aim ?? (length > 0 ? { x: x / length, y: y / length } : { x: player.faceX, y: player.faceY });
  return {
    ...player,
    x: clamp(player.x + velocityX / STEPS_PER_SECOND, field.left + edgeMargin, field.left + field.columns * field.cellSize - edgeMargin),
    y: clamp(player.y + velocityY / STEPS_PER_SECOND, field.top + edgeMargin, field.top + field.rows * field.cellSize - edgeMargin),
    velocityX,
    velocityY,
    faceX: face.x,
    faceY: face.y,
  };
}

function tossPlayer(player, hole, stepCount, { field, gardener, toss }) {
  const dx = player.x - hole.x;
  const dy = player.y - hole.y;
  const distance = Math.hypot(dx, dy);
  const direction = distance === 0 ? { x: 1, y: 0 } : { x: dx / distance, y: dy / distance };
  const { edgeMargin } = gardener;
  return {
    ...player,
    x: clamp(hole.x + direction.x * toss.distance, field.left + edgeMargin, field.left + field.columns * field.cellSize - edgeMargin),
    y: clamp(hole.y + direction.y * toss.distance, field.top + edgeMargin, field.top + field.rows * field.cellSize - edgeMargin),
    tumbleUntilStep: stepCount + toSteps(toss.tumbleSeconds),
    falls: player.falls + 1,
  };
}

// 一个洞没有为撕开它的玩家赢得格子的原因：'rim' 洞边上他的颜色不够多，'own' 洞里的格子本来就是他的
const missReason = (hole, colour) => (colour === hole.player ? 'own' : 'rim');

// player 撕开的 hole 闭合之后的他，colour 与 changedCells 来自 closeHole
function countClosing(player, hole, colour, changedCells, atStep) {
  if (colour === hole.player && changedCells.length > 0) return { ...player, wonHoles: player.wonHoles + 1 };
  return { ...player, miss: { atStep, reason: missReason(hole, colour) } };
}

// 前进一步。orders[index] 是玩家 index 的操作 { x, y, press, aim }：x 与 y 是长度不超过 1 的移动向量，
// press 表示他在这一步按下了动作键，aim 是长度为 1 的方向，写出它时洞在这个方向上。
// 返回 { round, happenings }，happenings 按发生的次序排列，每一项是下面的一种：
//   { id: 'rip', player, hole }                          玩家撕开一个洞
//   { id: 'refused', player }                            动作键还不能用，这次按下没有作用
//   { id: 'toss', player, by, from }                     玩家 player 被 by 甩出去，from 是他原来的位置
//   { id: 'grow', player, by, hole, changedCells }       一个洞闭合，玩家 player 赢得了 changedCells；by 是撕开它的玩家
//   { id: 'calm', player, hole }                         一个洞闭合，没有格子换主人；player 是撕开它的玩家
//   { id: 'lead', leader }                               领先的玩家改变，打平时 leader 是 null
export function advanceRound(round, orders, tuning) {
  if (round.finished) throw new Error('The round is over');
  const { stepCount } = round;
  const happenings = [];
  let players = round.players.map((player, index) => movePlayer(player, index, round, orders[index], tuning));
  let { owner, open, holes, lastHoleId } = round;

  // 同一步里撕开的两个洞：从 1 数起的偶数步里玩家 1 的洞在后，奇数步里玩家 2 的洞在后
  const ripOrder = stepCount % 2 === 0 ? [0, 1] : [1, 0];
  const newHoles = [];
  for (const index of ripOrder) {
    if (!orders[index].press) continue;
    if (!canRip(round, index)) {
      players[index].refusals += 1;
      happenings.push({ id: 'refused', player: index });
      continue;
    }
    lastHoleId += 1;
    const hole = { id: lastHoleId, player: index, ...holeCentre(players[index], tuning), bornAtStep: stepCount };
    if (newHoles.length === 0) open = open.slice();
    openHole({ owner, open }, hole, holes, tuning);
    newHoles.push(hole);
    const player = players[index];
    players[index] = {
      ...player,
      readyAtStep: stepCount + toSteps(tuning.hole.restSeconds),
      rips: player.rips + 1,
    };
    happenings.push({ id: 'rip', player: index, hole });
  }
  if (newHoles.length > 0) holes = [...holes, ...newHoles];

  // 两个玩家都从被甩出去之前的位置量到洞的距离
  const placesBefore = players;
  for (const hole of newHoles) {
    const other = 1 - hole.player;
    const { x, y } = placesBefore[other];
    if (Math.hypot(x - hole.x, y - hole.y) >= tuning.hole.radius) continue;
    players = players.with(other, tossPlayer(players[other], hole, stepCount, tuning));
    players = players.with(hole.player, { ...players[hole.player], tosses: players[hole.player].tosses + 1 });
    happenings.push({ id: 'toss', player: other, by: hole.player, from: { x, y } });
  }

  const nextStepCount = stepCount + 1;
  const dueCount = holes.filter(({ bornAtStep }) => bornAtStep + holeSteps(tuning) <= nextStepCount).length;
  if (dueCount > 0) {
    const leaderBefore = leaderOf({ owner });
    owner = owner.slice();
    open = open.slice();
    // holes 按撕开的先后排列，所以先撕的先闭合
    for (const hole of holes.slice(0, dueCount)) {
      const { colour, closedCount, changedCells } = closeHole({ owner, open }, hole, tuning);
      if (changedCells.length > 0) {
        players = players.with(colour, { ...players[colour], wonCells: players[colour].wonCells + changedCells.length });
        happenings.push({ id: 'grow', player: colour, by: hole.player, hole, changedCells });
      } else if (closedCount > 0) happenings.push({ id: 'calm', player: hole.player, hole });
      if (closedCount > 0) players = players.with(hole.player, countClosing(players[hole.player], hole, colour, changedCells, nextStepCount));
    }
    holes = holes.slice(dueCount);
    const leader = leaderOf({ owner });
    if (leader !== leaderBefore) happenings.push({ id: 'lead', leader });
  }

  return {
    round: { ...round, stepCount: nextStepCount, finished: nextStepCount >= roundSteps(tuning), owner, open, holes, lastHoleId, players },
    happenings,
  };
}

// 结算：score 是格子的数量，share 是占草坪的百分比；格子一样多时 leader 为 null
export function roundResult(round, reason) {
  const counts = countCells(round);
  const shares = lawnShares(round);
  return {
    reason,
    mode: round.mode,
    players: round.players.map(({ rips, tosses, wonCells }, index) => ({ score: counts[index], share: shares[index], rips, tosses, wonCells })),
    leader: leaderOf(round),
    lawn: { owner: round.owner, gardeners: round.players.map(({ x, y }) => ({ x, y })) },
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
