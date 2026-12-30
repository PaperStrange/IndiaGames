import assert from 'node:assert/strict';
import test from 'node:test';
import { contrast, FLOORS, measureFigure, measureMark, measureText, outlineOverlap, overlapDepth } from './look-measures.mjs';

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

test('a figure is measured by its clearest part against the ring around it', () => {
  const ground = paint(60, 40, () => BLACK);
  const isInRing = (x, y, inner) => {
    const distance = Math.hypot(x - 30, y - 20);
    return distance <= 10 && distance >= inner;
  };
  const figure = (ink, inner) => paint(60, 40, (x, y) => (isInRing(x, y, inner) ? ink : BLACK));
  const box = { x: 20, y: 10, width: 20, height: 20 };
  near(measureFigure(figure(WHITE, 0), ground, box).contrast, 21);
  near(measureFigure(figure(WHITE, 8), ground, box).contrast, 21);
  near(measureFigure(figure(GREY, 0), ground, box).contrast, 4.69);
  assert.deepEqual(measureFigure(ground, ground, box), { contrast: 1, againstGround: 1, againstEdge: null });
});

test('a figure whose ground lies between its colour and its edge is measured against its edge', () => {
  const [light, dark] = [[200, 200, 200], [60, 60, 60]];
  const ground = paint(60, 40, () => GREY);
  const figure = (edge) =>
    paint(60, 40, (x, y) => {
      const distance = Math.hypot(x - 30, y - 20);
      if (distance > 14) return GREY;
      return distance > 10 ? edge : light;
    });
  const box = { x: 16, y: 6, width: 28, height: 28 };
  near(measureFigure(figure(dark), ground, box).contrast, 6.6);
  near(measureFigure(figure(light), ground, box).contrast, 2.68);
});

test('an edge counts only when it goes all around the figure', () => {
  const [coral, navy, coralWall, nearlyCoral] = [[255, 122, 89], [16, 26, 58], [137, 79, 81], [245, 118, 86]];
  const measure = (groundColor, isEdgeAt) => {
    const ground = paint(120, 80, () => groundColor);
    const shown = paint(120, 80, (x, y) => {
      if (x < 30 || x >= 90 || y < 20 || y >= 60) return groundColor;
      const isInBand = x < 32 || x >= 88 || y < 22 || y >= 58;
      return isInBand && isEdgeAt(x) ? navy : coral;
    });
    return measureFigure(shown, ground, { x: 30, y: 20, width: 60, height: 40 });
  };
  const whole = measure(coralWall, () => true);
  near(whole.againstGround, 2.68);
  near(whole.againstEdge, 6.65);
  near(whole.contrast, 6.65);
  // 描边只在左边的 60%
  for (const ground of [coralWall, nearlyCoral]) {
    const partial = measure(ground, (x) => x < 66);
    assert.equal(partial.againstEdge, null);
    assert.ok(partial.contrast < FLOORS.figureContrast, `${partial.contrast} is below the floor`);
  }
});

test('an edge with rounded corners is whole, and a surface closes the foot of a figure that stands on it', () => {
  const [coral, navy, coralWall] = [[255, 122, 89], [16, 26, 58], [137, 79, 81]];
  const ground = paint(120, 80, () => coralWall);
  // 半径 24 的圆，描边宽 4，最外面的一个像素按覆盖的比例混合
  const round = paint(120, 80, (x, y) => {
    const distance = Math.hypot(x - 60, y - 40);
    if (distance < 20) return coral;
    const share = Math.min(1, Math.max(0, 24.5 - distance));
    return coralWall.map((value, channel) => Math.round(value + (navy[channel] - value) * share));
  });
  near(measureFigure(round, ground, { x: 35, y: 15, width: 50, height: 50 }).againstEdge, 6.65);

  // 描边在左边、上边与右边，图形的最后一行是 59
  const standing = paint(120, 80, (x, y) => {
    if (x < 30 || x >= 90 || y < 20 || y >= 60) return coralWall;
    return x < 34 || x >= 86 || y < 24 ? navy : coral;
  });
  const box = { x: 30, y: 20, width: 60, height: 40 };
  near(measureFigure(standing, ground, box, 60).againstEdge, 6.65);
  assert.equal(measureFigure(standing, ground, box).againstEdge, null);
  assert.equal(measureFigure(standing, ground, box, 62).againstEdge, null);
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
