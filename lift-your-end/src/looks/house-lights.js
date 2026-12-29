// House lights：场地像剧场里熄了灯的舞台，只有玩家下一步能走到的格子亮着，颜色属于这个玩家。
// 两个玩家相遇时，全部的灯同时打开。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/jam-readiness-2026-12-22/LOOK.md（编号 8）。
//
// 背景与玩家都由边长 PIXEL 的方块组成。文字留在它自己的分辨率上，因为日文与中文的字形需要更多的像素。
import { prefersReducedMotion } from '../motion.js';

const PIXEL = 8;
const CELL = PIXEL * 10;
const COLUMN_COUNT = 16;
const ROW_COUNT = 9;

// 格子的四种图案，'#' 是亮着的方块
const TILE_PATTERNS = [
  ['.......', '.#...#.', '#.#.#.#', '...#...', '.#...#.', '#.#.#.#', '...#...'],
  ['..#....', '..#..#.', '#.#..#.', '#.#.##.', '#.###..', '.##.#..', '..#.#..'],
  ['.......', '..###..', '.#...#.', '#.....#', '#....##', '.#####.', '.......'],
  ['#.....#', '.......', '...#...', '..#.#..', '...#...', '.......', '#.....#'],
];
const TILE_INKS = ['grey', 'coral', 'mint', 'cream'];

// 玩家 1 是一只手摇铃，玩家 2 是一把伞。'#' 是玩家自己的颜色，'*' 总是奶油色。
// 失去一条生命之后，starter 把玩家画成半透明，房间里有光照在画面上的时候，珊瑚色与背景的对比度低于 3，
// 铃的边沿、铃锤与身上的一道反光因此是奶油色。画面的下边缘遮住铃锤与边沿的时候，反光还在画面里
const BELL = ['...###...', '..#####..', '.#*#####.', '.#*#####.', '.#*#####.', '#########', '*********', '...***...', '....*....'];
const UMBRELLA = ['....#....', '..#####..', '.#######.', '#########', '#.#.#.#.#', '....#....', '....#....', '..#.#....', '...##....'];
const FIGURE_SIZE = PIXEL * 9;

// 每个玩家点亮的格子的 ink，以及他走几步能到的格子算作“下一步”
const PLAYER_INKS = ['coral', 'mint'];
const REACH_STEPS = 2;
// 玩家与场地上的其他对象总是站在黑暗里：图形碰到的格子熄灭，所以亮着的方块不会贴着图形。
// 三个数值都是从中心到边缘的 world 像素。FIGURE_HALF_SIZE 容得下 dash 时放大 1.25 倍的图形，
// THING_HALF_SIZE 容得下 TUNING.shade.radius 再加上它的 edge
const TILE_HALF_SIZE = PIXEL * 3.5;
const FIGURE_HALF_SIZE = (FIGURE_SIZE / 2) * 1.25;
const THING_HALF_SIZE = 22;

// 两个玩家的距离小于 MEET_NEAR（world 像素）时全部的灯打开，大于 MEET_FAR 时才关上。
// 灯每次至少亮 MEET_SECONDS 秒，所以整个画面不会快速闪烁
const MEET_NEAR = 110;
const MEET_FAR = 170;
const MEET_SECONDS = 1;

// 没有底板的文字也总是在黑暗里：它身后的格子在一局进行时熄灭，文字移动、出现或者换了内容之后也是这样。
// TEXT_MARGIN 是文字左右两边保持黑暗的 world 像素，容得下教学文字左边的玩家标记
const TEXT_MARGIN = PIXEL * 6;
// 分数、时间、控件与教学文字平时的位置在一局里一直没有格子，文字不在的时候也是这样。
// 每一项是 { 起始列, 结束列, 起始行, 结束行 }，结束的一列与一行也包括在内
const PLAY_PANELS = [
  { left: 0, right: 4, top: 0, bottom: 1 },
  { left: 6, right: 9, top: 0, bottom: 0 },
  { left: 10, right: 15, top: 0, bottom: 1 },
  { left: 0, right: 15, top: 8, bottom: 8 },
];

const FOOTLIGHT_COUNT = 40;
const FOOTLIGHT_GROUP = 4;
const WALK_STEP_MILLISECONDS = 400;
const WALK_PAUSE_STEPS = 5;

// ---- 玩家的图形，画在 2D canvas 上 ----

const isFilled = (rows, column, row) => ['#', '*'].includes(rows[row]?.[column]);

function eachFilled(rows, action) {
  rows.forEach((line, row) => {
    for (let column = 0; column < line.length; column += 1) if (isFilled(rows, column, row)) action(column, row);
  });
}

// edgeInk 是轮廓上的方块的 ink，innerInk 是四边都有方块的那些方块的 ink；'*' 的方块在每一种状态里都是奶油色
function drawFigure(context, inks, rows, edgeInk, innerInk) {
  eachFilled(rows, (column, row) => {
    const isInner =
      isFilled(rows, column - 1, row) && isFilled(rows, column + 1, row) && isFilled(rows, column, row - 1) && isFilled(rows, column, row + 1);
    const ownInk = isInner ? innerInk : edgeInk;
    context.fillStyle = inks[rows[row][column] === '*' ? 'cream' : ownInk];
    context.fillRect(column * PIXEL, row * PIXEL, PIXEL, PIXEL);
  });
}

// cooling 的里面是背景的颜色，只留下轮廓与奶油色的方块；dash 的里面是最亮的颜色
const createPlayer = (rows, ink) => ({
  normal: (context, inks) => drawFigure(context, inks, rows, ink, ink),
  cooling: (context, inks) => drawFigure(context, inks, rows, ink, 'navy'),
  dash: (context, inks) => drawFigure(context, inks, rows, ink, 'cream'),
});

// ---- 背景，由 Phaser 的对象组成 ----

const tileTexture = (pattern, ink) => `house-lights-tile-${pattern}-${ink}`;

// 每种图案与每种 ink 各有一个 texture。texture 属于整个游戏，第一个画面创建它们，其余的画面使用同一组
function createTileTextures(scene, inks) {
  if (scene.textures.exists(tileTexture(0, TILE_INKS[0]))) return;
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  TILE_PATTERNS.forEach((rows, pattern) => {
    for (const ink of TILE_INKS) {
      graphics.fillStyle(inks[ink]);
      eachFilled(rows, (column, row) => graphics.fillRect((column + 1) * PIXEL, (row + 1) * PIXEL, PIXEL, PIXEL));
      graphics.generateTexture(tileTexture(pattern, ink), CELL, CELL);
      graphics.clear();
    }
  });
  graphics.destroy();
}

// 在 cells 的每一格放一块图案。返回的每一项是 { column, row, x, y, light }：x 与 y 是格子的中心，
// light(ink) 换成另一种颜色，light(null) 让这一格熄灭
function addTiles(scene, inks, cells, firstInk) {
  createTileTextures(scene, inks);
  return cells.map(({ column, row }) => {
    const pattern = (column * 7 + row * 5 + column * row) % TILE_PATTERNS.length;
    const x = (column + 0.5) * CELL;
    const y = (row + 0.5) * CELL;
    const image = scene.add.image(x, y, tileTexture(pattern, firstInk));
    let current = firstInk;
    const light = (ink) => {
      if (ink === current) return;
      current = ink;
      image.setVisible(ink !== null);
      if (ink !== null) image.setTexture(tileTexture(pattern, ink));
    };
    return { column, row, x, y, light };
  });
}

const cellRange = (from, to) => Array.from({ length: to - from + 1 }, (unused, index) => from + index);

const PLAY_CELLS = cellRange(0, ROW_COUNT - 1)
  .flatMap((row) => cellRange(0, COLUMN_COUNT - 1).map((column) => ({ column, row })))
  .filter(({ column, row }) => !PLAY_PANELS.some(({ left, right, top, bottom }) => column >= left && column <= right && row >= top && row <= bottom));

// 标题画面四周的格子，按行走的顺序排列：从左边向上，沿着上边缘，再从右上角向下。
// 静音控件占着第 13 与第 14 列，第 6 行以下是操作说明
const FRAME_CELLS = [
  ...cellRange(0, 5).map((row) => ({ column: 0, row: 5 - row })),
  ...cellRange(1, 12).map((column) => ({ column, row: 0 })),
  ...cellRange(0, 5).map((row) => ({ column: 15, row })),
];

// 结算画面两侧的格子
const SIDE_CELLS = cellRange(1, 7).flatMap((row) => [0, 1, 14, 15].map((column) => ({ column, row })));

// 舞台前沿的一排小灯，每 FOOTLIGHT_GROUP 盏里有一盏亮着。phase 改变时，亮着的灯移动一格
function addFootlights(scene, inks) {
  const { height } = scene.scale;
  const lamps = cellRange(0, FOOTLIGHT_COUNT - 1).map((index) =>
    scene.add.rectangle((index + 0.25) * PIXEL * 4, height - PIXEL / 2, PIXEL * 2, PIXEL, inks.grey),
  );
  const show = (phase) => lamps.forEach((lamp, index) => lamp.setFillStyle((index + phase) % FOOTLIGHT_GROUP === 0 ? inks.cream : inks.grey));
  show(0);
  return show;
}

// 标题画面的灯在第 step 步的样子：两个玩家的灯从两端走向彼此，相遇之后全部的灯亮一会儿，然后重新开始
function lightFrame(tiles, step) {
  const last = tiles.length - 1;
  const meetStep = Math.ceil((last - REACH_STEPS) / 2) - REACH_STEPS;
  const position = REACH_STEPS + (step % (meetStep + WALK_PAUSE_STEPS));
  const met = position >= REACH_STEPS + meetStep;
  tiles.forEach(({ light }, index) => {
    if (met) light('cream');
    else if (Math.abs(index - position) <= REACH_STEPS) light(PLAYER_INKS[0]);
    else if (Math.abs(last - index - position) <= REACH_STEPS) light(PLAYER_INKS[1]);
    else light('grey');
  });
}

const cellOf = ({ x, y }) => ({
  column: Math.min(COLUMN_COUNT - 1, Math.max(0, Math.floor(x / CELL))),
  row: Math.min(ROW_COUNT - 1, Math.max(0, Math.floor(y / CELL))),
});

// 这一格属于离它最近、并且在 REACH_STEPS 步之内的玩家；距离相同时属于玩家 1。seats 是还在场上的玩家：{ index, cell }
function inkOfCell({ column, row }, seats) {
  let nearestSteps = REACH_STEPS + 1;
  let ink = 'grey';
  for (const { index, cell } of seats) {
    const steps = Math.abs(cell.column - column) + Math.abs(cell.row - row);
    if (steps < nearestSteps) {
      nearestSteps = steps;
      ink = PLAYER_INKS[index];
    }
  }
  return ink;
}

// 中心在 (x, y) 的对象有没有碰到格子 tile 的图案
const isTouching = (tile, { x, y }, halfWidth, halfHeight = halfWidth) =>
  Math.abs(tile.x - x) < TILE_HALF_SIZE + halfWidth && Math.abs(tile.y - y) < TILE_HALF_SIZE + halfHeight;

// 画面上每一段没有底板的文字：{ x, y, halfWidth, halfHeight }，x 与 y 是它的中心
const findBareTexts = (scene) =>
  scene.children.list
    .filter((object) => object.type === 'Text' && object.visible && object.style.backgroundColor === null)
    .map((text) => {
      const { centerX, centerY, width, height } = text.getBounds();
      return { x: centerX, y: centerY, halfWidth: width / 2 + TEXT_MARGIN, halfHeight: height / 2 };
    });

export const houseLights = {
  id: 'house-lights',

  // grey 是没有选中的按钮的底板，cream 的文字在它上面的对比度是 7.45。
  // 画面投影在有光的房间里时对比度变低：杂散光是白色亮度的 10% 时，这一对颜色仍然有 4.57
  inks: {
    navy: '#101a3a',
    coral: '#ff7a59',
    mint: '#b9f5dc',
    cream: '#fff0c2',
    grey: '#424b72',
  },

  roles: {
    ground: 'navy',
    mote: 'cream',
    shade: 'cream',
    shadeEye: 'navy',
    spark: 'cream',
    heart: 'cream',
    control: 'cream',
    edge: 'navy',
    flash: 'grey',
  },

  // 珊瑚色与薄荷色属于两个玩家，所以每个数字都是奶油色；失去的部分用反过来的颜色
  texts: {
    title: { ink: 'cream', fontStyle: 'bold' },
    main: { ink: 'cream', fontStyle: 'bold' },
    quiet: { ink: 'cream' },
    gain: { ink: 'cream', plate: 'navy', fontStyle: 'bold' },
    loss: { ink: 'navy', plate: 'cream', fontStyle: 'bold' },
    chosen: { ink: 'navy', plate: 'cream', fontStyle: 'bold' },
    other: { ink: 'cream', plate: 'grey', fontStyle: 'bold' },
  },

  figure: { width: FIGURE_SIZE, height: FIGURE_SIZE, centre: { x: FIGURE_SIZE / 2, y: FIGURE_SIZE / 2 } },

  players: [createPlayer(BELL, PLAYER_INKS[0]), createPlayer(UMBRELLA, PLAYER_INKS[1])],

  grounds: {
    // 玩家要求减少动态效果时，两个玩家的灯停在自己那一侧
    title(scene, inks) {
      const tiles = addTiles(scene, inks, FRAME_CELLS, 'grey');
      const showFootlights = addFootlights(scene, inks);
      let step = 0;
      lightFrame(tiles, step);
      if (prefersReducedMotion()) return;
      scene.time.addEvent({
        delay: WALK_STEP_MILLISECONDS,
        loop: true,
        callback: () => {
          step += 1;
          lightFrame(tiles, step);
          showFootlights(step);
        },
      });
    },

    play(scene, inks) {
      const tiles = addTiles(scene, inks, PLAY_CELLS, 'grey');
      const showFootlights = addFootlights(scene, inks);
      let allLit = false;
      let allLitUntilSecondsLeft = 0;
      let lastPlayers = [];

      return ({ players, things, secondsLeft, reducedMotion }) => {
        const seats = players.flatMap((player, index) => (player.isIn ? [{ index, cell: cellOf(player) }] : []));
        // 这里得到的是上一帧画出来的位置，玩家在这一帧还会再移动一次，dash 时一次有 20 像素。
        // 所以这个位置与照原来的速度再走一帧的位置都要站在黑暗里
        const darkPlaces = players.flatMap(({ x, y, isIn }, index) => {
          const last = lastPlayers[index] ?? { x, y };
          return isIn ? [{ x, y }, { x: 2 * x - last.x, y: 2 * y - last.y }] : [];
        });
        lastPlayers = players;
        const distance = seats.length === 2 ? Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y) : Infinity;
        if (!allLit && distance < MEET_NEAR) {
          allLit = true;
          allLitUntilSecondsLeft = secondsLeft - MEET_SECONDS;
        } else if (allLit && distance > MEET_FAR && secondsLeft < allLitUntilSecondsLeft) {
          allLit = false;
        }
        const bareTexts = findBareTexts(scene);
        for (const tile of tiles) {
          const isCovered =
            darkPlaces.some((place) => isTouching(tile, place, FIGURE_HALF_SIZE)) ||
            things.some((thing) => isTouching(tile, thing, THING_HALF_SIZE)) ||
            bareTexts.some((text) => isTouching(tile, text, text.halfWidth, text.halfHeight));
          if (isCovered) tile.light(null);
          else tile.light(allLit ? 'cream' : inkOfCell(tile, seats));
        }
        if (!reducedMotion) showFootlights(Math.floor((secondsLeft * 1000) / WALK_STEP_MILLISECONDS));
      };
    },

    pause(scene, inks) {
      scene.add.rectangle(640, 360, 1280, 720, inks.navy, 0.85);
    },

    // 演出结束，剧场的灯全部打开
    over(scene, inks) {
      addTiles(scene, inks, SIDE_CELLS, 'cream');
      addFootlights(scene, inks);
    },
  },
};
