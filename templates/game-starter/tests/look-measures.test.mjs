import assert from 'node:assert/strict';
import test from 'node:test';
import { contrast, measurePlayer, measureText, outlineOverlap } from './look-measures.mjs';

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
const isStroke = (x, y) => x >= 10 && x < 50 && y >= 10 && y < 30 && x % 6 < 3;

test('the contrast of two colours is that of WCAG', () => {
  near(contrast(0, 1), 21);
  near(contrast(1, 0), 21);
  near(contrast(0.4, 0.4), 1);
});

test('a text is measured against what lies around its strokes', () => {
  const words = (ink, ground) => paint(60, 40, (x, y) => (isStroke(x, y) ? ink : ground(x, y)));
  const measure = (ink, ground, kind = 'placed') => measureText(words(ink, ground), words(RED, ground), WHOLE, kind);
  near(measure(WHITE, () => BLACK), 21);
  near(measure(GREY, () => WHITE), 4.48);

  // 底板在文字的四周，底板外面的颜色与文字相同
  near(measure(WHITE, (x, y) => (x > 2 && x < 57 && y > 2 && y < 37 ? BLACK : WHITE)), 21);

  // 文字的右边三分之一与底色相同：有固定位置的文字看不清，出现在事件位置的文字仍然看得清
  const partlyWhite = (x) => (x < 37 ? BLACK : WHITE);
  near(measure(WHITE, partlyWhite), 1);
  near(measure(WHITE, partlyWhite, 'passing'), 21);
});

test('a text that does not show is not read', () => {
  const covered = paint(60, 40, () => BLACK);
  assert.equal(measureText(covered, covered, WHOLE, 'placed'), null);
});

test('a player is measured by the clearest part of the figure against the ring around it', () => {
  const ground = paint(60, 40, () => BLACK);
  const isInRing = (x, y, inner) => {
    const distance = Math.hypot(x - 30, y - 20);
    return distance <= 10 && distance >= inner;
  };
  const figure = (ink, inner) => paint(60, 40, (x, y) => (isInRing(x, y, inner) ? ink : BLACK));
  const box = { x: 20, y: 10, width: 20, height: 20 };
  near(measurePlayer(figure(WHITE, 0), ground, box), 21);
  near(measurePlayer(figure(WHITE, 8), ground, box), 21);
  near(measurePlayer(figure(GREY, 0), ground, box), 4.69);
  assert.equal(measurePlayer(ground, ground, box), 1);
});

test('the overlap of two outlines follows their shapes, whatever their place, and counts a hole as part of the figure', () => {
  const figure = (width, height, isInside) => {
    const mask = new Uint8Array(width * height);
    for (let index = 0; index < mask.length; index += 1) mask[index] = isInside(index % width, Math.floor(index / width)) ? 1 : 0;
    return { width, height, mask };
  };
  const square = figure(40, 40, (x, y) => x >= 5 && x < 25 && y >= 5 && y < 25);
  const movedSquare = figure(50, 40, (x, y) => x >= 25 && x < 45 && y >= 15 && y < 35);
  const emptySquare = figure(40, 40, (x, y) => x >= 5 && x < 25 && y >= 5 && y < 25 && !(x >= 8 && x < 22 && y >= 8 && y < 22));
  const lowerHalf = figure(40, 40, (x, y) => x >= 5 && x < 25 && y >= 15 && y < 25);
  near(outlineOverlap(square, movedSquare), 1);
  near(outlineOverlap(square, emptySquare), 1);
  near(outlineOverlap(square, lowerHalf), 0.5);
  assert.throws(() => outlineOverlap(square, figure(10, 10, () => false)), /no outline/);
});
