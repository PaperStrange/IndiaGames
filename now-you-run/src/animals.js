// 三种动物的外形，画在 2D canvas 上。玩家、pad 与标记都从这里得到同样的外形，颜色由调用的地方决定。
// 坐标的原点是动物的中心，单位是 world 像素，scale 为 1 的时候整个图形在离中心 48 像素以内。

function addCircle(context, x, y, radius) {
  context.moveTo(x + radius, y);
  context.arc(x, y, radius, 0, Math.PI * 2);
}

function addEllipse(context, x, y, radiusX, radiusY) {
  context.moveTo(x + radiusX, y);
  context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
}

function addPolygon(context, corners) {
  corners.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.closePath();
}

// 每种动物：trace 画出外形的 path，eyes 是两只眼睛的位置
const ANIMAL_SHAPES = {
  // 两只很大的圆耳朵，尖尖的鼻子
  mouse: {
    trace(context) {
      addCircle(context, -26, -22, 21);
      addCircle(context, 26, -22, 21);
      addPolygon(context, [[-22, -8], [22, -8], [20, 14], [0, 46], [-20, 14]]);
    },
    eyes: [[-9, 6], [9, 6]],
  },
  // 尖耳朵，扁圆的脸，右边竖着一条长尾巴
  cat: {
    trace(context) {
      addEllipse(context, -10, 20, 30, 24);
      addPolygon(context, [[-40, 14], [-38, -24], [-14, 0]]);
      addPolygon(context, [[20, 14], [18, -24], [-6, 0]]);
      addPolygon(context, [[10, 44], [10, 32], [30, 26], [32, -40], [44, -46], [44, 34], [30, 44]]);
    },
    eyes: [[-21, 18], [1, 18]],
  },
  // 宽大的耳朵，长鼻子向下垂，末端向右弯
  elephant: {
    trace(context) {
      addEllipse(context, -30, -14, 18, 27);
      addEllipse(context, 30, -14, 18, 27);
      addCircle(context, 0, -16, 26);
      addPolygon(context, [[-12, -4], [12, -4], [10, 32], [26, 32], [26, 46], [-6, 46]]);
    },
    eyes: [[-11, -14], [11, -14]],
  },
};

const EYE_RADIUS = 5;

// 在 (x, y) 画出一只动物。layers 从外到内排列，每一层是 { ink, growth }：growth 是这一层向外扩大的宽度。eyeInk 省略时没有眼睛
export function drawAnimal(context, animal, { x, y, scale = 1, layers, eyeInk }) {
  const { trace, eyes } = ANIMAL_SHAPES[animal];
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.lineJoin = 'round';
  for (const { ink, growth } of layers) {
    context.fillStyle = ink;
    context.strokeStyle = ink;
    context.beginPath();
    trace(context);
    context.fill();
    if (growth > 0) {
      context.lineWidth = growth * 2;
      context.stroke();
    }
  }
  if (eyeInk !== undefined) {
    context.fillStyle = eyeInk;
    context.beginPath();
    for (const [eyeX, eyeY] of eyes) addCircle(context, eyeX, eyeY, EYE_RADIUS);
    context.fill();
  }
  context.restore();
}
