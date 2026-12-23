// 样例游戏的 look：深色背景上的几何图形。写法的说明在 src/look.js。
// 两个玩家的轮廓不同（圆形与尖端朝上的三角形），也与 mote 的菱形、shade 的方块不同，识别角色不依赖颜色。
const SIZE = 36;
const CENTRE = SIZE / 2;

function fillCircle(context, ink, radius) {
  context.fillStyle = ink;
  context.beginPath();
  context.arc(CENTRE, CENTRE, radius, 0, Math.PI * 2);
  context.fill();
}

function strokeCircle(context, ink, lineWidth) {
  context.strokeStyle = ink;
  context.lineWidth = lineWidth;
  context.beginPath();
  context.arc(CENTRE, CENTRE, CENTRE - lineWidth / 2, 0, Math.PI * 2);
  context.stroke();
}

// inset 是三角形的边向里缩进的距离
function traceTriangle(context, inset) {
  context.beginPath();
  context.moveTo(CENTRE, inset * 1.6);
  context.lineTo(SIZE - inset, SIZE - inset);
  context.lineTo(inset, SIZE - inset);
  context.closePath();
}

function fillTriangle(context, ink, inset) {
  context.fillStyle = ink;
  traceTriangle(context, inset);
  context.fill();
}

function strokeTriangle(context, ink, lineWidth, inset) {
  context.strokeStyle = ink;
  context.lineWidth = lineWidth;
  traceTriangle(context, inset);
  context.stroke();
}

const nothing = () => {};

export const plain = {
  id: 'plain',

  inks: {
    night: '#0d0f14',
    slate: '#262b3a',
    grey: '#9aa0b4',
    cream: '#f4f1de',
    yellow: '#ffd166',
    paleYellow: '#fff3b0',
    green: '#8ac926',
    paleGreen: '#e3f9b8',
    blue: '#7bdff2',
    violet: '#9b5de5',
    red: '#ef476f',
    paleRed: '#ff7d93',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    edge: 'night',
    mote: 'blue',
    shade: 'violet',
    shadeEye: 'night',
    spark: 'paleYellow',
    heart: 'red',
    control: 'cream',
    flash: 'red',
  },

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    gain: { ink: 'yellow', plate: 'night' },
    loss: { ink: 'paleRed', plate: 'night' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: { width: SIZE, height: SIZE, centre: { x: CENTRE, y: CENTRE } },

  // normal 平时；cooling 是 dash 还不能用的时候，里面是背景的颜色，只留下描边；
  // dash 在玩家要求减少动态效果时代替放大：尺寸不变，核心更大，外面多一圈描边
  players: [
    {
      normal(context, inks) {
        fillCircle(context, inks.yellow, CENTRE);
        fillCircle(context, inks.paleYellow, CENTRE * 0.45);
      },
      cooling(context, inks) {
        fillCircle(context, inks.night, CENTRE);
        strokeCircle(context, inks.yellow, 4);
      },
      dash(context, inks) {
        fillCircle(context, inks.yellow, CENTRE);
        fillCircle(context, inks.paleYellow, CENTRE * 0.75);
        strokeCircle(context, inks.cream, 3);
      },
    },
    {
      normal(context, inks) {
        fillTriangle(context, inks.green, 0);
        fillTriangle(context, inks.paleGreen, 11);
      },
      cooling(context, inks) {
        fillTriangle(context, inks.night, 0);
        strokeTriangle(context, inks.green, 4, 3);
      },
      dash(context, inks) {
        fillTriangle(context, inks.green, 0);
        fillTriangle(context, inks.paleGreen, 6);
        strokeTriangle(context, inks.cream, 3, 1.5);
      },
    },
  ],

  // 背景只有 ground 的颜色；暂停画面盖住正在进行的一局
  grounds: {
    title: nothing,
    play: () => nothing,
    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.6);
    },
    over: nothing,
  },
};
