// 猫、管家、瓷器与碎片的外形，画在 2D canvas 上。颜色由调用的地方决定，每个函数的 inks 是 '#rrggbb' 的颜色。
// 坐标的原点：猫与管家是两脚之间的地面，瓷器是底部的中央。单位是 world 像素，向上是负的 y。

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

// 先画宽度是 growth 的描边，再填满外形
function paint(context, trace, fill, outline, growth) {
  context.beginPath();
  trace(context);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  if (growth > 0) {
    context.strokeStyle = outline;
    context.lineWidth = growth * 2;
    context.stroke();
  }
  context.fillStyle = fill;
  context.fill();
}

const strokeLine = (context, ink, width, trace) => {
  context.beginPath();
  trace(context);
  context.strokeStyle = ink;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke();
};

// 走路的一步：phase 从 0 到 1 是一个来回，返回这只脚离它的中间位置多远（x）与抬起多高（lift）。
// 前一半脚踩在地上，身体向前多少，脚就向后多少，所以脚在地面上不滑动；后一半脚抬起来，回到前面。
// 一个来回里身体前进 4 * swing
const stepOf = (phase, swing, height) => {
  const place = phase % 1;
  if (place < 0.5) return { x: swing * (1 - 4 * place), lift: 0 };
  const share = (place - 0.5) * 2;
  return { x: swing * (2 * share - 1), lift: height * Math.sin(Math.PI * share) };
};
// 一个来回画成这么多张图
export const WALK_FRAMES = 8;

// ---- 猫 ----

export const CAT_SIZE = { width: 180, height: 186, foot: { x: 72, y: 176 } };
const CAT_OUTLINE = 6;
// 猫朝管家的方向看：左、正前方、右
export const GAZES = { left: -1, ahead: 0, right: 1 };
// 头的中心与半径，坐标从脚算起。坐着与走路的时候头一样高，嘴因此总在架子上的瓷器的上方
const CAT_HEAD = { y: -108, radiusX: 56, radiusY: 42 };
export const CAT_WALK_HEAD_X = 30;

function traceCatHead(path, headX) {
  addEllipse(path, headX, CAT_HEAD.y, CAT_HEAD.radiusX, CAT_HEAD.radiusY);
  addPolygon(path, [[headX - 54, -110], [headX - 50, -166], [headX - 12, -144]]);
  addPolygon(path, [[headX + 12, -144], [headX + 50, -166], [headX + 54, -110]]);
}

// inks 是 { body, outline, eye, mark, ear }。turn 是脸转向哪一侧：-1、0 或 1。mood 是 'calm'、'glad'（赢了）或 'sulk'（输了）。
// 眼睛是脸上最亮、最大的部分，嘴与胡须用 mark 的颜色
function drawCatFace(context, inks, headX, turn, mood = 'calm') {
  const faceX = headX + turn * 5;
  for (const side of [-1, 1]) {
    paint(context, (path) => addPolygon(path, side < 0 ? [[headX - 46, -134], [headX - 45, -155], [headX - 26, -143]] : [[headX + 26, -143], [headX + 45, -155], [headX + 46, -134]]), inks.ear, inks.ear, 0);
    const eyeX = faceX + side * 22;
    paint(context, (path) => addEllipse(path, eyeX, -113, 16, 18), inks.eye, inks.eye, 0);
    paint(context, (path) => addEllipse(path, eyeX + turn * 7, -112, 7, 13), inks.body, inks.body, 0);
    paint(context, (path) => addCircle(path, eyeX + turn * 7 - 2, -119, 2.6), inks.eye, inks.eye, 0);
    // 输了的猫的眼皮盖住眼睛的上面，外侧更低
    if (mood === 'sulk') {
      const lid = [[eyeX - 19, side < 0 ? -112 : -121], [eyeX + 19, side < 0 ? -121 : -112]];
      paint(context, (path) => addPolygon(path, [[eyeX - 19, -133], [eyeX + 19, -133], lid[1], lid[0]]), inks.body, inks.body, 0);
    }
  }
  paint(context, (path) => addPolygon(path, [[faceX - 4, -95], [faceX + 4, -95], [faceX, -90]]), inks.mark, inks.mark, 1);
  if (mood === 'glad') {
    // 张开的嘴与里面的舌头
    paint(
      context,
      (path) => {
        path.moveTo(faceX - 13, -84);
        path.lineTo(faceX + 13, -84);
        path.quadraticCurveTo(faceX + 11, -71, faceX, -71);
        path.quadraticCurveTo(faceX - 11, -71, faceX - 13, -84);
        path.closePath();
      },
      inks.ear,
      inks.mark,
      3,
    );
    paint(context, (path) => addEllipse(path, faceX, -73.5, 5, 2.5), inks.mark, inks.mark, 0);
  } else {
    strokeLine(context, inks.mark, 3.5, (path) => {
      if (mood === 'sulk') {
        path.moveTo(faceX - 12, -77);
        path.quadraticCurveTo(faceX, -89, faceX + 12, -77);
        return;
      }
      path.moveTo(faceX - 14, -87);
      path.quadraticCurveTo(faceX - 7, -76, faceX, -87);
      path.quadraticCurveTo(faceX + 7, -76, faceX + 15, -89);
    });
  }
  // 胡须停在脸的里面，碰不到外面的描边
  strokeLine(context, inks.mark, 2, (path) => {
    for (const side of [-1, 1]) {
      path.moveTo(headX + side * 31, -92);
      path.lineTo(headX + side * 43, -95);
      path.moveTo(headX + side * 31, -86);
      path.lineTo(headX + side * 40, -84);
    }
  });
}

// 坐着的猫。gaze 是 GAZES 的一个值，mood 见 drawCatFace。
// isPushing 表示她正在推瓷器：身体的下边缘是一条平滑的曲线，脚藏在身体下面，前爪由 drawPaw 画出
export function drawCat(context, inks, gaze, mood, isPushing = false) {
  const lowest = isPushing ? -12 : -6;
  const trace = (path) => {
    path.moveTo(30, -34);
    path.quadraticCurveTo(66, -40, 62, -74);
    path.quadraticCurveTo(64, -94, 80, -88);
    path.quadraticCurveTo(92, -20, 36, lowest);
    path.closePath();
    traceCatHead(path, 0);
    if (isPushing) addEllipse(path, 0, -47, 42, 36);
    else {
      addEllipse(path, 0, -42, 42, 40);
      addEllipse(path, -22, -6, 20, 10);
      addEllipse(path, 22, -6, 20, 10);
    }
    // 身体、尾巴与后脚之间也是身体
    addEllipse(path, 28, lowest - 14, 18, 14);
  };
  paint(context, trace, inks.body, inks.outline, CAT_OUTLINE);
  drawCatFace(context, inks, 0, gaze, mood);
}

// HUD 里的猫只有头。画的时候原点仍然是她的脚
export const CAT_HEAD_SIZE = { width: 128, height: 120, foot: { x: 64, y: 177 } };
export function drawCatHead(context, inks) {
  paint(context, (path) => traceCatHead(path, 0), inks.body, inks.outline, CAT_OUTLINE);
  drawCatFace(context, inks, 0, 0);
}

// 向右走的猫，向左走时 scene 把它左右翻转。身体横过来，头在前面，尾巴在后面竖起。phase 见 stepOf
const CAT_SWING = 18;
export const CAT_STRIDE = CAT_SWING * 4;
export const CAT_WALK_SIZE = { width: 220, height: 186, foot: { x: 112, y: 176 } };
export function drawWalkingCat(context, inks, phase) {
  // 对角的两条腿一起动
  const legs = [[-52, 0.5], [-36, 0], [14, 0.5], [30, 0]].map(([hipX, shift]) => ({ hipX, ...stepOf(phase + shift, CAT_SWING, 10) }));
  const trace = (path) => {
    path.moveTo(-50, -50);
    path.quadraticCurveTo(-92, -70, -92, -126);
    path.quadraticCurveTo(-82, -138, -74, -126);
    path.quadraticCurveTo(-74, -84, -40, -78);
    path.closePath();
    addEllipse(path, -10, -56, 60, 27);
    traceCatHead(path, CAT_WALK_HEAD_X);
    for (const { hipX, x, lift } of legs) {
      const footX = hipX + x;
      addPolygon(path, [[hipX - 9, -52], [hipX + 9, -52], [footX + 7, -7 - lift], [footX - 7, -7 - lift]]);
      addEllipse(path, footX + 3, -6 - lift, 12, 7);
    }
  };
  paint(context, trace, inks.body, inks.outline, CAT_OUTLINE);
  drawCatFace(context, inks, CAT_WALK_HEAD_X, 1);
}

// 脸在图形里的位置，检查用它们确认文字没有碰到脸、嘴始终露在外面。
// 每一项是从脚算起的矩形 { left, right, top, bottom }，mouth 是脸里面的嘴；左右翻转的图形把 left 与 right 也翻转
const faceAround = (x, { y, radiusX, radiusY }, mouth) => ({
  face: { left: x - radiusX, right: x + radiusX, top: y - radiusY, bottom: y + radiusY },
  mouth: { left: x + mouth.left, right: x + mouth.right, top: mouth.top, bottom: mouth.bottom },
});
const CAT_MOUTH = { left: -22, right: 22, top: -96, bottom: -79 };
export const CAT_FACE = faceAround(0, CAT_HEAD, CAT_MOUTH);
export const CAT_WALK_FACE = faceAround(CAT_WALK_HEAD_X, CAT_HEAD, CAT_MOUTH);

// 标题画面上的大猫：趴在架子上，看着玩家，一只前爪搭在右边的杯子上。
// 原点是架子的上边缘上、头的正下方，爪子的右端在 TITLE_CAT_PAW_X
export const TITLE_CAT_SIZE = { width: 910, height: 440, foot: { x: 530, y: 396 } };
export const TITLE_CAT_PAW_X = 362;
const TITLE_CAT_HEAD = { y: -150, radiusX: 190, radiusY: 140 };
export const TITLE_CAT_FACE = faceAround(0, TITLE_CAT_HEAD, { left: -62, right: 70, top: -98, bottom: -52 });
const TITLE_CAT_OUTLINE = 10;
const TAIL_WIDTH = 46;
export function drawTitleCat(context, inks) {
  const traceBody = (path) => {
    // 身体在头的后面：左边是拱起的背，右边是肩膀，下边缘平平地靠着架子，两端是圆的
    path.moveTo(-360, 0);
    path.bezierCurveTo(-450, -40, -400, -214, -190, -212);
    path.lineTo(120, -190);
    path.bezierCurveTo(220, -180, 290, -20, 190, 0);
    path.closePath();
    addEllipse(path, 0, TITLE_CAT_HEAD.y, TITLE_CAT_HEAD.radiusX, TITLE_CAT_HEAD.radiusY);
    path.moveTo(-186, -160);
    path.quadraticCurveTo(-194, -300, -166, -374);
    path.quadraticCurveTo(-96, -344, -42, -278);
    path.closePath();
    path.moveTo(42, -278);
    path.quadraticCurveTo(96, -344, 166, -374);
    path.quadraticCurveTo(194, -300, 186, -160);
    path.closePath();
    // 右边的脸颊与肩膀之间是一条平滑的曲线
    path.moveTo(100, -196);
    path.lineTo(187, -196);
    path.quadraticCurveTo(200, -142, 226, -104);
    path.lineTo(100, -104);
    path.closePath();
  };
  const traceTail = (path) => {
    path.moveTo(-360, -23);
    path.bezierCurveTo(-500, -23, -510, -150, -446, -206);
  };
  const traceReach = (path) => {
    path.moveTo(176, -52);
    path.lineTo(312, -100);
  };
  const REACH_WIDTH = 64;
  for (const [ink, growth] of [[inks.outline, TITLE_CAT_OUTLINE], [inks.body, 0]]) {
    strokeLine(context, ink, TAIL_WIDTH + growth * 2, traceTail);
    strokeLine(context, ink, REACH_WIDTH + growth * 2, traceReach);
    paint(context, (path) => addEllipse(path, 318, -100, 44, 38), ink, ink, growth);
    paint(context, traceBody, ink, ink, growth);
  }

  for (const side of [-1, 1]) {
    context.save();
    context.scale(side, 1);
    paint(
      context,
      (path) => {
        path.moveTo(92, -284);
        path.quadraticCurveTo(122, -322, 150, -338);
        path.quadraticCurveTo(164, -290, 158, -236);
        path.closePath();
      },
      inks.ear,
      inks.ear,
      0,
    );
    // 眼睛的上面被眼皮平平地盖住一点：她打着主意，并不生气
    paint(context, (path) => addEllipse(path, 76, -166, 56, 58), inks.eye, inks.eye, 0);
    paint(context, (path) => addPolygon(path, [[10, -236], [142, -236], [142, -210], [10, -207]]), inks.body, inks.body, 0);
    context.restore();
    // 瞳孔在眼睛的正中，她看着玩家。里面的亮点不左右翻转
    paint(context, (path) => addEllipse(path, side * 76, -160, 26, 40), inks.body, inks.body, 0);
    paint(context, (path) => addCircle(path, side * 76 - 8, -176, 11), inks.eye, inks.eye, 0);
  }
  paint(context, (path) => addPolygon(path, [[-14, -108], [14, -108], [0, -92]]), inks.mark, inks.mark, 4);
  // 嘴的右端更高：得意的笑
  strokeLine(context, inks.mark, 10, (path) => {
    path.moveTo(-56, -80);
    path.quadraticCurveTo(-28, -42, 0, -78);
    path.quadraticCurveTo(30, -40, 64, -92);
  });
  strokeLine(context, inks.mark, 5, (path) => {
    for (const side of [-1, 1]) {
      for (const [fromY, toY] of [[-100, -112], [-84, -82], [-68, -54]]) {
        path.moveTo(side * 108, fromY);
        path.lineTo(side * 166, toY);
      }
    }
  });
  // 另一只前爪放在架子的边上，画在下巴的前面
  paint(context, (path) => addEllipse(path, -96, 2, 54, 26), inks.body, inks.outline, 8);
  strokeLine(context, inks.mark, 5, (path) => {
    for (const x of [-112, -80]) {
      path.moveTo(x, 8);
      path.lineTo(x, 22);
    }
    for (const y of [-112, -92]) {
      path.moveTo(338, y);
      path.lineTo(354, y - 2);
    }
  });
}

// 推瓷器的那只前腿，画在瓷器的前面：从肩膀向下，弯过来，爪子从右边碰到瓷器。在左边推的时候 art.js 把它左右翻转。
// 原点是脚趾的尖，肩膀在它的右上方 PAW_SHOULDER
export const PAW_SIZE = { width: 96, height: 124, foot: { x: 22, y: 98 } };
export const PAW_SHOULDER = { x: 22, y: -66 };
const PAW_LEG_WIDTH = 22;
export function drawPaw(context, inks) {
  // 前腿的上端是平的，描边因此停在身体的里面
  const strokeLeg = (ink, width) => {
    context.beginPath();
    context.moveTo(PAW_SHOULDER.x, PAW_SHOULDER.y);
    context.bezierCurveTo(34, -44, 44, -6, 20, 0);
    context.strokeStyle = ink;
    context.lineWidth = width;
    context.lineCap = 'butt';
    context.stroke();
  };
  // 三个圆圆的脚趾
  const tracePaw = (path) => {
    addEllipse(path, 19, 0, 17, 13);
    for (const [x, y] of [[9, -8], [6, 0], [9, 8]]) addCircle(path, x, y, 6.5);
  };
  // 青柠色的描边外面还有一圈黑色，所以爪子在青柠色的瓷器前面也看得清。
  // 这一圈从肩膀下面开始，所以前腿的描边与身体的描边连在一起
  context.save();
  context.beginPath();
  context.rect(-PAW_SIZE.width, PAW_SHOULDER.y + 20, PAW_SIZE.width * 2, PAW_SIZE.height);
  context.clip();
  strokeLeg(inks.body, PAW_LEG_WIDTH + 16);
  paint(context, tracePaw, inks.body, inks.body, 8);
  context.restore();
  for (const [ink, growth] of [[inks.outline, 5], [inks.body, 0]]) {
    strokeLeg(ink, PAW_LEG_WIDTH + growth * 2);
    paint(context, tracePaw, ink, ink, growth);
  }
  paint(context, (path) => addCircle(path, PAW_SHOULDER.x, PAW_SHOULDER.y, PAW_LEG_WIDTH / 2), inks.body, inks.body, 0);
  strokeLine(context, inks.mark, 2.5, (path) => {
    for (const y of [-4, 4]) {
      path.moveTo(3, y);
      path.lineTo(11, y);
    }
  });
}

// ---- 管家 ----

export const BUTLER_SIZE = { width: 156, height: 220, foot: { x: 78, y: 211 } };
const BUTLER_OUTLINE = 6;
// calm 平时；alarm 有瓷器在摇晃或者掉落；proud 刚刚接住或者放回一件，以及赢了的时候
export const BUTLER_MOODS = ['calm', 'alarm', 'proud'];

const BUTLER_HEAD = { y: -166, radiusX: 27, radiusY: 31 };
// 跑步的管家向前倾，头在脚的前面这么远
const BUTLER_LEAN = 0.1;
const LEAN_FROM_Y = -70;
const LEANING_HEAD_X = BUTLER_LEAN * (LEAN_FROM_Y - BUTLER_HEAD.y);
const BUTLER_MOUTH = { left: -12, right: 12, top: -154, bottom: -136 };
export const BUTLER_FACE = faceAround(0, BUTLER_HEAD, BUTLER_MOUTH);
export const BUTLER_WALK_FACE = faceAround(LEANING_HEAD_X, BUTLER_HEAD, BUTLER_MOUTH);

const EAR = { x: 29, y: -160, radius: 6 };
const HEAD_LINE = 2.5;
// 头发从一只耳朵绕过头顶到另一只耳朵
const traceHairTop = (path) => {
  path.moveTo(-31, EAR.y - 3);
  path.bezierCurveTo(-36, -214, 36, -214, 31, EAR.y - 3);
};
// 整个头的外形：头发、耳朵与脸。它的描边不间断地绕过耳朵，一直到衣领
const HEAD_OUTLINE = 3;
const traceHead = (path) => {
  traceHairTop(path);
  path.closePath();
  for (const side of [-1, 1]) addCircle(path, side * EAR.x, EAR.y, EAR.radius + HEAD_LINE);
  addEllipse(path, 0, BUTLER_HEAD.y, BUTLER_HEAD.radiusX + HEAD_LINE, BUTLER_HEAD.radiusY + HEAD_LINE);
};

// 外衣：圆圆的肩膀，下边缘在托盘的后面。isReaching 表示右边的手臂向上伸着，由 drawArm 画出，所以右边没有袖子
function traceTorso(path, isReaching = false) {
  path.moveTo(-20, -132);
  path.lineTo(20, -132);
  path.quadraticCurveTo(35, -132, 37, -116);
  path.lineTo(42, -68);
  path.lineTo(-42, -68);
  path.lineTo(-37, -116);
  path.quadraticCurveTo(-35, -132, -20, -132);
  path.closePath();
  addPolygon(path, [[-36, -120], [-22, -122], [-46, -70], [-66, -79]]);
  if (!isReaching) addPolygon(path, [[22, -122], [36, -120], [66, -79], [46, -70]]);
}

// 袖子与身体之间的线，从腋下到外衣的下边缘
function drawSleeveLines(context, inks, isReaching = false) {
  strokeLine(context, inks.outline, 3, (path) => {
    for (const side of isReaching ? [-1] : [-1, 1]) {
      path.moveTo(side * 29, -107);
      path.lineTo(side * 42, -79);
    }
  });
}

// inks 是 { coat, outline, skin, accent }，mood 是 BUTLER_MOODS 的一项
export function drawButler(context, inks, mood, isReaching = false) {
  const traceCoat = (path) => {
    addPolygon(path, [[-26, -70], [26, -70], [48, -4], [28, -4], [2, -50], [-2, -50], [-28, -4], [-48, -4]]);
    traceTorso(path, isReaching);
    addEllipse(path, -44, -5, 17, 7);
    addEllipse(path, 44, -5, 17, 7);
  };
  paint(context, traceCoat, inks.coat, inks.outline, BUTLER_OUTLINE);
  drawSleeveLines(context, inks, isReaching);
  if (isReaching) {
    // 伸起的手臂与外衣连在一起，肩膀上没有描边
    paint(context, (path) => addCircle(path, ARM_SHOULDER_X, -124, ARM_WIDTH / 2), inks.coat, inks.coat, 0);
    // 另一只手垂在袖口的下面：大拇指、手套与白色的袖口
    paint(context, (path) => addEllipse(path, -49, -62, 5, 8), inks.skin, inks.coat, HEAD_LINE);
    paint(context, (path) => addEllipse(path, -60, -60, 9, 12), inks.skin, inks.coat, HEAD_LINE);
    paint(context, (path) => addPolygon(path, [[-67, -82], [-45, -72], [-48, -65], [-70, -75]]), inks.skin, inks.coat, HEAD_LINE);
  }
  drawButlerFront(context, inks, 0, mood);
}

// 标题与结算画面上的管家端着托盘，托盘离地面的高度 TRAY_HEIGHT 与一局里相同
export const TRAY_HEIGHT = 70;
export const SERVING_BUTLER_SIZE = { width: 200, height: 220, foot: { x: 100, y: 211 } };
export function drawServingButler(context, inks, mood, reach) {
  drawButler(context, inks, mood);
  context.save();
  context.translate(0, -TRAY_HEIGHT);
  drawTray(context, inks, reach);
  context.restore();
}

// HUD 里的管家只有头，背景是黑色的，所以他的头发是 inks.hair，四周没有描边。画的时候原点仍然是他的脚
export const BUTLER_HEAD_SIZE = { width: 80, height: 88, foot: { x: 40, y: 210 } };
export function drawButlerHead(context, inks) {
  drawButlerFace(context, inks, 0, 'calm', inks.hair);
}

// 向右走的管家，向左走时 scene 把它左右翻转：两条腿交替向前，鞋尖与脸朝着他走的方向。phase 见 stepOf
const BUTLER_SWING = 32;
export const BUTLER_STRIDE = BUTLER_SWING * 4;
export function drawWalkingButler(context, inks, phase, mood) {
  // LEAN_FROM_Y 以上的部分越高越向前
  const lean = () => context.transform(1, 0, -BUTLER_LEAN, 1, BUTLER_LEAN * LEAN_FROM_Y, 0);
  // 每一张图在两步的中间，所以两只鞋在每一张图里都左右分开
  const traceLeg = (shift) => (path) => {
    const { x, lift } = stepOf(phase + 0.5 / WALK_FRAMES + shift, BUTLER_SWING, 14);
    addPolygon(path, [[-18, -70], [18, -70], [x + 9, -6 - lift], [x - 9, -6 - lift]]);
    addEllipse(path, x + 6, -5 - lift, 17, 7);
  };
  const [traceFrontLeg, traceBackLeg] = [traceLeg(0), traceLeg(0.5)];
  const traceLeaningTorso = (path) => {
    context.save();
    lean();
    traceTorso(path);
    context.restore();
  };
  const traceCoat = (path) => {
    traceFrontLeg(path);
    traceBackLeg(path);
    traceLeaningTorso(path);
  };
  paint(context, traceCoat, inks.coat, inks.outline, BUTLER_OUTLINE);
  // 前面的腿有自己的线，它从后面的腿前面经过
  paint(context, traceFrontLeg, inks.coat, inks.outline, 3);
  paint(context, traceLeaningTorso, inks.coat, inks.coat, 0);
  context.save();
  lean();
  drawSleeveLines(context, inks);
  drawButlerFront(context, inks, 1, mood);
  context.restore();
}

// 白色的衬衫、脸与领结。turn 是脸转向哪一侧：0 或 1
function drawButlerFront(context, inks, turn, mood) {
  paint(context, (path) => addPolygon(path, [[-14, -132], [14, -132], [0, -78]]), inks.skin, inks.skin, 0);
  paint(context, traceHead, inks.coat, inks.outline, HEAD_OUTLINE);
  drawButlerFace(context, inks, turn, mood, inks.coat);
  paint(context, (path) => addPolygon(path, [[-15, -130], [0, -123], [15, -130], [15, -110], [0, -118], [-15, -110]]), inks.accent, inks.coat, 2);
}

// 眼睛是脸上最大的部分。八字胡的两端向上翘，嘴在它的下面。hair 是头发的颜色
function drawButlerFace(context, inks, turn, mood, hair) {
  for (const side of [-1, 1]) paint(context, (path) => addCircle(path, side * EAR.x, EAR.y, EAR.radius), inks.skin, inks.coat, HEAD_LINE);
  paint(context, (path) => addEllipse(path, 0, BUTLER_HEAD.y, BUTLER_HEAD.radiusX, BUTLER_HEAD.radiusY), inks.skin, inks.coat, HEAD_LINE);
  // 头发盖住额头的上面，分在左边，两侧到耳朵为止
  paint(
    context,
    (path) => {
      traceHairTop(path);
      path.lineTo(26, EAR.y - 5);
      path.quadraticCurveTo(27, -180, 16, -184);
      path.quadraticCurveTo(0, -186, -9, -194);
      path.quadraticCurveTo(-12, -184, -22, -182);
      path.quadraticCurveTo(-27, -178, -26, EAR.y - 5);
      path.closePath();
    },
    hair,
    hair,
    0,
  );
  // 头发的颜色比外衣浅的时候，分开头发的线也看得出
  strokeLine(context, inks.coat, HEAD_LINE, (path) => {
    path.moveTo(-9, -193);
    path.quadraticCurveTo(-8, -198, -11, -201);
  });
  const faceX = turn * 5;
  for (const side of [-1, 1]) {
    const eyeX = faceX + side * 11;
    if (mood === 'calm') {
      paint(context, (path) => addEllipse(path, eyeX, -163, 6.5, 8.5), inks.coat, inks.coat, 0);
      paint(context, (path) => addCircle(path, eyeX - 2, -167, 2.5), inks.skin, inks.skin, 0);
    }
    if (mood === 'alarm') {
      paint(context, (path) => addCircle(path, eyeX, -165, 7.5), inks.skin, inks.coat, 2.5);
      paint(context, (path) => addCircle(path, eyeX + turn * 2, -168, 3.8), inks.coat, inks.coat, 0);
    }
    if (mood === 'proud') {
      strokeLine(context, inks.coat, 4, (path) => {
        path.moveTo(eyeX - 7, -159);
        path.quadraticCurveTo(eyeX, -172, eyeX + 7, -159);
      });
    }
    // 惊慌的时候眉毛藏在头发里，大眼睛占了它的位置
    if (mood === 'alarm') continue;
    strokeLine(context, inks.coat, 3, (path) => {
      path.moveTo(eyeX - 5, -177 + (side > 0 ? -1 : 1));
      path.lineTo(eyeX + 5, -177 + (side > 0 ? 1 : -1));
    });
  }
  strokeLine(context, inks.coat, 4, (path) => {
    path.moveTo(faceX - 14, -150);
    path.quadraticCurveTo(faceX - 8, -143, faceX, -149);
    path.quadraticCurveTo(faceX + 8, -143, faceX + 14, -150);
  });
  if (mood === 'alarm') {
    paint(context, (path) => addEllipse(path, faceX, -140, 4, 3.5), inks.coat, inks.coat, 0);
    return;
  }
  const smile = mood === 'proud' ? 7 : 5;
  strokeLine(context, inks.coat, 2.5, (path) => {
    path.moveTo(faceX - smile, -142);
    path.quadraticCurveTo(faceX, -142 + smile, faceX + smile, -142);
  });
}

// 托盘的宽度等于规则里接得住的范围，原点是托盘上面的中央
export const trayWidth = (reach) => reach * 2;
// 一个平平的盘子，两端的边稍稍向上。袖口在它的上方，两只手在它的前面握住它
export const TRAY_SIZE = { height: 60, top: 28 };
const HAND = { x: 60, halfWidth: 10, top: -3, bottom: 21 };
export function drawTray(context, inks, reach) {
  const end = reach - 4;
  paint(
    context,
    (path) => addPolygon(path, [[-end, -5], [-end + 4, -5], [-end + 9, 0], [end - 9, 0], [end - 4, -5], [end, -5], [end, 3], [end - 7, 9], [-end + 7, 9], [-end, 3]]),
    inks.tray,
    inks.coat,
    3,
  );
  for (const side of [-1, 1]) {
    const x = side * HAND.x;
    const { halfWidth, top, bottom } = HAND;
    paint(context, (path) => path.roundRect(x - halfWidth, top, halfWidth * 2, bottom - top, 9), inks.skin, inks.coat, 3);
    strokeLine(context, inks.coat, 2, (path) => {
      for (const shift of [-3.5, 3.5]) {
        path.moveTo(x + shift, top + 3);
        path.lineTo(x + shift, top + 11);
      }
    });
  }
}

// 把瓷器放回去时向上伸的手臂，原点是手套。手臂从头的右边绕过去，脸因此露在外面。
// 肩膀在手套下面 length，向右 ARM_SHOULDER_X。手臂画在管家的后面，下端在他的肩膀里
export const ARM_SIZE = { width: 132, top: 34 };
export const ARM_SHOULDER_X = 26;
const ARM_WIDTH = 26;
export function drawArm(context, inks, length) {
  for (const [ink, width] of [[inks.outline, ARM_WIDTH + 8], [inks.coat, ARM_WIDTH]]) {
    context.beginPath();
    context.moveTo(0, 8);
    context.quadraticCurveTo(52, length / 2, ARM_SHOULDER_X, length);
    context.strokeStyle = ink;
    context.lineWidth = width;
    context.lineCap = 'butt';
    context.stroke();
  }
  paint(
    context,
    (path) => {
      addCircle(path, 0, 0, 15);
      for (const x of [-10, 0, 10]) addEllipse(path, x, -14, 5, 12);
    },
    inks.skin,
    inks.coat,
    3,
  );
}

// ---- 瓷器 ----

// 下面的外形按这个比例画出来：站在猫的前面的瓷器盖住她不到五分之一，她的嘴露在外面
const CHINA_SCALE = 0.86;
export const CHINA_SIZE = { width: 104, height: 98, foot: { x: 52, y: 90 } };
const CHINA_OUTLINE = 5.5;

// trace 是外形，decor 是上面的花纹
const CHINA_SHAPES = {
  teapot: {
    trace(path) {
      addEllipse(path, 0, -34, 34, 33);
      addPolygon(path, [[-44, -77], [-16, -56], [-26, -26], [-54, -68]]);
      addPolygon(path, [[-22, -6], [22, -6], [18, 0], [-18, 0]]);
      addEllipse(path, 0, -68, 20, 7);
      addCircle(path, 0, -79, 7);
      path.moveTo(26, -54);
      path.bezierCurveTo(62, -68, 62, -8, 28, -16);
      path.lineTo(28, -26);
      path.bezierCurveTo(46, -22, 46, -50, 28, -43);
      path.closePath();
    },
    decor: (path) => addCircle(path, 0, -34, 13),
  },
  vase: {
    trace(path) {
      path.moveTo(-15, -96);
      path.lineTo(15, -96);
      path.quadraticCurveTo(6, -76, 14, -66);
      path.bezierCurveTo(46, -48, 32, -10, 16, 0);
      path.lineTo(-16, 0);
      path.bezierCurveTo(-32, -10, -46, -48, -14, -66);
      path.quadraticCurveTo(-6, -76, -15, -96);
      path.closePath();
    },
    decor: (path) => addPolygon(path, [[0, -56], [12, -38], [0, -20], [-12, -38]]),
  },
  cup: {
    trace(path) {
      path.moveTo(-32, -58);
      path.lineTo(32, -58);
      path.quadraticCurveTo(32, -14, 14, -8);
      path.lineTo(-14, -8);
      path.quadraticCurveTo(-32, -14, -32, -58);
      path.closePath();
      addEllipse(path, 0, -5, 42, 6);
      path.moveTo(29, -55);
      path.bezierCurveTo(64, -62, 60, -12, 22, -17);
      path.lineTo(25, -26);
      path.bezierCurveTo(50, -23, 50, -48, 30, -45);
      path.closePath();
    },
    decor: (path) => addPolygon(path, [[-22, -46], [22, -46], [20, -34], [-20, -34]]),
  },
  plate: {
    trace(path) {
      addCircle(path, 0, -46, 44);
      addPolygon(path, [[-22, -8], [22, -8], [28, 0], [-28, 0]]);
    },
    decor: (path) => addCircle(path, 0, -46, 22),
  },
  jug: {
    trace(path) {
      addPolygon(path, [[-34, -92], [20, -86], [18, -60], [28, 0], [-28, 0], [-18, -60]]);
      path.moveTo(17, -80);
      path.bezierCurveTo(56, -82, 52, -18, 22, -20);
      path.lineTo(20, -30);
      path.bezierCurveTo(38, -32, 40, -68, 18, -69);
      path.closePath();
    },
    decor: (path) => addPolygon(path, [[-20, -40], [20, -40], [23, -24], [-23, -24]]),
  },
  bowl: {
    trace(path) {
      path.moveTo(-46, -48);
      path.lineTo(46, -48);
      path.quadraticCurveTo(40, -12, 16, -8);
      path.lineTo(20, 0);
      path.lineTo(-20, 0);
      path.lineTo(-16, -8);
      path.quadraticCurveTo(-40, -12, -46, -48);
      path.closePath();
    },
    decor: (path) => addPolygon(path, [[-34, -38], [34, -38], [30, -28], [-30, -28]]),
  },
};
export const CHINA_KINDS = Object.keys(CHINA_SHAPES);

// inks 是 { fill, outline, decor }
export function drawChina(context, inks, kind) {
  const { trace, decor } = CHINA_SHAPES[kind];
  context.save();
  context.scale(CHINA_SCALE, CHINA_SCALE);
  paint(context, trace, inks.fill, inks.outline, CHINA_OUTLINE);
  paint(context, decor, inks.decor, inks.decor, 0);
  context.restore();
}

// 标题画面上的大杯子，原点也是底部的中央。TITLE_CUP_SCALE 是它与 CHINA_SHAPES 的比例
const TITLE_CUP_SCALE = 2.5;
export const TITLE_CUP_SIZE = { width: 276, height: 190, foot: { x: 118, y: 172 } };
export function drawTitleCup(context, inks) {
  const { trace, decor } = CHINA_SHAPES.cup;
  context.save();
  context.scale(TITLE_CUP_SCALE, TITLE_CUP_SCALE);
  paint(context, trace, inks.fill, inks.outline, 3.6);
  paint(context, decor, inks.decor, inks.decor, 0);
  context.restore();
}

// 地上的一堆碎片，每一种瓷器的排列不同。原点是地面的中央
export const SHARDS_SIZE = { width: 130, height: 46, foot: { x: 65, y: 40 } };
const SHARD = [[-9, 0], [-2, -17], [9, -4], [6, 1]];
const SHARD_PLACES = [[-46, 0.8, 1], [-27, 1.3, -1], [-6, 1.7, 1], [18, 1.2, -1], [36, 1.5, 1], [51, 0.7, -1]];
export function drawShards(context, inks, kind) {
  const shift = CHINA_KINDS.indexOf(kind);
  SHARD_PLACES.forEach((unused, index) => {
    const [x] = SHARD_PLACES[index];
    const [, size, side] = SHARD_PLACES[(index + shift) % SHARD_PLACES.length];
    const corners = SHARD.map(([shardX, shardY]) => [x + shardX * size, shardY * size]);
    // 镜像的碎片反过来排列顶点，方向仍然是顺时针
    const mirrored = SHARD.map(([shardX, shardY]) => [x - shardX * size, shardY * size]).reverse();
    paint(context, (path) => addPolygon(path, side > 0 ? corners : mirrored), inks.fill, inks.outline, 3);
  });
}

// 上方一排里的一只小杯子：完整的，或者已经碎成三块。原点是底部的中央
export const MARK_SIZE = { width: 46, height: 40, foot: { x: 21, y: 35 } };
export function drawWholeMark(context, inks) {
  paint(
    context,
    (path) => {
      addPolygon(path, [[-15, -27], [15, -27], [9, 0], [-9, 0]]);
      path.moveTo(13, -24);
      path.lineTo(22, -22);
      path.lineTo(20, -9);
      path.lineTo(10, -7);
      path.lineTo(11, -12);
      path.lineTo(15, -13);
      path.lineTo(16, -18);
      path.lineTo(12, -19);
      path.closePath();
    },
    inks.fill,
    inks.outline,
    3,
  );
}
export function drawBrokenMark(context, inks) {
  for (const corners of [[[-18, 0], [-15, -16], [-5, 0]], [[-6, 0], [2, -21], [8, 0]], [[8, 0], [19, -12], [20, 0]]]) {
    paint(context, (path) => addPolygon(path, corners), inks.fill, inks.outline, 3);
  }
}
