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

// ---- 猫 ----

export const CAT_SIZE = { width: 200, height: 196, foot: { x: 94, y: 186 } };
const CAT_OUTLINE = 6;
// 猫朝管家的方向看：左、正前方、右
export const GAZES = { left: -1, ahead: 0, right: 1 };

function traceCat(context) {
  context.moveTo(30, -34);
  context.quadraticCurveTo(66, -40, 62, -84);
  context.quadraticCurveTo(64, -104, 80, -98);
  context.quadraticCurveTo(92, -20, 36, -6);
  context.closePath();
  addEllipse(context, 0, -42, 42, 40);
  addEllipse(context, 0, -108, 54, 40);
  addPolygon(context, [[-52, -110], [-50, -174], [-10, -142]]);
  addPolygon(context, [[10, -142], [50, -174], [52, -110]]);
  addEllipse(context, -22, -6, 20, 10);
  addEllipse(context, 22, -6, 20, 10);
}

// inks 是 { body, outline, eye }，gaze 是 GAZES 的一个值
export function drawCat(context, inks, gaze) {
  paint(context, traceCat, inks.body, inks.outline, CAT_OUTLINE);
  for (const x of [-21, 21]) {
    paint(context, (path) => addEllipse(path, x, -112, 15, 17), inks.eye, inks.eye, 0);
    paint(context, (path) => addEllipse(path, x + gaze * 8, -112, 5, 13), inks.body, inks.body, 0);
  }
  strokeLine(context, inks.eye, 3, (path) => {
    path.moveTo(-9, -86);
    path.quadraticCurveTo(-4, -80, 0, -87);
    path.quadraticCurveTo(4, -80, 9, -86);
    for (const side of [-1, 1]) {
      path.moveTo(side * 34, -92);
      path.lineTo(side * 52, -95);
      path.moveTo(side * 34, -85);
      path.lineTo(side * 51, -82);
    }
  });
}

// 推瓷器的那只前爪，画在瓷器的前面。原点是爪子的末端
export const PAW_SIZE = { width: 56, height: 72, foot: { x: 28, y: 64 } };
export function drawPaw(context, inks) {
  paint(
    context,
    (path) => {
      addPolygon(path, [[-13, -52], [13, -52], [16, -14], [-16, -14]]);
      addEllipse(path, 0, -14, 21, 14);
    },
    inks.body,
    inks.outline,
    5,
  );
  // 前腿的上端盖住自己的描边，所以它与黑色的身体连在一起
  paint(context, (path) => addPolygon(path, [[-13, -58], [13, -58], [13.5, -46], [-13.5, -46]]), inks.body, inks.body, 0);
  strokeLine(context, inks.eye, 3, (path) => {
    for (const x of [-7, 7]) {
      path.moveTo(x, -10);
      path.lineTo(x, -3);
    }
  });
}

// ---- 管家 ----

export const BUTLER_SIZE = { width: 150, height: 214, foot: { x: 75, y: 206 } };
const BUTLER_OUTLINE = 6;

// inks 是 { coat, outline, skin, accent }
export function drawButler(context, inks) {
  const traceCoat = (path) => {
    // 两脚分开站，鞋因此露在两腿之间的玩家的字的外面
    addPolygon(path, [[-26, -70], [26, -70], [48, -4], [28, -4], [2, -50], [-2, -50], [-28, -4], [-48, -4]]);
    addPolygon(path, [[-34, -132], [34, -132], [46, -50], [14, -58], [-14, -58], [-46, -50]]);
    addPolygon(path, [[-34, -130], [-22, -122], [-40, -74], [-58, -84]]);
    addPolygon(path, [[22, -122], [34, -130], [58, -84], [40, -74]]);
    addEllipse(path, -44, -5, 17, 7);
    addEllipse(path, 44, -5, 17, 7);
  };
  paint(context, traceCoat, inks.coat, inks.outline, BUTLER_OUTLINE);
  // 白色的衬衫与领结
  paint(context, (path) => addPolygon(path, [[-14, -132], [14, -132], [0, -78]]), inks.skin, inks.skin, 0);
  paint(context, (path) => addPolygon(path, [[-15, -134], [0, -126], [15, -134], [15, -114], [0, -122], [-15, -114]]), inks.accent, inks.coat, 2);
  // 头：头发是上面的半圆，眉毛与八字胡是线
  paint(context, (path) => addEllipse(path, 0, -166, 27, 31), inks.skin, inks.coat, 4);
  paint(
    context,
    (path) => {
      path.moveTo(-28, -170);
      path.quadraticCurveTo(-26, -200, 0, -200);
      path.quadraticCurveTo(26, -200, 28, -170);
      path.quadraticCurveTo(6, -178, 0, -190);
      path.quadraticCurveTo(-6, -178, -28, -170);
      path.closePath();
    },
    inks.coat,
    inks.coat,
    1,
  );
  for (const side of [-1, 1]) paint(context, (path) => addCircle(path, side * 10, -164, 3.6), inks.coat, inks.coat, 0);
  strokeLine(context, inks.coat, 6, (path) => {
    path.moveTo(-15, -147);
    path.quadraticCurveTo(-6, -155, 0, -149);
    path.quadraticCurveTo(6, -155, 15, -147);
  });
}

// 托盘的宽度等于规则里接得住的范围，原点是托盘上面的中央
export const trayWidth = (reach) => reach * 2;
// 两条前臂从袖口向下到托盘，手在托盘的下面，两只手之间留出写着玩家的字的位置
const HAND_X = 50;
export const TRAY_SIZE = { height: 74, top: 46 };
export function drawTray(context, inks, reach) {
  for (const side of [-1, 1]) {
    const x = side * HAND_X;
    paint(context, (path) => addPolygon(path, [[x - 8, -40], [x + 8, -40], [x + 7, 10], [x - 7, 10]]), inks.coat, inks.outline, 4);
    paint(context, (path) => addPolygon(path, [[x - 8, -45], [x + 8, -45], [x + 8, -34], [x - 8, -34]]), inks.coat, inks.coat, 0);
  }
  paint(
    context,
    (path) => addPolygon(path, [[-reach + 3, 0], [reach - 3, 0], [reach - 16, 13], [-reach + 16, 13]]),
    inks.tray,
    inks.coat,
    3,
  );
  for (const x of [-HAND_X, HAND_X]) paint(context, (path) => addCircle(path, x, 14, 9), inks.skin, inks.coat, 3);
}

// 把瓷器放回去时向上伸的手臂，原点是手套。手臂从头的右边绕过去，脸因此露在外面。
// 肩膀在手套下面，向右 ARM_SHOULDER_X。手臂画在管家的后面，下端由外衣遮住
export const ARM_SIZE = { width: 132, top: 34 };
export const ARM_SHOULDER_X = 28;
export function drawArm(context, inks, length) {
  const traceSleeve = (path) => {
    path.moveTo(9, 8);
    path.quadraticCurveTo(62, length / 2, ARM_SHOULDER_X + 14, length - 6);
    path.lineTo(ARM_SHOULDER_X - 14, length - 6);
    path.quadraticCurveTo(34, length / 2, -9, 8);
    path.closePath();
  };
  paint(context, traceSleeve, inks.coat, inks.outline, 4);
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

export const CHINA_SIZE = { width: 118, height: 112, foot: { x: 59, y: 104 } };
const CHINA_OUTLINE = 5;

// trace 是外形，decor 是上面的花纹
const CHINA_SHAPES = {
  teapot: {
    trace(path) {
      addEllipse(path, 0, -34, 34, 33);
      addPolygon(path, [[-22, -52], [-54, -72], [-46, -78], [-20, -38]]);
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
      path.moveTo(29, -52);
      path.bezierCurveTo(58, -56, 54, -18, 24, -22);
      path.lineTo(26, -31);
      path.bezierCurveTo(42, -28, 42, -46, 30, -43);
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
  paint(context, trace, inks.fill, inks.outline, CHINA_OUTLINE);
  paint(context, decor, inks.decor, inks.decor, 0);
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
