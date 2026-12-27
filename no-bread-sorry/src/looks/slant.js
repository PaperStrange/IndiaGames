// Slant：游戏像一个会还手的菜单。每个玩家是一条长板的尖端，长板从他自己那一侧伸出来，角度固定。
// 长板、条纹与文字都倾斜。玩家靠近彼此时，他们身后出现一个有尖角的白色爆发图形。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/jam-readiness-2026-12-22/LOOK.md（编号 7）。
//
// 白色与黄色的对比度只有 1.45，所以背景里的白色形状与两个玩家都带黑边。
// 文字都有自己的底板，白色的底板没有边，看得清的是它上面的黑字。
// 观众要读的文字只用黑色与白色：投影出来的黄色不容易看清（docs/knowledge/art-direction.md 的 A-31）。
// 操作说明是给两个玩家读的，它们留在黄色上。
// 场地上的小对象是黑色的，它们的 edge 是白色，经过黑色的长板时靠这一圈看出来。
import { prefersReducedMotion } from '../motion.js';

const SIZE = 100;
const CENTRE = SIZE / 2;
const DISC_RADIUS = 38;
const DIAMOND_HALF_WIDTH = 23;
const DIAMOND_HALF_HEIGHT = 49;

// 每个玩家的长板。side 是它伸向的一侧：-1 是左边，1 是右边。angle 是弧度。
// layers 从外到内排列：inset 是这一层的长边向里缩进的 world 像素，start 是它从离尖端多远的地方开始。
// 玩家 2 的白色从 START_OF_WHITE 开始，所以两个玩家身后的尖端都是黑色
const START_OF_WHITE = 30;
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
const SLAB_FAR_HALF_HEIGHT = 80;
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

// ---- 玩家的图形，画在 2D canvas 上 ----

function fillDisc(context, ink, radius) {
  context.fillStyle = ink;
  context.beginPath();
  context.arc(CENTRE, CENTRE, radius, 0, Math.PI * 2);
  context.fill();
}

// scale 是菱形相对于完整大小的比例。菱形的倾斜角度与玩家 2 的长板相同
function fillDiamond(context, ink, scale) {
  const { angle } = SLABS[1];
  const turn = (x, y) => [CENTRE + x * Math.cos(angle) - y * Math.sin(angle), CENTRE + x * Math.sin(angle) + y * Math.cos(angle)];
  const halfWidth = DIAMOND_HALF_WIDTH * scale;
  const halfHeight = DIAMOND_HALF_HEIGHT * scale;
  context.fillStyle = ink;
  context.beginPath();
  context.moveTo(...turn(0, -halfHeight));
  context.lineTo(...turn(halfWidth, 0));
  context.lineTo(...turn(0, halfHeight));
  context.lineTo(...turn(-halfWidth, 0));
  context.closePath();
  context.fill();
}

// ---- 背景，由 Phaser Graphics 绘制 ----

function fillShape(graphics, ink, corners) {
  graphics.fillStyle(ink).fillPoints(corners.map(([x, y]) => ({ x, y })), true);
}

function drawStripes(graphics, inks) {
  fillShape(graphics, inks.amber, [[0, 256], [1280, 148], [1280, 192], [0, 312]]);
  fillShape(graphics, inks.amber, [[0, 660], [1280, 428], [1280, 504], [0, 732]]);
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

export const slant = {
  id: 'slant',

  // amber 只比 yellow 暗一点，条纹因此留在背景里
  inks: {
    yellow: '#ffd21a',
    amber: '#f8c60f',
    black: '#0c0c0c',
    white: '#ffffff',
  },

  roles: {
    ground: 'yellow',
    bread: 'black',
    bird: 'black',
    birdEye: 'yellow',
    hat: 'black',
    belief: 'black',
    lamp: 'black',
    spark: 'black',
    control: 'black',
    edge: 'white',
    flash: 'white',
  },

  texts: {
    title: { ink: 'white', plate: 'black', fontStyle: 'italic 900', angle: -3 },
    main: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: -1.5 },
    quiet: { ink: 'black', plate: 'yellow', fontStyle: 'bold', angle: -1 },
    gain: { ink: 'black', plate: 'white', fontStyle: 'italic 900', angle: -1.5 },
    // 得到的部分在白色的底板上，失去的部分在黑色的底板上，并且向相反的方向倾斜
    loss: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: 1.5 },
    // 选中的按钮与其余的按钮向相反的方向倾斜，与两条长板一样
    chosen: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: -1.5 },
    other: { ink: 'black', plate: 'white', fontStyle: 'italic bold', angle: 1.5 },
  },

  figure: { width: SIZE, height: SIZE, centre: { x: CENTRE, y: CENTRE } },

  // 玩家 1 是圆形，玩家 2 是高的菱形。最外一圈是黑色，它的里面是白色，所以在黄色、黑色与白色上都看得出边缘。
  // cooling 的里面是背景的黄色，只留下描边；whistle 的白色更宽，核心更大
  players: [
    {
      normal(context, inks) {
        fillDisc(context, inks.black, DISC_RADIUS);
        fillDisc(context, inks.white, DISC_RADIUS - 3);
        fillDisc(context, inks.black, DISC_RADIUS - 10);
        fillDisc(context, inks.yellow, 11);
      },
      cooling(context, inks) {
        fillDisc(context, inks.black, DISC_RADIUS);
        fillDisc(context, inks.white, DISC_RADIUS - 3);
        fillDisc(context, inks.black, DISC_RADIUS - 8);
        fillDisc(context, inks.yellow, DISC_RADIUS - 14);
      },
      whistle(context, inks) {
        fillDisc(context, inks.black, DISC_RADIUS);
        fillDisc(context, inks.white, DISC_RADIUS - 3);
        fillDisc(context, inks.black, DISC_RADIUS - 17);
        fillDisc(context, inks.yellow, 16);
      },
    },
    {
      normal(context, inks) {
        fillDiamond(context, inks.black, 1);
        fillDiamond(context, inks.white, 0.72);
        fillDiamond(context, inks.black, 0.3);
      },
      cooling(context, inks) {
        fillDiamond(context, inks.black, 1);
        fillDiamond(context, inks.yellow, 0.66);
      },
      whistle(context, inks) {
        fillDiamond(context, inks.black, 1);
        fillDiamond(context, inks.white, 0.78);
        fillDiamond(context, inks.black, 0.5);
        fillDiamond(context, inks.yellow, 0.3);
      },
    },
  ],

  grounds: {
    // 两条长板从两侧冲进来，在标题的身后相撞；玩家要求减少动态效果时，它们从一开始就在相撞的位置
    title(scene, inks) {
      drawStripes(scene.add.graphics(), inks);
      const isStill = prefersReducedMotion();
      const burst = addBurst(scene, inks).setPosition(640, 150).setScale(isStill ? TITLE_BURST_SCALE : 0);
      const slabs = SLABS.map((slab) => addSlab(scene, inks, slab).setPosition(640 + slab.side * (isStill ? TITLE_SLAB_END : TITLE_SLAB_START), 150));
      if (isStill) return;
      slabs.forEach((slab, index) => {
        scene.tweens.add({ targets: slab, x: 640 + SLABS[index].side * TITLE_SLAB_END, duration: SLIDE_MILLISECONDS, ease: 'Cubic.easeIn' });
      });
      scene.tweens.add({ targets: burst, scale: TITLE_BURST_SCALE, delay: SLIDE_MILLISECONDS, duration: 120, ease: 'Back.easeOut' });
    },

    play(scene, inks) {
      drawStripes(scene.add.graphics(), inks);
      const slabs = SLABS.map((slab) => addSlab(scene, inks, slab).setVisible(false));
      const burst = addBurst(scene, inks).setVisible(false);
      // 照片数量身后的两块黑板，以及相机与时钟身后的白板
      const boards = scene.add.graphics();
      fillShape(boards, inks.black, [[0, 0], [420, 0], [404, 72], [0, 84]]);
      fillShape(boards, inks.black, [[806, 0], [1092, 0], [1092, 80], [818, 72]]);
      fillShape(boards, inks.black, [[500, 0], [786, 0], [780, 80], [508, 76]]);
      fillShape(boards, inks.white, [[506, 0], [780, 0], [774, 74], [514, 70]]);
      drawControlCorner(boards, inks);

      return ({ players, secondsLeft, reducedMotion }) => {
        players.forEach(({ x, y, isIn }, index) => slabs[index].setPosition(x, y).setVisible(isIn));

        const [one, two] = players;
        const together = two !== undefined && one.isIn && two.isIn;
        const distance = together ? Math.hypot(one.x - two.x, one.y - two.y) : BURST_FAR;
        const size = Math.min(1, Math.max(0, (BURST_FAR - distance) / (BURST_FAR - BURST_NEAR)));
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
