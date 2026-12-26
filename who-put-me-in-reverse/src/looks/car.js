// 全部 look 共用的两辆车，从上面看，车头朝右。颜色由 look 给出。
// 玩家 1 的车 Red 是圆形的甲壳，玩家 2 的车 Blue 是窄长的车身加上前后两块宽板，外形不同，识别玩家不依赖颜色。
// 车头的一端有两盏车灯，鸭子坐在车顶的深色长板上（见 src/field.js）。
export const CAR_FIGURE = { width: 72, height: 48, centre: { x: 36, y: 24 } };

const { x: CENTRE_X, y: CENTRE_Y } = CAR_FIGURE.centre;
const OUTLINE_WIDTH = 4;

// 圆形甲壳的外形，inset 是边向里缩进的距离
function traceShell(context, inset) {
  context.beginPath();
  context.ellipse(CENTRE_X, CENTRE_Y, 32 - inset, 23 - inset, 0, 0, Math.PI * 2);
}

// 窄长的车身：x 从 -34 到 34，车头是尖的；后面与前面各有一块横着的宽板
function traceRacer(context, inset) {
  context.beginPath();
  context.rect(CENTRE_X - 34 + inset, CENTRE_Y - 23 + inset, 12 - inset * 2, 46 - inset * 2);
  context.rect(CENTRE_X + 13 + inset, CENTRE_Y - 21 + inset, 10 - inset * 2, 42 - inset * 2);
  context.moveTo(CENTRE_X - 28 + inset, CENTRE_Y - 11 + inset);
  context.lineTo(CENTRE_X + 22, CENTRE_Y - 11 + inset);
  context.lineTo(CENTRE_X + 35 - inset, CENTRE_Y - 5 + inset / 2);
  context.lineTo(CENTRE_X + 35 - inset, CENTRE_Y + 5 - inset / 2);
  context.lineTo(CENTRE_X + 22, CENTRE_Y + 11 - inset);
  context.lineTo(CENTRE_X - 28 + inset, CENTRE_Y + 11 - inset);
  context.closePath();
}

const SHAPES = [
  { trace: traceShell, lampX: 22, lampGap: 9 },
  { trace: traceRacer, lampX: 29, lampGap: 4 },
];
const ROOF = { left: -24, width: 40, height: 14 };

function drawCar(context, { trace, lampX, lampGap }, { outline, body, roof, lamp }) {
  context.fillStyle = outline;
  trace(context, 0);
  context.fill();
  context.fillStyle = body;
  trace(context, OUTLINE_WIDTH);
  context.fill();
  context.fillStyle = roof;
  context.fillRect(CENTRE_X + ROOF.left, CENTRE_Y - ROOF.height / 2, ROOF.width, ROOF.height);
  context.fillStyle = lamp;
  for (const side of [-1, 1]) {
    context.beginPath();
    context.arc(CENTRE_X + lampX, CENTRE_Y + side * lampGap, 4, 0, Math.PI * 2);
    context.fill();
  }
}

// 玩家 index 的车。paint、dark 与 lamp 是 look 的 ink 的名称：车身、车顶、车灯。
// normal 是平时的样子；cooling 是动作键还不能用的时候，车身里面是深色，只留下描边
export function createCar(index, { paint, dark, lamp }) {
  const draw = (body) => (context, inks) =>
    drawCar(context, SHAPES[index], { outline: inks[paint], body: inks[body], roof: inks[dark], lamp: inks[lamp] });
  return { normal: draw(paint), cooling: draw(dark) };
}
