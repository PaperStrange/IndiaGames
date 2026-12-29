// Torn Sampler：游戏是一幅挂在墙上的十字绣，每次扔人都把它扯破。说明在 DESIGN.md 的 "Look direction: Torn Sampler"。
// 场地上的图形是字母表格 (table)：一行是一个字符串，一个字母是一针，'.' 表示没有绣。bakeTable 把表格画到 canvas 上。
import { PERSON_FIGURE } from './people.js';

export const STITCH = 6;

// 六种线
const INKS = { cloth: '#e6d5ae', snow: '#ffffff', dark: '#24140f', red: '#a8142a', blue: '#1c3f86', green: '#17603a' };

// 'C' 是露出来的布，画成整格的底色
// 小写字母是半针，只绣一条斜线
export const LETTER_INKS = { K: 'dark', k: 'dark', W: 'snow', R: 'red', B: 'blue', b: 'blue', G: 'green', g: 'green', C: 'cloth' };

const STITCH_INSET = 1.3;
const THREAD_WIDTH = 4;
const EDGE_WIDTH = 3;

const mirror = (table) => table.map((row) => [...row].reverse().join(''));

export const tableSize = (table) => ({ width: table[0].length * STITCH, height: table.length * STITCH });

// 把 table 画到 context 上，左上角在 x 与 y（world 像素）。
// hasMargin 让每一针的四周有一格布，图形因此与墙和另一个人分开。
// 白色的针在左边或下边没有别的针时，那一边加一条蓝色的回针 (back stitch)，白色在布上才看得清
export function bakeTable(context, table, inks, { x = 0, y = 0, hasMargin = true } = {}) {
  const cells = table.flatMap((line, row) =>
    [...line].flatMap((letter, column) => (letter === '.' ? [] : [{ letter, row, column, left: x + column * STITCH, top: y + row * STITCH }])),
  );
  if (hasMargin) {
    context.fillStyle = inks.cloth;
    for (const { left, top } of cells) context.fillRect(left - STITCH, top - STITCH, STITCH * 3, STITCH * 3);
  }
  context.lineCap = 'round';
  context.lineWidth = EDGE_WIDTH;
  for (const { letter, left, top } of cells) {
    const ink = inks[LETTER_INKS[letter]];
    if (letter === 'C') {
      context.fillStyle = ink;
      context.fillRect(left, top, STITCH, STITCH);
      continue;
    }
    const near = STITCH_INSET;
    const far = STITCH - STITCH_INSET;
    context.strokeStyle = ink;
    context.beginPath();
    if (letter !== letter.toLowerCase()) {
      context.moveTo(left + near, top + near);
      context.lineTo(left + far, top + far);
    }
    context.moveTo(left + far, top + near);
    context.lineTo(left + near, top + far);
    context.stroke();
  }
  context.fillStyle = inks.blue;
  for (const { letter, row, column, left, top } of cells) {
    if (letter !== 'W') continue;
    if ((table[row][column - 1] ?? '.') === '.') context.fillRect(left - 1, top, EDGE_WIDTH, STITCH);
    if ((table[row + 1]?.[column] ?? '.') === '.') context.fillRect(left, top + STITCH - 2, STITCH, EDGE_WIDTH);
  }
}

// ---- 两个人 ----

// 玩家 1 (Green) 高而瘦，头发竖起，短裤有竖条
const GREEN_HEAD = ['..K.K.K.K..', '..KKKKKKK..', '...GGGGG...', '...GWGWG...', '...GGGGG...', '...GWWWG...', '....GGG....'];
const GREEN_STAND = [...GREEN_HEAD, '.GGGGGGGGG.', 'GG..GGG..GG', '....GGG....', '...WKWKW...', '...WKWKW...', '...GG.GG...', '...G...G...', '...G...G...', '...GG..GG..'];
const GREEN = {
  stand: GREEN_STAND,
  walk: [...GREEN_STAND.slice(0, 12), '...GG.GG...', '..GG...G...', '.GG....G...', 'GG.....GG..'],
  runUp: [
    '..K.K.K.K...', '..KKKKKKK...', '...GGGGG....', '...GWGWG....', '...GGGGG....', '...GWWWG....', '....GGG.....', 'GGGGGGG.....',
    'GG..GGG.....', '....GGGG....', '...WKWKW....', '..WKWKWW....', '..GG...GGG..', '.GG......GG.', '.GGG.....GGG',
  ],
  dash: [
    '..........K.K.K.', '.........KKKKKK.', '..........GGGGG.', '..........GWGWG.', '..........GGGGGG', 'G.........GWWWGG', 'GG.GWKWGGGGGGGG.', '.GGGWKW.........',
  ],
  dashDiagonal: [
    '...........K.K..', '..........KKKKK.', '..........GGGGG.', '..........GWGWG.', '..........GGGGG.', '.........GGWWWGG', '........GG.....G', '.......GG.......',
    '......GG........', '.....WK.........', '....WKW.........', '...G..G.........', '..G...G.........', '.G....G.........', 'GG....GG........',
  ],
  fly: [
    '....K.K.K.K....', 'G...KKKKKKK...G', 'GG...GGGGG...GG', '.GG..GWGWG..GG.', '..GG.GGGGG.GG..', '...GGGKKKGGG...', '....GGKKKGG....', '.....GGGGG.....',
    '......GGG......', '.....WKWKW.....', '.....WKWKW.....', '....GGG.GGG....', '...GG.....GG...', '..GG.......GG..', '.GG.........GG.', 'GG...........GG',
  ],
  snow: [
    '.GG...GG.', '..G...G..', '..G...G..', '..GG..G..', '...G..G..', '...G.GG..', '...G.G...', '...G.G...',
    '..WKWKW..', '..WKWKW..', '..WKWKW..', '.WWWWWW..', 'WWWWWWWWW',
  ],
  snowKick: [
    'GG.....GG', '.G.....G.', '.GG...GG.', '..G...G..', '..GG..G..', '...G.GG..', '...G.G...', '...G.G...',
    '..WKWKW..', '..WKWKW..', '..WKWKW..', '.WWWWWW..', 'WWWWWWWWW',
  ],
  tired: [
    '...K.K.K.', '..KKKKKKK', '....GGGGG', '....GWGWG', '...GGGGGG', '..GGGWWWG', '.GGG.GGG.',
    '.GG..GG..', 'WKWK.GG..', 'WKWKWGG..', '.GGGGG...', '.G..G....', '.G..G....', '.GG.GG...',
  ],
  // 贴在墙上：瘦长，两臂竖直向上
  flat: [
    'G.K.K.G', 'G.KKK.G', 'G.KKK.G', 'G.KKK.G', 'GGKKKGG', '.GGGGG.', '..GGG..', '..GGG..',
    '..GGG..', '.WKWKW.', '.WKWKW.', '..G.G..', '..G.G..', '..G.G..', '..G.G..', '.GG.GG.',
  ],
};

// 玩家 2 (Blue) 矮而圆，头上两个发髻，短裤有圆点
const BLUE_STAND = [
  '.KK.......KK.', 'KKKKKKKKKKKKK', '..BBBBBBBBB..', '..BBWBBBWBB..', '..BBBBBBBBB..', '..BBBWWWBBB..', '.BBBBBBBBBBB.',
  'BBBBBBBBBBBBB', 'B.BBBBBBBBB.B', '..WWWWWWWWW..', '..WKWWKWWKW..', '...BB...BB...', '..BBB...BBB..',
];
const BLUE = {
  stand: BLUE_STAND,
  walk: [...BLUE_STAND.slice(0, 11), '..BB.....BB..', '.BBB......BBB'],
  runUp: [
    '.KK.......KK.', 'KKKKKKKKKKKKK', '..BBBBBBBBB..', '..BBWBBBWBB..', '..BBBBBBBBB..', 'BBBBBWWWBBB..', 'BBBBBBBBBBB..',
    'BB.BBBBBBBBB.', '...BBBBBBBBB.', '..WWWWWWWWW..', '..WKWWKWWKW..', '.BBB.....BBB.', 'BBB......BBBB',
  ],
  dash: [
    '..KK......KK.', '.KKKKKKKKKKK.', '..BBBBBBBBBB.', '..BBWBBBWBBB.', '.BBBBBBBBBBBB', 'BBBBBWWWBBBBB', 'BBBBBBBBBBBBB',
    'BBBBBBBBBBBBB', 'BBBBBBBBBBBB.', '.WWWWWWWWBBB.', '.WKWWKWWK....', 'BBB...BBB....', 'BB....BB.....',
  ],
  dashDiagonal: [
    '.......KK.....', '......KKKKKK..', '.......BBBBBKK', '......BBWBBKKK', '.....BBBBBBBKK', '....BBBBWBBWB.', '...WBBBBBBBB..',
    '..WKWBBWWWBB..', '.WWKWWBBBBB.BB', 'BWKWWKWBB....B', 'BBWWKWW.......', 'BB.WWW........', '...BBB........', '..BBB.........',
  ],
  fly: [
    '...KK......KK...', '..KKKKKKKKKKKK..', 'BBBBBBBBBBBBBBBB', 'BBBBWWBBBBWWBBBB', '..BBWWBBBBWWBB..', '..BBBBKKKKBBBB..',
    '..BBBBKKKKBBBB..', '..BBBBBBBBBBBB..', '..WWWWWWWWWWWW..', 'BBWKWWKWWKWWKWBB', 'BB............BB',
  ],
  snow: [
    'BBB.........BBB', '.BBB.......BBB.', '..BBBB...BBBB..', '...BBBB.BBBB...', '..WWWWWWWWWWW..',
    '..WKWWKWKWWKW..', '..WWWWWWWWWWW..', '..WKWWKWKWWKW..', 'WWWWWWWWWWWWWWW',
  ],
  snowKick: [
    '.BBB.......BBB.', 'BBB.........BBB', '.BBBB.....BBBB.', '...BBBB.BBBB...', '..WWWWWWWWWWW..',
    '..WKWWKWKWWKW..', '..WWWWWWWWWWW..', '..WKWWKWKWWKW..', 'WWWWWWWWWWWWWWW',
  ],
  tired: [
    '.....KK....KK..', '....KKKKKKKKK..', '..BBBBBBBBBBBBB', '.BBBBBBBWBBBWBB', 'BBBBBBBBBBBBBBB',
    'BBBBBBBBBWWWBBB', 'BB.BBBBBBBBBBBB', 'WWWWWWWWWW...BB', 'WKWWKWWKWW.BBB.', 'BBB....BBB.....',
  ],
  // 贴在墙上：矮宽，两臂向两边平伸，两腿叉开
  flat: [
    '..KK.....KK..', '..KKKKKKKKK..', '...KKKKKKK...', '....KKKKK....', 'BBBBBBBBBBBBB', 'BBBBBBBBBBBBB', '...BBBBBBB...',
    '...WWWWWWW...', '...WKWKWKW...', '..BBB...BBB..', 'BBB.......BBB',
  ],
};

export const FIGURES = [GREEN, BLUE];

// 表格在 100 × 100 的玩家图形里居中时，左上角的位置
export function figureOrigin(table) {
  const { width, height } = tableSize(table);
  return { x: Math.floor((PERSON_FIGURE.width - width) / 2), y: Math.floor((PERSON_FIGURE.height - height) / 2) };
}

// 每个姿势里脸的中心所在的针 [column, row]；snow 与 flat 看不到脸
const FACE_STITCHES = [
  { stand: [5, 4], walk: [5, 4], runUp: [5, 4], dash: [12, 4], dashDiagonal: [12, 4], fly: [7, 4], tired: [6, 4] },
  { stand: [6, 4], walk: [6, 4], runUp: [6, 4], dash: [6, 4], dashDiagonal: [9, 4], fly: [7, 4], tired: [10, 4] },
];

// 脸的中心，单位是玩家图形里的 world 像素
export const FACE_CENTRES = FACE_STITCHES.map((poses, index) =>
  Object.fromEntries(
    Object.entries(poses).map(([pose, [column, row]]) => {
      const { x, y } = figureOrigin(FIGURES[index][pose]);
      return [pose, { x: x + (column + 0.5) * STITCH, y: y + (row + 0.5) * STITCH }];
    }),
  ),
);

// ---- 脸：heat 0 是 calm，0.1 到 0.9 是 warm，蓄满是 red，按住越久两边的蒸汽越多 (redder1 到 redder3)，喘不过气是 cold ----

// 每一团蒸汽是上下两针，数字是它在表格里开始的行，从下往上增加
const PUFF_ROWS = [6, 3, 0];

// 脸的四周各加一针宽的位置，两边各放 puffCount 团蒸汽
function withSteam(face, puffCount) {
  const blank = '.'.repeat(face[0].length);
  const steamRows = PUFF_ROWS.slice(0, puffCount).flatMap((row) => [row, row + 1]);
  return [blank, ...face, blank].map((line, row) => {
    const steam = steamRows.includes(row) ? 'R' : '.';
    return `${steam}${line}${steam}`;
  });
}

const facesOf = ({ calm, warm, red, cold }) => ({
  calm,
  warm,
  red,
  redder1: withSteam(red, 1),
  redder2: withSteam(red, 2),
  redder3: withSteam(red, 3),
  cold,
});

export const FACES = [
  facesOf({
    calm: ['GGGGG', 'GWGWG', 'GGGGG', 'GWWWG', 'GGGGG'],
    warm: ['GGGGG', 'GWGWG', 'RRRRR', 'RRRRR', 'RRRRR'],
    red: ['.RRRRR.', 'RRRRRRR', 'RWWRWWR', 'RRRRRRR', 'RWWWWWR', 'RWRWRWR', '.RRRRR.'],
    cold: ['.WWWWW.', 'WWWWWWW', 'WKWWWKW', 'WWWWWWW', 'WWBBBWW', 'WWBWBWW', '.WWWWW.'],
  }),
  facesOf({
    calm: ['BBBBBBB', 'BWBBBWB', 'BBBBBBB', 'BBWWWBB', 'BBBBBBB'],
    warm: ['BBBBBBB', 'BWBBBWB', 'RRRRRRR', 'RRRRRRR', 'RRRRRRR'],
    red: ['.RRRRRRR.', 'RRRRRRRRR', 'RWWRRRWWR', 'RRRRRRRRR', 'RWWWWWWWR', 'RWRWRWRWR', '.RRRRRRR.'],
    cold: ['.WWWWWWW.', 'WWWWWWWWW', 'WKKWWWKKW', 'WWWWWWWWW', 'WWWBBBWWW', 'WWWBWBWWW', '.WWWWWWW.'],
  }),
];

// 蓄力时换着显示的另一张：身体不动，两条腿收到身体下面
export const RUN_UP_STEPS = [
  [...GREEN.runUp.slice(0, 11), '..WKWKWW....', '...GG.GG....', '...G..G.....', '..GG..GG....'],
  [...BLUE.runUp.slice(0, 11), '...BB...BB...', '..BBB...BBB..'],
];

// 游戏里的姿势名称与 FACE_CENTRES 的姿势名称不同的只有 normal 与 runUpStep
const facePlaces = FACE_CENTRES.map((centres) => ({ ...centres, normal: centres.stand, runUpStep: centres.runUp }));

// ---- 场地上的东西 ----

const RUG_COLUMNS = 46;
const RUG_ROWS = 21;
const patternTable = (letter, isStitched) =>
  Array.from({ length: RUG_ROWS }, (unused, row) => Array.from({ length: RUG_COLUMNS }, (other, column) => (isStitched(column, row) ? letter : '.')).join(''));

// 地毯的花纹属于独自在屋里的那个人：玩家 1 是菱形格，玩家 2 是一排排小十字。大约每 8 针绣 1 针
export const RUGS = [
  patternTable('G', (column, row) => (column + row) % 16 === 0 || (column - row + RUG_ROWS * 16) % 16 === 0),
  patternTable('B', (column, row) => Math.abs((column % 8) - 3) + Math.abs((row % 5) - 2) <= 1),
];

export const FIRE_TABLE = [
  '.....R.....', '....RR..R..', '..R.RRR.R..', '..RRRRRRR..', '.RRRRWRRRR.', '.RRRWWRRRR.', 'RRRWWWWRRR.',
  'RRRWWWWWRRR', '.RRWWWWWRR.', '..RRWWWRR..', 'KKKKKKKKKKK', '.KKK...KKK.', 'KK.......KK',
];
export const FIRE_TABLE_MIRRORED = mirror(FIRE_TABLE);

// 洞是飞行时的身体：里面是露出的布，边缘是深色的针，每隔几针留一个缺口
const holeTable = (body) =>
  body.map((line, row) =>
    [...line]
      .map((letter, column) => {
        if (letter === '.') return '.';
        const isRim = [body[row - 1]?.[column], body[row + 1]?.[column], line[column - 1], line[column + 1]].some((next) => (next ?? '.') === '.');
        if (!isRim || (column + 2 * row) % 4 === 0) return 'C';
        return (column * 3 + row) % 9 === 0 ? 'k' : 'K';
      })
      .join(''),
  );
export const HOLES = FIGURES.map(({ fly }) => holeTable(fly));

// 松开的线挂在洞边最靠下的半针上。坐标从洞的中心算起
const holeRims = HOLES.map((table) => {
  const row = table.findLastIndex((line) => line.includes('k'));
  const { x, y } = figureOrigin(table);
  return { x: x + (table[row].indexOf('k') + 0.5) * STITCH - PERSON_FIGURE.width / 2, y: y + (row + 0.5) * STITCH - PERSON_FIGURE.height / 2 };
});

// 扯断的线是画面里仅有的光滑曲线。三束，每束画在 72 × 96 里；每条是 [x0, y0, cx, cy, x, y]
export const THREADS = [
  [[6, 8, 40, 14, 30, 46], [8, 16, 62, 30, 48, 78], [6, 30, 4, 56, 22, 70]],
  [[6, 12, 52, 2, 56, 36], [6, 24, 28, 44, 14, 66], [8, 36, 48, 54, 38, 90], [6, 8, 22, 22, 44, 20]],
  [[6, 40, 30, 12, 62, 24], [6, 48, 58, 56, 60, 88], [6, 56, 2, 80, 26, 86]],
];

export function bakeThreads(context, curves, inks) {
  context.strokeStyle = inks.dark;
  context.lineWidth = THREAD_WIDTH;
  context.lineCap = 'round';
  for (const [x0, y0, controlX, controlY, x, y] of curves) {
    context.beginPath();
    context.moveTo(x0, y0);
    context.quadraticCurveTo(controlX, controlY, x, y);
    context.stroke();
  }
}

// ---- 事件的图形 ----

// size × size 针的正方形表格。letterAt 收到这一针的中心离表格中心的距离（单位是针）与角度（从正上方顺时针，0 到 360）
const roundTable = (size, letterAt) =>
  Array.from({ length: size }, (unused, row) =>
    Array.from({ length: size }, (other, column) => {
      const [across, down] = [column + 0.5 - size / 2, row + 0.5 - size / 2];
      const degrees = ((Math.atan2(across, -down) * 180) / Math.PI + 360) % 360;
      return letterAt(Math.hypot(across, down), degrees);
    }).join(''),
  );

const isBetween = (value, low, high) => value >= low && value < high;

// 围住蓄力更久的那张脸：红色的圈，外面一圈白边
export const FACE_RING_TABLE = roundTable(18, (distance) => {
  if (isBetween(distance, 6.6, 7.9)) return 'R';
  return isBetween(distance, 7.9, 9) ? 'W' : '.';
});

// 合上的圆环，从正上方开始顺时针，每张多四分之一
export const RING_CLOSE_TABLES = [1, 2, 3, 4].map((quarters) =>
  roundTable(16, (distance, degrees) => (isBetween(distance, 6.4, 7.9) && degrees < quarters * 90 ? 'K' : '.')),
);

// 保护圈：白色的雪片，8 个缺口。第二张的缺口在第一张的两个缺口中间
export const SHIELD_TABLES = [0, 22.5].map((turnDegrees) =>
  roundTable(19, (distance, degrees) => (isBetween(distance, 8.1, 9.5) && (degrees + turnDegrees) % 45 >= 14 ? 'W' : '.')),
);

// 八个角的星，白色的心
export const STAR_TABLE = roundTable(15, (distance, degrees) => {
  if (distance < 2.2) return 'W';
  const point = Math.abs(Math.cos((degrees * Math.PI) / 45)) ** 4;
  return distance < 3.6 + 3.9 * point ? 'R' : '.';
});

export const PUFF_TABLE = [
  '....WWWW....', '..WWWWWWWW..', '..WWWWWWWWW.', '.WWWWWWWWWWW', 'WWWWWWWWWWWW', 'WWWWWWWWWWWW', 'WWWWWWWWWWW.', '.WWWW.WWWWW.', '..WW...WWW..',
];

// ---- 绣布背景 ----

export const DRIFTS = [
  ['.WW..', 'WWWWW'],
  ['..WW.', 'WWW..'],
  ['.WWW..', 'WWWWWW'],
];
export const TREE = ['....B....', '...BBB...', '..BWWBB..', '...BBB...', '..BBBBB..', '.BWWBBBB.', '..BBBBB..', '.BBBBBBB.', 'BBWWWBBBB', '....K....', '....K....'];
// 边框的图案：带烟囱的尖顶、心、钥匙、松树
export const MOTIFS = [
  ['...R.R.', '..RRRR.', '.RRRRR.', 'RRRRRRR', '.RWRWR.', '.RRRRR.', '.RRWRR.'],
  ['.......', '.BB.BB.', 'BBBBBBB', 'BBBBBBB', '.BBBBB.', '..BBB..', '...B...'],
  ['.RRR...', '.R.R...', '.RRR...', '..R....', '..R....', '..RRR..', '..RR...'],
  ['...B...', '..BBB..', '..BBB..', '.BBBBB.', '.BBBBB.', 'BBBBBBB', '...B...'],
];

const snap = (value) => Math.round(value / STITCH) * STITCH;

const TREE_PLACES = [[96, 240], [222, 456], [354, 516], [1164, 222], [984, 504]];
// 树连同四周的一格布盖住的范围里不放雪堆
const isUnderTree = ({ x, y }) =>
  TREE_PLACES.some(
    ([left, top]) => x < left + (TREE[0].length + 1) * STITCH && x + 7 * STITCH > left - STITCH && y < top + (TREE.length + 1) * STITCH && y + 3 * STITCH > top - STITCH,
  );

// 场地的雪堆分在 8 × 7 个位置上，屋子里面的位置空着。每一项是雪堆左上角的位置
export const DRIFT_PLACES = Array.from({ length: 56 }, (unused, index) => ({
  x: snap(48 + (index % 8) * 156 + ((index * 5) % 9) * STITCH),
  y: snap(180 + Math.floor(index / 8) * 60 + ((index * 7) % 6) * STITCH),
})).filter(({ x, y }) => (x < 414 || x > 840 || y < 234 || y > 504) && !isUnderTree({ x, y }));
const WALL_STITCHES = 3;

// ---- 屋里的东西：全部是半针，看上去是平的，人从上面走过。每一对是一绿一蓝 ----

const PENCIL_MARKS = ['g.', '.b', 'g.', '.b', 'g.', '..', '.b', '..', 'g.', '..', '..', '.b', '..', 'g.', '..', '..'];

// x 与 y 是表格左上角的位置。它们缝在 sampler-cloth 上，杯子是单独的图形 (mug, mug-two)
export const ROOM_PARTS = [
  { id: 'coat-one', x: 502, y: 283, table: ['..k..', '.ggg.', 'ggggg', 'ggggg', '.ggg.', '.ggg.', '.g.g.'] },
  { id: 'coat-two', x: 544, y: 283, table: ['..k..', '.bbb.', 'bbbbb', 'bbbbb', 'bbbbb', 'b.b.b', '.....'] },
  { id: 'shelf', x: 694, y: 313, table: ['kkkkkkkkkkkk'] },
  { id: 'slippers-one', x: 502, y: 461, table: ['g..g', 'g..g'] },
  { id: 'slippers-two', x: 550, y: 461, table: ['b..b', 'b..b'] },
  { id: 'pencil-marks', x: 472, y: 346, table: PENCIL_MARKS },
];

export const MUG_TABLES = [
  ['ggg.', 'gggg', 'gggg', 'ggg.'],
  ['.bbb', 'bbbb', 'bbbb', '.bbb'],
];

function drawCloth(context, inks, width, height) {
  context.fillStyle = inks.cloth;
  context.fillRect(0, 0, width, height);
  // 布的织孔
  context.fillStyle = inks.dark;
  for (let x = 0; x < width; x += STITCH) for (let y = 0; y < height; y += STITCH) context.fillRect(x, y, 0.7, 0.7);
  // 左右两边的红色锯齿
  for (let row = 0; row * STITCH < height; row += 1) {
    const offset = [0, 1, 2, 1][row % 4] * STITCH;
    for (const x of [6 + offset, 1266 - offset]) bakeTable(context, ['R'], inks, { x, y: row * STITCH, hasMargin: false });
  }
}

// pieces 是墙的每一段 { x, y, width, height }，绣成深色的针
function drawWalls(context, inks, pieces) {
  for (const { x, y, width, height } of pieces) {
    const row = 'K'.repeat(Math.floor(width / STITCH));
    const table = Array.from({ length: Math.floor(height / STITCH) }, () => row);
    if (table.length > 0) bakeTable(context, table, inks, { x, y, hasMargin: false });
  }
}

function drawField(context, inks) {
  DRIFT_PLACES.forEach(({ x, y }, index) => bakeTable(context, DRIFTS[index % DRIFTS.length], inks, { x, y, hasMargin: false }));
  for (const [x, y] of TREE_PLACES) bakeTable(context, TREE, inks, { x, y });
  for (const { table, x, y } of ROOM_PARTS) bakeTable(context, table, inks, { x, y, hasMargin: false });
  // 顶上两侧各三个图案，底边一整排
  [300, 360, 420, 816, 876, 936].forEach((x, index) => bakeTable(context, MOTIFS[index % MOTIFS.length], inks, { x, y: 114, hasMargin: false }));
  for (let index = 0; index < 20; index += 1) {
    bakeTable(context, MOTIFS[index % MOTIFS.length].slice(1), inks, { x: 42 + index * 60, y: 594, hasMargin: false });
  }
}

// 背景的内容不会改变，只在第一次用到时画成一个 texture
// wallPieces 只在场地上给出
function addSampler(scene, key, wallPieces) {
  if (!scene.textures.exists(key)) {
    const { width, height } = scene.scale;
    const texture = scene.textures.createCanvas(key, width, height);
    drawCloth(texture.getContext(), INKS, width, height);
    if (wallPieces !== undefined) {
      drawField(texture.getContext(), INKS);
      drawWalls(texture.getContext(), INKS, wallPieces);
    }
    texture.refresh();
  }
  scene.add.image(0, 0, key).setOrigin(0);
}

// 标题与结算画面四边的图案，每 10 针一个。左右两列停在锯齿的里面
const MOTIF_STEP = 10 * STITCH;
const BORDER_PLACES = [
  ...Array.from({ length: 20 }, (unused, index) => [6, 672].map((y) => ({ x: 42 + index * MOTIF_STEP, y }))).flat(),
  ...Array.from({ length: 10 }, (unused, index) => [42, 42 + 19 * MOTIF_STEP].map((x) => ({ x, y: 66 + index * MOTIF_STEP }))).flat(),
].map((place, index) => ({ ...place, key: `motif-${(index % MOTIFS.length) + 1}` }));

// 暂停时的布，中心比画面的中心低 centreShift，四行文字都在它上面
const PAUSE_LABEL = { width: 900, height: 420, centreShift: 64 };

// 一张表格单独画成的 texture，大小与表格相同，四周不加布
const tableTexture = (table) => ({ ...tableSize(table), draw: (context, inks) => bakeTable(context, table, inks, { hasMargin: false }) });

// 玩家图形大小的 texture，表格在中间
const figureTexture = (table) => ({
  width: PERSON_FIGURE.width,
  height: PERSON_FIGURE.height,
  draw: (context, inks) => bakeTable(context, table, inks, figureOrigin(table)),
});

// 脸的 texture 以表格的中心为中心。hasMargin 时四周有一格布，红色与白色的脸因此和身体分开
function faceTexture(table, hasMargin) {
  const { width, height } = tableSize(table);
  const margin = hasMargin ? STITCH : 0;
  return {
    width: width + margin * 2,
    height: height + margin * 2,
    draw: (context, inks) => bakeTable(context, table, inks, { x: margin, y: margin, hasMargin }),
  };
}

// 两个玩家的走动、蓄力、斜着冲撞、踢腿与脸，key 与 src/art.js 的 PLAYER_LOOKS 和 FACE_TEXTURES 相同
const peopleTextures = Object.fromEntries(
  ['', '-two'].flatMap((suffix, index) => {
    const { walk, runUp, dashDiagonal, snowKick, flat } = FIGURES[index];
    const { calm, warm, red, redder1, redder2, redder3, cold } = FACES[index];
    const face = `face${suffix}`;
    return [
      ...Object.entries({ walk, 'run-up': runUp, 'run-up-step': RUN_UP_STEPS[index], 'dash-diagonal': dashDiagonal, 'snow-kick': snowKick, flat }).map(([pose, table]) => [
        `player${suffix}-${pose}`,
        figureTexture(table),
      ]),
      [face, faceTexture(calm, false)],
      [`${face}-warm`, faceTexture(warm, false)],
      ...Object.entries({ red, 'redder-1': redder1, 'redder-2': redder2, 'redder-3': redder3, cold }).map(([heat, table]) => [`${face}-${heat}`, faceTexture(table, true)]),
    ];
  }),
);

// ---- look ----

const onSnow = { ink: 'dark', plate: 'snow', fontStyle: 'bold' };
const onThread = (plate) => ({ ink: 'snow', plate, fontStyle: 'bold' });

// 这个 look 的接口只让玩家的五种姿势进入游戏
const POSE_OF_STATE = { normal: 'stand', tired: 'tired', dash: 'dash', fly: 'fly', snow: 'snow' };

export const tornSampler = {
  id: 'torn-sampler',

  inks: INKS,

  roles: {
    ground: 'cloth',
    edge: 'snow',
    floor: 'cloth',
    wall: 'dark',
    light: 'cloth',
    fire: 'red',
    fireHeart: 'snow',
    face: 'snow',
    faceHot: 'red',
    faceInk: 'dark',
    chip: 'dark',
    control: 'dark',
  },

  texts: {
    title: onSnow,
    main: onSnow,
    quiet: onSnow,
    gain: onSnow,
    loss: onThread('dark'),
    chosen: onThread('red'),
    other: onSnow,
    // 正在走动的时钟与 "+1"，按玩家的线上色
    gainOne: onThread('green'),
    gainTwo: onThread('blue'),
  },

  fontFamily: "Georgia, 'Noto Serif', 'Hiragino Mincho ProN', 'Noto Serif CJK JP', 'Songti SC', serif",

  figure: PERSON_FIGURE,

  players: FIGURES.map((figure) =>
    Object.fromEntries(
      Object.entries(POSE_OF_STATE).map(([state, pose]) => [state, (context, inks) => bakeTable(context, figure[pose], inks, figureOrigin(figure[pose]))]),
    ),
  ),

  // 墙绣在背景里，art.js 的 addRoom 不再画地板与墙
  wallThickness: WALL_STITCHES * STITCH,

  // 停着的文字是缝上去的名牌：虚线针脚的颜色
  labels: { name: 'red', players: ['green', 'blue'], other: 'dark' },
  border: { places: BORDER_PLACES },
  // 结算画面里缩小一半的屋子从这张背景上剪下
  roomPicture: 'sampler-cloth',

  stitchSize: STITCH,
  facePlaces,
  holeRims,

  textures: {
    ...peopleTextures,
    hole: figureTexture(HOLES[0]),
    'hole-two': figureTexture(HOLES[1]),
    ...Object.fromEntries(THREADS.map((curves, index) => [`threads-${index + 1}`, { width: 72, height: 96, draw: (context, inks) => bakeThreads(context, curves, inks) }])),
    'rug-one': tableTexture(RUGS[0]),
    'rug-two': tableTexture(RUGS[1]),
    fire: tableTexture(FIRE_TABLE),
    ring: tableTexture(FACE_RING_TABLE),
    ...Object.fromEntries(RING_CLOSE_TABLES.map((table, index) => [`ring-close-${index + 1}`, tableTexture(table)])),
    shield: tableTexture(SHIELD_TABLES[0]),
    'shield-turned': tableTexture(SHIELD_TABLES[1]),
    star: tableTexture(STAR_TABLE),
    puff: tableTexture(PUFF_TABLE),
    mug: tableTexture(MUG_TABLES[0]),
    'mug-two': tableTexture(MUG_TABLES[1]),
    // 屋里人头旁的小房子：边框里带烟囱的尖顶，用他自己的线色，四周有一格布
    'inside-one': faceTexture(MOTIFS[0].map((row) => row.replaceAll('R', 'G')), true),
    'inside-two': faceTexture(MOTIFS[0].map((row) => row.replaceAll('R', 'B')), true),
    ...Object.fromEntries(MOTIFS.map((table, index) => [`motif-${index + 1}`, tableTexture(table)])),
  },

  grounds: {
    title(scene) {
      addSampler(scene, 'sampler-plain');
    },
    play(scene, inks, wallPieces) {
      addSampler(scene, 'sampler-cloth', wallPieces);
      return () => {};
    },
    // 一块带深色针脚的布盖在正在进行的一局上
    pause(scene, inks) {
      const { width, height } = scene.scale;
      const left = (width - PAUSE_LABEL.width) / 2;
      const top = (height - PAUSE_LABEL.height) / 2 + PAUSE_LABEL.centreShift;
      const graphics = scene.add.graphics();
      graphics.fillStyle(inks.cloth).fillRect(left, top, PAUSE_LABEL.width, PAUSE_LABEL.height);
      graphics.lineStyle(EDGE_WIDTH, inks.dark);
      for (let x = left + 12; x < left + PAUSE_LABEL.width - 12; x += 18) {
        for (const y of [top + 8, top + PAUSE_LABEL.height - 8]) graphics.lineBetween(x, y, x + 10, y);
      }
      for (let y = top + 12; y < top + PAUSE_LABEL.height - 12; y += 18) {
        for (const x of [left + 8, left + PAUSE_LABEL.width - 8]) graphics.lineBetween(x, y, x, y + 10);
      }
    },
    over(scene) {
      addSampler(scene, 'sampler-plain');
    },
  },
};
