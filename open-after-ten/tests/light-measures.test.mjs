import assert from 'node:assert/strict';
import test from 'node:test';
import {
  areaOf,
  blocksOf,
  both,
  boundsOf,
  boundsOfPieces,
  contrastOf,
  countColorsOfShare,
  edgesOf,
  firstMark,
  largestRectangleWithoutEdge,
  lightnessOf,
  listColors,
  listOverlaps,
  maskOfBoxes,
  maskOfColors,
  maskOfSame,
  meanLightness,
  ringAround,
  shareOfCalmCells,
  shareOfDetailIn,
  shareOfLightness,
  shiftMask,
  widestDarkColumn,
  without,
} from './light-measures.mjs';

const NAVY = '#101a3a';
const CREAM = '#fff0c2';
const CORAL = '#ff7a59';

// 一种底色的画面，上面依次画出 boxes，每一项是 { x, y, width, height, color }
function paint(width, height, ground, boxes = []) {
  const picture = { width, height, data: new Uint8Array(width * height * 4) };
  const fill = (box) => {
    const channels = [1, 3, 5].map((at) => Number.parseInt(box.color.slice(at, at + 2), 16));
    for (let y = box.y; y < box.y + box.height; y += 1) {
      for (let x = box.x; x < box.x + box.width; x += 1) picture.data.set([...channels, 255], (y * width + x) * 4);
    }
  };
  for (const box of [{ x: 0, y: 0, width, height, color: ground }, ...boxes]) fill(box);
  return picture;
}
const near = (value, expected, tolerance = 0.5) => assert.ok(Math.abs(value - expected) <= tolerance, `${value} is within ${tolerance} of ${expected}`);

test('lightness and contrast of the inks are those of the look study', () => {
  near(lightnessOf('#000000'), 0);
  near(lightnessOf('#ffffff'), 100);
  near(lightnessOf('#1d274a'), 17);
  near(lightnessOf('#6a4a40'), 35, 1);
  near(contrastOf(CREAM, '#64888b'), 3.4, 0.05);
  near(contrastOf('#596696', NAVY), 3.06, 0.05);
});

test('the area of a colour is counted inside and outside boxes', () => {
  const picture = paint(40, 20, NAVY, [{ x: 4, y: 4, width: 10, height: 5, color: CORAL }, { x: 30, y: 10, width: 4, height: 4, color: CORAL }]);
  const coral = maskOfColors(picture, [CORAL]);
  const box = maskOfBoxes(picture, [{ x: 0, y: 0, width: 20, height: 20 }]);
  assert.deepEqual([areaOf(coral), areaOf(both(coral, box)), areaOf(without(coral, box))], [66, 50, 16]);
  assert.deepEqual(boundsOf(coral, picture), { x: 4, y: 4, width: 30, height: 10 });
  assert.deepEqual(boundsOfPieces(coral, picture), [{ x: 4, y: 4, width: 10, height: 5, area: 50 }, { x: 30, y: 10, width: 4, height: 4, area: 16 }]);
  assert.equal(boundsOf(new Uint8Array(800), picture), null);
  assert.equal(areaOf(maskOfBoxes(picture, [{ x: -5, y: -5, width: 7, height: 6 }])), 2);
});

test('a colour that differs by more than the rounding is another colour', () => {
  const picture = paint(3, 1, '#101a3a', [{ x: 1, y: 0, width: 1, height: 1, color: '#121a3a' }, { x: 2, y: 0, width: 1, height: 1, color: '#131a3a' }]);
  assert.deepEqual([...maskOfColors(picture, [NAVY])], [1, 1, 0]);
});

test('the same pixels of two pictures and a moved mask are found', () => {
  const first = paint(4, 1, NAVY);
  const second = paint(4, 1, NAVY, [{ x: 1, y: 0, width: 1, height: 1, color: CREAM }]);
  assert.deepEqual([...maskOfSame(first, second)], [1, 0, 1, 1]);
  assert.deepEqual([...shiftMask(Uint8Array.of(1, 0, 0, 1), first, 2)], [0, 0, 1, 0]);
});

test('the widest dark column lies between two lights', () => {
  const picture = paint(60, 10, NAVY, [{ x: 10, y: 2, width: 10, height: 4, color: CORAL }, { x: 32, y: 5, width: 10, height: 4, color: CORAL }]);
  const light = maskOfColors(picture, [CORAL]);
  assert.equal(widestDarkColumn(light, picture, 15, 37), 12);
  assert.equal(widestDarkColumn(light, picture, 12, 18), 0);
});

test('colours are listed by their area, and lightness is measured in a mask', () => {
  const picture = paint(10, 10, NAVY, [{ x: 0, y: 0, width: 10, height: 3, color: CREAM }, { x: 0, y: 3, width: 5, height: 1, color: CORAL }]);
  const everywhere = new Uint8Array(100).fill(1);
  const colors = listColors(picture, everywhere);
  assert.deepEqual(colors, [{ color: NAVY, count: 65 }, { color: CREAM, count: 30 }, { color: CORAL, count: 5 }]);
  assert.deepEqual([0.6, 0.9, 0.99].map((share) => countColorsOfShare(colors, share)), [1, 2, 3]);
  near(meanLightness(picture, maskOfBoxes(picture, [{ x: 0, y: 0, width: 10, height: 2 }])), lightnessOf(CREAM), 0.001);
  near(shareOfLightness(picture, 60, 70), 0.05, 0.001);
});

test('the largest rectangle holds no tile with an edge', () => {
  // 五列四行的格子，第二列有一个小方块，第三行有另一个
  const picture = paint(80, 64, NAVY, [{ x: 20, y: 4, width: 4, height: 4, color: CREAM }, { x: 68, y: 40, width: 4, height: 4, color: CREAM }]);
  assert.equal(areaOf(edgesOf(paint(8, 8, NAVY))), 0);
  assert.deepEqual(largestRectangleWithoutEdge(picture, 0, 64), { box: { x: 0, y: 16, width: 64, height: 48 }, share: 12 / 20 });
  assert.deepEqual(largestRectangleWithoutEdge(picture, 0, 16), { box: { x: 32, y: 0, width: 48, height: 16 }, share: 3 / 20 });
  assert.equal(shareOfDetailIn(picture, [{ x: 0, y: 0, width: 40, height: 20 }]), 0.5);
});

test('cells are calm where the enlarged picture has no edges', () => {
  // 放大之后的格子是 1280 × 720 画面上的 26.7 像素：四分之一的画面画满细的竖线
  const lines = Array.from({ length: 80 }, (unused, index) => ({ x: index * 8, y: 0, width: 4, height: 360, color: CREAM }));
  near(shareOfCalmCells(paint(1280, 720, NAVY, lines)), 0.75, 0.03);
  assert.equal(shareOfCalmCells(paint(1280, 720, NAVY)), 1);
});

test('the first mark lies on the place that differs most from its surroundings', () => {
  const picture = paint(640, 320, NAVY, [{ x: 96, y: 96, width: 48, height: 48, color: '#424b72' }, { x: 480, y: 160, width: 48, height: 48, color: CREAM }]);
  const { x, y } = firstMark(picture);
  near(x, 504, 8);
  near(y, 184, 8);
});

test('the ring around a figure is one pixel wide', () => {
  const picture = paint(8, 8, NAVY, [{ x: 0, y: 2, width: 3, height: 2, color: CREAM }]);
  const figure = maskOfColors(picture, [CREAM]);
  assert.equal(areaOf(ringAround(figure, picture)), 3 + 3 + 2);
});

test('outlines are compared in blocks, the most alike pair first', () => {
  // 方块的左边有一圈宽 4 的描边，它不算在外形里
  const picture = paint(64, 32, NAVY, [{ x: 4, y: 8, width: 20, height: 16, color: CREAM }]);
  const square = blocksOf(maskOfColors(picture, [CREAM]), picture, { x: 0, y: 0, width: 32, height: 32 }, 8);
  assert.deepEqual([...square.mask], [0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0]);
  const whole = { width: 4, height: 4, mask: new Uint8Array(16).fill(1) };
  const [first, ...others] = listOverlaps({ square, whole, other: square });
  assert.deepEqual(first, { names: ['square', 'other'], overlap: 1 });
  assert.deepEqual(others.map(({ overlap }) => overlap), [0.25, 0.25]);
});
