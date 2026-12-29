// 三种动物的外形，画在 2D canvas 上。玩家、pad 与标记都从这里得到外形，颜色由调用的地方决定。
// 每种动物有两个 pose：'face' 是正面的头，'side' 是从侧面看到的全身，头朝左。两个玩家各用一个，所以不看颜色也分得开。
// 坐标的原点是动物的中心，单位是 world 像素，scale 为 1 的时候整个图形在离中心 50 像素以内。

function addCircle(context, x, y, radius) {
  context.moveTo(x + radius, y);
  context.arc(x, y, radius, 0, Math.PI * 2);
}

function addEllipse(context, x, y, radiusX, radiusY) {
  context.moveTo(x + radiusX, y);
  context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
}

// 顶点按顺时针排列，与 arc 的方向相同，重叠的部分因此不会被挖空
function addPolygon(context, corners) {
  corners.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.closePath();
}

// trace 画出外形的 path；eyes 是眼睛的位置；details 是外形里面的线，每一项是 ellipse 的一段弧 [x, y, radiusX, radiusY, start, end]
const ANIMAL_SHAPES = {
  face: {
    // 两只很大的圆耳朵，尖尖的脸
    mouse: {
      trace(context) {
        addCircle(context, -27, -23, 22);
        addCircle(context, 27, -23, 22);
        addPolygon(context, [[-22, -10], [22, -10], [19, 14], [0, 48], [-19, 14]]);
      },
      eyes: [[-9, 6], [9, 6]],
      details: [[-27, -23, 11, 11, 0, Math.PI * 2], [27, -23, 11, 11, 0, Math.PI * 2]],
    },
    // 尖耳朵，扁圆的脸，右边竖着一条长尾巴
    cat: {
      trace(context) {
        addEllipse(context, -15, 15, 26, 22);
        addPolygon(context, [[-40, 10], [-39, -36], [-18, -5]]);
        addPolygon(context, [[-12, -5], [9, -36], [10, 10]]);
        addPolygon(context, [[6, 31], [34, 28], [37, -46], [47, -46], [46, 36], [34, 43], [6, 40]]);
      },
      eyes: [[-24, 13], [-6, 13]],
      details: [],
    },
    // 宽大的耳朵，长鼻子向下垂，末端向右弯
    elephant: {
      trace(context) {
        addEllipse(context, -32, -13, 17, 29);
        addEllipse(context, 32, -13, 17, 29);
        addCircle(context, 0, -18, 24);
        addPolygon(context, [[-12, -4], [12, -4], [9, 33], [27, 33], [27, 47], [-7, 47]]);
      },
      eyes: [[-9, -15], [9, -15]],
      details: [[-33, -13, 14, 27, -1.1, 1.1], [33, -13, 14, 27, Math.PI - 1.1, Math.PI + 1.1]],
    },
  },
  side: {
    // 低矮的身体，一只大圆耳朵，尖鼻子，贴着地面的细尾巴
    mouse: {
      trace(context) {
        addEllipse(context, 4, 17, 28, 20);
        addPolygon(context, [[-49, 24], [-18, -2], [-6, 34]]);
        addCircle(context, -7, -11, 20);
        addPolygon(context, [[26, 24], [50, 0], [50, 10], [30, 36]]);
      },
      eyes: [[-25, 14]],
      details: [[-7, -11, 10, 10, 0, Math.PI * 2]],
    },
    // 低头走的瘦长身体，两只尖耳朵，两条分开的细腿，向后伸出再翘起的长尾巴
    cat: {
      trace(context) {
        addEllipse(context, 2, 13, 27, 10);
        addCircle(context, -30, 14, 13);
        addPolygon(context, [[-43, 10], [-44, -12], [-30, 2]]);
        addPolygon(context, [[-30, 2], [-17, -12], [-18, 11]]);
        addPolygon(context, [[-20, 18], [-12, 18], [-20, 47], [-28, 47]]);
        addPolygon(context, [[18, 18], [26, 18], [36, 47], [28, 47]]);
        addPolygon(context, [[17, 8], [21, -22], [14, -46], [23, -48], [31, -22], [29, 14]]);
      },
      eyes: [[-34, 13]],
      details: [],
    },
    // 长腿上的身体，向上扬起的长鼻子，身体上一只大耳朵的线
    elephant: {
      trace(context) {
        addEllipse(context, 14, 2, 30, 21);
        addCircle(context, -17, -6, 19);
        addPolygon(context, [[-32, -12], [-40, -22], [-40, -47], [-22, -47], [-22, -38], [-30, -38], [-30, -28], [-22, -16]]);
        addPolygon(context, [[-15, 8], [-4, 8], [-7, 46], [-18, 46]]);
        addPolygon(context, [[30, 8], [41, 8], [45, 46], [34, 46]]);
      },
      eyes: [[-23, -10]],
      details: [[-4, -3, 13, 17, -1.9, 2.4]],
    },
  },
};

const EYE_RADIUS = 5;
const EYE_RIM = 4;
const DETAIL_WIDTH = 4;
// 条纹向右上方倾斜。每 STRIPE_PERIOD 像素里有 STRIPE_WIDTH 像素是条纹
const STRIPE_PERIOD = 18;
const STRIPE_WIDTH = 8;

function drawStripes(context, ink) {
  context.strokeStyle = ink;
  context.lineWidth = STRIPE_WIDTH * Math.SQRT1_2;
  context.beginPath();
  for (let offset = -96; offset <= 96; offset += STRIPE_PERIOD) {
    context.moveTo(offset - 48, 48);
    context.lineTo(offset + 48, -48);
  }
  context.stroke();
}

// 在 (x, y) 画出一只动物。layers 从外到内排列，每一层是 { ink, growth }：growth 是这一层向外扩大的宽度。
// stripeInk 在最里面一层上画斜条纹；eyeInk 省略时没有眼睛与里面的线；eyeRimInk 是眼睛四周的一圈，省略时没有
export function drawAnimal(context, animal, { x, y, scale = 1, pose = 'face', layers, stripeInk, eyeInk, eyeRimInk }) {
  const { trace, eyes, details } = ANIMAL_SHAPES[pose][animal];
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
  if (stripeInk !== undefined) {
    context.save();
    context.beginPath();
    trace(context);
    context.clip();
    drawStripes(context, stripeInk);
    context.restore();
  }
  if (eyeInk !== undefined) {
    context.strokeStyle = eyeInk;
    context.lineWidth = DETAIL_WIDTH;
    for (const arc of details) {
      context.beginPath();
      context.ellipse(arc[0], arc[1], arc[2], arc[3], 0, arc[4], arc[5]);
      context.stroke();
    }
    const fillEyes = (ink, radius) => {
      context.fillStyle = ink;
      context.beginPath();
      for (const [eyeX, eyeY] of eyes) addCircle(context, eyeX, eyeY, radius);
      context.fill();
    };
    if (eyeRimInk !== undefined) fillEyes(eyeRimInk, EYE_RADIUS + EYE_RIM);
    fillEyes(eyeInk, EYE_RADIUS);
  }
  context.restore();
}
