// Bite：整个画面是一张嘴。黑色的牙从上面与下面伸进来，每碎一件瓷器，它们就更长。胜负已定的时候，画面变成赢的一方的颜色：猫是青柠色，管家是白色。
// 架子、牙与文字的底板都是倾斜的尖角形状。
// 青柠色只用来说明此刻要紧的东西：摇晃与掉落的瓷器、猫的眼睛、猫已经打碎的那一排。白色属于管家、完好的瓷器与垫子。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/genre-demos-2026-12-29/LOOKS.md（branch checkpoint/genre-demos-direction-2026-12-29）。

const VIEW = { width: 1280, height: 720 };
const TOOTH_COUNT = 9;
// 牙的长度（world 像素）：一件也没有碎的时候，与全部碎掉的时候。上面的牙在 HUD 的后面，所以更长
const TEETH = {
  top: { shortest: 96, longest: 176 },
  bottom: { shortest: 40, longest: 112 },
};
// 相邻的牙长短不同
const TOOTH_SHARES = [1, 0.72, 0.9, 0.66, 1, 0.78, 0.94, 0.7, 0.88];
const FLOOR_Y = 566;
const DECIDED_TEETH_GROWTH = 150;

const fillShape = (graphics, ink, corners) => graphics.fillStyle(ink).fillPoints(corners.map(([x, y]) => ({ x, y })), true);

// 墙纸是几条很宽的斜条纹，地面是下面的一块
function drawRoom(graphics, inks) {
  for (const x of [-60, 380, 820, 1260]) fillShape(graphics, inks.plum, [[x, 0], [x + 150, 0], [x - 70, FLOOR_Y], [x - 220, FLOOR_Y]]);
  fillShape(graphics, inks.plum, [[0, FLOOR_Y + 12], [VIEW.width, FLOOR_Y - 6], [VIEW.width, VIEW.height], [0, VIEW.height]]);
}

// closed 从 0 到 1，extra 是另外加上的长度
function drawTeeth(graphics, ink, closed, extra = 0) {
  const width = VIEW.width / TOOTH_COUNT;
  for (const [edge, { shortest, longest }] of Object.entries(TEETH)) {
    const isTop = edge === 'top';
    TOOTH_SHARES.forEach((share, index) => {
      const length = (shortest + (longest - shortest) * closed + extra) * share;
      const left = index * width;
      const baseY = isTop ? 0 : VIEW.height;
      const tipY = isTop ? length : VIEW.height - length;
      fillShape(graphics, ink, [[left, baseY], [left + width, baseY], [left + width * (isTop ? 0.62 : 0.38), tipY]]);
    });
  }
}

// 标题、暂停与结算画面的牙不动
function drawStillMouth(scene, inks, closed) {
  const graphics = scene.add.graphics();
  drawRoom(graphics, inks);
  drawTeeth(graphics, inks.black, closed);
  return graphics;
}

export const bite = {
  id: 'bite',

  inks: {
    violet: '#742ff8',
    plum: '#5617cf',
    lime: '#c6ff1a',
    black: '#0c0c0c',
    white: '#ffffff',
  },

  roles: {
    ground: 'violet',
    spark: 'white',
    edge: 'black',
    control: 'lime',
  },

  texts: {
    title: { ink: 'lime', plate: 'black', fontStyle: '900', angle: -3 },
    main: { ink: 'white', plate: 'black', fontStyle: 'bold', angle: -1 },
    quiet: { ink: 'white', plate: 'black', fontStyle: 'bold' },
    // 猫的字：青柠色的底板。管家的字：白色的底板，向相反的方向倾斜
    gain: { ink: 'black', plate: 'lime', fontStyle: '900', angle: -1.5 },
    loss: { ink: 'black', plate: 'white', fontStyle: '900', angle: 1.5 },
    chosen: { ink: 'black', plate: 'lime', fontStyle: '900', angle: -1.5 },
    other: { ink: 'black', plate: 'white', fontStyle: 'bold', angle: 1.5 },
  },

  figures: {
    cat: { body: 'black', outline: 'lime', eye: 'lime' },
    butler: { coat: 'black', outline: 'white', skin: 'white', accent: 'lime', tray: 'white' },
    // steady 是站着、被推动与接住的瓷器，loose 是摇晃与掉落的，shards 是地上的碎片
    china: {
      steady: { fill: 'white', outline: 'black', decor: 'violet' },
      loose: { fill: 'lime', outline: 'black', decor: 'black' },
      shards: { fill: 'white', outline: 'black', decor: 'violet' },
    },
    marks: {
      whole: { fill: 'white', outline: 'black' },
      broken: { fill: 'lime', outline: 'black' },
    },
    shelf: { board: 'black', edge: 'white' },
    cushion: { fill: 'white', outline: 'black', decor: 'violet' },
  },

  grounds: {
    title(scene, inks) {
      drawStillMouth(scene, inks, 0.7);
    },

    play(scene, inks) {
      const room = scene.add.graphics();
      drawRoom(room, inks);
      const decidedGround = scene.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, inks.lime).setVisible(false);
      const teeth = scene.add.graphics();
      let drawnClosed = null;
      let drawnDecided = null;
      return ({ brokenShare, isDecided }) => {
        if (brokenShare === drawnClosed && isDecided === drawnDecided) return;
        drawnClosed = brokenShare;
        drawnDecided = isDecided;
        const hasCatWon = isDecided && brokenShare === 1;
        decidedGround.setFillStyle(hasCatWon ? inks.lime : inks.white).setVisible(isDecided);
        teeth.clear();
        drawTeeth(teeth, inks.black, brokenShare, hasCatWon ? DECIDED_TEETH_GROWTH : 0);
      };
    },

    pause(scene, inks) {
      scene.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, inks.black, 0.6);
      const board = scene.add.graphics();
      fillShape(board, inks.black, [[-20, 204], [1300, 150], [1300, 612], [-20, 658]]);
      fillShape(board, inks.violet, [[-20, 220], [1300, 166], [1300, 596], [-20, 642]]);
    },

    over(scene, inks) {
      drawStillMouth(scene, inks, 0.35);
    },
  },
};
