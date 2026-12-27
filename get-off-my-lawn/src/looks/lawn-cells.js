// 草坪的一个格子的图形，边长是 CELL_SIZE。每个 look 给出自己的 pattern，颜色来自它的 roles。
// 玩家 1 与玩家 2 的草坪、长出来的草各有自己的形状，所以识别它们不依赖颜色。
//
// 一个格子的样子（kind）是下面的一种：
//   { owner }          闭合的格子
//   { owner, isFresh } 刚刚换了主人的格子，中间是一块明亮的颜色
//   { ahead, stage }   洞里的格子，ahead 是洞闭合之后的颜色，null 是保留原来的颜色；stage 从 1 到 GROWTH_STAGES，草越长越大
import { TUNING } from '../tuning.js';

export const CELL_SIZE = TUNING.field.cellSize;
export const GROWTH_STAGES = 3;
const FRESH_SIZE = 22;
// 相邻的格子之间留下的缝，让草坪看起来由一块一块的草皮组成
const SEAM = 1;

const LAWN_ROLES = ['lawnOne', 'lawnTwo'];
const BLADE_ROLES = ['bladeOne', 'bladeTwo'];
const PLAYER_ROLES = ['playerOne', 'playerTwo'];

const middle = CELL_SIZE / 2;

// ---- pattern：drawMark(context, color, player, size)，在格子的中央画出这个玩家的草，size 从 0 到 1 ----

// 玩家 1 是两片张开的叶子，玩家 2 是一朵圆形的小花
export function drawLeafOrFlower(context, color, player, size) {
  const reach = 13 * size;
  context.fillStyle = color;
  context.strokeStyle = color;
  if (player === 1) {
    context.beginPath();
    context.arc(middle, middle, reach * 0.72, 0, Math.PI * 2);
    context.fill();
    return;
  }
  context.lineWidth = 2 + 4 * size;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(middle - reach, middle - reach * 0.8);
  context.lineTo(middle, middle + reach * 0.8);
  context.lineTo(middle + reach, middle - reach * 0.8);
  context.stroke();
}

// 两个玩家的斜线向相反的方向倾斜
export function drawSlash(context, color, player, size) {
  const reach = 15 * size;
  const side = player === 0 ? 1 : -1;
  context.strokeStyle = color;
  context.lineWidth = 3 + 5 * size;
  context.beginPath();
  context.moveTo(middle - side * reach, middle + reach);
  context.lineTo(middle + side * reach, middle - reach);
  context.stroke();
}

// 边长 8 的方块，'#' 是画出来的一个
const PIXEL_MARKS = [
  [['.....', '.....', '..#..', '.....', '.....'], ['.....', '.#.#.', '..#..', '.....', '.....'], ['.....', '#...#', '.#.#.', '..#..', '.....']],
  [['.....', '.....', '..#..', '.....', '.....'], ['.....', '..#..', '.###.', '..#..', '.....'], ['.....', '.###.', '.###.', '.###.', '.....']],
];
export function drawPixels(context, color, player, size) {
  const rows = PIXEL_MARKS[player][Math.max(0, Math.ceil(size * GROWTH_STAGES) - 1)];
  context.fillStyle = color;
  rows.forEach((line, row) => {
    for (let column = 0; column < line.length; column += 1) if (line[column] === '#') context.fillRect(column * 8, row * 8, 8, 8);
  });
}

// 返回 look 的 drawCell(context, inks, kind)
export function createCellPainter(roles, drawMark) {
  return (context, inks, { owner, isFresh, ahead, stage }) => {
    context.fillStyle = inks[roles.hole];
    context.fillRect(0, 0, CELL_SIZE, CELL_SIZE);
    if (owner === undefined) {
      if (ahead !== null) drawMark(context, inks[roles[PLAYER_ROLES[ahead]]], ahead, stage / GROWTH_STAGES);
      return;
    }
    context.fillStyle = inks[roles[LAWN_ROLES[owner]]];
    context.fillRect(0, 0, CELL_SIZE - SEAM, CELL_SIZE - SEAM);
    if (!isFresh) {
      drawMark(context, inks[roles[BLADE_ROLES[owner]]], owner, 0.6);
      return;
    }
    context.fillStyle = inks[roles[PLAYER_ROLES[owner]]];
    context.fillRect(middle - FRESH_SIZE / 2, middle - FRESH_SIZE / 2, FRESH_SIZE, FRESH_SIZE);
  };
}
