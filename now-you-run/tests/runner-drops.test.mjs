import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DROP_DISTANCE, placeDrops } from '../src/runner-drops.js';
import { TUNING } from '../src/tuning.js';

test('the drops stand on the runner in the open field', () => {
  for (const direction of [0, 1, Math.PI, -2]) assert.deepEqual(placeDrops({ x: 640, y: 400 }, direction), { x: 640, y: 400 });
});

test('the middle drop stays on the screen at every edge of the field', () => {
  const { left, right, top, bottom } = TUNING.field;
  for (const x of [left, right]) {
    for (const y of [top, bottom]) {
      for (let turn = 0; turn < 16; turn += 1) {
        const direction = (turn * Math.PI) / 8;
        const place = placeDrops({ x, y }, direction);
        const dropX = place.x + DROP_DISTANCE * Math.cos(direction);
        const dropY = place.y + DROP_DISTANCE * Math.sin(direction);
        assert.ok(dropX > 20 && dropX < TUNING.view.width - 20, `${dropX}`);
        assert.ok(dropY > 110 && dropY < TUNING.view.height - 20, `${dropY}`);
      }
    }
  }
});
