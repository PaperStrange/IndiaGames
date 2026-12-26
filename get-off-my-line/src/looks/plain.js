// 这个游戏的 look：深色背景上的几何图形。写法的说明在 src/look.js。
// 两个玩家的颜色是红色与蓝色，轮廓是圆形与尖端朝上的三角形，识别玩家不依赖颜色。
const SIZE = 64;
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
    red: '#ff5a5f',
    paleRed: '#ffd9d6',
    blue: '#4da3ff',
    paleBlue: '#d8ecff',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    edge: 'night',
    line: 'grey',
    bumpOne: 'red',
    bumpTwo: 'blue',
    spark: 'paleYellow',
    control: 'cream',
    flash: 'yellow',
  },

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    gain: { ink: 'yellow', plate: 'night' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: { width: SIZE, height: SIZE, centre: { x: CENTRE, y: CENTRE } },

  // normal 平时；cooling 是动作键还没有作用的时候，里面是背景的颜色，只留下描边；
  // hop 是在空中的时候：核心更大，外面多一圈描边
  players: [
    {
      normal(context, inks) {
        fillCircle(context, inks.red, CENTRE);
        fillCircle(context, inks.paleRed, CENTRE * 0.45);
      },
      cooling(context, inks) {
        fillCircle(context, inks.night, CENTRE);
        strokeCircle(context, inks.red, 7);
      },
      hop(context, inks) {
        fillCircle(context, inks.red, CENTRE);
        fillCircle(context, inks.paleRed, CENTRE * 0.7);
        strokeCircle(context, inks.cream, 4);
      },
    },
    {
      normal(context, inks) {
        fillTriangle(context, inks.blue, 0);
        fillTriangle(context, inks.paleBlue, 20);
      },
      cooling(context, inks) {
        fillTriangle(context, inks.night, 0);
        strokeTriangle(context, inks.blue, 7, 5);
      },
      hop(context, inks) {
        fillTriangle(context, inks.blue, 0);
        fillTriangle(context, inks.paleBlue, 12);
        strokeTriangle(context, inks.cream, 4, 3);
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
