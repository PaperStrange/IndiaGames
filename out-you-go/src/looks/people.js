// 两个人的图形，由圆、椭圆与粗线组成，每个 look 用自己的颜色画出它们。
// 玩家 1 高而瘦，玩家 2 矮而宽，所以只看轮廓也分得出两个人。单位是 world 像素，图形的中心是规则里玩家的位置。
//
// 每个人有五种姿势：normal 站着，tired 站住喘气，dash 向右冲，fly 四肢张开，snow 头朝下插在雪里。
// 脸在蓄力的时候变红，它是另一个对象，src/art.js 的 addFace 把它放在 FACE_PLACES 的位置上。
export const PERSON_SIZE = 100;
const CENTRE = PERSON_SIZE / 2;
export const PERSON_FIGURE = { width: PERSON_SIZE, height: PERSON_SIZE, centre: { x: CENTRE, y: CENTRE } };

// 脸的半径，按玩家编号排列
export const FACE_RADII = [13, 16];
const OUTLINE_WIDTH = 3;

// 每一种姿势里头的中心，按玩家编号排列。snow 里头在雪的下面
export const FACE_PLACES = [
  { normal: { x: 50, y: 17 }, tired: { x: 54, y: 25 }, dash: { x: 78, y: 27 }, fly: { x: 50, y: 19 } },
  { normal: { x: 50, y: 28 }, tired: { x: 54, y: 34 }, dash: { x: 78, y: 40 }, fly: { x: 50, y: 24 } },
];

const circle = (ink, x, y, radius) => ({ ink, x, y, radiusX: radius, radiusY: radius });
const ellipse = (ink, x, y, radiusX, radiusY) => ({ ink, x, y, radiusX, radiusY });
// 一条粗线，points 是 [x, y] 的列表
const limb = (ink, width, ...points) => ({ ink, width, points });

const head = (index, pose) => circle('skin', FACE_PLACES[index][pose].x, FACE_PLACES[index][pose].y, FACE_RADII[index]);

// 每个部分按从后到前的顺序排列；ink 是 inks 里的 skin、pants 或 snow
const POSES = [
  {
    normal: [
      limb('skin', 8, [45, 72], [43, 95]),
      limb('skin', 8, [55, 72], [57, 95]),
      limb('skin', 7, [44, 38], [30, 60]),
      limb('skin', 7, [56, 38], [70, 60]),
      limb('skin', 22, [50, 42], [50, 60]),
      limb('pants', 22, [50, 66], [50, 70]),
      head(0, 'normal'),
    ],
    tired: [
      limb('skin', 8, [45, 74], [41, 95]),
      limb('skin', 8, [55, 74], [59, 95]),
      limb('skin', 7, [48, 46], [44, 74]),
      limb('skin', 7, [58, 46], [64, 72]),
      limb('skin', 22, [52, 48], [50, 62]),
      limb('pants', 22, [50, 67], [50, 71]),
      head(0, 'tired'),
    ],
    dash: [
      limb('skin', 8, [30, 62], [8, 76]),
      limb('skin', 8, [32, 66], [18, 92]),
      limb('skin', 7, [62, 42], [94, 48]),
      limb('skin', 7, [60, 46], [90, 60]),
      limb('skin', 22, [60, 42], [42, 56]),
      limb('pants', 22, [36, 60], [33, 62]),
      head(0, 'dash'),
    ],
    fly: [
      limb('skin', 8, [45, 70], [26, 95]),
      limb('skin', 8, [55, 70], [74, 95]),
      limb('skin', 7, [44, 40], [20, 18]),
      limb('skin', 7, [56, 40], [80, 18]),
      limb('skin', 22, [50, 44], [50, 60]),
      limb('pants', 22, [50, 65], [50, 69]),
      head(0, 'fly'),
    ],
    snow: [
      limb('skin', 9, [46, 72], [40, 40], [44, 8]),
      limb('skin', 9, [54, 72], [62, 42], [70, 14]),
      limb('pants', 20, [50, 74], [50, 80]),
      ellipse('snow', 50, 86, 27, 11),
    ],
  },
  {
    normal: [
      limb('skin', 11, [40, 78], [38, 94]),
      limb('skin', 11, [60, 78], [62, 94]),
      limb('skin', 10, [28, 52], [12, 66]),
      limb('skin', 10, [72, 52], [88, 66]),
      ellipse('skin', 50, 60, 29, 20),
      limb('pants', 18, [35, 74], [65, 74]),
      head(1, 'normal'),
    ],
    tired: [
      limb('skin', 11, [38, 80], [34, 94]),
      limb('skin', 11, [62, 80], [66, 94]),
      limb('skin', 10, [26, 60], [16, 82]),
      limb('skin', 10, [74, 60], [84, 82]),
      ellipse('skin', 50, 64, 30, 18),
      limb('pants', 18, [35, 76], [65, 76]),
      head(1, 'tired'),
    ],
    dash: [
      limb('skin', 11, [22, 66], [6, 78]),
      limb('skin', 11, [32, 74], [22, 92]),
      limb('skin', 10, [66, 60], [93, 66]),
      limb('skin', 10, [60, 70], [86, 80]),
      ellipse('skin', 50, 60, 30, 20),
      limb('pants', 18, [26, 62], [32, 74]),
      head(1, 'dash'),
    ],
    fly: [
      limb('skin', 11, [36, 72], [14, 88]),
      limb('skin', 11, [64, 72], [86, 88]),
      limb('skin', 10, [28, 48], [8, 34]),
      limb('skin', 10, [72, 48], [92, 34]),
      ellipse('skin', 50, 56, 29, 20),
      limb('pants', 18, [36, 69], [64, 69]),
      head(1, 'fly'),
    ],
    snow: [
      limb('skin', 13, [36, 74], [22, 46]),
      limb('skin', 13, [64, 74], [80, 50]),
      limb('pants', 22, [36, 74], [64, 74]),
      ellipse('snow', 50, 86, 44, 11),
    ],
  },
];

function drawPart(context, part, color, growth) {
  if (part.points === undefined) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(part.x, part.y, part.radiusX + growth, part.radiusY + growth, 0, 0, Math.PI * 2);
    context.fill();
    return;
  }
  context.strokeStyle = color;
  context.lineWidth = part.width + growth * 2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  part.points.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.stroke();
}

// 一个 look 的两个玩家：每个是 { normal, tired, dash, fly, snow }，每一项是 (context, inks) => void。
// colors[index] 是 { skin, pants, snow, outline }，值是这个 look 的 ink 的名称
export const createPeople = (colors) =>
  POSES.map((poses, index) =>
    Object.fromEntries(
      Object.entries(poses).map(([pose, parts]) => [
        pose,
        (context, inks) => {
          for (const part of parts) drawPart(context, part, inks[colors[index].outline], OUTLINE_WIDTH);
          for (const part of parts) drawPart(context, part, inks[colors[index][part.ink]], 0);
        },
      ]),
    ),
  );

// 墙上的洞的形状：玩家 index 飞行时的身体，用一种颜色填满
export function drawBodyShape(context, index, color) {
  for (const part of POSES[index].fly) drawPart(context, part, color, 2);
}
