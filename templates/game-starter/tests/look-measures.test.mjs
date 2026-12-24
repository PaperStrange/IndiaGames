import assert from 'node:assert/strict';
import test from 'node:test';
import { contrast, measureFigure, measureHiddenShare, measureMark, measureText, outlineOverlap, overlapDepth } from './look-measures.mjs';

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

test('light of the room on the picture lowers every contrast', () => {
  near(contrast(0, 1, 0.1), 1.15 / 0.15);
  near(contrast(0.4, 0.4, 0.1), 1);
  const ground = paint(60, 40, () => BLACK);
  const isInSquare = (x, y) => x >= 20 && x < 40 && y >= 10 && y < 30;
  const square = (ink) => paint(60, 40, (x, y) => (isInSquare(x, y) ? ink : BLACK));
  const box = { x: 20, y: 10, width: 20, height: 20 };
  for (const measure of [measureFigure, measureMark]) near(measure(square(WHITE), ground, box, 0.1), 1.15 / 0.15);
  const words = (ink) => paint(60, 40, (x, y) => (isStroke(x, y) ? ink : BLACK));
  near(measureText(words(WHITE), words(RED), WHOLE, 0.1), 1.15 / 0.15);
});

test('a text is measured against what lies around its strokes', () => {
  const words = (ink, ground) => paint(60, 40, (x, y) => (isStroke(x, y) ? ink : ground(x, y)));
  const measure = (ink, ground) => measureText(words(ink, ground), words(RED, ground), WHOLE);
  near(measure(WHITE, () => BLACK), 21);
  near(measure(GREY, () => WHITE), 4.48);

  // 底板在文字的四周，底板外面的颜色与文字相同
  near(measure(WHITE, (x, y) => (x > 2 && x < 57 && y > 2 && y < 37 ? BLACK : WHITE)), 21);

  // 文字的右边三分之一与底色相同，这段文字看不清
  near(measure(WHITE, (x) => (x < 37 ? BLACK : WHITE)), 1);
});

test('a text that does not show is not read', () => {
  const covered = paint(60, 40, () => BLACK);
  assert.equal(measureText(covered, covered, WHOLE), null);
});

test('a figure over a text hides the strokes at its place, and a figure under the text hides none', () => {
  // 左边的位置有一个白色的图形
  const place = { x: 10, y: 8, width: 12, height: 24 };
  const isInFigure = (x, y) => x >= place.x && x < place.x + place.width && y >= place.y && y < place.y + place.height;
  // inkInFigure(ink) 是笔画在图形的位置上显示的颜色
  const pictures = (inkInFigure) => {
    const [shown, recoloured] = [GREY, RED].map((ink) =>
      paint(60, 40, (x, y) => {
        if (inkInFigure === null || !isInFigure(x, y)) return isStroke(x, y) ? ink : BLACK;
        return isStroke(x, y) ? inkInFigure(ink) : WHITE;
      }),
    );
    return { shown, recoloured };
  };
  const alone = pictures(null);
  const under = pictures((ink) => ink);
  const over = pictures(() => WHITE);
  const halfClear = pictures((ink) => ink.map((value) => (value + 255) / 2));
  assert.equal(measureHiddenShare(alone, under, place), 0);
  assert.equal(measureHiddenShare(alone, over, place), 1);
  assert.equal(measureHiddenShare(alone, halfClear, place), 1, 'a half clear figure dims the strokes under it');
  near(measureHiddenShare(alone, over, WHOLE), 0.3);

  const leftOfWords = { x: 0, y: 0, width: 8, height: 40 };
  assert.equal(measureHiddenShare(alone, over, leftOfWords), null, 'no stroke stands there');
});

test('a figure is measured by its clearest part against the ring around it', () => {
  const ground = paint(60, 40, () => BLACK);
  const isInRing = (x, y, inner) => {
    const distance = Math.hypot(x - 30, y - 20);
    return distance <= 10 && distance >= inner;
  };
  const figure = (ink, inner) => paint(60, 40, (x, y) => (isInRing(x, y, inner) ? ink : BLACK));
  const box = { x: 20, y: 10, width: 20, height: 20 };
  near(measureFigure(figure(WHITE, 0), ground, box), 21);
  near(measureFigure(figure(WHITE, 8), ground, box), 21);
  near(measureFigure(figure(GREY, 0), ground, box), 4.69);
  assert.equal(measureFigure(ground, ground, box), 1);
});

test('a figure on two colours is measured against the ring, and the seam between the colours has no weight', () => {
  // 左边是黑色，右边是白色，图形下面的交界处是一条灰色。灰色的亮度在黑色与白色的中间，它只占一圈里的几个像素
  const twoColours = (x) => (x < 29 ? BLACK : x > 31 ? WHITE : GREY);
  const isInFigure = (x, y) => Math.hypot(x - 30, y - 20) <= 6;
  const ground = paint(60, 40, twoColours);
  const box = { x: 24, y: 14, width: 12, height: 12 };
  const shown = paint(60, 40, (x, y) => (isInFigure(x, y) ? GREY : twoColours(x)));
  near(measureFigure(shown, ground, box), 4.48);
});

test('a mark on a figure is measured against what it covers', () => {
  const isInFigure = (x, y) => Math.hypot(x - 30, y - 20) <= 15;
  const isInMark = (x, y) => Math.abs(y - 20) <= 2 && Math.abs(x - 30) <= 8;
  const player = paint(60, 40, (x, y) => (isInFigure(x, y) ? WHITE : BLACK));
  const marked = (ink) => paint(60, 40, (x, y) => (isInMark(x, y) ? ink : isInFigure(x, y) ? WHITE : BLACK));
  const box = { x: 20, y: 10, width: 20, height: 20 };
  near(measureMark(marked(BLACK), player, box), 21);
  near(measureMark(marked(GREY), player, box), 4.48);
  // 标记与它的玩家颜色相同，画面上看不到它
  assert.equal(measureMark(marked(WHITE), player, box), 1);
});

test('the overlap of two rectangles is the shortest way apart, tilted ones too', () => {
  // 中心在 (x, y) 的矩形，倾斜 degrees 度，返回它的四个角
  const rectangle = (x, y, width, height, degrees = 0) => {
    const [cosine, sine] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([right, down]) => {
      const [across, along] = [(right * width) / 2, (down * height) / 2];
      return { x: x + across * cosine - along * sine, y: y + across * sine + along * cosine };
    });
  };
  const square = rectangle(0, 0, 20, 20);
  near(overlapDepth(square, rectangle(15, 0, 20, 20)), 5);
  near(overlapDepth(square, rectangle(12, 17, 20, 20)), 3);
  near(overlapDepth(square, rectangle(0, 0, 4, 4)), 12);
  assert.equal(overlapDepth(square, rectangle(20, 0, 20, 20)), 0);
  assert.equal(overlapDepth(square, rectangle(0, 25, 20, 20)), 0);
  // 倾斜的正方形的外框伸进 square 的一角，正方形自己没有
  const tilted = rectangle(18, 18, 20, 20, 45);
  assert.equal(overlapDepth(square, tilted), 0);
  assert.equal(overlapDepth(tilted, square), 0);
  // square 的角离中心 √200 像素，倾斜的正方形的边离它自己的中心 10 像素，两个中心相距 √450 像素
  near(overlapDepth(square, rectangle(15, 15, 20, 20, 45)), Math.sqrt(200) + 10 - Math.sqrt(450));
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
