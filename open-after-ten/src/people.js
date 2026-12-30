// 街上的八个人，与 Wenna、Osric 靠近时的样子，以及他们怎样动。规则的说明在 LOOK.md 的 P1 到 P8、C4 与 C7。
// 这个文件不使用 Phaser 与浏览器：每个 xxxRects 返回矩形的列表，art.js 把它们画成 texture；restPose 与 actPose 返回一个时刻的姿势。
//
// 坐标的原点是座位的 x 与柜台的上边缘，y 向上是负数。一个人分成能够各自移动的三块，由后向前是身体、头与一只手：
//   body      身体、脖子、领子、猫、伞。最下面多出 BODY_SPARE 像素，身体升高的时候它露出来
//   behind    头在脸后面的部分：头巾的结、听筒
//   front     头的其余部分：帽子、头发、耳朵
//   face      脸与下巴，边长 FACE_BLOCK 的方块。睁开的眼睛与 mark 的四周是 navy，两者之间留着皮肤
//   cuff      手的袖口的两行，边长 FACE_BLOCK 的方块：没有花纹的一行，与有衣服的花纹的一行
// 前四项由图形组成，每个图形的四周有一圈 navy。
// 一个图形是 { column, row, rows, block }：rows 的一个字母是一个边长 block 的方块，block 可以省略，那时是 BODY_BLOCK；
// column 与 row 总是以 BODY_BLOCK 计算。'.' 是空的，字母的 ink 在 LETTERS 里。

export const LIGHTS = ['none', 'coral', 'mint'];
export const MOODS = ['waiting', 'worried', 'served'];
// 头的样子：前三个的眼睛看着左边、右边与下面，blink 与 worriedBlink 闭着眼睛
// talk 是说话的时候张开的嘴，只有靠近的人有它；served 只有街上的人有
export const FACES = ['left', 'right', 'down', 'blink', 'worried', 'worriedBlink', 'talk', 'served'];
export const facesIn = (view) => FACES.filter((face) => face !== (view === 'near' ? 'served' : 'talk'));
// 静止的人在每种 mood 里的头
export const FACE_OF_MOOD = { waiting: 'down', worried: 'worried', served: 'served' };
// rest 放在柜台上，tap 是手指抬起的一刻，raised 举在肩膀旁边
export const HANDS = ['rest', 'tap', 'raised'];
// 每个 view 的第 0 列与第 0 行的位置，身体的列数。far 的标志在行 0 到 4 可以伸到更右边。near 没有 served
export const VIEWS = {
  far: { left: -136, top: -200, columnCount: 18, moods: MOODS },
  near: { left: -136, top: -264, columnCount: 18, moods: ['waiting', 'worried'] },
};
export const BODY_BLOCK = 8;
export const FACE_BLOCK = 4;
export const BODY_SPARE = BODY_BLOCK;
// 每个图形四周描边的宽度，单位是 world 像素。art.js 的其余图形也使用它，颜色是 role edge
export const EDGE_WIDTH = 4;

// 这里使用的全部 ink。null 是 look 自己的 ink，其余的是两种 ink 的混合：base 里加入 share 的 added
export const PERSON_INKS = {
  navy: null,
  cream: null,
  slate: null,
  personShade: { base: 'slate', added: 'navy', share: 0.15 },
  personDeep: { base: 'slate', added: 'navy', share: 0.4 },
  personCoral1: { base: 'slate', added: 'coral', share: 0.45 },
  personCoral2: { base: 'slate', added: 'coral', share: 0.65 },
  personCoral3: { base: 'slate', added: 'coral', share: 0.9 },
  personMint1: { base: 'slate', added: 'mint', share: 0.35 },
  personMint2: { base: 'slate', added: 'mint', share: 0.5 },
  personMint3: { base: 'slate', added: 'mint', share: 0.7 },
};

const LIT_INKS = {
  coral: ['personCoral1', 'personCoral2', 'personCoral3'],
  mint: ['personMint1', 'personMint2', 'personMint3'],
};

// 每个字母在没有光时的 ink，与有光时的 ink：数字是由暗到亮的第几步光。光从右边来
const LETTERS = {
  // 皮肤与浅色的布：背光的一面，然后是三步光
  b: { dark: 'slate', lit: 'personShade' },
  m: { dark: 'slate', lit: 0 },
  l: { dark: 'slate', lit: 1 },
  h: { dark: 'slate', lit: 2 },
  // 褶皱：g 在背光的一面，f 在受光的一面
  g: { dark: 'personShade', lit: 'personDeep' },
  f: { dark: 'personShade', lit: 0 },
  // 深色的布：p 背光，q 与 r 受光
  p: { dark: 'personShade', lit: 'personShade' },
  q: { dark: 'personShade', lit: 0 },
  r: { dark: 'personShade', lit: 1 },
  // 帽檐下的影子、头发与鼻子的影子，只在图形的里面使用
  d: { dark: 'personDeep', lit: 'personDeep' },
  // 衣服的花纹：x 在背光的 p 与 b 上，v 在受光的 q 与 m 上。它离图形的边缘至少一个方块
  x: { dark: 'personDeep', lit: 'personDeep' },
  v: { dark: 'personDeep', lit: 2 },
  n: { dark: 'navy', lit: 'navy' },
  c: { dark: 'cream', lit: 'cream' },
};
const PATTERN_LETTERS = 'xv';
// 脸的外面，那里什么也不画，所以下巴有自己的轮廓
const OUTSIDE = 'o';

function inkOf(letter, light) {
  const { dark, lit } = LETTERS[letter];
  if (light === 'none') return dark;
  return typeof lit === 'number' ? LIT_INKS[light][lit] : lit;
}

// 右边的眼睛是左边的镜像，pupil 在两只眼睛里的位置相同，所以两只眼睛看着同一个方向
const mirrored = (rows) => rows.map((line) => [...line].reverse().join(''));

// 眼睛的样子。waiting：高四格，下面的眼角是圆的；worried：高四格，pupil 的四周都是眼白；其余三种闭着，是皮肤上的 navy 线条：
// served 是两条弧线，blink 是平的，worriedBlink 靠近鼻子的一端更高
const WIDE_EYES = {
  waiting: ['ccccc', 'ccccc', 'ccccc', '.ccc.'],
  worried: ['.cccc', 'ccccc', 'ccccc', 'ccccc'],
  served: ['.....', '.nnn.', 'nn.nn'],
  blink: ['.....', '.....', 'nnnnn'],
  worriedBlink: ['.....', '...nn', 'nnnn.'],
};
const WIDE_PUPILS = { left: { column: 0, row: 1 }, right: { column: 3, row: 1 }, down: { column: 2, row: 2 }, worried: { column: 2, row: 1 } };
const SMALL_EYES = {
  waiting: ['cccc', 'cccc', 'cccc', '.cc.'],
  worried: ['.ccc', 'cccc', 'cccc', 'cccc'],
  served: ['....', '.nn.', 'n..n'],
  blink: ['....', '....', 'nnnn'],
  worriedBlink: ['....', '..nn', 'nnn.'],
};
const SMALL_PUPILS = { left: { column: 0, row: 1 }, right: { column: 2, row: 1 }, down: { column: 1, row: 2 }, worried: { column: 1, row: 1 } };

// 脖子一直伸到脸的后面，所以头升高 12 的时候，头与身体之间仍然是皮肤。下巴的影子在最下面两行
const NECK = ['bbmmll', 'bbmmll', 'bgmmfl', 'ggmfff'];

const FAR_PEOPLE = {
  // Wenna：包住头发的头巾，左边打结，一条宽的尾巴垂下来；圆脸，一缕头发，格子围裙与两条带子
  baker: {
    cuff: ['bbbmmmm', 'bxbvmvm'],
    body: [
      {
        column: 0,
        row: 13,
        rows: [
          '....ppxqqqqvqr....',
          '..pppxxqqqqvvqrr..',
          '.ppppxxqqqqvvqrrr.',
          '.ppdbxbvmvmvmdqrrr',
          'pppdxbxmvmvmvdqrrr',
          'pppdbxbvmvmvmdqrrr',
          'pppdxbxmvmvmvdqrrr',
          'pppdbbbmmmmmmdqrrr',
          'ppdxbxbvmvmvmvdqrr',
          'ppdbxbxmvmvmvmdqrr',
          'ppdxbxbvmvmvmvdqrr',
          'ppdbxbxmvmvmvmdqrr',
        ],
      },
      { column: 5, row: 10, rows: NECK },
    ],
    behind: [
      { column: 0, row: 4, rows: ['.bb', 'bbb', 'bdb', '.bb', 'bbb', 'bgb', 'bgb', 'bbb', 'bb.', 'b..'] },
    ],
    front: [{ column: 3, row: 1, rows: ['..pppqqr..', '.pppqdqqr.', 'pppdqqqdrr'] }],
    face: {
      column: 3,
      rows: [
        'pppppppddddddrrrrrrr',
        'pppppdddbdmdmddrrrrr',
        'pppddbbbbmmdmmllddrr',
        'ppdbbbbbbmmmmlllhhdr',
        'ppdbbbbbbmmmmlllhhdr',
        'ppdbbbbbbmmmmlllhhdr',
        'ppdbbbbbbmmmmlllhhdr',
        'ppdbbbbbbmmmmlllhhdr',
        'ppdgbbbbgmmmmllfhhdr',
        'ppdggbbbgmmmmlffhhdr',
        'ppdggbbbgmmmmlffhhdr',
        'ppdgbbbdddmmmlffhhdr',
        'ppdbbbbbbmmmmlllhhdr',
        'ppdbbbbbbmmmmlllhhdr',
        'pppdbbbbbmmmmlllhdrr',
        'opppdbbbbmmmmllldrro',
        'oopppddbbmmmmlddrroo',
        'ooooppppqqqqrrrroooo',
      ],
      eyes: { columns: [4, 12], row: 2, shapes: WIDE_EYES, pupils: WIDE_PUPILS },
      // 面粉在右边的脸颊上，边缘不齐
      mark: { column: 13, row: 9, rows: ['..ccc', '.cccc', 'ccccc', '..cc.'] },
      mouth: {
        column: 4,
        row: 13,
        shapes: {
          waiting: ['n......n', '.nnnnnn.', '..dddd..'],
          worried: ['...nnnn.', '..nnnnnn', '..nn..nn'],
          served: ['n......n', 'nn....nn', '.nnnnnn.', '..dddd..'],
        },
      },
    },
  },
  // Osric：高帽子与听筒，窄而长的脸，竖条的制服与一排五个扣子
  reader: {
    cuff: ['pppqqqq', 'pxpqvvq'],
    body: [
      {
        column: 0,
        row: 12,
        rows: [
          '.....pppqqrr......',
          '....pppddqqrrr....',
          '..ppxpxphqvqqqrr..',
          '.pppxpxpdqvqvqrrr.',
          'ppdpxpxphqvqvqdrrr',
          'ppdpxpxpdqvqvqdrrr',
          'ppdpxpxphqvqvqdrrr',
          'ppdpxpxpdqvqvqdrrr',
          'ppdpxpxphqvqvqdrrr',
          'ppdpxpxpdqvqvqdrrr',
          'ppdpxpxphqvqvqdrrr',
          'ppdpxpxpdqvqvqdrrr',
          'ppdpxpxpdqvqvqdrrr',
        ],
      },
      { column: 5, row: 10, rows: NECK },
    ],
    behind: [
      { column: 13, row: 5, rows: ['....h', '..mlh', 'mmllh', 'pmffh', '..mlh', '....h'] },
    ],
    front: [
      { column: 2, row: 7, rows: ['b', 'p'] },
      { column: 3, row: 0, rows: ['bbbmmmmllh', '.bgmmmmfl.', '.bgmmmmfl.'] },
      { column: 1, row: 3, rows: ['bbbbbmmmmmlllh'] },
    ],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
        'bdddddbbbmmmmlllllhh',
        'bdddbbbbbmmmmlllllhh',
        'bddbbbbbbmmmmlllllhh',
        'bbbbbbbbbmmmmlllllhh',
        'bbbbbbbbgmmmmlllllhh',
        'bbbbbbbbgmmmmlllllhh',
        'bbbbbbbbgmmmmlllllhh',
        'bbbbbbbbgmmmmlllllhh',
        'bbbbbbbbgmmmmlllllhh',
        'bggbbbbbgmmmllllffhh',
        'bbddddbggmmmlddddfhh',
        'obggggbgdddddlffffho',
        'oobgggbbbmmmlllffhoo',
        'ooobggbbbmmmlllfhooo',
        'oooobgbbbmmmllfhoooo',
        'ooooobbbgffflllooooo',
        'oooooobbbmmmlloooooo',
      ],
      eyes: { columns: [2, 13], row: 6, shapes: SMALL_EYES, pupil: ['n', 'n'], pupils: { ...SMALL_PUPILS, right: { column: 3, row: 1 } } },
      mark: { column: 8, row: 1, rows: ['...cccccccc', 'ccccccccccc', 'ccc........'] },
      mouth: {
        column: 6,
        row: 13,
        shapes: {
          waiting: ['........', 'nnnnnnnn', '..dddd..'],
          worried: ['..nnnn..', '.nnnnnn.', '.nn..nn.'],
          served: ['.......n', 'nn....nn', '.nnnnnn.', '..dddd..'],
        },
      },
    },
  },
  // Mirrin：右肩上竖着一只齿轮与一根弹簧，宽下巴，短发，工作服上两个带盖的口袋，左边的一个里插着锤子
  reseller: {
    cuff: ['ppppqqq', 'pxxxvvq'],
    body: [
      {
        column: 14,
        row: 0,
        // 弹簧，齿轮在它的上面，见 HABITS
        rows: ['', '', '', '', '', '.m.h', '.mm.', '..h.', '.mm.', '..h.', '.mm.', '..h.', '.mm.', '..h.'],
      },
      {
        column: 0,
        row: 13,
        rows: [
          '...ppbpqqqqmrrrr..',
          '.pppdbpqqqqmdqrrr.',
          'pppdhhhpqqqqqqdrrr',
          'pppdphppqqqqqqdrrr',
          'pppdbhbbqqbbbbdrrr',
          'pppdxxxxpqvvvvdrrr',
          'pppdxxxxpqvvvvdrrr',
          'pppdxxxxpqvvvvdrrr',
          'pppdxxxxpqvvvvdrrr',
          'pppdxxxxpqvvvvdrrr',
          'pppdxxxxpqvvvvdrrr',
          'pppdpxxppqqvvqdrrr',
        ],
      },
      { column: 5, row: 10, rows: NECK },
    ],
    behind: [],
    front: [{ column: 2, row: 3, rows: ['.pppqqqrrr.', 'p.........r', 'p.........r', 'p.........r', 'p.........r', 'p..........'] }],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddf',
        'dddbbbbbbmmmmmlllddf',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmllllfhh',
        'bbbbbbbbgmmmmlllffhh',
        'bbbbbbbbgmmmmllfffhh',
        'bbbbbbbbgmmmmmlffffh',
        'bbbbbbbbddmmddlfffhh',
        'bbbbbbbbbddddmlffhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bggbbbbbbmmmmmlllffh',
        'opgggggbbmmmmmlllffo',
        'ooppggbbddddddlfffoo',
        'oooobbbbbmmmmllloooo',
      ],
      eyes: {
        columns: [2, 13],
        row: 2,
        shapes: { ...WIDE_EYES, served: ['.....', 'nnnnn', 'n...n'] },
        pupils: WIDE_PUPILS,
      },
      mark: { column: 1, row: 9, rows: ['cccccc', 'cnnnnc', 'cccccc', 'cnnccc', 'cccccc'] },
      mouth: {
        column: 9,
        row: 12,
        shapes: {
          waiting: ['.........', 'nnnnnnnnn', '..ddddd..'],
          worried: ['..nnnnn..', 'nnnnnnnnn', 'nn.....nn'],
          served: ['nn.....nn', 'ncccccccn', '.ncccccn.', '..nnnnn..'],
        },
      },
    },
  },
  // Lorcan：舞台的领子一边高一边低，领结，尖下巴，梳平的头发，礼服的宽翻领在胸前合成一个尖角，下面是菱形
  poster: {
    cuff: ['pppqqqq', 'ppxvqvq'],
    body: [
      {
        column: 0,
        row: 13,
        rows: [
          '...pxxxqqqqvvvq...',
          '..ppxxxqqqqvvvqr..',
          '.ppppxxxqqvvvqrrr.',
          '.pppdpxxxvvvqdrrr.',
          'pppdpppxxvvqqqdrrr',
          'pppdppppxvqqqqdrrr',
          'pppdpxxpdqvvqqdrrr',
          'pppdxxxxdvvvvqdrrr',
          'pppdpxxpdqvvqqdrrr',
          'pppdppppdqqqqqdrrr',
          'pppdpxxpdqvvqqdrrr',
          'pppdxxxxdvvvvqdrrr',
        ],
      },
      { column: 5, row: 10, rows: NECK },
      { column: 13, row: 0, rows: ['....h', '...lh', '..llh', '..flh', '.mdlh', '.mdlh', 'mmdlh', 'mmdlh', 'mfdlh', 'mfdl.', 'mfdl.', 'mfl..'] },
      { column: 0, row: 8, rows: ['b..', 'bb.', 'bdb', '.bd'] },
      { column: 2, row: 12, rows: ['bbbgbbmmmmflll'] },
    ],
    behind: [],
    front: [{ column: 3, row: 2, rows: ['.ppqqqrrr.', 'pppqdqqrrr'] }],
    face: {
      column: 3,
      rows: [
        'pddddddddddddddddddd',
        'pbbbbbbbddddmlllllhf',
        'pbbbbbbbbddmmllllhhf',
        'bbbbbbbbgmmmmllllhhh',
        'bbbbbbbbbmmmmllllhhh',
        'bbbbbbbbgmmmmllllhhh',
        'bbbbbbbbgmmmmllllhhh',
        'bbdddbbbgmmmmlllffhh',
        'bdddbbbbdmmmmlllffhh',
        'bddbbbbbdmmmmllfffhh',
        'pdbbbbbbdmmmmlfffhhf',
        'pdbbbbbbddddmmlffhhf',
        'obgggbbbbmmmmllhfffo',
        'oobggbbbbmmmmllhffoo',
        'ooopgbbbbmmmmllffooo',
        'oooopbbbbmmmmlffoooo',
        'ooooopbbbffflffooooo',
        'oooooobbbmmmlloooooo',
      ],
      eyes: { columns: [3, 12], row: 2, shapes: WIDE_EYES, pupils: WIDE_PUPILS },
      // 亮片：四个尖角各是一个方块
      mark: { column: 3, row: 9, rows: ['..c..', '.ccc.', 'ccccc', '.ccc.', '..c..'] },
      mouth: {
        column: 11,
        row: 12,
        shapes: {
          waiting: ['.....n', 'nnnnn.', '.ddd..'],
          worried: ['.nnnn.', '.nnnn.', 'nn..nn'],
          served: ['n....n', 'nccccn', 'nccccn', '.nnnn.'],
        },
      },
    },
  },
  // 雨帽的长帽檐伸向右边，圆眼睛，肩膀缩在雨披里，雨披上是斜着的雨
  'stranger-0': {
    cuff: ['bbbbmmm', 'bxbbvmm'],
    body: [
      {
        column: 0,
        row: 12,
        rows: [
          '..bbbbbbmmmmll....',
          '.bxbbxbbvmmvmmm...',
          '.bbbxbbxmmvmmvdl..',
          'bbbxbbxbmvmmvmdll.',
          'bbxbbxbbvmmvmmdllh',
          'bxbbxbbxmmvmmvdllh',
          'bbbxbbxbmvmmvmdllh',
          'bbxbbxbbvmmvmmdllh',
          'bxbbxbbxmmvmmvdllh',
          'bbbxbbxbmvmmvmdllh',
          'bbxbbxbbvmmvmmdllh',
          'bxbbxbbxmmvmmvdllh',
          'bbbxbbxbmvmmvmdllh',
        ],
      },
      { column: 5, row: 10, rows: NECK },
    ],
    behind: [],
    front: [
      { column: 1, row: 4, rows: ['bb', 'bb', 'bg', 'bg', 'bg', 'bb', '.b', '.b'] },
      { column: 13, row: 4, rows: ['flllfllllhhh', 'fl..', 'fl..', 'fl..', 'fl..', 'l...', 'l...', 'l...'] },
      { column: 3, row: 1, rows: ['..bbpmmmfll.........', '.bbbgmmmmfllllhh....', 'bbbbgmmmmmfllllllhhh'] },
    ],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
        'ddddbbbbbbmmmllldddd',
        'dgbbbbbbbbmmmllllhhf',
        'dgbbbbbbbbmmmllllhhh',
        'dgbbbbbbbbmmmllllhhh',
        'dgbbbbbbbmmmmllllhhh',
        'dgbbbbbbgmmmmllllhhh',
        'dgbbbbbbbbmmmlllhhhh',
        'dgbbbbbbbgmmmlllhhhh',
        'dgbbbbbbggmmlllhhhhh',
        'gggbbbbbbdddllhhhhhh',
        'gggbbbbbbbmmllhhhhhh',
        'ggbbbbbbbbmmllhhhhhf',
        'ggbbbbbbbbmmmllhhhhf',
        'pggbbbbbbbmmmlllhhff',
        'oppbbbbbbbmmmllllhfo',
        'ooopppbbgfffllfffooo',
        'oooooobbbmmmlloooooo',
      ],
      eyes: {
        columns: [4, 12],
        row: 3,
        shapes: { ...SMALL_EYES, waiting: ['.cc.', 'cccc', 'cccc', '.cc.'] },
        pupils: SMALL_PUPILS,
      },
      // 湿的叶子，中间一条叶脉，下面是叶柄
      mark: { column: 13, row: 10, rows: ['...ccc', '.cccnc', 'cccncc', 'ccnccc', 'cnccc.', 'n.....'] },
      mouth: {
        column: 3,
        row: 12,
        shapes: {
          waiting: ['........', '.nnnnnn.', '..dddd..'],
          worried: ['..nnnn..', '..nnnn..', '..n..n..'],
          served: ['nn....nn', 'nccccccn', 'nccccccn', '.nnccnn.', '..nnnn..'],
        },
      },
    },
  },
  // 左肩上坐着一只猫，头让到右边，宽松的毛衣织成一道道折线
  'stranger-1': {
    cuff: ['pppqqqq', 'pxxqvqq'],
    body: [
      {
        column: 0,
        row: 13,
        rows: [
          '....ppppppppqqqr..',
          '..pxpxpxpxpvvqvdr.',
          '.pxpppxpppxqqvvdrr',
          'ppppxpppxppqvvqdrr',
          'pxpxpxpxpxpvvqvdrr',
          'ppxpppxpppxqqvvdrr',
          'ppppxpppxppqvvqdrr',
          'pxpxpxpxpxpvvqvdrr',
          'ppxpppxpppxqqvvdrr',
          'ppppxpppxppqvvqdrr',
          'pxpxpxpxpxpvvqvdrr',
          'ppxpppxpppxqqvvdrr',
        ],
      },
      { column: 10, row: 10, rows: NECK },
      {
        column: 0,
        row: 4,
        rows: ['b...m..', 'bb.bm..', 'bbbbm..', 'bnbnm..', 'bbcbm..', '.bbbm..', '.bgbmm.', '.bgbbm.', '.bgbbmm', 'bbbgbbm'],
      },
    ],
    behind: [],
    front: [{ column: 9, row: 3, rows: ['ppqqqrrr'] }],
    face: {
      column: 8,
      rows: [
        'pddddddddddddddddddf',
        'bdbbbbbbddddmmlllhdh',
        'pbbbbbbbbmmmmmlllhhf',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmllhhhh',
        'bdddbbbdddddmmlldddh',
        'bgggbbbbbmmmmmllfffh',
        'bbggbbbbbmmmmmllffhh',
        'bbggbbbbbmmmmmlffhhh',
        'bbbggbbbbmmmmmlffhhh',
        'pbbbbbbbbmmmmmlllhhf',
        'pbbbbbbbbmmmmmlllhhf',
        'opggbbbbbmmmmmllhffo',
        'oopggbbbbmmmmmllffoo',
        'oooppgbbbmmmmmlffooo',
        'oooooppbbmmmmffooooo',
      ],
      eyes: { columns: [3, 13], row: 1, shapes: SMALL_EYES, pupils: SMALL_PUPILS },
      // 奶油沾在鼻尖
      mark: { column: 7, row: 7, rows: ['..cc..', '.cccc.', 'cccccc', 'cccccc'] },
      mouth: {
        column: 6,
        row: 13,
        shapes: {
          waiting: ['........', 'nnnnnnnn', '..dddd..'],
          worried: ['..nnnn..', '.nnnnnn.', '.nn..nn.'],
          served: ['n......n', 'nn....nn', '.nnnnnn.', '..dddd..'],
        },
      },
    },
  },
  // 风把一缕长发吹向右边，细脖子，窄肩膀，大外套上三个大扣子，中间系着腰带
  'stranger-2': {
    cuff: ['pppqqqq', 'pxxvvvq'],
    body: [
      {
        column: 0,
        row: 10,
        rows: [
          '......bbml........',
          '......bbml........',
          '......gbmf........',
          '......ggmf........',
          '....pppgmfqrr.....',
          '...ppppxvqqqrr....',
          '..pppppxvqqqqrrr..',
          '..ppdpppdqqqqqdrr.',
          '..ppdppxvqqqqqdrr.',
          '..ppdppxvqqqqqdrr.',
          '..ppxxxxvvvvvvdrr.',
          '..ppxxxddvvvvvdrr.',
          '..ppxxxxvvvvvvdrr.',
          '..ppdppxvqqqqqdrr.',
          '..ppdppxvqqqqqdrr.',
        ],
      },
    ],
    behind: [],
    front: [
      { column: 2, row: 6, rows: ['b', 'p'] },
      { column: 13, row: 6, rows: ['h', 'f'] },
      { column: 3, row: 0, rows: ['......mmfll', '....bmmflll', '..bbgmmmfllll', 'bbbgmmmflll'] },
    ],
    face: {
      column: 3,
      rows: [
        'pddddddddddddddddddd',
        'pbbbbbbddddddmlllhhf',
        'pbbbbbbbddddmmlllhhf',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbddddbdmmmmmmddddhh',
        'bggggbbdmmmmmlffffhh',
        'bbggbbbdmmmmmllffhhh',
        'pbbbbbbbgmmmmllllhhf',
        'pgbbbbbbbmmmmmllllhf',
        'pgddbbbbbmmmmmlllhff',
        'pggddbbbbmmmmmllhfff',
        'opggddbbbmmmmmllfffo',
        'ooppbbbbbmmmmmlfffoo',
        'ooooppbbbmmmmlffoooo',
        'oooooopbbffmlfoooooo',
        'ooooooobbbmmlooooooo',
      ],
      eyes: {
        columns: [2, 14],
        row: 1,
        shapes: SMALL_EYES,
        pupils: SMALL_PUPILS,
      },
      // 衣夹从右边夹住鼻子：中间是弹簧，两条腿张开，下面的一条更长
      mark: { column: 8, row: 8, rows: ['.....cccc', 'cccccccc.', 'ccnncc...', 'cccccccc.', '.....cccc', '.......cc'] },
      mouth: {
        column: 6,
        row: 14,
        shapes: {
          waiting: ['......', 'nnnnnn', '.dddd.'],
          worried: ['.nnnn.', 'nnnnnn', 'nn..nn'],
          served: ['n....n', 'nn..nn', '.nnnn.'],
        },
      },
    },
  },
  // 收起的伞斜背在后面，卷起的布在左肩，弯的柄在右上；短鼻子，很大的下巴，宽肩膀，横条的衣服，围巾的一头垂在胸前
  'stranger-3': {
    cuff: ['pppqqqq', 'pxxvvvq'],
    body: [
      { column: 14, row: 0, rows: ['....hhh', '....h.h', '..llh..', 'mlll...', 'ml..'] },
      { column: 0, row: 7, rows: ['...b', '..bb', '.bdb', 'bbdb', 'bdbb', 'bdbb', 'bbb.'] },
      {
        column: 0,
        row: 12,
        rows: [
          '.....pppqqqrr.....',
          '...pppppqqqqqrr...',
          '.ppppppppqqqqqqqr.',
          'pxxxxxxxxvvvvvvvqr',
          'pppppppppqqqqqqdrr',
          'pppdpppppqqqqqdrrr',
          'pxxdxxxxxvvvvvdqrr',
          'pppdpppppqqqqqdrrr',
          'pppdpppppqqqqqdrrr',
          'pxxdxxxxxvvvvvdqrr',
          'pppdpppppqqqqqdrrr',
          'pppdpppppqqqqqdrrr',
          'pxxdxxxxxvvvvvdqrr',
        ],
      },
      { column: 6, row: 10, rows: NECK.slice(0, 3) },
      { column: 5, row: 13, rows: ['bbgbmmfmll'] },
    ],
    behind: [],
    front: [
      { column: 4, row: 3, rows: ['ppqqqqrrrr'] },
      { column: 3, row: 7, rows: ['b', 'g'] },
      { column: 14, row: 7, rows: ['h', 'f'] },
    ],
    face: {
      column: 4,
      rows: [
        'pddddddddddddddddddd',
        'bdbbbbbddddddmlllhdh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bdddbbbbgmmmmmllddhh',
        'bgggbbbbgmmmmmllffhh',
        'bbggbbbdddddmmlffhhh',
        'bbgggbbbbmmmmmlffhhh',
        'pbbggbbbbmmmmmlffhhf',
        'pbbbbbbbbmmmmmlllhhf',
        'pbbbbbbbbmmmmmlllhhf',
        'pgbbbbbbbmmmmmlllhff',
        'opggbbbbbmmmmmllfffo',
        'ooppgbgggfffffffffoo',
        'oooopbbbbmmmmllfoooo',
      ],
      eyes: { columns: [2, 14], row: 2, shapes: SMALL_EYES, pupils: SMALL_PUPILS },
      // 两条交叉的胶布
      mark: { column: 14, row: 9, rows: ['cc.cc', 'ccccc', '.ccc.', 'ccccc', 'cc.cc'] },
      mouth: {
        column: 2,
        row: 12,
        shapes: {
          waiting: ['..........', 'nnnnnnnnnn', '..dddddd..'],
          worried: ['..nnnnnn..', '.nnnnnnnn.', 'nn......nn'],
          served: ['nn......nn', 'nccccccccn', 'nccccccccn', '.nnnnnnnn.'],
        },
      },
    },
  },
};

// 提出问题的人靠近时的样子：头占上面的 23 行，下面是肩膀。sign 与 mark 和远处的相同
const NEAR_PEOPLE = {
  // 头巾包到下巴的下面，圆脸颊，睫毛，左边落下一缕头发
  baker: {
    body: [
      {
        column: 0,
        row: 23,
        rows: [
          '....ppxppqqqvqr...',
          '..pppxxppqqqvvqrr.',
          '.pppdbxbxmvmvmdqrr',
          'ppppdxbxbvmvmvdqrr',
          'ppppdbxbxmvmvmdqrr',
          'ppppdxbxbvmvmvdqrr',
          'ppppdbbbbmmmmmdqrr',
          'pppdxbxbxmvmvmvdqr',
          'pppdbxbxbvmvmvmdqr',
          'pppdxbxbxmvmvmvdqr',
        ],
      },
      { column: 6, row: 20, rows: ['bbmmll', 'bbmmll', 'bbmmll'] },
    ],
    behind: [
      { column: 0, row: 7, rows: ['..b', '.bb', 'bbb', 'bdb', '.bb', 'bbb', 'bgb', 'bgb', 'bbb', 'bgb', 'bgb', 'bbb', 'bbb', 'bb.', 'b..'] },
    ],
    front: [
      {
        column: 2,
        row: 0,
        rows: [
          '....ppqqqrr....',
          '..pppqqqqqrrr..',
          '.pppdqqqqdqrrr.',
          'ppppqqqdqqqqrrr',
          'ppdpqqqqqqqqdrr',
          'ppppqqqqqqqrrrr',
          'pppqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqdrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqdrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          '.pqqqqqqqqqqqr.',
          '.pqqqqqqqqqqqr.',
        ],
      },
      { column: 4, row: 20, rows: ['ppppqqqqrrr', '.pppdqqdrr.', '..ppqdqrr..'] },
    ],
    face: {
      column: 3,
      row: 6,
      rows: [
        'ppppppppppddddddrrrrrrrrrr',
        'ppppppddddbdmdmmddrrrrrrrr',
        'ppppdddbbdbdmmdmmlddrrrrrr',
        'pppnddbbbdbbmdmmmllhddnrrr',
        'ppdbnbbbbbbbmmmmmllllnhdrr',
        'ppdbbbbbbbbbmmmmmlllllhdrr',
        'ppdnbbbbbbbgmmmmlllllhndrr',
        'ppdbbbbbbbbgmmmmllllhhhdrr',
        'ppdbbbbbbbbgmmmmllllhhhdrr',
        'ppdbbbbbbbbgmmmmmllllhhdrr',
        'ppdbbbbbbbbgmmmmmllllhhdrr',
        'pddbbbbbbbbgmmmmmllllhhhdr',
        'pdddbbbbbbggmmmmmllllhhhdr',
        'pdbddbbbbbggmmmmmllllfhhdr',
        'pdggggbbbbggmmmmmlllfffhdr',
        'pdggggbbbbggmmmmmlllfffhdr',
        'pdggggbbbbbbmmmmmlllfffhdr',
        'pdbgggbbbdddmmddllllffhhdr',
        'pdbbggbbbbbdddmmllllffhhdr',
        'pdbbbbbbbbbbmmmmmllllhhhdr',
        'pdbbbbbbbbbbmmmmmllllhhhdr',
        'pdbbbbbbbbbbmmmmmllllhhhdr',
        'ppdbbbbbbbbbmmmmmllllhhdrr',
        'ppdgbbbbbbbbmmmmmllllhfdrr',
        'pppdgbbbbbbbmmmmmlllhfdrrr',
        'ppppddgbbbbbmmmmmllffddrrr',
        'oppppppdddbbmmmdddrrrrrrro',
        'ooppppppppqqqqqqrrrrrrrroo',
      ],
      eyes: {
        columns: [5, 15],
        row: 5,
        shapes: {
          waiting: ['cccccc', 'cccccc', 'cccccc', 'cccccc', '.cccc.'],
          worried: ['...ccc', '.ccccc', 'cccccc', 'cccccc', 'cccccc', '.cccc.'],
          blink: ['......', '......', '......', 'nnnnnn', '.nnnn.'],
          worriedBlink: ['......', '....nn', '..nnnn', 'nnnn..', 'nn....'],
        },
        pupil: ['nnn', 'nnn', 'nnn'],
        pupils: { left: { column: 0, row: 0 }, right: { column: 3, row: 0 }, down: { column: 2, row: 1 }, worried: { column: 2, row: 2 } },
      },
      mark: { column: 15, row: 14, rows: ['....ccc', '..ccccc', 'ccccccc', 'cccccc.', '.ccc...'] },
      mouth: {
        column: 7,
        row: 21,
        shapes: {
          waiting: ['n..........n', '.nnnnnnnnnn.', '..dddddddd..', '...dddddd...'],
          worried: ['...nnnnnn...', '..nnddddnn..', '..nnnnnnnn..', '..nn....nn..'],
        },
      },
    },
  },
  reader: {
    body: [
      {
        column: 0,
        row: 23,
        rows: [
          '...ppppddqqqqqr...',
          '..pxppxphqvqqvqr..',
          '.ppxppxpdqvqqvqrr.',
          'pppxppxphqvqqvqrrr',
          'pppxdpxpdqvqvdvqrr',
          'pppxdpxphqvqvdvqrr',
          'pppxdpxpdqvqvdvqrr',
          'pppxdpxphqvqvdvqrr',
          'pppxdpxpdqvqvdvqrr',
          'pppxdpxphqvqvdvqrr',
        ],
      },
      { column: 5, row: 19, rows: ['bbmmll', 'bbmmll', 'bbmmll', 'pggfff'] },
    ],
    behind: [{ column: 14, row: 9, rows: ['...h', '..lh', '.mlh', 'mmlh', 'mflh', 'gmfh', '.mlh', '..lh', '...h'] }],
    front: [
      { column: 1, row: 12, rows: ['b', 'p', 'p', 'b'] },
      { column: 5, row: 21, rows: ['bbmmll', 'pggfff'] },
      { column: 2, row: 0, rows: ['bbbbmmmmmllh', '.bbgmmmmmfl.', '.bbgmmmmmfl.', '.bbgmmmmmfl.', '.bbgmmmmmfl.', '.bggmmmmffl.'] },
      { column: 0, row: 6, rows: ['bbbbbbmmmmmllllh'] },
      { column: 5, row: 0, rows: ['.ccc.', 'cccnc', 'ccncc', 'ccccc', '.ccc.'] },
    ],
    face: {
      column: 2,
      row: 7,
      rows: [
        'dddddddddddddddddddddddd',
        'pddddddddddddddddddddddd',
        'bddddddbbbbmmmmmlllllhdf',
        'bdddbbbbbbbmmmmmlllllhhf',
        'bdbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbgmmmmmllllhhhh',
        'bbbbbbbbbbgmmmmmllllhhhh',
        'bbbbbbbbbbgmmmmmllllhhhh',
        'bbbbbbbbbbgmmmmmllllfhhh',
        'bbbbbbbbbbgmmmmmllllfhhh',
        'bbggbbbbbbgmmmmllllffhhh',
        'bbbggbbbbbgmmmmlllffhhhh',
        'pbbdddddbggmmmmdddddlhhf',
        'pggbbbbbbggmmmmmllllfffh',
        'bggggbbbbggmmmmmllffffhh',
        'bgggggbbdddgmmmdddffffhh',
        'obgggbbbbddddddfllfffhho',
        'obbggbbbbbbmmmmmllffhhho',
        'oobbggbbbbbmmmmmlfflhhoo',
        'ooobbgbbbbbmmmmmlflhhooo',
        'ooobbbbbbbbmmmmmlllhhooo',
        'oooobbbbbbbmmmmmlllhoooo',
        'oooopbbbbbbmmmmmllfhoooo',
        'ooooopbbbggfffmmlfhooooo',
        'oooooopbbbbmmmmlffoooooo',
      ],
      eyes: {
        columns: [2, 14],
        row: 8,
        shapes: {
          waiting: ['ccccccc', 'ccccccc', 'ccccccc', '.ccccc.'],
          worried: ['....ccc', '..ccccc', 'ccccccc', 'ccccccc', 'ccccccc', '.ccccc.'],
          blink: ['.......', '.......', 'nnnnnnn', '.nnnnn.'],
          worriedBlink: ['.....nn', '...nnnn', 'nnnnn..', 'nnn....'],
        },
        pupil: ['nn', 'nn', 'nn'],
        pupils: { left: { column: 0, row: 0 }, right: { column: 5, row: 0 }, down: { column: 3, row: 1 }, worried: { column: 3, row: 2 } },
      },
      mark: { column: 10, row: 2, rows: ['.....cccccccc', '.cccccccccccc', 'cccccccc.....'] },
      mouth: {
        column: 7,
        row: 21,
        shapes: {
          waiting: ['..........', 'nnnnnnnnnn', 'n........n', '...dddd...'],
          worried: ['...nnnn...', '..nnnnnn..', '..nnddnn..', '..nn..nn..'],
        },
      },
    },
  },
};

const PEOPLE_IN = { far: FAR_PEOPLE, near: NEAR_PEOPLE };

export const PEOPLE = Object.keys(FAR_PEOPLE);
export const peopleIn = (view) => Object.keys(PEOPLE_IN[view]);

// 手的皮肤，袖口的两行由 withCuff 放进 '#' 的位置。四根手指之间是描边的 navy，拇指在靠近身体的一边。
// place 是第一个方块的位置；rest 的手指搭在柜台的上边缘
const HAND_SHAPES = {
  rest: { place: { left: -128, top: -24 }, rows: ['..#######...', '..%%%%%%%...', '.bbbmmmllhh.', 'bbbbmmmlllhh', 'bnbbnmmnllnh', '..bb.mm.ll..'] },
  tap: { place: { left: -128, top: -24 }, rows: ['..#######...', '..%%%%%%%...', '.bbbmmmllhh.', 'bbbbmmmlllhh', '..bb.mm.ll..'] },
  // 上面的六行很窄，所以手举在脸的旁边的时候手指大部分看得见
  raised: {
    place: { left: -128, top: -116 },
    rows: ['..m.m.....', '..m.m.l...', 'b.m.m.l...', 'b.m.m.l...', 'b.m.m.l...', 'bnmnmnl...', 'bbmmmmlnhh', 'bbbmmmllhh', '.bbmmmlll.', '..bmmlll..', '.%%%%%%%..', '.#######..'],
  },
};
// '#' 是袖口没有花纹的一行，'%' 是有花纹的一行
const withCuff = (rows, [plain, patterned]) => rows.map((line) => line.replace('#######', plain).replace('%%%%%%%', patterned));

// 一个图形里同一行、同一种 ink 与 piece 的方块合成一个矩形。inkAt(letter) 返回 null 时那里是空的
function rowRects({ left, top, block, rows, piece, inkAt }) {
  return rows.flatMap((line, row) => {
    const rects = [];
    [...line].forEach((letter, column) => {
      const ink = letter === '.' ? null : inkAt(letter);
      if (ink === null) return;
      const x = left + column * block;
      const pieceHere = PATTERN_LETTERS.includes(letter) ? 'pattern' : piece;
      const last = rects.at(-1);
      if (last !== undefined && last.ink === ink && last.piece === pieceHere && last.x + last.width === x) last.width += block;
      else rects.push({ x, y: top + row * block, width: block, height: block, ink, piece: pieceHere });
    });
    return rects;
  });
}

// 每个矩形向外扩大 EDGE_WIDTH，在 bottom 停下
function edgeRects(rects, bottom = 0) {
  return rects.map(({ x, y, width, height }) => ({
    x: x - EDGE_WIDTH,
    y: y - EDGE_WIDTH,
    width: width + 2 * EDGE_WIDTH,
    height: Math.min(height + 2 * EDGE_WIDTH, bottom + EDGE_WIDTH - y),
    ink: 'navy',
    piece: 'edge',
  }));
}

const navyEverywhere = (letter) => (letter === OUTSIDE ? null : 'navy');
function shapeRects(place, light, bottom) {
  return [...edgeRects(rowRects({ ...place, inkAt: navyEverywhere }), bottom), ...rowRects({ ...place, inkAt: (letter) => inkOf(letter, light) })];
}
function layerRects({ left, top }, light, piece, { column, row, rows, block = BODY_BLOCK }, bottom = 0) {
  return shapeRects({ left: left + column * BODY_BLOCK, top: top + row * BODY_BLOCK, block, rows, piece }, light, bottom);
}

// 脸的方块 [行][列]，每一项是 { letter, piece }
function composeFace({ rows, eyes, mark, mouth }, look) {
  const isClosed = ['blink', 'worriedBlink', 'served'].includes(look);
  // 看着三个方向的眼睛有同样的外形；闭上眼睛的时候嘴不变；说话的时候眼睛看着下面的刀
  const eyeShape = ['left', 'right', 'down', 'talk'].includes(look) ? 'waiting' : look;
  const mouthShape = { worried: 'worried', worriedBlink: 'worried', talk: 'worried', served: 'served' }[look] ?? 'waiting';
  const cells = rows.map((line) => [...line].map((letter) => ({ letter, piece: 'face' })));
  const stamp = (column, row, shape, piece) =>
    shape.forEach((line, y) =>
      [...line].forEach((letter, x) => {
        if (letter !== '.') cells[row + y][column + x] = { letter, piece };
      }),
    );
  // 图形的四周一个方块以内都是 navy
  const stampOnNavy = (column, row, shape, piece) => {
    shape.forEach((line, y) =>
      [...line].forEach((letter, x) => {
        if (letter !== '.') stamp(column + x - 1, row + y - 1, ['nnn', 'nnn', 'nnn'], 'band');
      }),
    );
    stamp(column, row, shape, piece);
  };
  const shape = eyes.shapes[eyeShape];
  const stampEye = isClosed ? stamp : stampOnNavy;
  stampEye(eyes.columns[0], eyes.row, shape, 'eyes');
  stampEye(eyes.columns[1], eyes.row, mirrored(shape), 'eyes');
  if (!isClosed) {
    const pupil = eyes.pupils[look === 'talk' ? 'down' : look];
    for (const column of eyes.columns) stamp(column + pupil.column, eyes.row + pupil.row, eyes.pupil ?? ['nn', 'nn'], 'band');
  }
  stampOnNavy(mark.column, mark.row, mark.rows, 'mark');
  stamp(mouth.column, mouth.row, mouth.shapes[mouthShape], 'mouth');
  return cells;
}

function faceRects({ left, top }, light, face, look) {
  const cells = composeFace(face, look);
  return cells.flatMap((line, row) => {
    const rects = [];
    line.forEach(({ letter, piece }, column) => {
      if (letter === OUTSIDE) return;
      const ink = inkOf(letter, light);
      const x = left + column * FACE_BLOCK;
      const last = rects.at(-1);
      if (last?.ink === ink && last.piece === piece && last.x + last.width === x) last.width += FACE_BLOCK;
      else rects.push({ x, y: top + row * FACE_BLOCK, width: FACE_BLOCK, height: FACE_BLOCK, ink, piece });
    });
    return rects;
  });
}

function drawingOf(person, view, light) {
  const drawing = PEOPLE_IN[view][person];
  if (drawing === undefined) throw new Error(`no ${view} view of "${person}"`);
  if (!LIGHTS.includes(light)) throw new Error(`unknown light "${light}"`);
  return drawing;
}

// 以下的矩形都是 { x, y, width, height, ink, piece }，按绘制的次序排列，后面的盖住前面的。
// piece 是 'edge'、'body'、'pattern'、'head'、'face'、'band'、'eyes'、'mark'、'mouth' 或 'hand'

// 背光的布，每隔一行换成更深的一级，图形边缘的方块不变
const withShadeRows = (rows) => rows.map((line, row) => (row % 2 === 0 ? line : line.replaceAll(/(?<=[^.])p(?=[^.])/g, 'd')));

// 身体一直画到柜台的上边缘下面 BODY_SPARE 像素，那里重复它的最后一行。hasShadeRows 是 look 的 personStyle.rows
export function bodyRects(person, light = 'none', view = 'far', hasShadeRows = false) {
  const frame = VIEWS[view];
  const rowCount = -frame.top / BODY_BLOCK;
  return drawingOf(person, view, light).body.flatMap((layer) => {
    // 站在柜台上的图形是衣服
    if (layer.row + layer.rows.length < rowCount) return layerRects(frame, light, 'body', layer, BODY_SPARE);
    const rows = [...layer.rows, layer.rows.at(-1)];
    return layerRects(frame, light, 'body', { ...layer, rows: hasShadeRows ? withShadeRows(rows) : rows }, BODY_SPARE);
  });
}

// look 是 FACES 的一项，near 没有 served
export function headRects(person, look, light = 'none', view = 'far') {
  const { behind, front, face } = drawingOf(person, view, light);
  if (!facesIn(view).includes(look)) throw new Error(`the ${view} view has no face "${look}"`);
  const frame = VIEWS[view];
  const place = { left: frame.left + face.column * BODY_BLOCK, top: frame.top + (face.row ?? 4) * BODY_BLOCK };
  return [
    ...behind.flatMap((layer) => layerRects(frame, light, 'head', layer)),
    ...edgeRects(rowRects({ ...place, block: FACE_BLOCK, rows: face.rows, piece: 'face', inkAt: navyEverywhere })),
    ...front.flatMap((layer) => layerRects(frame, light, 'head', layer)),
    ...faceRects(place, light, face, look),
  ];
}

// pose 是 HANDS 的一项
export function handRects(person, pose, light = 'none') {
  const { cuff } = drawingOf(person, 'far', light);
  const { place, rows } = HAND_SHAPES[pose];
  return shapeRects({ ...place, block: FACE_BLOCK, rows: withCuff(rows, cuff), piece: 'hand' }, light);
}

// 每个人的习惯（LOOK.md 的 P4），街上的八个人有它：
//   period   两次之间的秒数，第一次在 BREATHS 的 start
//   anchor   这一块跟着 'head'、'body' 或 'counter' 移动
//   shapes   一直看得见的一块的几种样子，第一种是静止的样子，每一种是一个图形，写法与身体的相同
//   bits     短暂出现的一块的几种样子，它没有描边，跟着头或者身体；没有写的人没有它
//   at(s, count)  一次习惯开始之后 s 秒的样子，count 是第几次：{ shape, y, bit: { shape, y }, headY, handX, hand }，
//                 没有写的与静止的时候相同，数值是另外移动的像素；shape 或 bit 是 null 时它看不见
const HABITS = {
  // 把面团向前推两次，面粉从脸颊掉下来
  baker: {
    period: 4.1,
    anchor: 'counter',
    shapes: {
      round: { column: 8, row: 23, block: FACE_BLOCK, rows: ['.cccc.', 'cccccc', 'ccccll', 'clllll'] },
      pressed: { column: 8, row: 23.5, block: FACE_BLOCK, rows: ['.ccccc', 'cccccl', 'clllll'] },
    },
    bits: { flour: { column: 9.5, row: 11, block: FACE_BLOCK, rows: ['c...c', '..c..'] } },
    bitAnchor: 'head',
    at: (s) => {
      const isPushing = s < 0.25 || (s >= 0.5 && s < 0.75);
      return { shape: isPushing ? 'pressed' : 'round', handX: isPushing ? 8 : 0, bit: s < 0.6 ? { shape: 'flour', y: Math.floor(s / 0.1 + 1e-6) * 4 } : null };
    },
  },
  // 帽子上的表盘，一根针在两个位置之间跳
  reader: {
    period: 1.0,
    anchor: 'head',
    shapes: {
      up: { column: 6, row: 0, block: FACE_BLOCK, rows: ['.cccc.', 'cccncc', 'cccncc', 'ccnccc', 'cccccc', '.cccc.'] },
      right: { column: 6, row: 0, block: FACE_BLOCK, rows: ['.cccc.', 'cccccc', 'cccnnc', 'ccnccc', 'cccccc', '.cccc.'] },
    },
    at: (s) => ({ shape: s < 0.5 ? 'right' : 'up' }),
  },
  // 肩上的齿轮转半个齿
  reseller: {
    period: 1.4,
    anchor: 'body',
    shapes: {
      still: { column: 14, row: 0, rows: ['.m.l.h.', '.mllhh.', 'mll.lhh', '.ml.lh.', 'mlllhhh'] },
      turned: { column: 14, row: 0, rows: ['m..l..h', '.mllhh.', '.ml.lh.', 'mll.lhh', '.mllhh.'] },
    },
    at: (s) => ({ shape: s < 0.7 ? 'turned' : 'still' }),
  },
  // 抬起下巴，领结跟着升高，脸上的星星闪一下
  poster: {
    period: 5.3,
    anchor: 'body',
    shapes: { bow: { column: 6, row: 14, rows: ['b..l', 'bnnl', 'b..l'] } },
    bits: { spark: { column: 4, row: 8, block: FACE_BLOCK, rows: ['..cc..', '..cc..', 'cccccc', 'cccccc', '..cc..', '..cc..'] } },
    bitAnchor: 'head',
    at: (s) => ({ headY: s < 0.6 ? -8 : 0, y: s < 0.6 ? -4 : 0, bit: s >= 0.2 && s < 0.4 ? { shape: 'spark', y: 0 } : null }),
  },
  // 雨帽的帽檐下挂着一滴水，它落下 56 像素，下一滴再长出来
  'stranger-0': {
    period: 1.7,
    anchor: 'head',
    shapes: { drop: { column: 18.5, row: 4, block: FACE_BLOCK, rows: ['c', 'c'] } },
    at: (s) => {
      if (s >= 0.7) return {};
      return s < 0.4 ? { y: Math.min(56, Math.floor(s / 0.4 * 14 + 1) * 4) } : { shape: null };
    },
  },
  // 猫的尾巴摆到另一边，每第三次猫闭上眼睛
  'stranger-1': {
    period: 1.8,
    anchor: 'body',
    shapes: {
      right: { column: 0, row: 14, rows: ['.b.', '.b.', '.b.', '.bb', '..b', '.bb'] },
      left: { column: 0, row: 14, rows: ['.b.', '.b.', '.b.', 'bb.', 'b..', 'bb.'] },
    },
    bits: { catBlink: { column: 0, row: 7, block: FACE_BLOCK, rows: ['bbbbbbbb', 'bbnnbbnn'] } },
    bitAnchor: 'body',
    at: (s, count) => ({ shape: s < 0.9 ? 'left' : 'right', bit: count % 3 === 2 && s < 0.4 ? { shape: 'catBlink', y: 0 } : null }),
  },
  // 风里的一缕头发
  'stranger-2': {
    period: 0.8,
    anchor: 'head',
    shapes: {
      high: { column: 14, row: 0, rows: ['lfllhhh', 'lfllh..'] },
      low: { column: 14, row: 0, rows: ['lfllh..', 'lfllhhh'] },
    },
    at: (s) => ({ shape: s < 0.4 ? 'low' : 'high' }),
  },
  // 手指敲四下，围巾的一头跟着动
  'stranger-3': {
    period: 3.7,
    anchor: 'body',
    shapes: {
      down: { column: 9, row: 14, rows: ['ml', 'mf', 'ml', 'mf', 'ml', 'mf', 'm.'] },
      aside: { column: 9, row: 14, rows: ['ml', 'mf', 'ml', 'mf', 'ml', 'mf', '.l'] },
    },
    at: (s) => {
      const isUp = s < 4 * 0.12 && s % 0.12 < 0.06;
      return { hand: isUp ? 'tap' : 'rest', shape: isUp ? 'aside' : 'down' };
    },
  },
};
export const HABIT_PERIODS = Object.fromEntries(Object.entries(HABITS).map(([person, { period }]) => [person, period]));
export const habitShapesOf = (person) => Object.keys(HABITS[person].shapes);
export const bitShapesOf = (person) => Object.keys(HABITS[person].bits ?? {});
const stillHabitOf = (person) => habitShapesOf(person)[0];

export const habitRects = (person, shape, light = 'none') => layerRects(VIEWS.far, light, 'habit', HABITS[person].shapes[shape]);
export function bitRects(person, shape, light = 'none') {
  const { column, row, rows, block } = HABITS[person].bits[shape];
  return rowRects({ left: VIEWS.far.left + column * BODY_BLOCK, top: VIEWS.far.top + row * BODY_BLOCK, block, rows, piece: 'habit', inkAt: (letter) => inkOf(letter, light) });
}

// 一个静止的人的全部矩形，身体在柜台的上边缘停下
export function personRects(person, mood = 'waiting', light = 'none', view = 'far') {
  if (!VIEWS[view].moods.includes(mood)) throw new Error(`the ${view} view has no mood "${mood}"`);
  const body = bodyRects(person, light, view)
    .filter(({ y }) => y < 0)
    .map((rect) => ({ ...rect, height: Math.min(rect.height, -rect.y) }));
  const habit = view === 'far' ? habitRects(person, stillHabitOf(person), light) : [];
  return [...body, ...handRects(person, mood === 'served' ? 'raised' : 'rest', light), ...headRects(person, FACE_OF_MOOD[mood], light, view), ...habit];
}

// ---- 怎样动 ----
//
// 一个姿势是 { face, headX, headY, bodyY, hand, handX, handY, habit, bit }：face 是 FACES 的一项，hand 是 HANDS 的一项，
// habit 与 bit 是 { shape, x, y } 或者 null，其余是离静止的位置多少像素。靠近的人没有 habit 与 bit

// 每个人呼吸的周期与开始的时刻，单位是秒。周期互相不同，所以三个人从不一起动
export const BREATHS = {
  baker: { period: 2.6, start: 0 },
  reader: { period: 3.4, start: 0.37 },
  reseller: { period: 2.2, start: 0.74 },
  poster: { period: 3.0, start: 1.11 },
  'stranger-0': { period: 2.8, start: 1.48 },
  'stranger-1': { period: 3.8, start: 1.85 },
  'stranger-2': { period: 2.0, start: 2.22 },
  'stranger-3': { period: 3.2, start: 2.59 },
};
const BREATH_HEIGHT = 4;
// 两次眨眼相隔呼吸周期的这么多倍，第一次在呼吸开始之后 firstShare 个周期
const BLINK = { periodShare: 1.7, firstShare: 0.7, seconds: 0.12 };

// 从 start 开始、每 period 秒重复一次的动作，已经进行了多少秒
const secondsInto = (seconds, start, period) => (((seconds - start) % period) + period) % period;

// 亮着的方块变少的时候（LOOK.md 的 P6）：从 LOW_BLOCKS 起呼吸更快，并且每 GLANCE.period 秒看一眼自己的机器部分；
// 从 WORRIED_BLOCKS 起头向两边摇，手沿着柜台移近身体
const LOW_BLOCKS = 4;
const WORRIED_BLOCKS = 2;
const LOW_BREATH_SHARE = 0.7;
const GLANCE = { period: 1.5, seconds: 0.4 };
const SHAKE = { distance: 4, stepSeconds: 0.125 };
const CLUTCH_X = 8;
// 得到果子的人把手举到这里，离举在肩膀旁边的位置多少像素，这样手离开他的嘴。SERVED_LIFTS 里的人的手停在肩膀旁边
const SERVED_LIFT = { x: -12, y: -40 };
const SERVED_LIFTS = { baker: { x: 0, y: 0 }, 'stranger-0': { x: 0, y: 0 } };
const servedLiftOf = (person) => SERVED_LIFTS[person] ?? SERVED_LIFT;

// 习惯的一块与短暂出现的一块在哪里，跟着头或者身体
function followingPieces(person, { headX, headY, bodyY }, { shape = stillHabitOf(person), y = 0, bit = null } = {}) {
  const { anchor, bitAnchor } = HABITS[person];
  const places = { head: { x: headX, y: headY }, body: { x: 0, y: bodyY }, counter: { x: 0, y: 0 } };
  const follow = (piece, place) => ({ shape: piece.shape, x: place.x, y: place.y + piece.y });
  return { habit: shape === null ? null : follow({ shape, y }, places[anchor]), bit: bit === null ? null : follow(bit, places[bitAnchor]) };
}

// 等着的人的姿势。seconds 是 scene 的时间，gaze 是 'left'、'right' 或 'down'，isStill 表示减少动态效果；
// mood 是 MOODS 的一项，litCount 是他亮着的方块
export function restPose(person, { seconds, gaze, isStill }, mood, litCount) {
  const isWorried = mood === 'worried' || (mood === 'waiting' && litCount > 0 && litCount <= WORRIED_BLOCKS);
  const pose = { face: isWorried ? 'worried' : gaze, headX: 0, headY: 0, bodyY: 0, hand: 'rest', handX: isWorried ? CLUTCH_X : 0, handY: 0 };
  if (mood === 'served') {
    const { x, y } = servedLiftOf(person);
    const happy = { ...pose, face: 'served', hand: 'raised', handX: x, handY: y };
    return { ...happy, ...followingPieces(person, happy) };
  }
  if (isStill) return { ...pose, ...followingPieces(person, pose) };
  const { start, period: calmPeriod } = BREATHS[person];
  const isLow = litCount <= LOW_BLOCKS;
  const period = calmPeriod * (isLow ? LOW_BREATH_SHARE : 1);
  const isBlinking = secondsInto(seconds, start + BLINK.firstShare * period, BLINK.periodShare * period) < BLINK.seconds;
  if (isWorried) {
    const headX = secondsInto(seconds, start, 2 * SHAKE.stepSeconds) < SHAKE.stepSeconds ? -SHAKE.distance : SHAKE.distance;
    const shaking = { ...pose, headX, face: isBlinking ? 'worriedBlink' : 'worried' };
    return { ...shaking, ...followingPieces(person, shaking) };
  }
  const y = secondsInto(seconds, start, period) < period / 2 ? -BREATH_HEIGHT : 0;
  const face = isLow && secondsInto(seconds, start, GLANCE.period) < GLANCE.seconds ? 'right' : gaze;
  const { period: habitPeriod, at } = HABITS[person];
  const sinceHabit = secondsInto(seconds, start, habitPeriod);
  const habit = at(sinceHabit, Math.round((seconds - start - sinceHabit) / habitPeriod));
  const resting = { ...pose, face: isBlinking ? 'blink' : face, headY: y + (habit.headY ?? 0), bodyY: y, hand: habit.hand ?? 'rest', handX: habit.handX ?? 0 };
  return { ...resting, ...followingPieces(person, resting, habit) };
}

// 每个动作从开始到结束的毫秒，与身体沉到柜台后面的一段：[从第几毫秒, 到第几毫秒, 从多少像素, 到多少像素]。
// squint 与 raise 是一直保持的姿势
export const SUNK_BELOW_COUNTER = 208;
export const ACTS = {
  hop: { milliseconds: 160 },
  flinch: { milliseconds: 200 },
  squint: { milliseconds: 0 },
  raise: { milliseconds: 0 },
  served: { milliseconds: 620, sink: [300, 620, 0, SUNK_BELOW_COUNTER] },
  lost: { milliseconds: 900, sink: [250, 900, 0, SUNK_BELOW_COUNTER] },
  arrive: { milliseconds: 220, sink: [0, 220, 160, 0] },
  // 靠近的人开始问一个问题，嘴每 MOUTH_MILLISECONDS 张开或合上
  speak: { milliseconds: 1200 },
};
const MOUTH_MILLISECONDS = 160;
const JUMP = { height: 12, milliseconds: 140, count: 2 };
const LOST_WIDE_MILLISECONDS = 200;
// 光柱靠近的时候，举起的手移到眼睛前面
const SHIELD = { x: 20, y: -48 };

// 动作进行到 share 的时候，setSunk 使用的像素
export function sunkIn(act, share) {
  const { milliseconds, sink } = ACTS[act];
  if (sink === undefined) return 0;
  const [from, to, first, last] = sink;
  const progress = Math.min(1, Math.max(0, (share * milliseconds - from) / (to - from)));
  return Math.round(first + (last - first) * progress);
}

// 动作进行到 share 的时候的姿势，share 从 0 到 1。still 是这个人静止的时候的姿势，动作从呼吸的最低点开始
export function actPose(person, act, share, still, view) {
  const pose = poseInAct(person, act, share, still, view);
  return { ...pose, ...followingPieces(person, pose) };
}
function poseInAct(person, act, share, still, view) {
  const closedFace = still.face === 'worried' ? 'worriedBlink' : 'blink';
  if (act === 'hop') return { ...still, headY: share < 1 ? -8 : 0 };
  if (act === 'flinch') return { ...still, face: closedFace, headX: -8 };
  if (act === 'squint') return { ...still, face: closedFace, hand: 'raised', handX: SHIELD.x, handY: SHIELD.y };
  if (act === 'raise') return { ...still, hand: 'raised', handX: 0 };
  if (act === 'arrive') return still;
  if (act === 'speak') {
    const isOpen = share < 1 && Math.floor((share * ACTS.speak.milliseconds) / MOUTH_MILLISECONDS) % 2 === 1;
    return isOpen ? { ...still, face: view === 'near' ? 'talk' : 'worried' } : still;
  }
  if (act === 'served') {
    const lift = servedLiftOf(person);
    const jump = (share * ACTS.served.milliseconds) / JUMP.milliseconds;
    // 跳起的高度是方块的整数倍
    const height = jump < JUMP.count ? Math.round((JUMP.height * Math.sin(Math.PI * (jump % 1))) / FACE_BLOCK) * FACE_BLOCK : 0;
    return { ...still, face: 'served', hand: 'raised', headY: -height, bodyY: -Math.min(height, BODY_SPARE), handX: lift.x, handY: lift.y - height };
  }
  if (act === 'lost') {
    const isWide = share * ACTS.lost.milliseconds < LOST_WIDE_MILLISECONDS;
    return { ...still, face: isWide ? 'worried' : 'worriedBlink', headY: isWide ? 0 : 8 };
  }
  throw new Error(`unknown act "${act}"`);
}
