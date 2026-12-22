// 一种平涂的底色说出价格的范围，上面是一个黑色的大 potato。写法的说明在 src/look.js。
// 黑色的字直接写在底色上，奶油色的字写在黑色的图形或者黑色的底板上；还没有按下的按钮是一块奶油色的底板，写着黑色的字。
// 底色随价格一级比一级深，所以分辨不出颜色的人也看得到变化；价格的数字与 potato 的大小说出同一件事。
// 两只手一正一反：玩家 1 是奶油色、手指圆的手，外面一圈黑边；玩家 2 是黑色、手指尖的手，外面一圈奶油色的边。
const SIZE = 140;
const EDGE_WIDTH = 9;

// 玩家 1 的手由圆头的粗线组成，每条线是 [x1, y1, x2, y2, 线宽]，手指朝右
const ROUND_HANDS = {
  open: [
    [46, 80, 54, 80, 66],
    [50, 66, 48, 26, 22],
    [58, 70, 92, 34, 22],
    [58, 80, 116, 66, 22],
    [58, 92, 108, 104, 22],
  ],
  holding: [
    [46, 72, 56, 72, 74],
    [56, 52, 88, 22, 24],
    [60, 62, 110, 54, 24],
    [60, 84, 116, 86, 24],
    [56, 100, 98, 117, 24],
  ],
  pressing: [
    [50, 74, 66, 74, 72],
    [56, 52, 82, 42, 24],
    [66, 66, 98, 64, 24],
    [66, 88, 96, 90, 24],
  ],
};

// 玩家 2 的手是一个尖角的多边形，从侧面看过去：上面是手指，下面是拇指，都朝左，手腕在右边
const POINTED_HANDS = {
  open: [[128, 54], [98, 42], [56, 24], [10, 22], [44, 44], [84, 70], [46, 94], [16, 124], [62, 112], [98, 94], [128, 88]],
  holding: [[128, 58], [98, 50], [54, 42], [10, 52], [52, 62], [84, 73], [52, 84], [12, 96], [54, 103], [98, 94], [128, 87]],
  pressing: [[124, 57], [92, 50], [22, 72], [92, 94], [124, 87]],
};

function drawRoundHand(context, inks, strokes) {
  context.lineCap = 'round';
  for (const [ink, extraWidth] of [[inks.black, EDGE_WIDTH * 2], [inks.cream, 0]]) {
    context.strokeStyle = ink;
    for (const [x1, y1, x2, y2, width] of strokes) {
      context.lineWidth = width + extraWidth;
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    }
  }
}

function drawPointedHand(context, inks, corners) {
  context.beginPath();
  for (const [x, y] of corners) context.lineTo(x, y);
  context.closePath();
  context.lineJoin = 'round';
  context.strokeStyle = inks.cream;
  context.lineWidth = EDGE_WIDTH * 2;
  context.stroke();
  context.fillStyle = inks.black;
  context.fill();
}

const drawEach = (draw, shapes) =>
  Object.fromEntries(Object.entries(shapes).map(([state, shape]) => [state, (context, inks) => draw(context, inks, shape)]));

const GROUND_INKS = { cheap: 'green', dear: 'amber', absurd: 'red' };

function addFlatGround(scene, color, alpha = 1) {
  const { width, height } = scene.scale;
  return scene.add.rectangle(width / 2, height / 2, width, height, color, alpha);
}

// 大标题后面的 potato。标题的字是奶油色，所以它要盖住标题最宽的那一种语言
function addHeadlinePotato(scene, y, width, height) {
  scene.add.image(scene.scale.width / 2, y, 'potato').setDisplaySize(width, height);
}

export const priceGround = {
  id: 'price-ground',

  inks: {
    black: '#000000',
    cream: '#fff4d6',
    green: '#8fe35a',
    amber: '#ffa600',
    red: '#f5402f',
    gold: '#ffe14d',
  },

  roles: {
    ground: 'black',
    potato: 'black',
    coin: 'gold',
    key: 'cream',
    control: 'black',
    playControl: 'black',
    flash: 'cream',
  },

  texts: {
    title: { ink: 'cream' },
    main: { ink: 'cream', plate: 'black' },
    quiet: { ink: 'black' },
    gain: { ink: 'cream', plate: 'black', fontStyle: 'bold' },
    loss: { ink: 'cream' },
    price: { ink: 'cream', fontStyle: 'bold' },
    hud: { ink: 'black', fontStyle: 'bold' },
    chosen: { ink: 'cream', plate: 'black' },
    other: { ink: 'black', plate: 'cream' },
  },

  figure: { width: SIZE, height: SIZE },

  // open 手指张开；holding 手指并在一起，指尖搭在 potato 上；pressing 收成拳头，整只手缩小
  players: [drawEach(drawRoundHand, ROUND_HANDS), drawEach(drawPointedHand, POINTED_HANDS)],

  // 标题是一局开始时的绿色，结算画面是 coin 一样的琥珀色。
  // 暂停画面盖住一局，透出一点这一局的底色，其余是奶油色
  grounds: {
    title(scene, inks) {
      addFlatGround(scene, inks.green);
      addHeadlinePotato(scene, 134, 1160, 244);
    },
    play(scene, inks) {
      const ground = addFlatGround(scene, inks[GROUND_INKS.cheap]);
      return ({ heat }) => ground.setFillStyle(inks[GROUND_INKS[heat]]);
    },
    pause(scene, inks) {
      addFlatGround(scene, inks.cream, 0.86);
      addHeadlinePotato(scene, 288, 760, 240);
    },
    over(scene, inks) {
      addFlatGround(scene, inks.amber);
      addHeadlinePotato(scene, 147, 1200, 176);
    },
  },
};
