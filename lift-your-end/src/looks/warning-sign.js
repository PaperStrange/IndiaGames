// 警告路牌：蓝色地面，黑色车道，路牌上的人。写法的说明在 src/look.js，人的姿势在 src/sign-figures.js。
// 玩家 1 是白色的人，戴安全帽；玩家 2 是黑色的人，白色描边，背着箱子。两个人的轮廓不同，识别角色不依赖颜色。
// 街上的状态也不依赖颜色：打碎时地面是红色，两边的岸上是一个带斜杠的圆；送到时是绿色与一个带对号的方形。
// 文字写在黑色或白色的底板上，像路牌下面的说明牌：地面换成红色与绿色的时候，它们的对比度不变。
import { laneBounds } from '../rules.js';
import { canvasPainter, graphicsPainter, layOutFigure, paintParts, POSES } from '../sign-figures.js';
import { TUNING } from '../tuning.js';

// 图形比人宽，倒下的人也放得下
const FIGURE = { width: 220, height: 194, centre: { x: 110, y: 186 } };

// 抬着玻璃的姿势只画身体：手臂从肩膀一直伸到玻璃，由 art.js 的 drawArms 每一步画出
const CARRYING_BODIES = {
  stand: 'stand',
  walkOne: 'walkOne',
  walkTwo: 'walkTwo',
  liftStand: 'lifted',
  liftWalkOne: 'walkOne',
  liftWalkTwo: 'walkTwo',
  pull: 'pull',
  tow: 'tow',
};

// mark 是一行文字前面的小人，它与打碎的姿势一样有自己的手臂
function drawPlayer(player) {
  return (context, inks, name) => {
    const isCarrying = Object.hasOwn(CARRYING_BODIES, name);
    const pose = isCarrying ? POSES[CARRYING_BODIES[name]] : POSES[name === 'mark' ? 'stand' : name];
    const parts = layOutFigure(player, pose, 1).parts.filter(({ layer }) => !isCarrying || layer !== 'arm');
    paintParts(canvasPainter(context, inks), player, parts, FIGURE.centre.x, FIGURE.centre.y);
  };
}

// 街道：岸与安全岛是地面的蓝色，车道是黑色，两边各有一条白线
const SIGNAL_RADIUS = 104;
const SIGNAL_LINE_WIDTH = 24;
const SIGNAL_Y = 440;

function drawStreet(scene, inks) {
  const { width, height } = TUNING.view;
  const { bankWidth } = TUNING.street;
  const ground = scene.add.rectangle(width / 2, height / 2, width, height, inks.blue);
  const bankCentres = [bankWidth / 2, width - bankWidth / 2];
  const barredCircles = scene.add.graphics().setVisible(false).lineStyle(SIGNAL_LINE_WIDTH, inks.black);
  const checkedSquares = scene.add.graphics().setVisible(false).lineStyle(SIGNAL_LINE_WIDTH, inks.black);
  const reach = SIGNAL_RADIUS * Math.SQRT1_2;
  for (const x of bankCentres) {
    barredCircles.strokeCircle(x, SIGNAL_Y, SIGNAL_RADIUS).lineBetween(x - reach, SIGNAL_Y - reach, x + reach, SIGNAL_Y + reach);
    checkedSquares.strokeRect(x - SIGNAL_RADIUS, SIGNAL_Y - SIGNAL_RADIUS, SIGNAL_RADIUS * 2, SIGNAL_RADIUS * 2);
    checkedSquares.strokePoints([{ x: x - 54, y: SIGNAL_Y + 4 }, { x: x - 14, y: SIGNAL_Y + 46 }, { x: x + 58, y: SIGNAL_Y - 44 }]);
  }
  TUNING.street.laneHeadings.forEach((heading, index) => {
    const { left, right, center } = laneBounds(index, TUNING);
    scene.add.rectangle(center, height / 2, right - left, height, inks.black);
    for (const x of [left, right]) scene.add.rectangle(x, height / 2, 4, height, inks.white);
  });
  const signalInks = { smash: inks.red, delivered: inks.green };
  return ({ signal }) => {
    ground.setFillStyle(signal === null ? inks.blue : signalInks[signal]);
    barredCircles.setVisible(signal === 'smash');
    checkedSquares.setVisible(signal === 'delivered');
  };
}

// 结算画面两边各有一块路牌，上面的人比路牌高：赢的时候是绿色的方形与欢呼的人，输的时候是带斜杠的红圈与坐在地上的人
const RESULT_SIGNS = { y: 400, radius: 118, x: [165, 1115] };

function drawResultSigns(scene, inks, { won }) {
  const graphics = scene.add.graphics();
  const { y, radius } = RESULT_SIGNS;
  RESULT_SIGNS.x.forEach((x, player) => {
    if (won) {
      graphics.fillStyle(inks.white).fillRoundedRect(x - radius, y - radius, radius * 2, radius * 2, 22);
      graphics.fillStyle(inks.green).fillRoundedRect(x - radius + 8, y - radius + 8, radius * 2 - 16, radius * 2 - 16, 16);
    } else {
      const reach = (radius - 16) * Math.SQRT1_2;
      graphics.fillStyle(inks.white).fillCircle(x, y, radius);
      graphics.fillStyle(inks.black).fillCircle(x, y, radius - 6);
      graphics.lineStyle(20, inks.red).strokeCircle(x, y, radius - 16).lineBetween(x - reach, y - reach, x + reach, y + reach);
    }
    const { parts } = layOutFigure(player, POSES[won ? 'cheer' : 'smashLow'], player === 0 ? 1 : -1);
    paintParts(graphicsPainter(graphics, inks), player, parts, x, y + (won ? 86 : 70));
  });
}

// 标题画面上试搬的场地：一块黑色的路牌，人与玻璃伸到它的边框外面
const PRACTICE_SIGN = { x: 318, y: 292, width: 644, height: 340, corner: 30 };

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
    // 普通的粗细：HUD 里的目标文字因此放得下，在手机上仍然大于 14 CSS 像素
    main: { ink: 'white', plate: 'black' },
    quiet: { ink: 'white', plate: 'black' },
    gain: { ink: 'white', plate: 'black', fontStyle: 'bold' },
    loss: { ink: 'black', plate: 'white', fontStyle: 'bold' },
    chosen: { ink: 'black', plate: 'white', fontStyle: 'bold' },
    other: { ink: 'white', plate: 'black', fontStyle: 'bold' },
  },

  figure: FIGURE,

  players: [drawPlayer(0), drawPlayer(1)],

  grounds: {
    title(scene, inks) {
      const { x, y, width, height, corner } = PRACTICE_SIGN;
      const graphics = scene.add.graphics();
      graphics.fillStyle(inks.white).fillRoundedRect(x, y, width, height, corner);
      graphics.fillStyle(inks.black).fillRoundedRect(x + 8, y + 8, width - 16, height - 16, corner - 8);
    },

    play: drawStreet,

    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.86);
    },

    // situation 是结算画面收到的 result
    over(scene, inks, situation) {
      if (situation !== undefined) drawResultSigns(scene, inks, situation);
    },
  },
};
