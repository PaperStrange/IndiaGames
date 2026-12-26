// 平面的几何图形，深色背景。写法的说明在 src/look.js。
// 两顶帽子的轮廓不同：Red 是带圆球的宽帽子，Yellow 是高的尖帽子，识别玩家不依赖颜色。
const WIDTH = 48;
const HEIGHT = 48;
const CENTRE = WIDTH / 2;
const LINE_WIDTH = 4;

// 宽帽子：半圆的帽身、下面的帽边与上面的圆球。outer 是外面一圈的颜色，inner 是里面的颜色
function drawBobbleHat(context, outer, inner) {
  const drawLayer = (ink, inset) => {
    context.fillStyle = ink;
    context.beginPath();
    context.arc(CENTRE, 8, 8 - inset, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(CENTRE, 36, 22 - inset, Math.PI, 0);
    context.fill();
    context.fillRect(inset, 34 + inset, WIDTH - 2 * inset, 14 - 2 * inset);
  };
  drawLayer(outer, 0);
  drawLayer(inner, LINE_WIDTH);
}

// 尖帽子：高而且窄的三角形
function drawPointedHat(context, outer, inner) {
  const drawLayer = (ink, inset) => {
    context.fillStyle = ink;
    context.beginPath();
    context.moveTo(CENTRE, inset * 3);
    context.lineTo(CENTRE + 15 - inset * 1.4, HEIGHT - inset);
    context.lineTo(CENTRE - 15 + inset * 1.4, HEIGHT - inset);
    context.closePath();
    context.fill();
  };
  drawLayer(outer, 0);
  drawLayer(inner, LINE_WIDTH);
}

// 平时整顶帽子是玩家的颜色；动作键还不能用的时候只留下描边；吸满气的时候里面是最亮的颜色
const createHat = (drawHat, ink, brightInk) => ({
  normal: (context, inks) => drawHat(context, inks[ink], inks[ink]),
  cooling: (context, inks) => drawHat(context, inks[ink], inks.night),
  full: (context, inks) => drawHat(context, inks[ink], inks[brightInk]),
});

const nothing = () => {};

export const plain = {
  id: 'plain',

  inks: {
    night: '#0d0f14',
    slate: '#262b3a',
    grey: '#9aa0b4',
    cream: '#f4f1de',
    red: '#ff4d4d',
    yellow: '#ffd21f',
    white: '#ffffff',
    pink: '#ffc2c7',
    purple: '#9a4dff',
    green: '#3fae2a',
    paleGreen: '#b9f27c',
    blue: '#7bdff2',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    edge: 'night',
    face: 'pink',
    purple: 'purple',
    line: 'night',
    body: 'cream',
    germ: 'green',
    cloud: 'paleGreen',
    shield: 'white',
    spark: 'paleGreen',
    control: 'cream',
    flash: 'slate',
  },

  texts: {
    title: { ink: 'paleGreen' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    gain: { ink: 'blue', plate: 'night' },
    loss: { ink: 'paleGreen', plate: 'night' },
    chosen: { ink: 'night', plate: 'paleGreen' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: { width: WIDTH, height: HEIGHT, centre: { x: CENTRE, y: HEIGHT } },

  players: [createHat(drawBobbleHat, 'red', 'white'), createHat(drawPointedHat, 'yellow', 'white')],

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
