// 三项计算：手指碰到斜着的纸页时的位置误差、弯处长出的芽的数量、颜色之间的对比。用法：node line-maths.mjs
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Euler, Matrix4, Vector3 } from '../engines-run/node_modules/three/build/three.module.js';

const degrees = Math.PI / 180;
const round = (value, digits = 2) => Number(value.toFixed(digits));

// 平行投影：屏幕上的点沿 z 方向射到纸页平面上
const pose = (tilt, turn, offset) => new Matrix4().makeRotationFromEuler(new Euler(-tilt * degrees, 0, turn * degrees)).setPosition(offset.x, offset.y, 0);
const project = (matrix, x, y) => new Vector3(x, y, 0).applyMatrix4(matrix);
const pageFromScreen = (matrix, x, y) => {
  const [a, b, , , c, d, , , , , , , tx, ty] = matrix.elements;
  const determinant = a * d - b * c;
  return { x: (d * (x - tx) - c * (y - ty)) / determinant, y: (a * (y - ty) - b * (x - tx)) / determinant };
};

let worstDrift = 0;
let worstShift = 0;
for (let sample = 0; sample < 5000; sample += 1) {
  const x = ((sample * 0.618034) % 1) * 700 - 350;
  const y = ((sample * 0.754878) % 1) * 420 - 210;
  const start = pose(25, 8, { x: 0, y: 0 });
  const held = pageFromScreen(start, x, y);
  for (let step = 0; step <= 10; step += 1) {
    const rest = 1 - step / 10;
    const bare = project(pose(25 * rest, 8 * rest, { x: 0, y: 0 }), held.x, held.y);
    const offset = { x: x - bare.x, y: y - bare.y };
    const seen = project(pose(25 * rest, 8 * rest, offset), held.x, held.y);
    worstDrift = Math.max(worstDrift, Math.hypot(seen.x - x, seen.y - y));
    if (step === 10) worstShift = Math.max(worstShift, Math.hypot(offset.x, offset.y));
  }
}

// 芽的规则：每 10 个单位取一点，40 个单位内转过 35 度以上的最弯处长一株，两株至少相隔 50 个单位，线的末端总有一株
const SAMPLE_STEP = 10;
const BEND_WINDOW = 2;
const resample = (points) => {
  const result = [points[0]];
  let left = SAMPLE_STEP;
  for (let index = 1; index < points.length; index += 1) {
    let [x, y] = points[index - 1];
    let span = Math.hypot(points[index][0] - x, points[index][1] - y);
    while (span >= left) {
      x += ((points[index][0] - x) * left) / span;
      y += ((points[index][1] - y) * left) / span;
      result.push([x, y]);
      span -= left;
      left = SAMPLE_STEP;
    }
    left -= span;
  }
  return result;
};
const shootsOf = (points) => {
  const path = resample(points);
  const bends = path.map((_, index) => {
    if (index < BEND_WINDOW || index >= path.length - BEND_WINDOW) return 0;
    const [before, here, after] = [path[index - BEND_WINDOW], path[index], path[index + BEND_WINDOW]];
    const turn = Math.atan2(after[1] - here[1], after[0] - here[0]) - Math.atan2(here[1] - before[1], here[0] - before[0]);
    return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / degrees;
  });
  const chosen = [path.length - 1];
  bends
    .map((bend, index) => ({ bend, index }))
    .filter(({ bend }) => bend >= 35)
    .toSorted((first, second) => second.bend - first.bend)
    .forEach(({ index }) => {
      if (chosen.every((other) => Math.hypot(path[other][0] - path[index][0], path[other][1] - path[index][1]) >= 50)) chosen.push(index);
    });
  return chosen.length;
};
const along = (count, place) => Array.from({ length: count }, (_, index) => place(index / (count - 1)));
const LINES = {
  'three straight pieces round the blot': [[80, 260], [300, 120], [540, 120], [750, 260]],
  'one even arc round the blot': along(300, (share) => [80 + 670 * share, 260 - 150 * Math.sin(Math.PI * share)]),
  'arc with six small waves': along(600, (share) => [80 + 670 * share, 260 - 150 * Math.sin(Math.PI * share) + 24 * Math.sin(share * 12 * Math.PI)]),
  'arc with four loops': along(900, (share) => [80 + 670 * share + 45 * Math.sin(share * 8 * Math.PI), 260 - 150 * Math.sin(Math.PI * share) + 45 * (Math.cos(share * 8 * Math.PI) - 1)]),
};

const COLOURS = { paper: [231, 229, 222], pink: [255, 79, 163], teal: [0, 135, 143], overprint: [0, 42, 91], ink: [28, 28, 28] };
const luminance = (colour) => {
  const [red, green, blue] = colour.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrast = (first, second) => {
  const [low, high] = [luminance(COLOURS[first]), luminance(COLOURS[second])].toSorted((a, b) => a - b);
  return round((high + 0.05) / (low + 0.05));
};

const result = {
  touchDriftUnits: round(worstDrift, 6),
  pageShiftAfterFlatteningUnits: round(worstShift),
  shoots: Object.fromEntries(Object.entries(LINES).map(([name, points]) => [name, shootsOf(points)])),
  contrast: {
    'pink on paper': contrast('pink', 'paper'),
    'overprint on paper': contrast('overprint', 'paper'),
    'overprint beside pink': contrast('overprint', 'pink'),
    'teal beside pink': contrast('teal', 'pink'),
    'teal beside overprint': contrast('teal', 'overprint'),
    'ink on paper': contrast('ink', 'paper'),
    'pink on ink': contrast('pink', 'ink'),
  },
  heightLeftAt25: round(Math.cos(25 * degrees), 3),
  hiddenBehindWallOf20At25: round(20 * Math.tan(25 * degrees)),
  widthOfPageTurnedBy8: round(840 * Math.cos(8 * degrees) + 520 * Math.sin(8 * degrees), 0),
};
writeFileSync(join(import.meta.dirname, 'maths.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
