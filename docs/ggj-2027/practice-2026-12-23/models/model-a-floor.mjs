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
    while (inside(x, y) && ground[y][x] === owner) { x += dx; y += dy; }
    for (let taken = 0; taken < depth && inside(x, y) && ground[y][x] !== owner; taken += 1) {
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

export function playRound(plans, seed) {
  const random = makeRandom(seed);
  const ground = Array.from({ length: RULE.rows }, () => Array.from({ length: RULE.columns }, (_, column) => (column < RULE.columns / 2 ? 0 : 1)));
  const areas = [(RULE.columns * RULE.rows) / 2, (RULE.columns * RULE.rows) / 2];
  const bodies = [0, 1].map((index) => ({ x: index === 0 ? 220 : 1060, y: 340, power: 0, safe: 0, direction: DIRECTIONS[index], intent: null, presses: 0, answered: 0 }));
  const stats = [0, 1].map(() => ({ presses: 0, squashes: 0, refused: 0, noTargetSeconds: 0, firstSquash: 0 }));
  const history = [];
  let secondsLeft = RULE.roundSeconds;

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
      const [newColumn, newRow] = deepestCell(ground, 1 - index);
      rival.x = (newColumn + 0.5) * RULE.cellSize;
      rival.y = (newRow + 0.5) * RULE.cellSize;
      if (hit) rival.safe = RULE.safeSeconds;
    }
  };

  // 返回 { move, press }。打法只看 0.23 秒之前的对手
  const decide = (index) => {
    const plan = plans[index];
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
      if (holds(mine, seen.column, seen.row)) value += 25;
      if (me.safe <= 0 && holds(rivalStrip, x, y)) value -= 15 + 10 * seen.level;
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
    const move = options[0].direction;
    const now = strip(ground, index, column, row, me.direction, level);
    const onRival = seen.safe <= 0 && holds(now, seen.column, seen.row);
    const good = onRival || (level === FULL_LEVEL && now.length >= 10);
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
    secondsLeft -= STEP;
  }
  return { scores: areas, stats };
}

if (process.argv[1].endsWith('model-a-floor.mjs')) printTable(playRound, (process.argv[3] ?? 'act,wait,waitDeep,never,behind,mash').split(','), Number(process.argv[2] ?? 300));
