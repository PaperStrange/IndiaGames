// House lights：游戏在一个熄了灯的剧场里，草坪是舞台上亮着的灯，每一块的颜色属于一个玩家。
// 标题画面上两个玩家的灯走向彼此，相遇的时候全部的灯同时打开。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/jam-readiness-2026-12-22/LOOK.md（编号 8）。
//
// 背景由边长 PIXEL 的方块组成。文字留在它自己的分辨率上，因为日文与中文的字形需要更多的像素。
import { prefersReducedMotion } from '../motion.js';
import { createGardener, GARDENER_FIGURE } from './gardener.js';
import { createCellPainter, drawPixels } from './lawn-cells.js';

const PIXEL = 8;
const CELL = PIXEL * 10;

// 格子的四种图案，'#' 是亮着的方块
const TILE_PATTERNS = [
  ['.......', '.#...#.', '#.#.#.#', '...#...', '.#...#.', '#.#.#.#', '...#...'],
  ['..#....', '..#..#.', '#.#..#.', '#.#.##.', '#.###..', '.##.#..', '..#.#..'],
  ['.......', '..###..', '.#...#.', '#.....#', '#....##', '.#####.', '.......'],
  ['#.....#', '.......', '...#...', '..#.#..', '...#...', '.......', '#.....#'],
];
const TILE_INKS = ['grey', 'coral', 'mint', 'cream'];

// 标题画面上每个玩家的灯的 ink，以及一盏灯照亮它两边的几个格子
const PLAYER_INKS = ['coral', 'mint'];
const REACH_STEPS = 2;

const FOOTLIGHT_COUNT = 40;
const FOOTLIGHT_GROUP = 4;
const WALK_STEP_MILLISECONDS = 400;
const WALK_PAUSE_STEPS = 5;

const roles = {
  ground: 'navy',
  figure: 'cream',
  playerOne: 'coral',
  playerTwo: 'mint',
  lawnOne: 'rust',
  lawnTwo: 'teal',
  bladeOne: 'ember',
  bladeTwo: 'moss',
  hole: 'navy',
  spark: 'cream',
  control: 'cream',
};

function eachFilled(rows, action) {
  rows.forEach((line, row) => {
    for (let column = 0; column < line.length; column += 1) if (line[column] === '#') action(column, row);
  });
}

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
    rust: '#b5482f',
    ember: '#d2674c',
    teal: '#2f806c',
    moss: '#4ea38d',
  },

  roles,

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

  figure: GARDENER_FIGURE,

  players: [createGardener(0, roles), createGardener(1, roles)],

  drawCell: createCellPainter(roles, drawPixels),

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

    // 草坪自己是亮着的灯，它的四周是黑暗的剧场
    play(scene, inks) {
      const showFootlights = addFootlights(scene, inks);
      return ({ secondsLeft, reducedMotion }) => {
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
