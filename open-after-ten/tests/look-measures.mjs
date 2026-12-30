// layout-browser.mjs 与 look-browser.mjs 共同使用的两部分：
// 前一部分从像素里量出一个 look 能不能看清，它的函数不认识游戏，也不需要浏览器；后一部分是两个检查都要打开的画面。
// 一个画面的像素是 { width, height, data }，data 按行排列，每个像素是 RGBA 四个数。
// box 是画面里的一个矩形 { x, y, width, height }，单位是像素，可以带小数，超出画面的部分不计。
import assert from 'node:assert/strict';
import { resources } from '../src/locales.js';
import { nightById } from '../src/nights.js';
import { createNeighbour, createRoundState, SHELF } from '../src/rules.js';
import { STORIES, storyById, visitsOfNight } from '../src/stories.js';
import { TUNING } from '../src/tuning.js';
import { closeNight, createLedger, nextNight, rentOf, rulesOfNight, toolsForSale } from '../src/week.js';
import { CHECKED_KEYS, CHECKED_MODE, fillText } from './play.mjs';

// 每一项的界限。两个对比度来自 WCAG 2.2 的 1.4.3 与 1.4.11，figureContrast 用于玩家、场地上其余的图形与画面上的图标；
// textCssPixels 是一段文字在 PHONE_VIEWPORT 这样的横屏手机上最小的字号，touchCssPixels 是可以点按的区域在那里最小的宽与高，单位是 CSS 像素。
// outlineOverlap、textCssPixels 与 touchCssPixels 是团队自己的约定，没有外部来源
export const FLOORS = { textContrast: 4.5, figureContrast: 3, outlineOverlap: 0.6, textCssPixels: 14, touchCssPixels: 44 };
export const PHONE_VIEWPORT = { width: 844, height: 390 };

// 两个画面在一个像素上的差距到这么多，就算这个像素属于被改变的对象；小于它的是取整的误差
const SMALLEST_CHANGE = 8;
// 文字的底色取笔画周围这么多像素以内的区域
const TEXT_GROUND_REACH = 6;
// 至少改变了这个比例的像素是笔画的内部，其余的是笔画边缘的过渡色
const STROKE_COVERAGE = 0.9;
// 底色有几种颜色时，取对比度最低的那一部分；这个比例以下的零星像素不计
const IGNORED_GROUND_SHARE = 0.05;
// 图形四周的底色取轮廓外面的一圈，从 near 到 far 个像素
const FIGURE_GROUND_RING = { near: 3, far: 10 };
// 图形自己的描边取轮廓里面这么多像素，其中至少这个比例是同一种颜色
const FIGURE_EDGE_WIDTH = 2;
const EDGE_COLOR_SHARE = 0.99;
// 图形最清楚的这一部分决定它能不能从底色里分出来
const CLEAREST_SHARE = 0.15;
// 一次测量最多用到对象的外框四周这么多像素
export const LARGEST_REACH = Math.max(TEXT_GROUND_REACH, FIGURE_GROUND_RING.far + 2);

const toLinear = (value) => (value <= 0.04045 * 255 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);

function luminanceAt({ data }, pixel) {
  const at = pixel * 4;
  return 0.2126 * toLinear(data[at]) + 0.7152 * toLinear(data[at + 1]) + 0.0722 * toLinear(data[at + 2]);
}

export const contrast = (first, second) => (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);

const ascending = (values) => values.toSorted((first, second) => first - second);
const quantile = (sorted, share) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))];

// box 在画面里的部分，边缘取整
function clip({ width, height }, box, margin) {
  const left = Math.max(0, Math.floor(box.x - margin));
  const top = Math.max(0, Math.floor(box.y - margin));
  const right = Math.min(width, Math.ceil(box.x + box.width + margin));
  const bottom = Math.min(height, Math.ceil(box.y + box.height + margin));
  return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

// 两个画面在 area 里每个像素的差距，取 R、G、B 里最大的一个
function changesIn(first, second, area) {
  const changes = new Uint8Array(area.width * area.height);
  for (let y = 0; y < area.height; y += 1) {
    for (let x = 0; x < area.width; x += 1) {
      const at = ((area.top + y) * first.width + area.left + x) * 4;
      changes[y * area.width + x] = Math.max(...[0, 1, 2].map((channel) => Math.abs(first.data[at + channel] - second.data[at + channel])));
    }
  }
  return changes;
}

// mask 里每个像素向四周扩大 reach 个像素，mask 是 0 与 1 的 Uint8Array
function grow(mask, { width, height }, reach) {
  const offsets = [];
  for (let y = -reach; y <= reach; y += 1) {
    for (let x = -reach; x <= reach; x += 1) if (Math.hypot(x, y) <= reach) offsets.push({ x, y });
  }
  const grown = new Uint8Array(mask.length);
  mask.forEach((isSet, index) => {
    if (!isSet) return;
    const x = index % width;
    const y = (index - x) / width;
    for (const offset of offsets) {
      const [toX, toY] = [x + offset.x, y + offset.y];
      if (toX >= 0 && toY >= 0 && toX < width && toY < height) grown[toY * width + toX] = 1;
    }
  });
  return grown;
}

// shown 是平常的画面，recoloured 是同一刻把文字换成另一种颜色的画面：改变了的像素就是笔画，底板与背景都没有变。
// 返回笔画与它四周底色的对比度；画面上看不到这段文字时返回 null
export function measureText(shown, recoloured, box) {
  const area = clip(shown, box, TEXT_GROUND_REACH);
  const changes = changesIn(shown, recoloured, area);
  const largestChange = changes.reduce((largest, change) => Math.max(largest, change), 0);
  if (largestChange < SMALLEST_CHANGE) return null;
  const strokes = changes.map((change) => (change >= largestChange * STROKE_COVERAGE ? 1 : 0));
  const surroundings = grow(strokes, area, TEXT_GROUND_REACH);
  const strokeLevels = [];
  const groundLevels = [];
  changes.forEach((change, index) => {
    const x = index % area.width;
    const pixel = (area.top + (index - x) / area.width) * shown.width + area.left + x;
    if (strokes[index]) strokeLevels.push(luminanceAt(shown, pixel));
    else if (change === 0 && surroundings[index]) groundLevels.push(luminanceAt(shown, pixel));
  });
  if (groundLevels.length === 0) throw new Error('a text has no ground around its strokes');
  const strokeLevel = quantile(ascending(strokeLevels), 0.5);
  return quantile(ascending(groundLevels.map((level) => contrast(strokeLevel, level))), IGNORED_GROUND_SHARE);
}

// 一个图形的外形：从四周向内填充，没有填到的像素都属于这个图形，它里面的空处也算在内。
// mask 是 width × height 的 0 与 1，返回值的形状相同
export function outlineOf(mask, { width, height }) {
  const outside = new Uint8Array(mask.length);
  const queue = [];
  const visit = (x, y) => {
    const index = y * width + x;
    if (x < 0 || y < 0 || x >= width || y >= height || mask[index] || outside[index]) return;
    outside[index] = 1;
    queue.push({ x, y });
  };
  for (let x = 0; x < width; x += 1) {
    visit(x, 0);
    visit(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    visit(0, y);
    visit(width - 1, y);
  }
  while (queue.length > 0) {
    const { x, y } = queue.pop();
    visit(x - 1, y);
    visit(x + 1, y);
    visit(x, y - 1);
    visit(x, y + 1);
  }
  return outside.map((isOutside) => 1 - isOutside);
}

const channelsAt = ({ data }, pixel) => [0, 1, 2].map((channel) => data[pixel * 4 + channel]);

// pixels 里颜色出现得最多的一个像素
function mostFrequent(picture, pixels) {
  const groups = Object.values(Object.groupBy(pixels, (pixel) => channelsAt(picture, pixel).join(' ')));
  return groups.reduce((largest, group) => (group.length > largest.length ? group : largest))[0];
}

// color 是不是 from 与 to 之间的一种混合，每个通道的误差小于 SMALLEST_CHANGE。三种颜色都是 [r, g, b]
function isMixture(color, from, to) {
  const step = to.map((value, channel) => value - from[channel]);
  const length = step.reduce((sum, value) => sum + value ** 2, 0);
  const along = step.reduce((sum, value, channel) => sum + value * (color[channel] - from[channel]), 0);
  const share = length === 0 ? 0 : Math.min(1, Math.max(0, along / length));
  return color.every((value, channel) => Math.abs(value - from[channel] - share * step[channel]) < SMALLEST_CHANGE);
}

// shown 是只有一个图形的画面，hidden 是同一刻没有这个图形的画面，改变了的像素就是这个图形。
// 返回 { contrast, againstGround, againstEdge }，每一项是图形里最清楚的 CLEAREST_SHARE 达到的对比度；画面上看不到这个图形时是 1。
// 图形靠它与底色的差距，或者靠它自己的描边分出来，所以 contrast 是两者里较高的一个：底色是图形外面一圈的中位数，
// 描边是轮廓里面的一圈。这一圈至少有 EDGE_COLOR_SHARE 是同一种颜色时，描边才完整；不完整时 againstEdge 是 null，contrast 只看底色。
// 圆角上的过渡色由描边与它下面的底色混合而成，也算描边的颜色。
// standsAtY 是图形可以站在上面的表面的上边缘：一个图形的最后一行正好在它上面的时候，表面封住轮廓的那一段，那里不需要描边
export function measureFigure(shown, hidden, box, standsAtY = null) {
  const area = clip(shown, box, FIGURE_GROUND_RING.far + 2);
  const mask = changesIn(shown, hidden, area).map((change) => (change >= SMALLEST_CHANGE ? 1 : 0));
  if (!mask.includes(1)) return { contrast: 1, againstGround: 1, againstEdge: null };
  const outline = outlineOf(mask, area);
  const nearby = grow(outline, area, FIGURE_GROUND_RING.near);
  const around = grow(outline, area, FIGURE_GROUND_RING.far);
  const lastRow = area.top + Math.floor(outline.lastIndexOf(1) / area.width);
  const openEnd = lastRow + 1 === standsAtY ? (standsAtY - area.top) * area.width : outline.length;
  const nearOutside = grow(outline.map((isInside, index) => (index < openEnd ? 1 - isInside : 0)), area, FIGURE_EDGE_WIDTH);
  const figureLevels = [];
  const groundLevels = [];
  const edgePixels = [];
  outline.forEach((isInside, index) => {
    const x = index % area.width;
    const pixel = (area.top + (index - x) / area.width) * shown.width + area.left + x;
    if (isInside) {
      figureLevels.push(luminanceAt(shown, pixel));
      if (nearOutside[index]) edgePixels.push(pixel);
    } else if (around[index] && !nearby[index]) groundLevels.push(luminanceAt(hidden, pixel));
  });
  const contrastWith = (level) => quantile(ascending(figureLevels.map((figureLevel) => contrast(figureLevel, level))), 1 - CLEAREST_SHARE);
  const againstGround = contrastWith(quantile(ascending(groundLevels), 0.5));
  const edgePixel = mostFrequent(shown, edgePixels);
  const edgeCount = edgePixels.filter((pixel) => isMixture(channelsAt(shown, pixel), channelsAt(hidden, pixel), channelsAt(shown, edgePixel))).length;
  const againstEdge = edgeCount >= EDGE_COLOR_SHARE * edgePixels.length ? contrastWith(luminanceAt(shown, edgePixel)) : null;
  return { contrast: Math.max(againstGround, againstEdge ?? 0), againstGround, againstEdge };
}

// 画在另一个图形上面的标记：shown 是带着标记的画面，hidden 是同一刻没有标记的画面。
// 返回标记里最清楚的 CLEAREST_SHARE 与它们盖住的颜色之间的对比度；画面上看不到这个标记时返回 1
export function measureMark(shown, hidden, box) {
  const area = clip(shown, box, 0);
  const contrasts = [];
  changesIn(shown, hidden, area).forEach((change, index) => {
    if (change < SMALLEST_CHANGE) return;
    const x = index % area.width;
    const pixel = (area.top + (index - x) / area.width) * shown.width + area.left + x;
    contrasts.push(contrast(luminanceAt(shown, pixel), luminanceAt(hidden, pixel)));
  });
  return contrasts.length === 0 ? 1 : quantile(ascending(contrasts), 1 - CLEAREST_SHARE);
}

// 两个矩形重叠多少像素：把其中一个移开所需要的最短距离，没有重叠时是 0。每个矩形是按顺序排列的四个角 [{ x, y }, ...]，可以倾斜。
// 沿着每一条边的方向比较两个矩形占据的范围，其中一个方向上的范围没有共同的部分，它们就没有重叠
export function overlapDepth(first, second) {
  const directionsOf = (corners) =>
    [1, 2].map((at) => {
      const [x, y] = [corners[at].x - corners[at - 1].x, corners[at].y - corners[at - 1].y];
      return { x: x / Math.hypot(x, y), y: y / Math.hypot(x, y) };
    });
  const depths = [...directionsOf(first), ...directionsOf(second)].map((direction) => {
    const [one, other] = [first, second].map((corners) => {
      const places = corners.map(({ x, y }) => x * direction.x + y * direction.y);
      return { from: Math.min(...places), to: Math.max(...places) };
    });
    return Math.min(one.to - other.from, other.to - one.from);
  });
  return Math.max(0, Math.min(...depths));
}

// 两个图形的外形有多像：外框的中心放在一起，两个外形共有的面积除以合起来的面积。1 是完全相同。
// 每个图形是 { width, height, mask }，mask 说明见 outlineOf
export function outlineOverlap(first, second) {
  const [firstShape, secondShape] = [first, second].map((figure) => {
    const outline = outlineOf(figure.mask, figure);
    const points = [];
    outline.forEach((isInside, index) => {
      if (isInside) points.push({ x: index % figure.width, y: Math.floor(index / figure.width) });
    });
    if (points.length === 0) throw new Error('a figure has no outline');
    const middle = (values) => Math.round((Math.min(...values) + Math.max(...values)) / 2);
    const centre = { x: middle(points.map(({ x }) => x)), y: middle(points.map(({ y }) => y)) };
    return new Set(points.map(({ x, y }) => `${x - centre.x},${y - centre.y}`));
  });
  return firstShape.intersection(secondShape).size / firstShape.union(secondShape).size;
}

// ---- 两个检查都要打开的画面 ----
//
// 账本由 src/week.js 的函数一夜一夜写成，客人由 src/rules.js 的函数创建，所以每个画面使用游戏自己的数据与代码。
// 一个 screen：
//   name, sceneKey   画面的名称；'title'、'play'、'pause' 或 'over'
//   ledger, learned  放进 registry 的账本，与已经做到的教学
//   data             交给 scene 的数据
//   opensShop        打开画面之后先按下动作键，离开早上
//   stage            { round, happenings }，开门之后换成这个 round，并发生这些事；没有写的时候留下 scene 自己的一夜
//   moments          依次读的时刻，每一项是 { name, happenings, speech, key, lesson }，后四项都可以省略：发生的事，
//                    { seat, nameKey, lineKey } 说的一句话，按下的键，做到的一项教学

const [keys] = CHECKED_KEYS;
// 总是接近 1，所以第二个星期的七夜的次序与第一个星期的相同
const steadyRandom = () => 0.999;

// 连续经营 count 夜之后的账本。told[night] 是第几夜（从 1 开始，第二个星期从 8 开始）说出的 beat，earned 是付完房租之后每夜剩下的钱，
// isClosed 表示最后一夜付不起房租
function writeLedger(count, { told = {}, tools = [], earned = 60, isClosed = false } = {}) {
  let ledger = createLedger(TUNING, steadyRandom);
  for (let night = 1; night <= count; night += 1) {
    if (night > 1) ledger = nextNight(TUNING, ledger, steadyRandom);
    const week = { ...ledger.week, sign: night % 2 === 0 ? 'sealed' : 'wild', tools };
    const coins = isClosed && night === count ? rentOf(week) - 1 : week.coins + rentOf(week) + earned;
    const round = { ...createRoundState(rulesOfNight(TUNING, week), coins), told: told[night] ?? [] };
    ledger = closeNight(TUNING, { ...ledger, week }, round);
  }
  return ledger;
}

// 连续经营 count 夜之后的下一个早上，change 改变这个星期的内容
function nextMorning(count, history, change = {}) {
  const ledger = nextNight(TUNING, writeLedger(count, history), steadyRandom);
  return { ...ledger, week: { ...ledger.week, ...change } };
}

const inputData = (input) => ({ mode: CHECKED_MODE, inputs: [input] });
const LEARNED = ['cut', 'turn', 'sealed', 'ready'];

// 第二个星期的第五夜：电表的点最多的一夜。箱子已经在店里，Osric 正要问第二次
const WENNA_IS_DONE = {
  8: [{ story: 'hand', beat: 'ask', answer: 'sealed' }],
  9: [{ story: 'hand', beat: 'turn', answer: 'sealed' }],
  10: [{ story: 'hand', beat: 'end', answer: null }],
};
const OSRIC_ASKED = { ...WENNA_IS_DONE, 9: [...WENNA_IS_DONE[9], { story: 'meter', beat: 'ask', answer: 'serve' }] };
const OSRIC_IS_DONE = {
  ...OSRIC_ASKED,
  10: [...WENNA_IS_DONE[10], { story: 'meter', beat: 'turn', answer: 'serve' }],
  11: [{ story: 'meter', beat: 'end', answer: null }],
};
const OSRIC_WAS_REFUSED = { ...OSRIC_IS_DONE, 10: [...WENNA_IS_DONE[10], { story: 'meter', beat: 'turn', answer: 'refuse' }] };
const TWO_TOOLS = ['maker', 'basket'];

// 一个 round，people[seat] 是 createNeighbour 的第一个参数，再加上 lightShare 与 cutsDone；changes 改变 round 的其他内容
function stageRound(ledger, people, changes = {}) {
  const rules = rulesOfNight(TUNING, ledger.week);
  const seats = people.map((person) => {
    if (person === null) return null;
    const neighbour = createNeighbour(person, rules);
    const { lightShare = 1, cutsDone = 0 } = person;
    return { ...neighbour, lightSecondsLeft: neighbour.lightSeconds * lightShare, cutsLeft: neighbour.cuts - cutsDone };
  });
  const happenings = seats.flatMap((neighbour, seat) => {
    if (neighbour === null) return [];
    return [{ id: neighbour.visit === null ? 'arrive' : 'visit', seat, neighbour }];
  });
  const round = { ...createRoundState(rules, ledger.week.coins), nextArrivalSeconds: TUNING.roundSeconds, visitsLeft: [], seats, ...changes };
  return { round, happenings };
}

const SEALED_CUSTOMER = { person: 'stranger-1', part: 'leg', way: 'sealed', cutsDone: 1 };
const WILD_CUSTOMER = { person: 'stranger-3', part: 'eye', way: 'wild', lightShare: 0.2 };
const FULL_SHOP = { shelf: ['wild', 'sealed'] };

// moment 的 question 写出这一刻正在问或者已经回答的人，assertQuestion 按它读一次游戏：{ person, nameKey, lineKey, isAnswered }
const questionOf = ({ person, nameKey }, lineKey, isAnswered) => ({ person, nameKey, lineKey, isAnswered });
// 故事里的人在 seat 上能问的每一句话
const questionMoments = (story, seat) =>
  [...Object.values(story.lines.ask), ...Object.values(story.lines.turn)].map((lineKey) => ({
    name: lineKey,
    speech: { seat, nameKey: story.nameKey, lineKey },
    question: questionOf(story, lineKey, false),
  }));
const REGULAR_LINES = [
  { nameKey: 'nameReseller', lineKey: 'regularReseller' },
  { nameKey: 'namePoster', lineKey: 'regularPoster' },
];
const farewells = STORIES.flatMap((story) =>
  Object.values(story.lines.end).map((lineKey) => ({
    name: lineKey,
    happenings: [{ id: 'farewell', visit: { story: story.id, person: story.person, lineKey } }],
  })),
);

const LESSON_MOMENTS = [
  { name: 'the first lesson' },
  { name: 'the second lesson', lesson: 'cut' },
];

function nightScreens() {
  const play = (name, ledger, screen) => ({ name, sceneKey: 'play', ledger, learned: LEARNED, data: inputData('keys'), opensShop: true, moments: [{ name: 'open' }], ...screen });
  const firstNight = createLedger(TUNING, steadyRandom);
  const [firstVisit] = visitsOfNight(firstNight.week.stories, 1, TUNING);
  const wenna = { person: firstVisit.person, part: 'hand', way: null, visit: firstVisit };
  const lessons = ['keys', 'touch', 'pad'].flatMap((input) => [
    play(`night 1, its lessons by ${input}`, firstNight, { learned: [], data: inputData(input), opensShop: false, moments: LESSON_MOMENTS }),
    play(`night 1, a question by ${input}`, firstNight, { learned: [], data: inputData(input), opensShop: false, stage: stageRound(firstNight, [wenna, null, null]) }),
    play(`night 1, a question at another place by ${input}`, firstNight, { learned: [], data: inputData(input), opensShop: false, stage: stageRound(firstNight, [wenna, null, null], { place: 1 }) }),
  ]);

  // 案板上的两项教学：第一件 sealed，第一件现成的果子
  const boardLessons = [
    { name: 'the first sealed fruit', people: [{ person: 'stranger-1', part: 'leg', way: 'sealed' }, null, null], shelf: [] },
    { name: 'the first ready fruit', people: [{ person: 'stranger-3', part: 'eye', way: 'wild' }, null, null], shelf: ['wild'] },
  ].flatMap(({ name, people, shelf }) =>
    ['keys', 'touch', 'pad'].map((input) =>
      play(`night 1, ${name} by ${input}`, firstNight, { learned: ['cut', 'turn'], data: inputData(input), opensShop: false, stage: stageRound(firstNight, people, { shelf }) }),
    ),
  );

  const askingNight = nextMorning(11, { told: OSRIC_ASKED, tools: TWO_TOOLS }, { sign: 'wild', tools: TWO_TOOLS });
  const osricVisit = visitsOfNight(askingNight.week.stories, 5, TUNING).find(({ story }) => story === 'meter');
  const askers = [wenna, { person: osricVisit.person, part: 'ear', way: null, visit: osricVisit }];
  // 每个回答用玩家的键做出，所以说回答的那句话的时候，这个人已经不再靠近。一次回答之后不能再问，所以每个回答有自己的画面
  const asking = askers.flatMap((asker) => {
    const story = storyById(asker.visit.story);
    return [0, 1, 2].flatMap((place) => {
      const people = [SEALED_CUSTOMER, WILD_CUSTOMER, SEALED_CUSTOMER].map((customer, seat) => (seat === place ? asker : customer));
      const { round, happenings } = stageRound(askingNight, people, { ...FULL_SHOP, place, meter: { lit: 8, lightSecondsLeft: 4, hasRung: false } });
      const screen = { stage: { round, happenings: [...happenings, { id: 'check' }] } };
      const answers = story.answers.map((answer, choice) => {
        const lineKey = story.replies[answer];
        const moments = [{ name: lineKey, key: [keys.up, keys.down][choice], question: questionOf(story, lineKey, true) }];
        return play(`a full night, ${asker.person} is answered ${answer} at place ${place + 1}`, askingNight, { ...screen, moments });
      });
      const first = { name: 'the question', question: questionOf(story, asker.visit.lineKey, false) };
      return [play(`a full night, ${asker.person} asks at place ${place + 1}`, askingNight, { ...screen, moments: [first, ...questionMoments(story, place)] }), ...answers];
    });
  });

  const lateTools = ['second-blade', 'maker'];
  const [bellNight, stallNight] = [OSRIC_IS_DONE, OSRIC_WAS_REFUSED].map((told) => nextMorning(11, { told, tools: lateTools }, { sign: 'wild', tools: lateTools }));
  const customers = [WILD_CUSTOMER, { person: 'reseller', part: 'lamp', way: 'wild' }, { person: 'poster', part: 'eye', way: 'sealed', cutsDone: 1 }];
  const serving = [SHELF, 0, 1, 2].map((place) =>
    play(place === SHELF ? 'a full night, the knife at the shelf' : `a full night, the knife at place ${place + 1}`, place === SHELF ? stallNight : bellNight, {
      stage: stageRound(place === SHELF ? stallNight : bellNight, customers, { ...FULL_SHOP, place, meter: { lit: 7, lightSecondsLeft: null, hasRung: false } }),
      moments: [
        { name: 'the knife refuses', happenings: [{ id: 'refused', place }] },
        { name: 'a cut misses', happenings: [{ id: 'dull', place }] },
        { name: 'the meter is nearly full', happenings: [{ id: 'checkNear' }] },
        { name: 'the bell rings', happenings: [{ id: 'bell' }] },
        { name: 'the search light finds wild fruit', happenings: [{ id: 'caught', place, coins: -TUNING.meter.fineCoins }] },
        { name: 'an empty till is caught', happenings: [{ id: 'caught', place, coins: 0 }] },
        { name: 'the search light finds nothing', happenings: [{ id: 'checkPasses', place, taken: 0 }] },
        { name: 'the search light empties the shelf', happenings: [{ id: 'checkPasses', place, taken: 2 }] },
        ...[0, 1, 2].flatMap((seat) => REGULAR_LINES.map((line) => ({ name: `${line.lineKey} at place ${seat + 1}`, speech: { seat, ...line } }))),
        ...farewells,
      ],
    }),
  );
  // 一个人在光不到一半的时候买到果子，他的位置已经空出来
  const lateSales = [0, 1, 2].map((place) => {
    const { round, happenings } = stageRound(bellNight, [WILD_CUSTOMER, WILD_CUSTOMER, WILD_CUSTOMER], { ...FULL_SHOP, place });
    const [neighbour] = round.seats;
    const sale = { id: 'sale', seat: place, neighbour, coins: TUNING.ways.wild.pay, thanks: 0, isGift: false };
    const seats = round.seats.map((seated, seat) => (seat === place ? null : seated));
    return play(`a late sale at place ${place + 1}`, bellNight, { stage: { round: { ...round, seats }, happenings: [...happenings, sale] } });
  });
  return [...lessons, ...boardLessons, ...asking, ...serving, ...lateSales];
}

// 每个早上依次读出每一件买得起的工具的那一行
function morningScreens() {
  const morning = (name, ledger) => {
    const forSale = toolsForSale(TUNING, ledger.week);
    return {
      name,
      sceneKey: 'play',
      ledger,
      learned: LEARNED,
      data: inputData('keys'),
      moments: [{ name: 'nothing chosen' }, ...forSale.map((toolId) => ({ name: toolId, key: keys.down })), { name: 'the other sign', key: keys.right }],
    };
  };
  const nights = [2, 3, 4, 5, 6, 7].map((nightNumber) => {
    const ledger = nextMorning(nightNumber - 1);
    return morning(`the morning of night ${nightNumber}, ${nightById(ledger.week.order[nightNumber - 1]).id}`, ledger);
  });
  const secondWeek = nextMorning(11, { told: OSRIC_IS_DONE, tools: TWO_TOOLS }, { tools: TWO_TOOLS });
  const richMorning = morning('a morning with coins for every tool', nextMorning(1, {}, { coins: 500 }));
  return [...nights, richMorning, morning('a morning of the second week with two tools', secondWeek), { ...morning('a morning by touch', nextMorning(1)), data: inputData('touch') }];
}

function ledgerScreens() {
  const over = (name, ledger) => ({ name, sceneKey: 'over', ledger, learned: LEARNED, data: { ...ledger.lines.at(-1), ...inputData('keys') }, moments: [{ name: 'the page' }] });
  const endOn = (night, story, answer) => ({
    [night - 2]: [{ story, beat: 'ask', answer }],
    [night - 1]: [{ story, beat: 'turn', answer }],
    [night]: [{ story, beat: 'end', answer: null }],
  });
  const askOn = (night, story, answer) => ({ [night]: [{ story, beat: 'ask', answer }] });
  const endings = STORIES.flatMap((story) => Object.keys(story.gifts).map((answer) => ({ story, answer })));
  return [
    over('the ledger after night 1', writeLedger(1, { told: askOn(1, 'hand', 'wild') })),
    ...endings.map(({ story, answer }) =>
      over(`the ledger of a paid week, ${story.id} ends with ${answer}`, writeLedger(7, { told: endOn(7, story.id, answer), tools: TWO_TOOLS })),
    ),
    over('the ledger of night 6 with two tools', writeLedger(6, { told: askOn(6, 'meter', 'serve'), tools: TWO_TOOLS })),
    over('the ledger of a shop that closed on night 7', writeLedger(7, { told: endOn(7, 'meter', 'refuse'), isClosed: true })),
    over('the ledger of a shop that closed on night 1', writeLedger(1, { isClosed: true })),
  ];
}

export function listScreens() {
  const firstNight = createLedger(TUNING, steadyRandom);
  const still = { ledger: firstNight, learned: [], data: inputData('keys'), moments: [{ name: 'open' }] };
  return [
    { ...still, name: 'the title screen', sceneKey: 'title' },
    ...nightScreens(),
    ...morningScreens(),
    { ...still, name: 'the pause screen', sceneKey: 'pause' },
    ...ledgerScreens(),
  ];
}

// 打开一个 screen。stepper 是 page.mjs 的 takeOverTime 的返回值
export async function openScreen(page, { step, waitForScene }, { sceneKey, ledger, learned, data, opensShop = false, stage = null }) {
  const isPause = sceneKey === 'pause';
  const firstScene = isPause ? 'play' : sceneKey;
  await page.evaluate(
    ([key, book, learnedIds, sceneData]) => {
      const { scene, registry } = window.game;
      for (const { scene: open } of scene.scenes) if (scene.isActive(open.key) || scene.isPaused(open.key)) scene.stop(open.key);
      registry.set('ledger', book);
      registry.set('learned', new Set(learnedIds));
      scene.start(key, sceneData);
    },
    [firstScene, ledger, learned, data],
  );
  await waitForScene(firstScene);
  await step();
  if (isPause) {
    await page.keyboard.press('KeyP');
    await waitForScene('pause');
  }
  if (opensShop) await page.keyboard.press(keys.act);
  if (stage !== null) {
    await page.evaluate((staged) => {
      const play = window.game.scene.getScene('play');
      play.apply(staged);
      play.refresh();
    }, stage);
  }
}

// 说的话的那一行在哪里：平时，与有人靠近的时候
const SPEECH_LINE_Y = { usual: 248, near: 168 };

// 量一个 moment 的时候读一次游戏，确认画面上正是它的 question：play scene 正在进行，早上已经结束，正在问的人靠近，
// 他的那句话与两块牌子都看得见；已经回答的时候没有人靠近，也没有牌子，回答在平时的那一行。返回读到的内容
export async function assertQuestion(page, { person, nameKey, lineKey, isAnswered }, lang, place) {
  const reading = await page.evaluate(() => {
    const { scene } = window.game;
    const { morning, nearView, speech, answerPlates } = scene.getScene('play');
    return {
      activeScenes: scene.getScenes(true).map((active) => active.sys.settings.key),
      isMorning: morning !== null,
      near: nearView?.visible ? nearView.texture.key.split('-').slice(0, 2).join('-') : null,
      words: speech.visible ? speech.text : null,
      y: speech.y,
      plates: answerPlates.filter(({ visible }) => visible).length,
    };
  });
  const words = resources[lang].translation;
  assert.deepEqual(
    reading,
    {
      activeScenes: ['play'],
      isMorning: false,
      near: isAnswered ? null : `near-${person}`,
      words: fillText(words.speech, { name: words[nameKey], words: words[lineKey] }),
      y: isAnswered ? SPEECH_LINE_Y.usual : SPEECH_LINE_Y.near,
      plates: isAnswered ? 0 : 2,
    },
    `${place}: the game shows the question that the check measures`,
  );
  return reading;
}

// 让一个 moment 发生
export async function reachMoment(page, { happenings = [], speech = null, key = null, lesson = null }) {
  if (key !== null) await page.keyboard.press(key);
  await page.evaluate(
    ([happened, spoken, lessonId]) => {
      const play = window.game.scene.getScene('play');
      for (const happening of happened) play.show(happening);
      if (spoken !== null) play.speak('greeting', play.placeX(spoken.seat), spoken.nameKey, spoken.lineKey);
      if (lessonId !== null) play.lessons.learn(lessonId);
    },
    [happenings, speech, lesson],
  );
}
