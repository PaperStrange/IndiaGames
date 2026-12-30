import assert from 'node:assert/strict';
import test from 'node:test';
import { measureFigure, measureText, overlapDepth } from './look-measures.mjs';

const BLACK = [0, 0, 0];
const WHITE = [255, 255, 255];
const GREY = [119, 119, 119];
const RED = [255, 0, 0];

// colorAt(x, y) 给出每个像素的颜色
function paint(width, height, colorAt) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < width * height; index += 1) {
    data.set([...colorAt(index % width, Math.floor(index / width)), 255], index * 4);
  }
  return { width, height, data };
}

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.05, `${actual} is near ${expected}`);
const WHOLE = { x: 0, y: 0, width: 60, height: 40 };

// 一段文字：每 6 个像素一条 3 个像素宽的竖线
const isStroke = (x, y) => x > 10 && x < 50 && y > 10 && y < 30 && x % 6 < 3;
const paintText = (ink, groundAt) => paint(60, 40, (x, y) => (isStroke(x, y) ? ink : groundAt(x, y)));

test('the contrast of a text is read between its strokes and the ground around them', () => {
  for (const [ink, ground, expected] of [[BLACK, WHITE, 21], [WHITE, BLACK, 21], [GREY, WHITE, 4.48]]) {
    near(measureText(paintText(ink, () => ground), paintText(RED, () => ground), WHOLE), expected);
  }
});

test('a text on two grounds has the contrast of the worse one', () => {
  const groundAt = (x) => (x < 30 ? WHITE : GREY);
  near(measureText(paintText(BLACK, groundAt), paintText(RED, groundAt), WHOLE), 21 / 4.48);
});

test('a text that does not show has no contrast', () => {
  const empty = paint(60, 40, () => WHITE);
  assert.equal(measureText(empty, empty, WHOLE), null);
});

test('the contrast of a figure is read from its clearest part against what it covers', () => {
  const isFigure = (x, y) => x > 15 && x < 45 && y > 10 && y < 30;
  const isRim = (x, y) => isFigure(x, y) && !(x > 19 && x < 41 && y > 14 && y < 26);
  const ground = paint(60, 40, () => GREY);
  near(measureFigure(paint(60, 40, (x, y) => (isFigure(x, y) ? WHITE : GREY)), ground, WHOLE), 4.48);
  near(measureFigure(paint(60, 40, (x, y) => (isRim(x, y) ? BLACK : isFigure(x, y) ? [130, 130, 130] : GREY)), ground, WHOLE), 21 / 4.48);
  assert.equal(measureFigure(ground, ground, WHOLE), 1);
});

test('two boxes overlap by the shortest way that moves them apart, and tilted boxes are read along their edges', () => {
  const box = (x, y, width, height, degrees = 0) => {
    const angle = (degrees * Math.PI) / 180;
    return [[0, 0], [width, 0], [width, height], [0, height]].map(([right, down]) => ({
      x: x + right * Math.cos(angle) - down * Math.sin(angle),
      y: y + right * Math.sin(angle) + down * Math.cos(angle),
    }));
  };
  near(overlapDepth(box(0, 0, 100, 40), box(90, 0, 100, 40)), 10);
  assert.equal(overlapDepth(box(0, 0, 100, 40), box(100, 0, 100, 40)), 0);
  assert.equal(overlapDepth(box(0, 0, 100, 10, 45), box(0, 40, 20, 20)), 0, 'the frames meet, and the boxes do not');
});
