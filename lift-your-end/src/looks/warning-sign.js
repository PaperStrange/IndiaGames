// 警告路牌：蓝色地面，黑色车道，路牌上的人。写法的说明在 src/look.js。
// 玩家 1 是白色的人，戴头盔；玩家 2 是黑色的人，白色描边，背着手提箱。两个人的轮廓不同，识别角色不依赖颜色。
import { laneBounds } from '../rules.js';
import { TUNING } from '../tuning.js';

// 图形比人宽，倒下的人也放得下。人从头顶到脚底高 160
const FIGURE = { width: 200, height: 200, centre: { x: 100, y: 194 } };
const CENTRE_X = FIGURE.centre.x;
const EDGE_WIDTH = 5;

// 肢体是 [x1, y1, x2, y2, 宽度]，x 从人的中线算起，y 是画布上的位置
const TORSO = [0, 88, 0, 128, 32];
const LEGS = {
  stand: [[-8, 130, -11, 187, 14], [8, 130, 11, 187, 14]],
  walkOne: [[-6, 130, -26, 184, 14], [6, 130, 24, 187, 14]],
  walkTwo: [[-4, 130, -8, 187, 14], [4, 130, 12, 178, 14]],
  bent: [[-8, 130, -30, 156, 14], [-30, 156, -18, 187, 14], [8, 130, 30, 156, 14], [30, 156, 18, 187, 14]],
};
const ARMS = {
  carry: [[-17, 84, -26, 128, 11], [17, 84, 26, 128, 11]],
  up: [[-17, 86, -26, 12, 11], [17, 86, 26, 12, 11]],
  head: [[-17, 84, -36, 60, 11], [-36, 60, -16, 44, 11], [17, 84, 36, 60, 11], [36, 60, 16, 44, 11]],
  wide: [[-17, 84, -62, 70, 11], [17, 84, 62, 70, 11]],
  reach: [[-17, 84, -48, 120, 11], [17, 84, 58, 132, 11]],
};

// turn 是整个人绕脚底转过的角度，lift 是转过之后向上移动的距离
const POSES = {
  stand: { legs: 'stand', arms: 'carry' },
  walkOne: { legs: 'walkOne', arms: 'carry' },
  walkTwo: { legs: 'walkTwo', arms: 'carry' },
  liftStand: { legs: 'stand', arms: 'up' },
  liftWalkOne: { legs: 'walkOne', arms: 'up' },
  liftWalkTwo: { legs: 'walkTwo', arms: 'up' },
  // 被车碰到：躺在地上
  smashWorker: { legs: 'walkOne', arms: 'wide', turn: -Math.PI / 2, shiftX: 84, lift: 34 },
  // 玻璃太低：双手抱头
  smashLow: { legs: 'bent', arms: 'head' },
  // 车太高：向后仰，双手张开
  smashTall: { legs: 'walkOne', arms: 'wide', turn: -0.35 },
  // 一端滑落：向前扑，伸手去接
  smashSlide: { legs: 'bent', arms: 'reach', turn: 0.35 },
};

function drawPerson(context, poseName, { fill, edge, drawExtra }) {
  const { legs, arms, turn = 0, shiftX = 0, lift = 0 } = POSES[poseName];
  context.save();
  context.translate(CENTRE_X + shiftX, FIGURE.centre.y - lift);
  context.rotate(turn);
  context.translate(0, -FIGURE.centre.y);
  context.lineCap = 'round';
  // 先画大一圈的描边，再画人，所以肢体连接的地方没有线
  for (const [ink, growth] of [[edge, EDGE_WIDTH], [fill, 0]]) {
    context.strokeStyle = ink;
    context.fillStyle = ink;
    drawExtra(context, growth);
    for (const [x1, y1, x2, y2, width] of [...LEGS[legs], TORSO, ...ARMS[arms]]) {
      context.lineWidth = width + growth * 2;
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    }
    context.beginPath();
    context.arc(0, 53, 15 + growth, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

// 头盔：头上的半圆与帽檐
function addHelmet(context, growth) {
  context.beginPath();
  context.arc(0, 52, 17 + growth, Math.PI, 0);
  context.fill();
  context.fillRect(-24 - growth, 48 - growth, 48 + growth * 2, 7 + growth * 2);
}

function addSuitcase(context, growth) {
  context.fillRect(-46 - growth, 86 - growth, 30 + growth * 2, 40 + growth * 2);
  context.fillRect(-37 - growth, 79 - growth, 12 + growth * 2, 8 + growth * 2);
}

const nothing = () => {};

// 街道：岸与安全岛是地面的蓝色，车道是黑色，两边各有一条白线
function drawStreet(scene, inks) {
  const { width, height } = TUNING.view;
  const ground = scene.add.rectangle(width / 2, height / 2, width, height, inks.blue);
  TUNING.street.laneHeadings.forEach((heading, index) => {
    const { left, right, center } = laneBounds(index, TUNING);
    scene.add.rectangle(center, height / 2, right - left, height, inks.black);
    for (const x of [left, right]) scene.add.rectangle(x, height / 2, 4, height, inks.white);
  });
  const signalInks = { smash: inks.red, delivered: inks.green };
  return ({ signal }) => ground.setFillStyle(signal === null ? inks.blue : signalInks[signal]);
}

export const warningSign = {
  id: 'warning-sign',

  inks: {
    blue: '#0b4fb3',
    white: '#ffffff',
    black: '#0b0f14',
    red: '#c4122f',
    green: '#0b7a43',
  },

  roles: {
    ground: 'blue',
    street: 'black',
    edge: 'black',
    vehicle: 'white',
    vehicleMark: 'black',
    danger: 'red',
    safe: 'green',
    glass: 'white',
    spark: 'white',
    control: 'white',
  },

  texts: {
    title: { ink: 'white', fontStyle: 'bold' },
    main: { ink: 'white' },
    quiet: { ink: 'white' },
    gain: { ink: 'white', plate: 'green', fontStyle: 'bold' },
    loss: { ink: 'white', plate: 'red', fontStyle: 'bold' },
    chosen: { ink: 'black', plate: 'white', fontStyle: 'bold' },
    other: { ink: 'white', plate: 'black' },
  },

  figure: FIGURE,

  players: [
    (context, inks, pose) => drawPerson(context, pose, { fill: inks.white, edge: inks.black, drawExtra: addHelmet }),
    (context, inks, pose) => drawPerson(context, pose, { fill: inks.black, edge: inks.white, drawExtra: addSuitcase }),
  ],

  grounds: {
    title: nothing,
    play: drawStreet,
    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.8);
    },
    over: nothing,
  },
};
