import assert from 'node:assert/strict';
import test from 'node:test';
import { rimLines } from '../src/lawn.js';
import { cellCount, openHole } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const HOLE_ID = 1;
// 在草坪中央、边缘与角落的洞
const PLACES = [{ x: 640, y: 380 }, { x: 80, y: 380 }, { x: 1180, y: 190 }];

// 第一个洞里，与洞外相邻的格子的边的总长度
function rimLength(open) {
  const { columns, cellSize } = TUNING.field;
  const isInside = (column, row) => column >= 0 && column < columns && open[row * columns + column] === HOLE_ID;
  let sides = 0;
  open.forEach((holeId, cell) => {
    if (holeId !== HOLE_ID) return;
    const column = cell % columns;
    const row = Math.floor(cell / columns);
    const neighbours = [[column, row - 1], [column, row + 1], [column - 1, row], [column + 1, row]];
    sides += neighbours.filter(([nextColumn, nextRow]) => !isInside(nextColumn, nextRow)).length;
  });
  return sides * cellSize;
}

const lengthOf = ({ x1, y1, x2, y2 }) => Math.hypot(x2 - x1, y2 - y1);

for (const place of PLACES) {
  const lawn = { owner: Array(cellCount(TUNING)).fill(0), open: Array(cellCount(TUNING)).fill(0) };
  openHole(lawn, { id: HOLE_ID, player: 0, ...place }, [], TUNING);
  const whole = rimLength(lawn.open);
  const drawnLength = (lines) => lines.reduce((sum, line) => sum + lengthOf(line), 0);

  test(`the rim of a hole at ${place.x}, ${place.y} is whole while a colour is ahead`, () => {
    assert.ok(whole > 0);
    for (const ahead of [0, 1]) assert.equal(drawnLength(rimLines(lawn.open, HOLE_ID, ahead)), whole);
  });

  test(`the even rim of a hole at ${place.x}, ${place.y} is broken into short dashes`, () => {
    const lines = rimLines(lawn.open, HOLE_ID, null);
    const share = drawnLength(lines) / whole;
    assert.ok(share >= 0.4 && share <= 0.6, `${share} of the rim is drawn`);
    assert.ok(lines.every((line) => lengthOf(line) <= 20));
  });
}
