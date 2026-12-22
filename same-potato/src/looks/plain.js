// 只用几何图形的 look：一种颜色的底色跟随价格，上面是黑色的 potato。写法的说明在 src/look.js。
// 两个玩家的手轮廓不同（圆形与尖端朝向对方的三角形），识别玩家不依赖颜色。
// 手的四周有一圈深色的边，它在绿色、琥珀色与红色的底色上都看得清；手的颜色在黑色的 potato 旁边看得清。
const SIZE = 140;
const CENTRE = SIZE / 2;
const EDGE_WIDTH = 14;

function drawCircle(context, inks, radius) {
  context.beginPath();
  context.arc(CENTRE, CENTRE, radius - EDGE_WIDTH / 2, 0, Math.PI * 2);
  context.fillStyle = inks.yellow;
  context.fill();
  context.strokeStyle = inks.night;
  context.lineWidth = EDGE_WIDTH;
  context.stroke();
}

// inset 是三角形的边向里缩进的距离
function drawTriangle(context, inks, inset) {
  const edge = inset + EDGE_WIDTH / 2;
  context.beginPath();
  context.moveTo(edge * 1.6, CENTRE);
  context.lineTo(SIZE - edge, edge);
  context.lineTo(SIZE - edge, SIZE - edge);
  context.closePath();
  context.lineJoin = 'round';
  context.fillStyle = inks.cream;
  context.fill();
  context.strokeStyle = inks.night;
  context.lineWidth = EDGE_WIDTH;
  context.stroke();
}

function drawGrip(context, inks, x, radius) {
  context.beginPath();
  context.arc(x, CENTRE, radius, 0, Math.PI * 2);
  context.fillStyle = inks.night;
  context.fill();
}

const GROUND_INKS = { cheap: 'green', dear: 'amber', absurd: 'red' };

const nothing = () => {};

export const plain = {
  id: 'plain',

  inks: {
    night: '#0d0f14',
    slate: '#262b3a',
    grey: '#9aa0b4',
    cream: '#f4f1de',
    yellow: '#ffd166',
    green: '#8ac926',
    amber: '#ffa62b',
    red: '#ef476f',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    potato: 'black',
    coin: 'yellow',
    key: 'cream',
    control: 'cream',
    playControl: 'night',
    flash: 'cream',
  },

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    gain: { ink: 'yellow' },
    loss: { ink: 'red' },
    price: { ink: 'cream', fontStyle: 'bold' },
    hud: { ink: 'night', fontStyle: 'bold' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: { width: SIZE, height: SIZE },

  // open 空着的手；holding 拿着 potato，中间有一个深色的圆；pressing 刚按下键，整只手缩小
  players: [
    {
      open: (context, inks) => drawCircle(context, inks, CENTRE),
      holding(context, inks) {
        drawCircle(context, inks, CENTRE);
        drawGrip(context, inks, CENTRE, 24);
      },
      pressing: (context, inks) => drawCircle(context, inks, CENTRE - 14),
    },
    {
      open: (context, inks) => drawTriangle(context, inks, 0),
      holding(context, inks) {
        drawTriangle(context, inks, 0);
        drawGrip(context, inks, SIZE * 0.66, 20);
      },
      pressing: (context, inks) => drawTriangle(context, inks, 12),
    },
  ],

  // 一局的背景是一种颜色，跟随价格的范围；暂停画面盖住正在进行的一局，只留下它的影子
  grounds: {
    title: nothing,
    play(scene, inks) {
      const { width, height } = scene.scale;
      const ground = scene.add.rectangle(width / 2, height / 2, width, height, inks[GROUND_INKS.cheap]);
      return ({ heat }) => ground.setFillStyle(inks[GROUND_INKS[heat]]);
    },
    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.88);
    },
    over: nothing,
  },
};
