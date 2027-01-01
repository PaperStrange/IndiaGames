// Bite：一间紫色的房间，上面与下面是一块黑色桌布的圆圆的花边。每碎一件瓷器，花边就更长一点。
// 标题画面是一面空的墙，猫是上面最大的东西。
// 青柠色只用来说明此刻要紧的东西：摇晃与掉落的瓷器、猫的眼睛、猫已经打碎的那一排。白色属于管家与完好的瓷器，垫子是淡紫色的。
// 猫的嘴与胡须是淡紫色，比眼睛暗。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/genre-demos-2026-12-29/LOOKS.md（branch checkpoint/genre-demos-direction-2026-12-29）。

const VIEW = { width: 1280, height: 720 };
// 画面抖动的时候，背景在四周多出来的宽度
const BLEED = 40;
// 花边：band 是从画面的边缘开始的一条，HUD 站在上面的一条上；下面挂着 SCALLOP_COUNT 个圆弧，
// 它们的长度（world 像素）从一件也没有碎的 shortest 到全部碎掉的 longest
const TRIM = {
  top: { band: 74, shortest: 14, longest: 40 },
  bottom: { band: 22, shortest: 12, longest: 34 },
};
const SCALLOP_COUNT = 16;
const SCALLOP_WIDTH = VIEW.width / SCALLOP_COUNT;
const PLAY_FLOOR_Y = 566;
// 结算画面上，两个玩家的图形站在这条线的前面
const OVER_FLOOR_Y = 452;

const fillShape = (graphics, ink, corners) => graphics.fillStyle(ink).fillPoints(corners.map(([x, y]) => ({ x, y })), true);

// 墙纸是几条很宽的斜条纹，地面是下面的一块
function drawRoom(graphics, inks, floorY) {
  for (const x of [-60, 380, 820, 1260]) fillShape(graphics, inks.plum, [[x, -BLEED], [x + 150, -BLEED], [x - 70, floorY], [x - 220, floorY]]);
  fillShape(graphics, inks.plum, [[-BLEED, floorY], [VIEW.width + BLEED, floorY], [VIEW.width + BLEED, VIEW.height + BLEED], [-BLEED, VIEW.height + BLEED]]);
}

// closed 从 0 到 1
function drawTrim(graphics, ink, closed) {
  for (const [edge, { band, shortest, longest }] of Object.entries(TRIM)) {
    const isTop = edge === 'top';
    const bandY = isTop ? band : VIEW.height - band;
    const length = shortest + (longest - shortest) * closed;
    graphics.fillStyle(ink).fillRect(-BLEED, isTop ? -BLEED : bandY, VIEW.width + 2 * BLEED, band + BLEED);
    for (let index = -1; index <= SCALLOP_COUNT; index += 1) graphics.fillEllipse((index + 0.5) * SCALLOP_WIDTH, bandY, SCALLOP_WIDTH, 2 * length);
  }
}

export const bite = {
  id: 'bite',

  inks: {
    violet: '#742ff8',
    plum: '#5617cf',
    lilac: '#b594ff',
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
    name: { ink: 'lime', shadow: 'black', fontStyle: '900' },
    label: { ink: 'white', fontStyle: 'bold' },
    title: { ink: 'lime', plate: 'black', fontStyle: '900', angle: -2 },
    main: { ink: 'white', plate: 'black', fontStyle: 'bold' },
    quiet: { ink: 'white', plate: 'black', fontStyle: 'bold' },
    // 猫的字：青柠色的底板。管家的字：白色的底板，向相反的方向倾斜
    gain: { ink: 'black', plate: 'lime', fontStyle: '900', angle: -1.5 },
    loss: { ink: 'black', plate: 'white', fontStyle: '900', angle: 1.5 },
    chosen: { ink: 'black', plate: 'lime', fontStyle: '900' },
    other: { ink: 'black', plate: 'white', fontStyle: 'bold' },
  },

  figures: {
    cat: { body: 'black', outline: 'lime', eye: 'lime', mark: 'lilac', ear: 'plum' },
    butler: { coat: 'black', outline: 'white', skin: 'white', accent: 'lime', tray: 'white', hair: 'lilac' },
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
    cushion: { fill: 'lilac', outline: 'black', decor: 'violet' },
  },

  grounds: {
    // 一面安静的墙：花边属于一局，标题画面上只有猫
    title(scene, inks) {
      scene.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, inks.violet);
    },

    play(scene, inks) {
      const room = scene.add.graphics();
      drawRoom(room, inks, PLAY_FLOOR_Y);
      const trim = scene.add.graphics();
      let drawnClosed = null;
      return ({ brokenShare }) => {
        if (brokenShare === drawnClosed) return;
        drawnClosed = brokenShare;
        trim.clear();
        drawTrim(trim, inks.black, brokenShare);
      };
    },

    pause(scene, inks) {
      // 一整面墙盖住暂停的一局，所以没有一张脸或者一段文字露出一半
      const graphics = scene.add.graphics();
      graphics.fillStyle(inks.violet).fillRect(0, 0, VIEW.width, VIEW.height);
      drawTrim(graphics, inks.black, 0);
    },

    over(scene, inks) {
      const graphics = scene.add.graphics();
      drawRoom(graphics, inks, OVER_FLOOR_Y);
      drawTrim(graphics, inks.black, 0);
    },
  },
};
