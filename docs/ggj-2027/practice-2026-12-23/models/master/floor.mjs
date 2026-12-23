// Pitch A：每一格地面只属于一个玩家，一方的地面就是另一方的墙
import { makeRandom, printTable } from './common.mjs';

export const RULE = {
  columns: 32,
  rows: 18,
  cellSize: 40,
  roundSeconds: 75,
  walkSpeed: 300,
  // 距离上一次按键的秒数决定大小：第 n 级从 n × secondsPerLevel 秒开始
  secondsPerLevel: 0.5,
  levels: [{ halfWidth: 0, depth: 1 }, { halfWidth: 1, depth: 1 }, { halfWidth: 1, depth: 3 }, { halfWidth: 1, depth: 6 }],
  squashRadius: 2,
  safeSeconds: 1,
};
const STEP = 1 / 30;
const SEEN_DELAY_STEPS = 7;
const DECISION_STEPS = 4;
const LAST_PART_SECONDS = 15;
const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const inside = (column, row) => column >= 0 && column < RULE.columns && row >= 0 && row < RULE.rows;
const cellOf = (body) => [Math.floor(body.x / RULE.cellSize), Math.floor(body.y / RULE.cellSize)];
const FULL_LEVEL = RULE.levels.length - 1;
const levelOf = (body) => Math.min(FULL_LEVEL, Math.floor(body.power / RULE.secondsPerLevel));

// 一次按键会翻转的格子：每一行从遇到的第一格对方地面开始，连续 depth 格
function strip(ground, owner, column, row, direction, level) {
  const cells = [];
  const [dx, dy] = direction;
  const { halfWidth, depth } = RULE.levels[level];
  for (let offset = -halfWidth; offset <= halfWidth; offset += 1) {
    let x = column + dy * offset;
    let y = row + dx * offset;
    let distance = 0;
    while (inside(x, y) && ground[y][x] === owner) { x += dx; y += dy; distance += 1; }
    // RULE.reach 是修改后的规则：第一格对方地面最多离按键的人这么多格
    if (distance > (RULE.reach ?? Infinity)) continue;
    // RULE.farDepth 是另一种修改：隔着 6 格以上推，每一行最多翻转这么多格
    const depthHere = distance > 6 ? Math.min(depth, RULE.farDepth ?? depth) : depth;
    for (let taken = 0; taken < depthHere &&inside(x, y) && ground[y][x] !== owner; taken += 1) {
      cells.push([x, y]);
      x += dx;
      y += dy;
    }
  }
  return cells;
}

const holds = (cells, column, row) => cells.some(([x, y]) => x === column && y === row);

// 离对方地面最远的自己的格子；被压到的玩家从那里重新出现
function deepestCell(ground, owner) {
  let best = null;
  let bestDepth = -1;
  for (let row = 0; row < RULE.rows; row += 1) {
    for (let column = 0; column < RULE.columns; column += 1) {
      if (ground[row][column] !== owner) continue;
      let depth = 1;
      while (depth < 6 && DIRECTIONS.every(([dx, dy]) => !inside(column + dx * depth, row + dy * depth) || ground[row + dy * depth][column + dx * depth] === owner)) depth += 1;
      if (depth > bestDepth) { bestDepth = depth; best = [column, row]; }
    }
  }
  return best;
}

// 四个方向上到对方地面的最短格数，场地边缘不算
function shortestReach(ground, owner, column, row) {
  let shortest = RULE.columns;
  for (const [dx, dy] of DIRECTIONS) {
    let reach = 1;
    while (inside(column + dx * reach, row + dy * reach) && ground[row + dy * reach][column + dx * reach] === owner) reach += 1;
    if (inside(column + dx * reach, row + dy * reach)) shortest = Math.min(shortest, reach);
  }
  return shortest;
}

// pitch 文字的说法：离对方地面最远的自己的格子（直线距离，不封顶）
function furthestCell(ground, owner) {
  const rivalCells = [];
  const ownCells = [];
  for (let row = 0; row < RULE.rows; row += 1) {
    for (let column = 0; column < RULE.columns; column += 1) (ground[row][column] === owner ? ownCells : rivalCells).push([column, row]);
  }
  let best = null;
  let bestDistance = -1;
  for (const [column, row] of ownCells) {
    let nearest = Infinity;
    for (const [x, y] of rivalCells) nearest = Math.min(nearest, (x - column) ** 2 + (y - row) ** 2);
    if (nearest > bestDistance) { bestDistance = nearest; best = [column, row]; }
  }
  return best;
}

const returnCell = (ground, owner) => (RULE.returnByText ? furthestCell(ground, owner) : deepestCell(ground, owner));

// 看得更远的走法：在自己的地面上走到 option.planner 格以内的每一格，比较每个朝向的收获。
// option.exposure 是站在对方 6 格射程以内的扣分，option.walkCost 是每走一格的扣分
function plannedMove(ground, index, column, row, me, seen, rivalStrip, option, random) {
  const start = column + row * RULE.columns;
  const visited = new Map([[start, { steps: 0, first: null }]]);
  const queue = [[column, row]];
  let best = { value: -Infinity, move: null };
  while (queue.length > 0) {
    const [x, y] = queue.shift();
    const { steps, first } = visited.get(x + y * RULE.columns);
    // 按完整大小比较收获；到达时还没有充满，就要在那里多等，射程以内的扣分全额计算
    const isFull = me.power + steps / 7.5 >= FULL_LEVEL * RULE.secondsPerLevel;
    const danger = (me.safe <= 0 && holds(rivalStrip, x, y) ? 15 + 10 * seen.level : 0) + (option.exposure && shortestReach(ground, index, x, y) <= 6 ? option.exposure * (isFull ? option.dart ?? 1 : 1) : 0);
    for (const facing of DIRECTIONS) {
      const mine = strip(ground, index, x, y, facing, FULL_LEVEL);
      const pop = seen.safe <= 0.2 && holds(mine, seen.column, seen.row) ? 25 : 0;
      const value = mine.length + pop - danger - steps * option.walkCost + (RULE.noise ? random() * RULE.noise : 0);
      if (value > best.value) best = { value, move: first ?? (facing === me.direction ? null : facing) };
    }
    if (steps >= option.planner) continue;
    for (const direction of DIRECTIONS) {
      const [nextX, nextY] = [x + direction[0], y + direction[1]];
      if (!inside(nextX, nextY) || ground[nextY][nextX] !== index || visited.has(nextX + nextY * RULE.columns)) continue;
      visited.set(nextX + nextY * RULE.columns, { steps: steps + 1, first: first ?? direction });
      queue.push([nextX, nextY]);
    }
  }
  return best.move;
}

export function playRound(plans, seed) {
  const random = makeRandom(seed);
  const ground = Array.from({ length: RULE.rows }, () => Array.from({ length: RULE.columns }, (_, column) => (column < RULE.columns / 2 ? 0 : 1)));
  const areas = [(RULE.columns * RULE.rows) / 2, (RULE.columns * RULE.rows) / 2];
  const bodies = [0, 1].map((index) => ({ x: index === 0 ? 220 : 1060, y: 340, power: 0, safe: 0, direction: DIRECTIONS[index], intent: null, presses: 0, answered: 0 }));
  const stats = [0, 1].map(() => ({ presses: 0, squashes: 0, refused: 0, noTargetSeconds: 0, firstSquash: 0 }));
  const history = [];
  let secondsLeft = RULE.roundSeconds;
  let tenBefore = null;

  const take = (index, cells) => {
    let gained = 0;
    for (const [column, row] of cells) {
      if (inside(column, row) && ground[row][column] !== index) { ground[row][column] = index; gained += 1; }
    }
    areas[index] += gained;
    areas[1 - index] -= gained;
    return gained;
  };

  const fire = (index) => {
    const me = bodies[index];
    const rival = bodies[1 - index];
    const cells = strip(ground, index, ...cellOf(me), me.direction, levelOf(me));
    if (cells.length === 0) { stats[index].refused += 1; return; }
    const hit = rival.safe <= 0 && holds(cells, ...cellOf(rival));
    take(index, cells);
    me.power = 0;
    me.presses += 1;
    me.answered = rival.presses;
    stats[index].presses += 1;
    const [column, row] = cellOf(rival);
    if (hit) {
      stats[index].squashes += 1;
      if (stats[index].firstSquash === 0) stats[index].firstSquash = RULE.roundSeconds - secondsLeft;
      const block = [];
      for (let y = row - RULE.squashRadius; y <= row + RULE.squashRadius; y += 1) {
        for (let x = column - RULE.squashRadius; x <= column + RULE.squashRadius; x += 1) block.push([x, y]);
      }
      take(index, block);
    }
    if (areas[1 - index] > 0 && ground[row][column] === index) {
      const [newColumn, newRow] = returnCell(ground, 1 - index);
      rival.x = (newColumn + 0.5) * RULE.cellSize;
      rival.y = (newRow + 0.5) * RULE.cellSize;
      if (hit) rival.safe = RULE.safeSeconds;
    }
  };

  // 返回 { move, press }。打法只看 0.23 秒之前的对手
  const decide = (index) => {
    const plan = plans[index];
    const option = typeof plan === 'object' ? plan : {};
    const me = bodies[index];
    const seen = history[Math.max(0, history.length - 1 - SEEN_DELAY_STEPS)][1 - index];
    const rivalPresses = seen.presses;
    const [column, row] = cellOf(me);
    const rivalStrip = strip(ground, 1 - index, seen.column, seen.row, seen.direction, seen.level);
    const mustRetreat = plan === 'never' || (plan === 'waitDeep' && rivalPresses <= me.answered);
    const level = levelOf(me);
    const options = [];
    for (const direction of [...DIRECTIONS, null]) {
      const facing = direction ?? me.direction;
      let [x, y] = [column, row];
      if (direction && inside(x + direction[0], y + direction[1]) && ground[y + direction[1]][x + direction[0]] === index) { x += direction[0]; y += direction[1]; }
      const mine = strip(ground, index, x, y, facing, level);
      let value = mine.length + random() * 3;
      if (holds(mine, seen.column, seen.row)) value += option.popWeight ?? 25;
      if (me.safe <= 0 && holds(rivalStrip, x, y)) value -= (15 + 10 * seen.level) * (option.fear ?? 1);
      // 离边界足够远的位置：四个方向上到对方地面的最短距离，大于 6 格就压不到
      if (option.deep) value += option.deep * Math.min(option.reachWanted ?? 7, shortestReach(ground, index, x, y));
      if (option.camp && seen.safe > 0 && holds(mine, ...returnCell(ground, 1 - index))) value += option.camp;
      if (mustRetreat) {
        value = random() * 2 - (holds(rivalStrip, x, y) ? 40 : 0);
        for (const [dx, dy] of DIRECTIONS) {
          let reach = 1;
          while (reach <= 5 && (!inside(x + dx * reach, y + dy * reach) || ground[y + dy * reach][x + dx * reach] === index)) reach += 1;
          value += reach;
        }
      }
      options.push({ value, direction, facing });
    }
    options.sort((a, b) => b.value - a.value);
    let move = option.still ? null : options[0].direction;
    if (option.planner) move = plannedMove(ground, index, column, row, me, seen, rivalStrip, option, random);
    const now = strip(ground, index, column, row, me.direction, level);
    const onRival = seen.safe <= 0 && holds(now, seen.column, seen.row);
    let good = onRival || (level === FULL_LEVEL && now.length >= (option.minCells ?? 10));
    if (option.popsOnly) good = onRival;
    if (option.neverAim) good = level === FULL_LEVEL && now.length > 0;
    if (option.rhythm) good = me.power >= option.rhythm && now.length > 0;
    if (option.last && secondsLeft > option.last) good = good && areas[index] + now.length < areas[1 - index] - now.length + option.margin;
    if (option.answerOnly) good = good && rivalPresses > me.answered;
    let press = good;
    if (plan === 'mash') press = true;
    if (plan === 'never') press = false;
    if (plan === 'wait' || plan === 'waitDeep') press = good && rivalPresses > me.answered;
    if (plan === 'behind' && secondsLeft > LAST_PART_SECONDS) press = good && areas[index] + now.length < areas[1 - index] - now.length;
    return { move, press };
  };

  for (let step = 0; secondsLeft > 0; step += 1) {
    history.push(bodies.map((body) => { const [column, row] = cellOf(body); return { column, row, direction: body.direction, level: levelOf(body), presses: body.presses, safe: body.safe }; }));
    const order = random() < 0.5 ? [0, 1] : [1, 0];
    for (const index of order) {
      const me = bodies[index];
      if ((step + index * 2) % DECISION_STEPS === 0) {
        const { move, press } = decide(index);
        if (press) fire(index);
        me.intent = move;
        if (move) me.direction = move;
      }
      if (me.intent) {
        const nextX = me.x + me.intent[0] * RULE.walkSpeed * STEP;
        const nextY = me.y + me.intent[1] * RULE.walkSpeed * STEP;
        const [column, row] = [Math.floor(nextX / RULE.cellSize), Math.floor(nextY / RULE.cellSize)];
        if (inside(column, row) && ground[row][column] === index) { me.x = nextX; me.y = nextY; }
      }
      if (strip(ground, index, ...cellOf(me), me.direction, levelOf(me)).length === 0) stats[index].noTargetSeconds += STEP;
      me.power += STEP;
      me.safe -= STEP;
    }
    if (areas[0] === 0 || areas[1] === 0) break;
    if (tenBefore === null && secondsLeft <= 10) tenBefore = [...areas];
    secondsLeft -= STEP;
  }
  return { scores: areas, stats, tenBefore, endedEarly: secondsLeft > 0 };
}

