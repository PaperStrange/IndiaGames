// Slant：游戏像一个会还手的菜单。每个玩家是一条长板的尖端，长板从他自己那一侧伸出来，角度固定。
// 长板、条纹与文字都倾斜。爆发图形只在夜晚两个玩家进了同一个院子、彼此靠近时出现在他们身后。
// 写法的说明在 src/look.js，画面的方向在 DESIGN.md 的 Look direction。
//
// 整个场地的底色随时间换：白天黄色，黄昏与黎明的预告是橙红色，夜晚是蓝灰色。橙红色与蓝灰色上不写白字。
// 文字都有自己的底板。场地上的小对象是黑色的，它们的 edge 是白色，经过黑色的长板时靠这一圈看出来。
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

const SIZE = 100;
const CENTRE = SIZE / 2;
const DISC_RADIUS = 38;
const DIAMOND_HALF_WIDTH = 23;
const DIAMOND_HALF_HEIGHT = 49;
// 黑边的宽度，单位是 world 像素。玩家 1 站在栅栏边时，两条黑色长板在它的两侧，它靠 DISC_EDGE_WIDTH 与 SHAPE_EDGE_WIDTH 看得出
const DISC_EDGE_WIDTH = 8;
const SHAPE_EDGE_WIDTH = 6;
const BAND_EDGE_WIDTH = 4;

// 每个玩家的长板。side 是它伸向的一侧：-1 是左边，1 是右边。angle 是弧度。
// layers 从外到内排列：inset 是这一层的长边向里缩进的 world 像素，start 是它从离尖端多远的地方开始。
// 玩家 2 的白色从 START_OF_WHITE 开始，所以两个玩家身后的尖端都是黑色
const START_OF_WHITE = 30;
const TITLE_CENTRE_Y = 238;
const SLABS = [
  {
    side: -1,
    angle: -0.15,
    layers: [{ ink: 'black', inset: 0, start: 0 }, { ink: 'white', inset: 3, start: 3 }, { ink: 'black', inset: 9, start: 9 }],
    notch: 'white',
  },
  { side: 1, angle: 0.19, layers: [{ ink: 'black', inset: 0, start: 0 }, { ink: 'white', inset: 5, start: START_OF_WHITE }], notch: 'black' },
];
const SLAB_LENGTH = 1520;
const SLAB_TIP_HALF_HEIGHT = 30;
const SLAB_FAR_HALF_HEIGHT = 48;
const NOTCH_COUNT = 5;

const BURST_TIPS = 13;
const BURST_LAYERS = [
  { ink: 'black', outer: 230, inner: 140 },
  { ink: 'white', outer: 206, inner: 129 },
];
// 两个玩家的距离（world 像素）：小于 BURST_FAR 时爆发图形开始出现，到 BURST_NEAR 时是完整的大小
const BURST_FAR = 260;
const BURST_NEAR = 140;
// 标题画面上的爆发图形结束在选择按钮的上方，白色的按钮因此留在黄色的背景上
const TITLE_BURST_SCALE = 0.72;

// 标题画面上，两条长板的尖端从离中心 TITLE_SLAB_START 的地方滑到离中心 TITLE_SLAB_END 的地方，单位是 world 像素
const SLIDE_MILLISECONDS = 280;
const TITLE_SLAB_START = 760;
const TITLE_SLAB_END = 120;

const CYCLE_SECONDS = TUNING.daySeconds + TUNING.nightSeconds;

// ---- 玩家的图形，画在 2D canvas 上 ----

function fillPolygon(context, ink, corners) {
  context.fillStyle = ink;
  context.beginPath();
  corners.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.closePath();
  context.fill();
}

function fillDisc(context, ink, radius) {
  context.fillStyle = ink;
  context.beginPath();
  context.arc(CENTRE, CENTRE, radius, 0, Math.PI * 2);
  context.fill();
}

// scale 是菱形相对于完整大小的比例。菱形的倾斜角度与玩家 2 的长板相同
function fillDiamond(context, ink, scale) {
  const { angle } = SLABS[1];
  const turn = ([x, y]) => [CENTRE + x * Math.cos(angle) - y * Math.sin(angle), CENTRE + x * Math.sin(angle) + y * Math.cos(angle)];
  const halfWidth = DIAMOND_HALF_WIDTH * scale;
  const halfHeight = DIAMOND_HALF_HEIGHT * scale;
  fillPolygon(context, ink, [[0, -halfHeight], [halfWidth, 0], [0, halfHeight], [-halfWidth, 0]].map(turn));
}

// 一个有黑边的白色多边形，围裙与面罩的尾巴都用它。黑边沿着 corners 画，一半在里面，一半在外面
function fillEdged(context, inks, corners) {
  fillPolygon(context, inks.white, corners);
  context.lineJoin = 'round';
  context.lineWidth = SHAPE_EDGE_WIDTH;
  context.strokeStyle = inks.black;
  context.stroke();
}

// 面罩的白色带子，黑边全部在白色的外面，白色部分正好是 width × height
function fillBand(context, inks, x, y, width, height) {
  context.fillStyle = inks.black;
  context.fillRect(x - BAND_EDGE_WIDTH, y - BAND_EDGE_WIDTH, width + BAND_EDGE_WIDTH * 2, height + BAND_EDGE_WIDTH * 2);
  context.fillStyle = inks.white;
  context.fillRect(x, y, width, height);
}

const drawDisc = (context, inks) => {
  fillDisc(context, inks.black, DISC_RADIUS);
  fillDisc(context, inks.white, DISC_RADIUS - DISC_EDGE_WIDTH);
};

const drawDiamond = (context, inks) => {
  fillDiamond(context, inks.black, 1);
  fillDiamond(context, inks.white, 0.72);
};

// ---- 背景，由 Phaser Graphics 绘制 ----

function fillShape(graphics, ink, corners) {
  graphics.fillStyle(ink).fillPoints(corners.map(([x, y]) => ({ x, y })), true);
}

// 标题与结算画面的两条白色斜条纹，上下各有一条黑边
function drawStripes(graphics, inks) {
  for (const [leftTop, rightTop, rightBottom, leftBottom] of [[256, 148, 192, 312], [660, 428, 504, 732]]) {
    fillShape(graphics, inks.black, [[0, leftTop - 4], [1280, rightTop - 4], [1280, rightBottom + 4], [0, leftBottom + 4]]);
    fillShape(graphics, inks.white, [[0, leftTop], [1280, rightTop], [1280, rightBottom], [0, leftBottom]]);
  }
}

// 右上角的控件是黑色的，它们身后是一块带黑边的白板
function drawControlCorner(graphics, inks) {
  fillShape(graphics, inks.black, [[1076, 0], [1280, 0], [1280, 116], [1092, 104]]);
  fillShape(graphics, inks.white, [[1084, 0], [1280, 0], [1280, 107], [1098, 96]]);
}

// 长板的尖端在 (0, 0)，用 setPosition 把它移到玩家的位置
function addSlab(scene, inks, { side, angle, layers, notch }) {
  const graphics = scene.add.graphics().setRotation(angle);
  for (const { ink, inset, start } of layers) {
    const near = side * start;
    const far = side * SLAB_LENGTH;
    fillShape(graphics, inks[ink], [
      [near, inset - SLAB_TIP_HALF_HEIGHT],
      [far, inset - SLAB_FAR_HALF_HEIGHT],
      [far, SLAB_FAR_HALF_HEIGHT - inset],
      [near, SLAB_TIP_HALF_HEIGHT - inset],
    ]);
  }
  graphics.fillStyle(inks[notch]);
  for (let index = 0; index < NOTCH_COUNT; index += 1) graphics.fillRect(side * (76 + index * 36) - 7, -11, 14, 22);
  return graphics;
}

function addBurst(scene, inks) {
  const graphics = scene.add.graphics();
  for (const { ink, outer, inner } of BURST_LAYERS) {
    const corners = Array.from({ length: BURST_TIPS * 2 }, (unused, index) => {
      const angle = 0.2 + (index * Math.PI) / BURST_TIPS;
      const radius = index % 2 === 0 ? outer : inner;
      return [Math.sin(angle) * radius, -Math.cos(angle) * radius];
    });
    fillShape(graphics, inks[ink], corners);
  }
  return graphics;
}

// 这一刻整个场地的底色。一局结束后的最后一次计数沿用黎明预告的颜色，与 addYards 的天空相同
function groundInk(isDay, secondsLeft) {
  const phaseSeconds = secondsLeft === 0 ? CYCLE_SECONDS : (TUNING.roundSeconds - secondsLeft) % CYCLE_SECONDS;
  const warningStart = (isDay ? TUNING.daySeconds : CYCLE_SECONDS) - TUNING.warningSeconds;
  if (phaseSeconds >= warningStart) return 'duskSky';
  return isDay ? 'yellow' : 'nightSky';
}

export const slant = {
  id: 'slant',

  // 天空的三种颜色都比较明亮，所以天空里黑色的控件看得清
  inks: {
    yellow: '#ffd21a',
    black: '#0c0c0c',
    white: '#ffffff',
    duskSky: '#ff8a5c',
    nightSky: '#8fa3c4',
  },

  roles: {
    ground: 'yellow',
    edge: 'white',
    sock: 'black',
    cart: 'black',
    fence: 'black',
    stripLine: 'black',
    keyPlate: 'white',
    keyInk: 'black',
    spark: 'black',
    control: 'black',
    flash: 'white',
    skyDay: 'yellow',
    skyDusk: 'duskSky',
    skyNight: 'nightSky',
    skyDawn: 'duskSky',
  },

  texts: {
    title: { ink: 'white', plate: 'black', fontStyle: 'italic 900', angle: -1.5 },
    // 最长的一行宽 1130 world px，角度每大 1 度，它的外框就高 20 world px
    main: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: -0.6 },
    quiet: { ink: 'black', plate: 'yellow', fontStyle: 'bold', angle: -0.6 },
    gain: { ink: 'black', plate: 'white', fontStyle: 'italic 900', angle: -1.5 },
    // 选中的按钮与其余的按钮向相反的方向倾斜，与两条长板一样
    chosen: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: -1.5 },
    other: { ink: 'black', plate: 'white', fontStyle: 'italic bold', angle: 1.5 },
  },

  figure: { width: SIZE, height: SIZE, centre: { x: CENTRE, y: CENTRE } },

  // 玩家 1 是圆形，玩家 2 是高的菱形，都是黑边白心。
  // 白天的围裙加在中间以下，夜晚的面罩加在中间以上：一条向上翘的尾巴与一条白色的带子
  players: [
    {
      day(context, inks) {
        drawDisc(context, inks);
        fillEdged(context, inks, [[24, 66], [76, 66], [96, 97], [4, 97]]);
      },
      night(context, inks) {
        fillEdged(context, inks, [[62, 28], [97, 3], [86, 44]]);
        drawDisc(context, inks);
        fillBand(context, inks, CENTRE - 24, 32, 48, 12);
      },
    },
    {
      day(context, inks) {
        drawDiamond(context, inks);
        fillEdged(context, inks, [[8, 52], [92, 52], [92, 68], [8, 68]]);
      },
      night(context, inks) {
        fillEdged(context, inks, [[50, 24], [6, 4], [36, 44]]);
        drawDiamond(context, inks);
        fillBand(context, inks, CENTRE - 13, 36, 30, 10);
      },
    },
  ],

  grounds: {
    // 两条长板从两侧冲进来，在标题的身后相撞；玩家要求减少动态效果时，它们从一开始就在相撞的位置
    title(scene, inks) {
      drawStripes(scene.add.graphics(), inks);
      const isStill = prefersReducedMotion();
      const burst = addBurst(scene, inks).setPosition(640, TITLE_CENTRE_Y).setScale(isStill ? TITLE_BURST_SCALE : 0);
      const slabs = SLABS.map((slab) => addSlab(scene, inks, slab).setPosition(640 + slab.side * (isStill ? TITLE_SLAB_END : TITLE_SLAB_START), TITLE_CENTRE_Y));
      if (isStill) return;
      slabs.forEach((slab, index) => {
        scene.tweens.add({ targets: slab, x: 640 + SLABS[index].side * TITLE_SLAB_END, duration: SLIDE_MILLISECONDS, ease: 'Cubic.easeIn' });
      });
      scene.tweens.add({ targets: burst, scale: TITLE_BURST_SCALE, delay: SLIDE_MILLISECONDS, duration: 120, ease: 'Back.easeOut' });
    },

    play(scene, inks) {
      const ground = scene.add.rectangle(TUNING.view.width / 2, TUNING.view.height / 2, TUNING.view.width, TUNING.view.height, inks.yellow);
      const slabs = SLABS.map((slab) => addSlab(scene, inks, slab));
      const burst = addBurst(scene, inks).setVisible(false);

      return ({ players, isDay, secondsLeft, reducedMotion }) => {
        ground.setFillStyle(inks[groundInk(isDay, secondsLeft)]);
        players.forEach(({ x, y }, index) => slabs[index].setPosition(x, y));

        const [one, two] = players;
        const isSameYard = one.x < TUNING.fence.x === two.x < TUNING.fence.x;
        const distance = Math.hypot(one.x - two.x, one.y - two.y);
        const size = !isDay && isSameYard ? Math.min(1, Math.max(0, (BURST_FAR - distance) / (BURST_FAR - BURST_NEAR))) : 0;
        burst.setVisible(size > 0);
        if (size === 0) return;
        const pulse = reducedMotion ? 0 : 0.04 * Math.sin(secondsLeft * Math.PI * 4);
        burst.setPosition((one.x + two.x) / 2, (one.y + two.y) / 2).setScale(size * (1 + pulse));
      };
    },

    // 正在进行的一局变暗，一块倾斜的黄板放在它的上面
    pause(scene, inks) {
      scene.add.rectangle(640, 360, 1280, 720, inks.black, 0.6);
      const board = scene.add.graphics();
      fillShape(board, inks.black, [[-20, 214], [1300, 150], [1300, 566], [-20, 618]]);
      fillShape(board, inks.yellow, [[-20, 230], [1300, 166], [1300, 550], [-20, 602]]);
      drawControlCorner(board, inks);
    },

    over(scene, inks) {
      drawStripes(scene.add.graphics(), inks);
      SLABS.forEach((slab) => addSlab(scene, inks, slab).setPosition(640 + slab.side * 480, 560));
      addBurst(scene, inks).setPosition(640, 170);
    },
  },
};
