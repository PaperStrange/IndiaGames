// 从像素里量出一个 look 能不能看清。这些函数不认识游戏，也不需要浏览器，画面由 look-browser.mjs 给出。
// 一个画面是 { width, height, data }，data 按行排列，每个像素是 RGBA 四个数。
// box 是画面里的一个矩形 { x, y, width, height }，单位是像素，可以带小数，超出画面的部分不计。

// 每一项的界限。两个对比度来自 WCAG 2.2 的 1.4.3 与 1.4.11，figureContrast 用于玩家、场地上其余的图形与画面上的图标；
// textCssPixels 是一段文字在 PHONE_VIEWPORT 这样的横屏手机上最小的字号，单位是 CSS 像素。
// outlineOverlap 与 textCssPixels 是团队自己的约定，没有外部来源
// eventShare 与 eventRatio：一件瓷器碎掉的那一下，0.2 秒里至少改变这么多的画面，并且至少是平常一秒的这么多倍
export const FLOORS = { textContrast: 4.5, figureContrast: 3, outlineOverlap: 0.6, textCssPixels: 14, eventShare: 0.15, eventRatio: 2 };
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

// mask 里每个像素向四周扩大 reach 个像素，mask 是 0 与 1 的 Uint8Array。
// 八个邻居都在 mask 里的像素不用扩大：它够得着的地方，mask 边缘上的像素离得更近
function grow(mask, { width, height }, reach) {
  const isInner = (index, x, y) =>
    x > 0 && y > 0 && x < width - 1 && y < height - 1 &&
    mask[index - 1] && mask[index + 1] &&
    mask[index - width - 1] && mask[index - width] && mask[index - width + 1] &&
    mask[index + width - 1] && mask[index + width] && mask[index + width + 1];
  const offsets = [];
  for (let y = -reach; y <= reach; y += 1) {
    for (let x = -reach; x <= reach; x += 1) if (Math.hypot(x, y) <= reach) offsets.push({ x, y });
  }
  const grown = new Uint8Array(mask);
  mask.forEach((isSet, index) => {
    if (!isSet) return;
    const x = index % width;
    const y = (index - x) / width;
    if (isInner(index, x, y)) return;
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

// shown 是只有一个图形的画面，hidden 是同一刻没有这个图形的画面，改变了的像素就是这个图形。
// 返回图形里最清楚的 CLEAREST_SHARE 达到的对比度，底色是图形外面一圈的中位数；画面上看不到这个图形时返回 1
export function measureFigure(shown, hidden, box) {
  const area = clip(shown, box, FIGURE_GROUND_RING.far + 2);
  const mask = changesIn(shown, hidden, area).map((change) => (change >= SMALLEST_CHANGE ? 1 : 0));
  if (!mask.includes(1)) return 1;
  const outline = outlineOf(mask, area);
  const nearby = grow(outline, area, FIGURE_GROUND_RING.near);
  const around = grow(outline, area, FIGURE_GROUND_RING.far);
  const figureLevels = [];
  const groundLevels = [];
  outline.forEach((isInside, index) => {
    const x = index % area.width;
    const pixel = (area.top + (index - x) / area.width) * shown.width + area.left + x;
    if (isInside) figureLevels.push(luminanceAt(shown, pixel));
    else if (around[index] && !nearby[index]) groundLevels.push(luminanceAt(hidden, pixel));
  });
  const groundLevel = quantile(ascending(groundLevels), 0.5);
  return quantile(ascending(figureLevels.map((level) => contrast(level, groundLevel))), 1 - CLEAREST_SHARE);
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
export const outlineOverlap = (first, second) => shapeOverlap(shapeOf(first), shapeOf(second));

// 一个图形的外形里的每一点，从外形的中央算起。两个外形可以用 shapeOverlap 比较很多次，外形只算一次
const SHAPE_ROW = 4096;
export function shapeOf(figure) {
  const outline = outlineOf(figure.mask, figure);
  const points = [];
  outline.forEach((isInside, index) => {
    if (isInside) points.push({ x: index % figure.width, y: Math.floor(index / figure.width) });
  });
  if (points.length === 0) throw new Error('a figure has no outline');
  const middleOf = (key) => {
    let [least, most] = [Infinity, -Infinity];
    for (const point of points) [least, most] = [Math.min(least, point[key]), Math.max(most, point[key])];
    return Math.round((least + most) / 2);
  };
  const centre = { x: middleOf('x'), y: middleOf('y') };
  return new Set(points.map(({ x, y }) => (y - centre.y) * SHAPE_ROW + x - centre.x));
}

export function shapeOverlap(first, second) {
  const shared = first.intersection(second).size;
  return shared / (first.size + second.size - shared);
}
