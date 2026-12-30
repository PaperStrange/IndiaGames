// Slant：四种颜色，没有一条水平的边。黄色的天空，黑色的墙，白色的描边与缺口，琥珀色的条纹。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/jam-readiness-2026-12-22/LOOK.md（编号 7）。
//
// 白色与黄色的对比度只有 1.45，所以白色的形状都带黑边，危险总是黑色的。
// 文字都有自己的底板，白色的底板没有边，看得清的是它上面的黑字。

function fillShape(graphics, ink, corners) {
  graphics.fillStyle(ink).fillPoints(corners.map(([x, y]) => ({ x, y })), true);
}

// 背景的每一块都比画面宽 40，所以画面晃动的时候边缘没有缝
function drawStripes(graphics, inks) {
  fillShape(graphics, inks.amber, [[-40, 259], [1320, 145], [1320, 188], [-40, 316]]);
  fillShape(graphics, inks.amber, [[-40, 506], [1320, 312], [1320, 388], [-40, 578]]);
}

// 右上角的控件是黑色的，它们身后是一块带黑边的白板
function drawControlCorner(graphics, inks) {
  fillShape(graphics, inks.black, [[1070, -40], [1320, -40], [1320, 118], [1092, 104]]);
  fillShape(graphics, inks.white, [[1078, -40], [1320, -40], [1320, 109], [1098, 96]]);
}

function drawStreet(graphics, inks) {
  fillShape(graphics, inks.black, [[-40, 591], [1320, 571], [1320, 760], [-40, 760]]);
}

export const slant = {
  id: 'slant',

  inks: {
    yellow: '#ffd21a',
    amber: '#f8c60f',
    black: '#0c0c0c',
    white: '#ffffff',
  },

  roles: {
    ground: 'yellow',
    edge: 'white',
    wall: 'black',
    stripe: 'amber',
    spark: 'black',
    control: 'black',
    flash: 'white',
  },

  texts: {
    title: { ink: 'white', plate: 'black', fontStyle: 'italic 900', angle: -3 },
    main: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: -1.5 },
    quiet: { ink: 'black', plate: 'yellow', fontStyle: 'bold', angle: -1 },
    gain: { ink: 'black', plate: 'white', fontStyle: 'italic 900', angle: -1.5 },
    // 得到的部分在白色的底板上，失去的部分在黑色的底板上，并且向相反的方向倾斜
    loss: { ink: 'white', plate: 'black', fontStyle: 'italic bold', angle: 1.5 },
    other: { ink: 'black', plate: 'white', fontStyle: 'italic bold', angle: 1.5 },
  },

  grounds: {
    title(scene, inks) {
      const graphics = scene.add.graphics();
      drawStripes(graphics, inks);
      drawStreet(graphics, inks);
      drawControlCorner(graphics, inks);
    },

    play(scene, inks) {
      const graphics = scene.add.graphics();
      drawStripes(graphics, inks);
      drawStreet(graphics, inks);
      drawControlCorner(scene.add.graphics().setDepth(8), inks);
    },

    // 正在进行的一天变暗，一块倾斜的黄板放在它的上面
    pause(scene, inks) {
      scene.add.rectangle(640, 360, 1280, 720, inks.black, 0.6);
      const board = scene.add.graphics();
      fillShape(board, inks.black, [[-20, 214], [1300, 150], [1300, 636], [-20, 688]]);
      fillShape(board, inks.yellow, [[-20, 230], [1300, 166], [1300, 620], [-20, 672]]);
      drawControlCorner(board, inks);
    },

    over(scene, inks) {
      const graphics = scene.add.graphics();
      drawStripes(graphics, inks);
      drawControlCorner(graphics, inks);
    },
  },
};
