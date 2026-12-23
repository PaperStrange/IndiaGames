// 简单的几何图形。写法的说明在 src/look.js。
// 玩家 1 矮而宽，玩家 2 高而窄，识别角色不依赖颜色。白天多出围裙的下摆与带子，夜晚多出面罩的两条尾巴。
const SIZE = 64;
const CENTRE = SIZE / 2;

function fillShape(context, ink, corners) {
  context.fillStyle = ink;
  context.beginPath();
  corners.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.closePath();
  context.fill();
}

function fillCircle(context, ink, x, y, radius) {
  context.fillStyle = ink;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

// 面罩：一条深色的带子，上面有两只眼睛
function drawMask(context, inks, y, halfWidth) {
  fillShape(context, inks.black, [[CENTRE - halfWidth, y - 5], [CENTRE + halfWidth, y - 5], [CENTRE + halfWidth, y + 5], [CENTRE - halfWidth, y + 5]]);
  for (const side of [-1, 1]) fillCircle(context, inks.cream, CENTRE + side * halfWidth * 0.45, y, 2.5);
}

const nothing = () => {};

export const plain = {
  id: 'plain',

  inks: {
    night: '#0d0f14',
    lawn: '#2f5d34',
    darkLawn: '#16231b',
    slate: '#262b3a',
    grey: '#cfd3de',
    cream: '#f4f1de',
    yellow: '#ffd166',
    paleYellow: '#fff3b0',
    green: '#8ac926',
    paleGreen: '#e3f9b8',
    blue: '#7bdff2',
    orange: '#ffb26b',
    violet: '#9b5de5',
    daySky: '#2b5c8a',
    duskSky: '#7a3b1e',
    dawnSky: '#5a3b6e',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    edge: 'night',
    sock: 'blue',
    cart: 'orange',
    fence: 'cream',
    stripLine: 'grey',
    keyPlate: 'cream',
    keyInk: 'night',
    spark: 'paleYellow',
    control: 'cream',
    flash: 'violet',
    skyDay: 'daySky',
    skyDusk: 'duskSky',
    skyNight: 'night',
    skyDawn: 'dawnSky',
  },

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    // 得分的数字会经过草地上的 1、2、3，所以它有底板
    gain: { ink: 'yellow', plate: 'night' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: { width: SIZE, height: SIZE, centre: { x: CENTRE, y: CENTRE } },

  players: [
    {
      day(context, inks) {
        fillCircle(context, inks.yellow, CENTRE, 24, 16);
        fillShape(context, inks.yellow, [[20, 28], [44, 28], [62, 56], [2, 56]]);
        fillShape(context, inks.cream, [[24, 34], [40, 34], [50, 52], [14, 52]]);
      },
      night(context, inks) {
        fillCircle(context, inks.yellow, CENTRE, 36, 20);
        fillShape(context, inks.yellow, [[48, 30], [63, 14], [63, 28]]);
        fillShape(context, inks.yellow, [[48, 32], [63, 32], [60, 44]]);
        drawMask(context, inks, 32, 17);
      },
    },
    {
      day(context, inks) {
        fillShape(context, inks.green, [[32, 0], [43, 20], [43, 63], [21, 63], [21, 20]]);
        fillShape(context, inks.green, [[12, 30], [52, 30], [52, 38], [12, 38]]);
        fillShape(context, inks.paleGreen, [[25, 32], [39, 32], [39, 58], [25, 58]]);
      },
      night(context, inks) {
        fillShape(context, inks.green, [[32, 0], [44, 63], [20, 63]]);
        fillShape(context, inks.green, [[28, 16], [8, 6], [8, 14]]);
        fillShape(context, inks.green, [[28, 18], [10, 20], [14, 30]]);
        drawMask(context, inks, 24, 6);
      },
    },
  ],

  // 标题与结算画面只有 ground 的颜色；一局里是白天或夜晚的草地；暂停画面盖住正在进行的一局
  grounds: {
    title: nothing,
    play(scene, inks) {
      const { width, height } = scene.scale;
      const lawn = scene.add.rectangle(width / 2, height / 2, width, height, inks.lawn);
      return ({ isDay }) => lawn.setFillStyle(isDay ? inks.lawn : inks.darkLawn);
    },
    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.75);
    },
    over: nothing,
  },
};
