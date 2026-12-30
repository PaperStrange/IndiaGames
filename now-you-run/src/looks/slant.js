// Slant：游戏像一个会还手的菜单。每个玩家是一条长板的尖端，长板从他自己那一侧伸出来。
// 长板、条纹与文字都倾斜。追的玩家身后的长板很宽，跑的玩家身后的很窄；追与跑反过来的时候，两条长板交换宽度。
// 玩家靠近彼此时，他们身后出现一个有尖角的白色爆发图形。有人被抓到时，黄色的地面变成白色，爆发图形变成黄色。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/jam-readiness-2026-12-22/LOOK.md（编号 7）。
//
// 白色与黄色的对比度只有 1.45，所以背景里的白色形状与两个玩家都带黑边。
// 文字都有自己的底板，白色的底板没有边，看得清的是它上面的黑字。
// 观众要读的文字只用黑色与白色：投影出来的黄色不容易看清（docs/knowledge/art-direction.md 的 A-31）。
// 操作说明是给两个玩家读的，它们留在黄色上。
import { drawAnimal } from '../animals.js';
import { prefersReducedMotion } from '../motion.js';

const SIZE = 124;
const CENTRE = SIZE / 2;

// 每个玩家的长板。side 是它伸向的一侧：-1 是左边，1 是右边。
// angle 是标题与结算画面上的倾斜角度，单位是弧度；farY 是一局里长板远端的高度，远端固定，尖端跟着玩家。
// layers 从外到内排列：inset 是这一层的长边向里缩进的 world 像素，start 是它从离尖端多远的地方开始
const SLABS = [
  {
    side: -1,
    angle: -0.15,
    farY: 540,
    layers: [{ ink: 'black', inset: 0, start: 0 }, { ink: 'white', inset: 3, start: 3 }, { ink: 'black', inset: 7, start: 7 }],
  },
  { side: 1, angle: 0.19, farY: 250, layers: [{ ink: 'black', inset: 0, start: 0 }, { ink: 'white', inset: 5, start: 5 }] },
];
// 一局里长板远端的横坐标，在画面外面
const SLAB_FAR_X = { '-1': -240, 1: 1520 };
const SLAB_LENGTH = 1520;
const SLAB_TIP_HALF_HEIGHT = 30;
const SLAB_FAR_HALF_HEIGHT = 80;
// 尖端的那条边向对手的一侧倾斜：每高 1 像素，向前 SLAB_TIP_LEAN 像素
const SLAB_TIP_LEAN = 0.4;
// 长板的宽度相对于平时的倍数：追的玩家、谁也不追谁的时候、跑的玩家
const HUNTER_WIDTH = 3.2;
const CALM_WIDTH = 0.8;
const RUNNER_WIDTH = 0.3;
// 宽度从一个数值换到另一个需要的时间
const WIDTH_CHANGE_SECONDS = 0.12;

const BURST_TIPS = 13;
const BURST_LAYERS = [
  { ink: 'black', outer: 230, inner: 140 },
  { ink: 'white', outer: 206, inner: 129 },
];
// 有人被抓到时地面是白色，爆发图形是黄色，并且更大
const CATCH_BURST_LAYERS = [BURST_LAYERS[0], { ...BURST_LAYERS[1], ink: 'yellow' }];
const CATCH_BURST_SCALE = 0.95;
// 两个玩家的距离（world 像素）：小于 BURST_FAR 时爆发图形开始出现，到 BURST_NEAR 时是完整的大小
const BURST_FAR = 260;
const BURST_NEAR = 140;
// 一局里爆发图形的大小。它跟着两个玩家移动，太大的时候平常的一秒也有很多画面在变
const PROXIMITY_BURST_SCALE = 0.55;
// 标题画面上的爆发图形结束在选择按钮的上方，白色的按钮因此留在黄色的背景上
const TITLE_BURST_SCALE = 0.72;

// 标题画面上，两条长板的尖端从离中心 TITLE_SLAB_START 的地方滑到离中心 TITLE_SLAB_END 的地方，单位是 world 像素
const SLIDE_MILLISECONDS = 280;
const TITLE_SLAB_START = 760;
const TITLE_SLAB_END = 120;
// 标题与结算画面的两侧各站着一只动物，angle 按玩家编号排列。位置也按玩家编号排列：
// 标题画面上在选择按钮的两侧，结算画面上在两条长板的尖端
const STANDING_ANGLES = [-8, 6];
const TITLE_ANIMAL_PLACES = [{ x: 190, y: 322 }, { x: 1100, y: 330 }];
const OVER_ANIMAL_PLACES = [{ x: 150, y: 540 }, { x: 1132, y: 540 }];
// 标题画面上玩家 1 的老鼠面对着玩家 2 的大象，大象怕它
const TITLE_STANDING = [{ animal: 'mouse', scale: 1.5 }, { animal: 'elephant', scale: 1.5 }];
// 结算画面上赢的玩家是大的老鼠，戴着王冠，输的玩家是小的大象；平局时是两只一样大的老鼠
const WINNER = { animal: 'mouse', scale: 1.7 };
const LOSER = { animal: 'elephant', scale: 1 };
const TIED = { animal: 'mouse', scale: 1.4 };
const CROWN_Y = 398;

// ---- 玩家的图形，画在 2D canvas 上 ----

// 三层：最外一圈，它里面的一圈，中间是动物自己的颜色。
// 每个图形里都有黑与白两种颜色，所以在黄色、琥珀色、黑色与白色上都看得出它
const FIGURE_GROWTHS = [8, 4, 0];
// fills 从外到内。玩家 1 是正面的头，玩家 2 是侧面的全身
function drawFigure(context, inks, pose, animal, fills, { eye, eyeRim, stripes, isAsleep }) {
  const layers = fills.map((ink, index) => ({ ink: inks[ink], growth: FIGURE_GROWTHS[index] }));
  drawAnimal(context, animal, {
    x: CENTRE,
    y: CENTRE,
    pose,
    layers,
    stripeInk: inks[stripes],
    eyeInk: inks[eye],
    eyeRimInk: inks[eyeRim],
    isAsleep,
  });
}

const playerFigures = (pose, { normal, cooling, dash }) =>
  Object.fromEntries(
    Object.entries({ normal, cooling, dash }).map(([state, [fills, details]]) => [
      state,
      (context, inks, animal) => drawFigure(context, inks, pose, animal, fills, details),
    ]),
  );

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

// 长板的尖端在 (0, 0)，用 setPosition 把它移到玩家的位置。far 是远端中点相对于尖端的位置，
// width 是相对于平时的倍数，黑边与白边的宽度保持不变
function drawSlab(graphics, inks, { side, layers }, width, far) {
  graphics.clear();
  for (const { ink, inset, start } of layers) {
    const nearX = side * start;
    const nearY = (far.y * nearX) / far.x;
    const tip = Math.max(0, SLAB_TIP_HALF_HEIGHT * width - inset);
    const end = SLAB_FAR_HALF_HEIGHT * width - inset;
    const lean = -side * SLAB_TIP_LEAN * tip;
    fillShape(graphics, inks[ink], [[nearX + lean, nearY - tip], [far.x, far.y - end], [far.x, far.y + end], [nearX - lean, nearY + tip]]);
  }
  return graphics;
}

// 标题与结算画面上的长板是一个固定的图形，整体倾斜
const addSlab = (scene, inks, slab) =>
  drawSlab(scene.add.graphics().setRotation(slab.angle), inks, slab, 1, { x: slab.side * SLAB_LENGTH, y: 0 });

// standing[index] 是玩家 index 的动物与它的大小
function addStandingAnimals(scene, playerLooks, places, standing) {
  standing.forEach(({ animal, scale }, index) => {
    const { x, y } = places[index];
    scene.add.image(x, y, playerLooks[index][animal].normal).setScale(scale).setAngle(STANDING_ANGLES[index]);
  });
}

function addBurst(scene, inks, burstLayers = BURST_LAYERS) {
  const graphics = scene.add.graphics();
  for (const { ink, outer, inner } of burstLayers) {
    const corners = Array.from({ length: BURST_TIPS * 2 }, (unused, index) => {
      const angle = 0.2 + (index * Math.PI) / BURST_TIPS;
      const radius = index % 2 === 0 ? outer : inner;
      return [Math.sin(angle) * radius, -Math.cos(angle) * radius];
    });
    fillShape(graphics, inks[ink], corners);
  }
  return graphics;
}

// 玩家 index 身后的长板应有的宽度
function slabWidth(hunter, index) {
  if (hunter === null) return CALM_WIDTH;
  return hunter === index ? HUNTER_WIDTH : RUNNER_WIDTH;
}

export const slant = {
  id: 'slant',

  inks: {
    yellow: '#ffd21a',
    amber: '#f8c60f',
    black: '#0c0c0c',
    white: '#ffffff',
    blue: '#0b62d6',
  },

  roles: {
    ground: 'yellow',
    hunt: 'blue',
    playerOne: 'black',
    playerTwo: 'white',
    cheeseHole: 'yellow',
    pad: 'amber',
    padSign: 'black',
    spark: 'black',
    control: 'black',
    edge: 'white',
  },

  texts: {
    title: { ink: 'white', plate: 'black', fontStyle: 'italic 900', angle: -3 },
    main: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: -1.5 },
    quiet: { ink: 'black', plate: 'yellow', fontStyle: 'bold', angle: -1 },
    gain: { ink: 'black', plate: 'white', fontStyle: 'italic 900', angle: -1.5 },
    // 追的一方在白色的底板上，跑的一方在黑色的底板上，并且向相反的方向倾斜
    loss: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: 1.5 },
    // 选中的按钮与其余的按钮向相反的方向倾斜，与两条长板一样
    chosen: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: -1.5 },
    other: { ink: 'black', plate: 'white', fontStyle: 'italic bold', angle: 1.5 },
  },

  figure: { width: SIZE, height: SIZE, centre: { x: CENTRE, y: CENTRE } },

  // 玩家 1 的动物是黑色的，玩家 2 的是白色的。cooling 保持自己的颜色，身上有斜条纹，眼睛闭着；dash 的外圈与平时相反
  players: [
    playerFigures('face', {
      normal: [['black', 'white', 'black'], { eye: 'yellow' }],
      cooling: [['black', 'white', 'black'], { eye: 'white', eyeRim: 'black', stripes: 'yellow', isAsleep: true }],
      dash: [['black', 'yellow', 'black'], { eye: 'white' }],
    }),
    playerFigures('side', {
      normal: [['white', 'black', 'white'], { eye: 'black' }],
      cooling: [['white', 'black', 'white'], { eye: 'black', eyeRim: 'white', stripes: 'black', isAsleep: true }],
      dash: [['yellow', 'black', 'white'], { eye: 'black', eyeRim: 'yellow' }],
    }),
  ],

  grounds: {
    // 两条长板从两侧冲进来，在标题的身后相撞；玩家要求减少动态效果时，它们从一开始就在相撞的位置
    title(scene, inks, playerLooks) {
      drawStripes(scene.add.graphics(), inks);
      const isStill = prefersReducedMotion();
      const burst = addBurst(scene, inks).setPosition(640, 150).setScale(isStill ? TITLE_BURST_SCALE : 0);
      const slabs = SLABS.map((slab) => addSlab(scene, inks, slab).setPosition(640 + slab.side * (isStill ? TITLE_SLAB_END : TITLE_SLAB_START), 150));
      addStandingAnimals(scene, playerLooks, TITLE_ANIMAL_PLACES, TITLE_STANDING);
      if (isStill) return;
      slabs.forEach((slab, index) => {
        scene.tweens.add({ targets: slab, x: 640 + SLABS[index].side * TITLE_SLAB_END, duration: SLIDE_MILLISECONDS, ease: 'Cubic.easeIn' });
      });
      scene.tweens.add({ targets: burst, scale: TITLE_BURST_SCALE, delay: SLIDE_MILLISECONDS, duration: 120, ease: 'Back.easeOut' });
    },

    play(scene, inks) {
      const decidedGround = scene.add.rectangle(640, 360, 1280, 720, inks.white).setVisible(false);
      const stripes = scene.add.graphics();
      drawStripes(stripes, inks);
      const slabs = SLABS.map(() => scene.add.graphics());
      const burst = addBurst(scene, inks).setVisible(false);
      const catchBurst = addBurst(scene, inks, CATCH_BURST_LAYERS).setScale(CATCH_BURST_SCALE).setVisible(false);
      // 分数身后的两块黑板
      const boards = scene.add.graphics();
      fillShape(boards, inks.black, [[0, 0], [270, 0], [252, 84], [0, 98]]);
      fillShape(boards, inks.black, [[790, 0], [1092, 0], [1092, 96], [808, 84]]);
      drawControlCorner(boards, inks);

      // widths[index] 是玩家 index 身后的长板现在的宽度，还没有画过的时候是 null
      const widths = [null, null];
      let drawnAtSeconds = null;
      return ({ players, hunter, isDecided, secondsLeft, reducedMotion }) => {
        decidedGround.setVisible(isDecided);
        stripes.setVisible(!isDecided);
        const passedSeconds = drawnAtSeconds === null ? 0 : drawnAtSeconds - secondsLeft;
        drawnAtSeconds = secondsLeft;
        const largestChange = (passedSeconds * (HUNTER_WIDTH - RUNNER_WIDTH)) / WIDTH_CHANGE_SECONDS;
        players.forEach(({ x, y }, index) => {
          const wanted = slabWidth(hunter, index);
          const width = widths[index] ?? wanted;
          widths[index] = reducedMotion ? wanted : width + Math.min(largestChange, Math.max(-largestChange, wanted - width));
          const slab = SLABS[index];
          drawSlab(slabs[index].setPosition(x, y), inks, slab, widths[index], { x: SLAB_FAR_X[slab.side] - x, y: slab.farY - y });
        });

        const [one, two] = players;
        catchBurst.setPosition((one.x + two.x) / 2, (one.y + two.y) / 2).setVisible(isDecided);
        const distance = hunter === null ? BURST_FAR : Math.hypot(one.x - two.x, one.y - two.y);
        const size = Math.min(1, Math.max(0, (BURST_FAR - distance) / (BURST_FAR - BURST_NEAR)));
        const isBurstVisible = size > 0 && !isDecided;
        burst.setVisible(isBurstVisible);
        if (!isBurstVisible) return;
        const pulse = reducedMotion ? 0 : 0.04 * Math.sin(secondsLeft * Math.PI * 4);
        burst.setPosition((one.x + two.x) / 2, (one.y + two.y) / 2).setScale(PROXIMITY_BURST_SCALE * size * (1 + pulse));
      };
    },

    // 正在进行的一局变暗，一块倾斜的黄板放在它的上面
    pause(scene, inks) {
      scene.add.rectangle(640, 360, 1280, 720, inks.black, 0.6);
      const board = scene.add.graphics();
      fillShape(board, inks.black, [[-20, 214], [1300, 150], [1300, 612], [-20, 658]]);
      fillShape(board, inks.yellow, [[-20, 230], [1300, 166], [1300, 596], [-20, 642]]);
      drawControlCorner(board, inks);
    },

    // 爆发图形宽而扁，它结束在两行成绩的上方；每条长板的尖端站着这个玩家的动物
    over(scene, inks, playerLooks, leader) {
      drawStripes(scene.add.graphics(), inks);
      SLABS.forEach((slab) => addSlab(scene, inks, slab).setPosition(640 + slab.side * 480, 560));
      addBurst(scene, inks).setPosition(640, 150).setScale(1.4, 0.62);
      const standing = [0, 1].map((index) => {
        if (leader === null) return TIED;
        return index === leader ? WINNER : LOSER;
      });
      addStandingAnimals(scene, playerLooks, OVER_ANIMAL_PLACES, standing);
      if (leader !== null) scene.add.image(OVER_ANIMAL_PLACES[leader].x, CROWN_Y, 'crown');
    },
  },
};
