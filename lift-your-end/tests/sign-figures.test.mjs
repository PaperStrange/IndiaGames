import assert from 'node:assert/strict';
import test from 'node:test';
import { carryPose, FIGURES, layOutFigure, POSES } from '../src/sign-figures.js';
import { FLOORS, outlineOverlap } from './look-measures.mjs';

const SIZE = 320;
const FEET = { x: SIZE / 2, y: 240 };

function distanceToSegment(x, y, from, to) {
  const [deltaX, deltaY] = [to.x - from.x, to.y - from.y];
  const length = deltaX * deltaX + deltaY * deltaY;
  const share = length === 0 ? 0 : Math.min(1, Math.max(0, ((x - from.x) * deltaX + (y - from.y) * deltaY) / length));
  return Math.hypot(x - from.x - deltaX * share, y - from.y - deltaY * share);
}

// 小人连同描边占据的像素。箱子与安全帽的里面由 outlineOf 填满
function rasterize(player, pose, turn) {
  const mask = new Uint8Array(SIZE * SIZE);
  for (const { layer, points, width, isClosed } of layOutFigure(player, pose, turn).parts) {
    if (layer === 'detail') continue;
    const reach = width / 2 + FIGURES[player].edge;
    const line = isClosed ? [...points, points[0]] : points;
    for (const [at, to] of line.entries()) {
      const from = line[Math.max(0, at - 1)];
      for (let y = Math.floor(Math.min(from.y, to.y) - reach); y <= Math.max(from.y, to.y) + reach; y += 1) {
        for (let x = Math.floor(Math.min(from.x, to.x) - reach); x <= Math.max(from.x, to.x) + reach; x += 1) {
          if (distanceToSegment(x, y, from, to) <= reach) mask[(y + FEET.y) * SIZE + x + FEET.x] = 1;
        }
      }
    }
  }
  return { width: SIZE, height: SIZE, mask };
}

test('the outlines of the two players differ in every pose and every direction', (context) => {
  const problems = [];
  for (const [name, pose] of [...Object.entries(POSES), ['half lifted', carryPose('walkOne', 0.5)]]) {
    const values = [];
    for (const [turnOne, turnTwo] of [[1, 1], [1, -1], [0.5, 0.5], [0.5, -0.5], [0, 0]]) {
      values.push(outlineOverlap(rasterize(0, pose, turnOne), rasterize(1, pose, turnTwo)));
    }
    const line = `${name} ${values.map((value) => value.toFixed(2)).join(' ')}`;
    context.diagnostic(line);
    if (Math.max(...values) > FLOORS.outlineOverlap) problems.push(line);
  }
  assert.deepEqual(problems, []);
});

test('a standing figure is 160 high and its feet are at its place', () => {
  for (const player of [0, 1]) {
    const { mask } = rasterize(player, POSES.stand, 1);
    const rows = [...mask.keys()].filter((index) => mask[index]).map((index) => Math.floor(index / SIZE) - FEET.y);
    const { edge } = FIGURES[player];
    const inside = [Math.min(...rows) + edge, Math.max(...rows) - edge];
    assert.ok(inside[0] >= -165 && inside[0] <= -150, `player ${player + 1} reaches ${inside[0]}`);
    assert.ok(Math.abs(inside[1]) <= 1, `player ${player + 1} stands at ${inside[1]}`);
  }
});

test('both players hold the pane at the same height, higher with each part of the lift', () => {
  for (const legs of ['stand', 'walkOne', 'walkTwo', 'pull', 'tow']) {
    const heights = [0, 0.25, 0.5, 0.75, 1].map((height) => {
      const [one, two] = [0, 1].map((player) => layOutFigure(player, carryPose(legs, height), 1).hands);
      assert.ok(Math.abs(one.y - two.y) < 3, `${legs} at ${height}: ${one.y} and ${two.y}`);
      assert.equal(layOutFigure(0, carryPose(legs, height), 0).hands.y, one.y, 'the direction leaves the height alone');
      return -one.y;
    });
    heights.slice(1).forEach((height, index) => assert.ok(height > heights[index], `${legs}: ${heights}`));
    assert.ok(heights[4] - heights[0] >= 60, `${legs}: ${heights}`);
  }
});
