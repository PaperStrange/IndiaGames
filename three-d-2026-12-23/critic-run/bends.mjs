// 把 line-maths.mjs 的长芽规则用在带手抖的线和有清楚转角的线上。规则的数字与该文件相同。用法：node bends.mjs
const SAMPLE_STEP = 10;
const BEND_WINDOW = 2;
const MIN_BEND_DEGREES = 35;
const MIN_GAP = 50;
const KEEP_DISTANCE = 2;
const TRIALS = 200;
const degrees = Math.PI / 180;

function resample(points) {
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
}
function countSprigs(points) {
  const path = resample(points);
  const chosen = [path.length - 1];
  path
    .map((here, index) => {
      if (index < BEND_WINDOW || index >= path.length - BEND_WINDOW) return { bend: 0, index };
      const [before, after] = [path[index - BEND_WINDOW], path[index + BEND_WINDOW]];
      const turn = Math.atan2(after[1] - here[1], after[0] - here[0]) - Math.atan2(here[1] - before[1], here[0] - before[0]);
      return { bend: Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / degrees, index };
    })
    .filter(({ bend }) => bend >= MIN_BEND_DEGREES)
    .toSorted((first, second) => second.bend - first.bend)
    .forEach(({ index }) => {
      if (chosen.every((other) => Math.hypot(path[other][0] - path[index][0], path[other][1] - path[index][1]) >= MIN_GAP)) chosen.push(index);
    });
  return chosen.length;
}
// 固定种子，结果可以重复
let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const normal = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
const arc = Array.from({ length: 300 }, (_, index) => [80 + (670 * index) / 299, 260 - 150 * Math.sin((Math.PI * index) / 299)]);
// 手抖：偏移在相邻点之间相关（约 correlation 个点），标准差为 deviation 个页面单位
function shaky(points, deviation, correlation) {
  const keep = Math.exp(-1 / correlation);
  let offset = [0, 0];
  return points
    .map(([x, y]) => {
      offset = offset.map((value) => value * keep + deviation * Math.sqrt(1 - keep * keep) * normal());
      return [x + offset[0], y + offset[1]];
    })
    .reduce((kept, point) => (kept.length && Math.hypot(point[0] - kept.at(-1)[0], point[1] - kept.at(-1)[1]) <= KEEP_DISTANCE ? kept : [...kept, point]), []);
}
for (const deviation of [0, 1, 2, 3, 4]) {
  const counts = Array.from({ length: TRIALS }, () => countSprigs(shaky(arc, deviation, 5))).toSorted((first, second) => first - second);
  console.log(`one even arc, shake of ${deviation} units: median ${counts[TRIALS / 2]}, lowest ${counts[0]}, highest ${counts.at(-1)}`);
}
console.log('three straight pieces, corners of 32.5 and 33.7 degrees:', countSprigs([[80, 260], [300, 120], [540, 120], [750, 260]]));
console.log('route of game-probe.mjs, four corners:', countSprigs([[80, 260], [160, 260], [240, 120], [630, 120], [750, 260]]));
