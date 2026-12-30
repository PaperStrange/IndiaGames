// 在页面里执行，由 motion-browser.mjs 放进页面：读取画面，数出两个画面之间改变的像素、格子与区域。
// 一个改变的像素有一个 channel 相差 CHANGED 或更多；一个改变的格子边长 TILE，里面有 TILE_PIXELS 个改变的像素；
// 一个会动的区域是相连的 AREA_TILES 个改变的格子，斜着相连也算。坐标是 world 像素，画面是 1280 × 720。
(() => {
  const WIDTH = 1280;
  const HEIGHT = 720;
  const TILE = 16;
  const COLUMNS = WIDTH / TILE;
  const ROWS = HEIGHT / TILE;
  const CHANGED = 8;
  const TILE_PIXELS = 8;
  const AREA_TILES = 4;

  // 画面上的全部像素，第一行是最上面的一行。必须在 stepGame 之后的同一个 task 里读取
  const read = () => {
    const { gl } = window.game.renderer;
    const upward = new Uint32Array(WIDTH * HEIGHT);
    gl.readPixels(0, 0, WIDTH, HEIGHT, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(upward.buffer));
    const picture = new Uint32Array(WIDTH * HEIGHT);
    for (let row = 0; row < HEIGHT; row += 1) picture.set(upward.subarray(row * WIDTH, (row + 1) * WIDTH), (HEIGHT - 1 - row) * WIDTH);
    return picture;
  };

  const isChanged = (first, second) =>
    first !== second &&
    (Math.abs((first & 255) - (second & 255)) >= CHANGED ||
      Math.abs(((first >> 8) & 255) - ((second >> 8) & 255)) >= CHANGED ||
      Math.abs(((first >> 16) & 255) - ((second >> 16) & 255)) >= CHANGED);

  // 一个 mask 里每个像素是 0 或 1。without 是不算的矩形
  const markChanges = (mask, first, second) => {
    for (let at = 0; at < mask.length; at += 1) if (mask[at] === 0 && isChanged(first[at], second[at])) mask[at] = 1;
  };
  const clearBoxes = (mask, boxes) => {
    for (const { x, y, width, height } of boxes) {
      const [left, right] = [Math.max(0, Math.floor(x)), Math.min(WIDTH, Math.ceil(x + width))];
      for (let row = Math.max(0, Math.floor(y)); row < Math.min(HEIGHT, Math.ceil(y + height)); row += 1) mask.fill(0, row * WIDTH + left, row * WIDTH + right);
    }
  };

  // 相连的格子，每一组是一个格子编号的数组
  const groupsOf = (tiles) => {
    const seen = new Uint8Array(tiles.length);
    const groups = [];
    for (let start = 0; start < tiles.length; start += 1) {
      if (!tiles[start] || seen[start]) continue;
      const group = [start];
      seen[start] = 1;
      for (let index = 0; index < group.length; index += 1) {
        const [column, row] = [group[index] % COLUMNS, Math.floor(group[index] / COLUMNS)];
        for (let y = Math.max(0, row - 1); y <= Math.min(ROWS - 1, row + 1); y += 1) {
          for (let x = Math.max(0, column - 1); x <= Math.min(COLUMNS - 1, column + 1); x += 1) {
            const next = y * COLUMNS + x;
            if (!tiles[next] || seen[next]) continue;
            seen[next] = 1;
            group.push(next);
          }
        }
      }
      groups.push(group);
    }
    return groups;
  };
  const tilesOf = (mask) => {
    const counts = new Uint16Array(COLUMNS * ROWS);
    for (let at = 0; at < mask.length; at += 1) if (mask[at]) counts[Math.floor(Math.floor(at / WIDTH) / TILE) * COLUMNS + Math.floor((at % WIDTH) / TILE)] += 1;
    return counts.map((count) => (count >= TILE_PIXELS ? 1 : 0));
  };
  // 一组格子里改变的像素的数量
  const countIn = (mask, group) => {
    let count = 0;
    for (const tile of group) {
      const [left, top] = [(tile % COLUMNS) * TILE, Math.floor(tile / COLUMNS) * TILE];
      for (let y = top; y < top + TILE; y += 1) for (let x = left; x < left + TILE; x += 1) count += mask[y * WIDTH + x];
    }
    return count;
  };
  const boxOf = (group) => {
    const columns = group.map((tile) => tile % COLUMNS);
    const rows = group.map((tile) => Math.floor(tile / COLUMNS));
    const [left, top] = [Math.min(...columns) * TILE, Math.min(...rows) * TILE];
    return { x: left, y: top, width: (Math.max(...columns) + 1) * TILE - left, height: (Math.max(...rows) + 1) * TILE - top };
  };

  const CHANNEL_LIGHT = Array.from({ length: 256 }, (unused, value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  const luminanceOf = (pixel) => 0.2126 * CHANNEL_LIGHT[pixel & 255] + 0.7152 * CHANNEL_LIGHT[(pixel >> 8) & 255] + 0.0722 * CHANNEL_LIGHT[(pixel >> 16) & 255];

  // 两个画面之间的改变：share 是改变的像素的比例，contrast 是最大的一块里改变的像素中最亮与最暗的颜色的对比度，
  // contrastAround 把这一块的格子里没有改变的像素也算进去，box 是它的外框
  const compare = (before, now, without = []) => {
    const mask = new Uint8Array(WIDTH * HEIGHT);
    markChanges(mask, before, now);
    clearBoxes(mask, without);
    const count = mask.reduce((sum, value) => sum + value, 0);
    const [largest] = groupsOf(tilesOf(mask)).sort((first, second) => second.length - first.length);
    if (largest === undefined) return { share: count / mask.length, contrast: 1, contrastAround: 1, box: null };
    let [lowest, highest, lowestAround, highestAround] = [Infinity, 0, Infinity, 0];
    for (const tile of largest) {
      const [left, top] = [(tile % COLUMNS) * TILE, Math.floor(tile / COLUMNS) * TILE];
      for (let y = top; y < top + TILE; y += 1) {
        for (let x = left; x < left + TILE; x += 1) {
          const luminance = luminanceOf(now[y * WIDTH + x]);
          lowestAround = Math.min(lowestAround, luminance);
          highestAround = Math.max(highestAround, luminance);
          if (!mask[y * WIDTH + x]) continue;
          lowest = Math.min(lowest, luminance);
          highest = Math.max(highest, luminance);
        }
      }
    }
    return { share: count / mask.length, contrast: (highest + 0.05) / (lowest + 0.05), contrastAround: (highestAround + 0.05) / (lowestAround + 0.05), box: boxOf(largest) };
  };

  // 每 stepsPerReading 步读一次，一共 stepCount 步。每一秒的窗口里至少改变过一次的像素与会动的区域
  const measureRest = (stepCount, stepsPerReading) => {
    const pictures = [];
    for (let step = 0; step <= stepCount; step += 1) {
      window.stepGame();
      if (step % stepsPerReading === 0) pictures.push(read());
    }
    const perSecond = 60 / stepsPerReading;
    const windows = [];
    for (let from = 0; from + perSecond < pictures.length; from += Math.round(perSecond / 3)) {
      const mask = new Uint8Array(WIDTH * HEIGHT);
      for (let index = from + 1; index <= from + perSecond; index += 1) markChanges(mask, pictures[from], pictures[index]);
      const areas = groupsOf(tilesOf(mask)).filter((group) => group.length >= AREA_TILES).map((group) => ({ ...boxOf(group), pixels: countIn(mask, group) }));
      windows.push({ share: mask.reduce((sum, value) => sum + value, 0) / mask.length, areas });
    }
    return windows;
  };

  // ---- 闪光（WCAG 2.2 的 2.3.1） ----
  //
  // 每一格的平均相对亮度与饱和的红色，readings 的一项是 { luminance, red }，每 STEPS_PER_READING 步一项。
  // 一次改变是从上一个最高或最低的值起相差 0.1 或更多，暗的一边低于 0.8；红色相差 20 或更多，一边的红色占 0.8 或更多。
  // 方向相反的两次改变是一次闪光
  const STEPS_PER_READING = 4;
  const READINGS_PER_SECOND = 60 / STEPS_PER_READING;
  const readings = [];
  const readTiles = () => {
    const picture = read();
    const sums = [0, 1, 2].map(() => new Float64Array(COLUMNS * ROWS));
    for (let y = 0; y < HEIGHT; y += 1) {
      const row = Math.floor(y / TILE) * COLUMNS;
      for (let x = 0; x < WIDTH; x += 1) {
        const pixel = picture[y * WIDTH + x];
        const tile = row + Math.floor(x / TILE);
        for (let channel = 0; channel < 3; channel += 1) sums[channel][tile] += CHANNEL_LIGHT[(pixel >> (8 * channel)) & 255];
      }
    }
    const [red, green, blue] = sums.map((sum) => sum.map((value) => value / (TILE * TILE)));
    return {
      luminance: red.map((value, tile) => 0.2126 * value + 0.7152 * green[tile] + 0.0722 * blue[tile]),
      red: red.map((value, tile) => (value / (value + green[tile] + blue[tile] + 1e-9) >= 0.8 ? 1000 : 0) + Math.max(0, value - green[tile] - blue[tile]) * 320),
    };
  };
  const stepAndWatch = (stepCount) => {
    for (let step = 1; step <= stepCount; step += 1) {
      window.stepGame();
      if (step % STEPS_PER_READING === 0) readings.push(readTiles());
    }
  };

  // values 是一格的数，返回每一次改变的读数编号
  const changesOf = (values, isChange) => {
    const found = [];
    let [low, high, direction] = [values[0], values[0], 0];
    values.forEach((value, index) => {
      low = Math.min(low, value);
      high = Math.max(high, value);
      const way = direction !== 1 && isChange(low, value) ? 1 : direction !== -1 && isChange(value, high) ? -1 : 0;
      if (way === 0) return;
      found.push(index);
      [low, high, direction] = [value, value, way];
    });
    return found;
  };
  const isLuminanceChange = (dark, light) => light - dark >= 0.1 && dark < 0.8;
  const isRedChange = (less, more) => more >= 1000 && (more % 1000) - (less % 1000) >= 20;

  // 每一秒里闪光的次数：most 是最大的次数，area 是在那一秒里都闪了这么多次的、相连的最大的一块有多少像素，at 是第几秒。
  // 只有比 smallestArea 更大的一块才算
  const countFlashes = (smallestArea) => {
    const changes = Array.from({ length: COLUMNS * ROWS }, (unused, tile) => [
      changesOf(readings.map(({ luminance }) => luminance[tile]), isLuminanceChange),
      changesOf(readings.map(({ red }) => red[tile]), isRedChange),
    ]);
    let worst = { most: 0, area: 0, at: 0 };
    for (let from = 0; from + READINGS_PER_SECOND <= readings.length; from += 1) {
      const isInside = (index) => index >= from && index < from + READINGS_PER_SECOND;
      const pairs = changes.map((kinds) => Math.max(...kinds.map((kind) => Math.floor(kind.filter(isInside).length / 2))));
      for (let count = worst.most + 1; count <= Math.max(...pairs); count += 1) {
        const largest = Math.max(0, ...groupsOf(pairs.map((value) => value >= count)).map((group) => group.length)) * TILE * TILE;
        if (largest > smallestArea) worst = { most: count, area: largest, at: from / READINGS_PER_SECOND };
      }
    }
    return { ...worst, seconds: readings.length / READINGS_PER_SECOND };
  };

  window.motionReader = { read, compare, measureRest, stepAndWatch, countFlashes };
})();
