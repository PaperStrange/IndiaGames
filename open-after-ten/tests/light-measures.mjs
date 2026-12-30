// light-browser.mjs 使用的算术：从像素里量出光、颜色、边与外形。这里的函数不认识游戏，也不需要浏览器。
// picture 是 { width, height, data }，data 按行排列，每个像素是 RGBA 四个数。
// mask 是与 picture 一样大的 Uint8Array，1 表示像素属于它。box 是 { x, y, width, height }，超出画面的部分不计。
// 颜色写成 '#rrggbb'。
import { contrast, outlineOverlap } from './look-measures.mjs';

// 与 LOOK.md 里 “What was measured” 的表格相同的约定，所以数值能够与它比较：
// 一个像素与右边或下面的像素在任何一个通道上相差 EDGE_STEP 以上，那里就有一条边
const EDGE_STEP = 24;
export const TILE = 16;
// 安静的格子：画面放大到宽 CALM_CELLS.pictureWidth 之后，边长 CALM_CELLS.size 的格子里有边的像素少于 CALM_CELLS.edgeShare
const CALM_CELLS = { pictureWidth: 1920, size: 40, edgeShare: 0.02 };
// 画出一种颜色之后读回来，每个通道最多相差这么多
const COLOR_TOLERANCE = 2;

const channelsOf = (color) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));
const toLinear = (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
const linearOf = Float64Array.from({ length: 256 }, (unused, value) => toLinear(value));

// CIE Lab，lightness 从 0（黑）到 100（白）
export function labOf(red, green, blue) {
  const [r, g, b] = [linearOf[red], linearOf[green], linearOf[blue]];
  const root = (value) => (value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116);
  const x = root((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = root(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
  const z = root((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export const lightnessOf = (color) => labOf(...channelsOf(color))[0];

const luminanceOf = (color) => {
  const [red, green, blue] = channelsOf(color);
  return 0.2126 * linearOf[red] + 0.7152 * linearOf[green] + 0.0722 * linearOf[blue];
};
export const contrastOf = (first, second) => contrast(luminanceOf(first), luminanceOf(second));

// ---- mask ----

const keyAt = (data, at) => (data[at] << 16) | (data[at + 1] << 8) | data[at + 2];

// 颜色是 colors 之一的像素。相邻的像素大多颜色相同，所以颜色改变的时候才重新比较
export function maskOfColors({ width, height, data }, colors) {
  const wanted = colors.map(channelsOf);
  const isWanted = (at) => wanted.some((channels) => channels.every((value, channel) => Math.abs(data[at + channel] - value) <= COLOR_TOLERANCE));
  const mask = new Uint8Array(width * height);
  let lastKey = -1;
  let lastValue = 0;
  for (let pixel = 0; pixel < mask.length; pixel += 1) {
    const key = keyAt(data, pixel * 4);
    if (key !== lastKey) {
      lastKey = key;
      lastValue = isWanted(pixel * 4) ? 1 : 0;
    }
    mask[pixel] = lastValue;
  }
  return mask;
}

// boxes 盖住的像素，每个 box 的边缘向外取整
export function maskOfBoxes({ width, height }, boxes) {
  const mask = new Uint8Array(width * height);
  for (const box of boxes) {
    const left = Math.max(0, Math.floor(box.x));
    const right = Math.min(width, Math.ceil(box.x + box.width));
    const bottom = Math.min(height, Math.ceil(box.y + box.height));
    for (let y = Math.max(0, Math.floor(box.y)); y < bottom; y += 1) if (right > left) mask.fill(1, y * width + left, y * width + right);
  }
  return mask;
}

// 两个画面一样的像素
export function maskOfSame(first, second) {
  const mask = new Uint8Array(first.width * first.height);
  for (let pixel = 0; pixel < mask.length; pixel += 1) {
    const at = pixel * 4;
    mask[pixel] = first.data[at] === second.data[at] && first.data[at + 1] === second.data[at + 1] && first.data[at + 2] === second.data[at + 2] ? 1 : 0;
  }
  return mask;
}

export const both = (first, second) => first.map((value, index) => value & second[index]);
export const without = (first, second) => first.map((value, index) => value & (1 - second[index]));
export function areaOf(mask) {
  let area = 0;
  for (const value of mask) area += value;
  return area;
}

// mask 向右移动 columns 列，移出画面的部分不计
export function shiftMask(mask, { width }, columns) {
  const shifted = new Uint8Array(mask.length);
  mask.forEach((value, index) => {
    const x = (index % width) + columns;
    if (value && x >= 0 && x < width) shifted[index + columns] = 1;
  });
  return shifted;
}

// mask 的外框，它是空的时候返回 null
export function boundsOf(mask, { width }) {
  let [left, right, top, bottom] = [Infinity, -1, Infinity, -1];
  mask.forEach((value, index) => {
    if (!value) return;
    const x = index % width;
    const y = (index - x) / width;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  });
  return right === -1 ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

// 从 fromX 到 toX 之间，最多有几列连在一起、没有一个像素属于 mask
export function widestDarkColumn(mask, { width }, fromX, toX) {
  let widest = 0;
  let current = 0;
  for (let x = fromX; x < toX; x += 1) {
    let isDark = true;
    for (let index = x; index < mask.length && isDark; index += width) isDark = mask[index] === 0;
    current = isDark ? current + 1 : 0;
    widest = Math.max(widest, current);
  }
  return widest;
}

// mask 里互相连着的每一块的外框，左右与上下相邻的像素算连着
export function boundsOfPieces(mask, { width }) {
  const left = Uint8Array.from(mask);
  const pieces = [];
  for (let start = 0; start < left.length; start += 1) {
    if (!left[start]) continue;
    left[start] = 0;
    const queue = [start];
    const box = { left: width, right: -1, top: Infinity, bottom: -1, area: 0 };
    while (queue.length > 0) {
      const index = queue.pop();
      const x = index % width;
      const y = (index - x) / width;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
      box.area += 1;
      for (const [next, isInRow] of [[index - 1, x > 0], [index + 1, x < width - 1], [index - width, true], [index + width, true]]) {
        if (!isInRow || !left[next]) continue;
        left[next] = 0;
        queue.push(next);
      }
    }
    pieces.push({ x: box.left, y: box.top, width: box.right - box.left + 1, height: box.bottom - box.top + 1, area: box.area });
  }
  return pieces;
}

// ---- 颜色 ----

// mask 里每一种颜色的像素数量，从多到少，每一项是 { color, count }
export function listColors({ data }, mask) {
  const counts = new Map();
  let lastKey = -1;
  let entry = null;
  for (let pixel = 0; pixel < mask.length; pixel += 1) {
    if (!mask[pixel]) continue;
    const key = keyAt(data, pixel * 4);
    if (key !== lastKey) {
      lastKey = key;
      if (!counts.has(key)) counts.set(key, { count: 0 });
      entry = counts.get(key);
    }
    entry.count += 1;
  }
  return [...counts]
    .map(([key, { count }]) => ({ color: `#${key.toString(16).padStart(6, '0')}`, count }))
    .toSorted((first, second) => second.count - first.count);
}

// 最多的几种颜色一共盖住 share 时，它们有几种
export function countColorsOfShare(colors, share) {
  const total = colors.reduce((sum, { count }) => sum + count, 0);
  let covered = 0;
  return 1 + colors.findIndex(({ count }) => (covered += count) >= total * share);
}

// mask 里的像素的平均 lightness
export function meanLightness(picture, mask) {
  const colors = listColors(picture, mask);
  const total = colors.reduce((sum, { count }) => sum + count, 0);
  return colors.reduce((sum, { color, count }) => sum + lightnessOf(color) * count, 0) / total;
}

// 画面里 lightness 在 from 与 to 之间的比例，两端都算在内
export function shareOfLightness(picture, from, to) {
  const everywhere = new Uint8Array(picture.width * picture.height).fill(1);
  const within = listColors(picture, everywhere).filter(({ color }) => lightnessOf(color) >= from && lightnessOf(color) <= to);
  return within.reduce((sum, { count }) => sum + count, 0) / everywhere.length;
}

// ---- 边 ----

export function edgesOf({ width, height, data }) {
  const edges = new Uint8Array(width * height);
  const differs = (at, other) =>
    Math.abs(data[at] - data[other]) >= EDGE_STEP || Math.abs(data[at + 1] - data[other + 1]) >= EDGE_STEP || Math.abs(data[at + 2] - data[other + 2]) >= EDGE_STEP;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      const isEdge = (x < width - 1 && differs(pixel * 4, (pixel + 1) * 4)) || (y < height - 1 && differs(pixel * 4, (pixel + width) * 4));
      if (isEdge) edges[pixel] = 1;
    }
  }
  return edges;
}

// 边长 size 的格子，shares 是每一格里有边的像素的比例，按行排列。右边与下面放不下一整格的部分不计
function cellsOf(edges, { width, height }, size) {
  const [columnCount, rowCount] = [Math.floor(width / size), Math.floor(height / size)];
  const shares = new Float64Array(columnCount * rowCount);
  for (let y = 0; y < rowCount * size; y += 1) {
    for (let x = 0; x < columnCount * size; x += 1) shares[Math.floor(y / size) * columnCount + Math.floor(x / size)] += edges[y * width + x] / (size * size);
  }
  return { columnCount, rowCount, shares };
}

// top 与 bottom 之间由边长 TILE 的格子组成的最大矩形，里面一条边也没有。top 与 bottom 是 TILE 的倍数。
// 返回 { box, share }，share 是它占整个画面的比例；每一格都有边的时候 box 是 null
export function largestRectangleWithoutEdge(picture, top, bottom) {
  const { columnCount, shares } = cellsOf(edgesOf(picture), picture, TILE);
  let best = { count: 0, box: null };
  // heights[column] 是这一格与它上面连着几格没有边
  const heights = new Array(columnCount).fill(0);
  for (let row = top / TILE; row < bottom / TILE; row += 1) {
    for (let column = 0; column < columnCount; column += 1) heights[column] = shares[row * columnCount + column] === 0 ? heights[column] + 1 : 0;
    for (let first = 0; first < columnCount; first += 1) {
      let lowest = heights[first];
      for (let last = first; last < columnCount && lowest > 0; last += 1) {
        lowest = Math.min(lowest, heights[last]);
        const count = lowest * (last - first + 1);
        if (count <= best.count) continue;
        best = { count, box: { x: first * TILE, y: (row - lowest + 1) * TILE, width: (last - first + 1) * TILE, height: lowest * TILE } };
      }
    }
  }
  return { box: best.box, share: (best.count * TILE * TILE) / (picture.width * picture.height) };
}

// 有边的格子里，中心在 boxes 里的比例
export function shareOfDetailIn(picture, boxes) {
  const { columnCount, shares } = cellsOf(edgesOf(picture), picture, TILE);
  const isInside = (x, y) => boxes.some((box) => x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height);
  let [inside, all] = [0, 0];
  shares.forEach((share, index) => {
    if (share === 0) return;
    all += 1;
    const column = index % columnCount;
    if (isInside((column + 0.5) * TILE, ((index - column) / columnCount + 0.5) * TILE)) inside += 1;
  });
  return inside / all;
}

// 用 bilinear 放大到宽 pictureWidth
function enlarge({ width, height, data }, pictureWidth) {
  const scale = pictureWidth / width;
  const target = { width: pictureWidth, height: Math.round(height * scale), data: null };
  target.data = new Uint8Array(target.width * target.height * 4);
  const placesOf = (count, limit) =>
    Array.from({ length: count }, (unused, index) => {
      const place = Math.min(limit - 1, Math.max(0, (index + 0.5) / scale - 0.5));
      const from = Math.floor(place);
      return { from, to: Math.min(limit - 1, from + 1), share: place - from };
    });
  const columns = placesOf(target.width, width);
  placesOf(target.height, height).forEach((row, y) => {
    columns.forEach((column, x) => {
      for (let channel = 0; channel < 3; channel += 1) {
        const value = (line, place) => data[(line * width + place) * 4 + channel];
        const mix = (line) => value(line, column.from) * (1 - column.share) + value(line, column.to) * column.share;
        target.data[(y * target.width + x) * 4 + channel] = Math.round(mix(row.from) * (1 - row.share) + mix(row.to) * row.share);
      }
    });
  });
  return target;
}

// 安静的格子的比例，约定见 CALM_CELLS
export function shareOfCalmCells(picture) {
  const { pictureWidth, size, edgeShare } = CALM_CELLS;
  const enlarged = enlarge(picture, pictureWidth);
  const { shares } = cellsOf(edgesOf(enlarged), enlarged, size);
  return shares.filter((share) => share < edgeShare).length / shares.length;
}

// ---- 眼睛先看到哪里 ----

// attention model：一个地方的平均颜色与它四周的平均颜色在 Lab 里相差多少。中间是 CENTRE_TILES 格见方，四周是 SURROUND_TILES 格见方。
// 它不认识脸与文字，也代替不了人的眼睛。返回相差最多的地方的中心 { x, y, difference }
const CENTRE_TILES = 3;
const SURROUND_TILES = 9;
export function firstMark({ width, height, data }) {
  const [columnCount, rowCount] = [Math.floor(width / TILE), Math.floor(height / TILE)];
  const tiles = new Float64Array(columnCount * rowCount * 3);
  const labs = new Map();
  for (let y = 0; y < rowCount * TILE; y += 1) {
    for (let x = 0; x < columnCount * TILE; x += 1) {
      const at = (y * width + x) * 4;
      const key = keyAt(data, at);
      if (!labs.has(key)) labs.set(key, labOf(data[at], data[at + 1], data[at + 2]));
      const tile = (Math.floor(y / TILE) * columnCount + Math.floor(x / TILE)) * 3;
      const lab = labs.get(key);
      for (let channel = 0; channel < 3; channel += 1) tiles[tile + channel] += lab[channel] / (TILE * TILE);
    }
  }
  // 以 (column, row) 为中心、边长 size 格的正方形里每个通道的和，画面外面的格子不计
  const sumAround = (column, row, size) => {
    const reach = (size - 1) / 2;
    const sum = { count: 0, lab: [0, 0, 0] };
    for (let y = Math.max(0, row - reach); y <= Math.min(rowCount - 1, row + reach); y += 1) {
      for (let x = Math.max(0, column - reach); x <= Math.min(columnCount - 1, column + reach); x += 1) {
        sum.count += 1;
        for (let channel = 0; channel < 3; channel += 1) sum.lab[channel] += tiles[(y * columnCount + x) * 3 + channel];
      }
    }
    return sum;
  };
  let best = { difference: -1 };
  for (let row = 0; row < rowCount; row += 1) {
    for (let column = 0; column < columnCount; column += 1) {
      const centre = sumAround(column, row, CENTRE_TILES);
      const whole = sumAround(column, row, SURROUND_TILES);
      const difference = Math.hypot(...[0, 1, 2].map((channel) => centre.lab[channel] / centre.count - (whole.lab[channel] - centre.lab[channel]) / (whole.count - centre.count)));
      if (difference > best.difference) best = { x: (column + 0.5) * TILE, y: (row + 0.5) * TILE, difference };
    }
  }
  return best;
}

// ---- 外形 ----

// mask 里的像素向上下左右各扩大一个像素之后多出来的一圈
export function ringAround(mask, { width }) {
  const ring = new Uint8Array(mask.length);
  mask.forEach((value, index) => {
    if (!value) return;
    const x = index % width;
    for (const [next, isInRow] of [[index - 1, x > 0], [index + 1, x < width - 1], [index - width, true], [index + width, true]]) {
      if (isInRow && mask[next] === 0) ring[next] = 1;
    }
  });
  return ring;
}

// mask 在 box 里的部分，换成边长 block 的方块：方块里多于一半的像素属于 mask，这个方块就属于外形，
// 所以宽度是半个方块的描边不算在外形里
export function blocksOf(mask, picture, box, block) {
  const [width, height] = [box.width / block, box.height / block];
  const blocks = { width, height, mask: new Uint8Array(width * height) };
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      let count = 0;
      for (let y = 0; y < block; y += 1) {
        for (let x = 0; x < block; x += 1) count += mask[(box.y + row * block + y) * picture.width + box.x + column * block + x] ?? 0;
      }
      blocks.mask[row * width + column] = count * 2 > block * block ? 1 : 0;
    }
  }
  return blocks;
}

// figures 是 { 名称: outlineOverlap 的参数 }。每两个图形的外形有多像，从最像的一对开始，每一项是 { names, overlap }
export function listOverlaps(figures) {
  const entries = Object.entries(figures);
  return entries
    .flatMap(([name, figure], index) => entries.slice(index + 1).map(([otherName, other]) => ({ names: [name, otherName], overlap: outlineOverlap(figure, other) })))
    .toSorted((first, second) => second.overlap - first.overlap);
}
