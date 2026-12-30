// layout-browser.mjs 与 look-browser.mjs 共同使用的两部分：
// 前一部分从像素里量出文字与图形能不能看清，它的函数不认识游戏，也不需要浏览器；后一部分是两个检查都要打开的画面。
// 一个画面的像素是 { width, height, data }，data 按行排列，每个像素是 RGBA 四个数。
// box 是画面里的一个矩形 { x, y, width, height }，单位是像素，可以带小数，超出画面的部分不计。
import { DAYS } from '../src/days.js';
import { closeDay, createLedger, nextDay, roundSettings } from '../src/ledger.js';
import { createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

// 每一项的界限。两个对比度来自 WCAG 2.2 的 1.4.3 与 1.4.11；textCssPixels 是一段文字在 PHONE_VIEWPORT 这样的横屏手机上最小的字号，
// touchCssPixels 是可以点按的区域在那里最小的宽与高，单位是 CSS 像素，这两项是团队自己的约定
export const FLOORS = { textContrast: 4.5, figureContrast: 3, textCssPixels: 14, touchCssPixels: 44 };
export const PHONE_VIEWPORT = { width: 844, height: 390 };

// 两个画面在一个像素上的差距到这么多，就算这个像素属于被改变的对象；小于它的是取整的误差
const SMALLEST_CHANGE = 8;
// 文字的底色取笔画周围这么多像素以内的区域
const TEXT_GROUND_REACH = 6;
// 至少改变了这个比例的像素是笔画的内部，其余的是笔画边缘的过渡色
const STROKE_COVERAGE = 0.9;
// 底色有几种颜色时，取对比度最低的那一部分；这个比例以下的零星像素不计
const IGNORED_GROUND_SHARE = 0.05;
// 图形最清楚的这一部分决定它能不能从底色里分出来
const CLEAREST_SHARE = 0.15;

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
  const grown = new Uint8Array(mask.length);
  mask.forEach((isSet, index) => {
    if (!isSet) return;
    const x = index % width;
    const y = (index - x) / width;
    for (let toY = Math.max(0, y - reach); toY <= Math.min(height - 1, y + reach); toY += 1) {
      grown.fill(1, toY * width + Math.max(0, x - reach), toY * width + Math.min(width - 1, x + reach) + 1);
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

// shown 是带着一个图形的画面，hidden 是同一刻没有这个图形的画面，改变了的像素就是这个图形。
// 返回图形里最清楚的 CLEAREST_SHARE 与它们盖住的颜色之间的对比度；画面上看不到这个图形时返回 1
export function measureFigure(shown, hidden, box) {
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

// ---- 两个检查都要打开的画面 ----
//
// 账本由 src/ledger.js 的函数一天一天写成，一天由 src/rules.js 的 createRoundState 开始，所以每个画面使用游戏自己的数据与代码。
// 一个 screen：
//   name, sceneKey   画面的名称；'title'、'play'、'pause' 或 'over'
//   ledger, learned  放进 registry 的账本，与已经做到的教学
//   data             交给 scene 的数据
//   moments          依次读的时刻，每一项是 { name, state, happenings }：换成这个 round，然后发生这些事，两项都可以省略

const middle = () => 0.5;
const ALL_KEEPSAKES = DAYS.map(({ keepsake }) => keepsake);
const LEARNED = ['chip', 'hammer'];

// 走过 dayCount 天之后的账本，每一天结束时有 bricksOf(dayNumber) 块砖。isPaid 为 false 时最后一天付不起工钱
function writeLedger(dayCount, { bricksOf = (dayNumber) => 20 + dayNumber * 80, isPaid = true, ...start } = {}) {
  let ledger = { ...createLedger(TUNING), ...start };
  for (let dayNumber = 1; dayNumber <= dayCount; dayNumber += 1) {
    if (dayNumber > 1) ledger = nextDay(TUNING, ledger);
    const round = createRoundState(roundSettings(ledger, 'solo'), TUNING, middle);
    const isLast = dayNumber === dayCount;
    const changes = { bricks: isLast && !isPaid ? 2 : bricksOf(dayNumber), wallCount: 12, fullCount: 5, roofCount: dayNumber % 3, foundKeepsake: dayNumber % 2 === 1 && !round.hasKeepsake };
    ledger = closeDay(TUNING, ledger, { ...round, ...changes });
  }
  return ledger;
}

export const morningOf = (dayNumber, start = {}) => (dayNumber === 1 ? { ...createLedger(TUNING), ...start } : nextDay(TUNING, writeLedger(dayNumber - 1, start)));

function dayScreens() {
  const mornings = DAYS.map(({ id }, index) => ({
    name: `the morning of day ${index + 1}, ${id}`,
    sceneKey: 'play',
    ledger: morningOf(index + 1),
    learned: index === 0 ? [] : LEARNED,
    data: { mode: 'solo', inputs: ['keys'] },
    moments: [{ name: 'the news' }],
  }));
  const lessons = ['touch', 'pad'].flatMap((input) =>
    [[], ['chip']].map((learned) => ({
      name: `day 1 by ${input}, ${learned.length} lessons learned`,
      sceneKey: 'play',
      ledger: morningOf(1),
      learned,
      data: { mode: 'solo', inputs: [input] },
      moments: [{ name: 'the lesson' }],
    })),
  );
  const ledger = morningOf(7);
  const round = createRoundState(roundSettings(ledger, 'solo'), TUNING, middle);
  const full = { ...round, isStarted: true, bricks: 888, secondsLeft: 40, wall: { ...round.wall, lean: 11, chips: { left: 4, right: 4 } } };
  const outcome = { isRoof: false, side: 0, gained: 29, isFull: true, findsKeepsake: true };
  const roofsDay = morningOf(5);
  const roofs = { ...createRoundState(roundSettings(roofsDay, 'solo'), TUNING, middle), isStarted: true };
  const busy = [
    {
      name: 'a wall of day 7',
      sceneKey: 'play',
      ledger,
      learned: ['chip'],
      data: { mode: 'solo', inputs: ['keys'] },
      moments: [
        { name: 'all eight loose, leaning right', state: full },
        { name: 'leaning left', state: { ...full, wall: { ...full.wall, lean: -11 } } },
        { name: 'all eight down', state: { ...full, phase: 'dust', phaseSecondsLeft: 0.4, outcome }, happenings: [{ id: 'fullEight', gained: 29 }, { id: 'keepsake', keepsake: 'cup' }] },
      ],
    },
    {
      name: "Tobit's house",
      sceneKey: 'play',
      ledger,
      learned: LEARNED,
      data: { mode: 'solo', inputs: ['touch'] },
      moments: [{ name: 'his words', state: { ...full, wall: { ...round.wall, number: 9, isTobit: true } }, happenings: [{ id: 'tobitWall' }] }],
    },
    ...[-1, 1].map((side) => ({
      name: `a broken roof on side ${side}`,
      sceneKey: 'play',
      ledger: roofsDay,
      learned: LEARNED,
      data: { mode: 'solo', inputs: ['keys'] },
      moments: [
        { name: 'the wall tips', state: { ...roofs, phase: 'fall', phaseSecondsLeft: 0.2, wall: { ...roofs.wall, lean: side * 12 }, outcome: { ...outcome, isRoof: true, side } }, happenings: [{ id: 'tip', side }] },
        { name: 'the roof', state: { ...roofs, phase: 'dust', phaseSecondsLeft: 0.7, outcome: { ...outcome, isRoof: true, side } }, happenings: [{ id: 'roof', side, cost: 16 }] },
      ],
    })),
  ];
  return [...mornings, ...lessons, ...busy];
}

function overScreens() {
  const over = (name, ledger) => ({ name, sceneKey: 'over', ledger, learned: LEARNED, data: { ...ledger.lines.at(-1), mode: 'solo', inputs: ['keys'] }, moments: [{ name: 'while it holds' }, { name: 'with the prompt', waitSteps: Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60) }] });
  return [
    over('the ledger after day 1', writeLedger(1)),
    over('the ledger after day 4', writeLedger(4)),
    over('the whole week', writeLedger(7)),
    over('a crew that went home on day 1', writeLedger(1, { isPaid: false })),
    over('a second week with every keepsake', writeLedger(3, { weekNumber: 2, keepsakes: ALL_KEEPSAKES, bestHouse: 580 })),
  ];
}

export function listScreens() {
  return [{ name: 'title', sceneKey: 'title', moments: [{ name: 'at rest' }] }, ...dayScreens(), { name: 'pause', sceneKey: 'pause', moments: [{ name: 'at rest' }] }, ...overScreens()];
}

// 关掉正在运行的 scene，打开 screen 的画面。stepper 是 takeOverTime 的返回值
export async function openScreen(page, { step, waitForScene }, { sceneKey, ledger, learned, data }) {
  await page.evaluate(
    ([key, screenLedger, screenLearned, sceneData]) => {
      const { scene, registry } = window.game;
      if (screenLedger !== undefined) registry.set('ledger', screenLedger);
      if (screenLearned !== undefined) registry.set('learned', new Set(screenLearned));
      for (const running of scene.getScenes(false)) if (scene.isActive(running) || scene.isPaused(running)) scene.stop(running);
      scene.start(key, sceneData);
    },
    [sceneKey, ledger, learned, data],
  );
  await waitForScene(sceneKey);
  await step(2);
}

// 换成 moment 的 round，并发生它的事。之后没有前进一步，所以 round 保持原样
export async function reachMoment(page, { step }, { state, happenings = [], waitSteps = 0 }) {
  await step(waitSteps);
  if (state === undefined) return;
  await page.evaluate(
    ([round, events]) => {
      const play = window.game.scene.getScene('play');
      play.state = round;
      for (const happening of events) play.show(happening);
      play.refresh();
    },
    [state, happenings],
  );
}
