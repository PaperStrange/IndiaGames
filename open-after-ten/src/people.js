// 街上的八个人，与 Wenna、Osric 靠近时的样子。规则的说明在 LOOK.md 的 C4 与 C7。
// 这个文件不使用 Phaser 与浏览器：personRects 返回矩形的列表，drawPerson 把它们画在一个 Phaser Graphics 上。
//
// 坐标的原点是座位的 x 与柜台的上边缘，y 向上是负数。每个人是一组图形，由后向前画，每个图形的四周有一圈 navy：
//   behind    在脸的后面：身体、领子、猫、伞
//   front     头的其余部分：帽子、头发、耳朵
//   face      脸与下巴，边长 FACE_BLOCK 的方块。睁开的眼睛与 mark 的四周是 navy，两者之间留着皮肤
// 一个图形是 { column, row, rows, block }：rows 的一个字母是一个边长 block 的方块，block 可以省略，那时是 BODY_BLOCK；
// column 与 row 总是以 BODY_BLOCK 计算。'.' 是空的，字母的 ink 在 LETTERS 里。

export const LIGHTS = ['none', 'coral', 'mint'];
export const MOODS = ['waiting', 'worried', 'served'];
// 每个 view 的第 0 列与第 0 行的位置，身体的列数与行数。far 的标志在行 0 到 4 可以伸到更右边。near 没有 served
export const VIEWS = {
  far: { left: -136, top: -200, columnCount: 18, rowCount: 25, moods: MOODS },
  near: { left: -136, top: -264, columnCount: 18, rowCount: 33, headRowCount: 23, moods: ['waiting', 'worried'] },
};
export const BODY_BLOCK = 8;
export const FACE_BLOCK = 4;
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
  n: { dark: 'navy', lit: 'navy' },
  c: { dark: 'cream', lit: 'cream' },
};
// 脸的外面，那里什么也不画，所以下巴有自己的轮廓
const OUTSIDE = 'o';

function inkOf(letter, light) {
  const { dark, lit } = LETTERS[letter];
  if (light === 'none') return dark;
  return typeof lit === 'number' ? LIT_INKS[light][lit] : lit;
}

// 右边的眼睛是左边的镜像，pupil 在两只眼睛里的位置相同，所以两只眼睛看着同一个方向
const mirrored = (rows) => rows.map((line) => [...line].reverse().join(''));

// 三种眼睛。waiting：眼皮压着 pupil，下面是眼白；worried：高四格，pupil 的四周都是眼白；served：闭着，两条 navy 的弧线
const WIDE_EYES = {
  waiting: ['ccccc', 'ccccc', '.ccc.'],
  worried: ['.cccc', 'ccccc', 'ccccc', 'ccccc'],
  served: ['.....', '.nnn.', 'nn.nn'],
};
const SMALL_EYES = {
  waiting: ['cccc', 'cccc', 'cccc'],
  worried: ['.ccc', 'cccc', 'cccc', 'cccc'],
  served: ['....', '.nn.', 'n..n'],
};

const FAR_PEOPLE = {
  // Wenna：包住头发的头巾，左边打结，一条宽的尾巴垂下来；圆脸，一缕头发，围裙
  baker: {
    behind: [
      {
        column: 0,
        row: 13,
        rows: [
          '....pppqqqqrrr....',
          '..pppbbqqqqmmrrr..',
          '.ppppbbqqqqmmqrrr.',
          '.pppdbbqqqqmmqrrrr',
          'ppppdbbmmmmmlfqrrr',
          'ppppdbbmmmmmllfqrr',
          'pppdbbbgmmmfllfqrr',
          'pppdbbbgmmmfllfqrr',
          'ppdbbbbggggflllfrr',
          'ppdbbbbgmmmfllllqr',
          'bbdbbbbgmmmfllllfl',
          'bbbdbbbbmmmmllllll',
        ],
      },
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
        'ooooppppddddrrrroooo',
      ],
      eyes: { columns: [4, 12], row: 2, shapes: WIDE_EYES, pupils: { waiting: { column: 2, row: 0 }, worried: { column: 2, row: 1 } } },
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
  // Osric：高帽子与听筒，窄而长的脸，扣紧的制服
  reader: {
    behind: [
      {
        column: 0,
        row: 12,
        rows: [
          '.....pppqqrr......',
          '....pppbmmqrrr....',
          '...pppppdmqqrrr...',
          '..ppppppdqqqqrrr..',
          '.pppdpppdmqqqrdrr.',
          '.pppdpppdqqqqrdrr.',
          '.pppdbbbdmqqqrdrr.',
          '.pppdbgbdqqqqrdrr.',
          '.pppdbbbdmqqqrdrr.',
          '.pppdpppdqqqqrdrr.',
          '.pppdpppdmqqqrdrr.',
          '.bbbdpppdqqqqrdll.',
          '.bbbdpppdmqqqrdll.',
        ],
      },
      { column: 13, row: 5, rows: ['....h', '..mlh', 'mmllh', 'gmffh', '..mlh', '....h'] },
    ],
    front: [
      { column: 2, row: 7, rows: ['b', 'g'] },
      { column: 3, row: 0, rows: ['bbbmmmmllh', '.bgmmmmfl.', '.bgmmmmfl.'] },
      { column: 1, row: 3, rows: ['bbbbbmmmmmlllh'] },
      // 帽子上的表盘与它的一根针
      { column: 6, row: 0, block: FACE_BLOCK, rows: ['.cccc.', 'cccncc', 'cccncc', 'ccnccc', 'cccccc', '.cccc.'] },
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
      eyes: { columns: [2, 13], row: 6, shapes: SMALL_EYES, pupil: ['n', 'n'], pupils: { waiting: { column: 1, row: 0 }, worried: { column: 1, row: 1 } } },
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
  // Mirrin：右肩上竖着一只齿轮与一根弹簧，宽下巴，短发，工作服
  reseller: {
    behind: [
      {
        column: 14,
        row: 0,
        rows: ['.m.l.h.', '.mllhh.', 'mll.lhh', '.ml.lh.', 'mlllhhh', '.m.h', '.mm.', '..h.', '.mm.', '..h.', '.mm.', '..h.', '.mm.', '..h.'],
      },
      {
        column: 0,
        row: 13,
        rows: [
          '...pppbbmmmqqrbl..',
          '.ppppppbmmqqqrblr.',
          'pppppppdmqqqqrblrr',
          'ppppdppdqqqqqrblrr',
          'ppppdppdqqqqqrblrr',
          'ppppdbbdqqmllrblrr',
          'ppppdbgdqqmflrblrr',
          'ppppdbbdqqmllrblrr',
          'pppddppdqqqqqrblrr',
          'bbbbdppdqqqqqrfrrr',
          'bbbbbpdqqqqqqlllll',
          'bbbbdpdqqqqqrlllll',
        ],
      },
    ],
    front: [{ column: 2, row: 3, rows: ['.pppqqqrrr.', 'p.........r', 'p.........r', 'p.........r', 'p.........r', 'p..........'] }],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
        'dddbbbbbbmmmmmlllddd',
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
        'oopgggbbddddddlfffoo',
        'oooobbbbbmmmmllloooo',
      ],
      eyes: {
        columns: [2, 13],
        row: 2,
        shapes: { waiting: ['ccccc', 'ccccc'], worried: WIDE_EYES.worried, served: ['.....', 'nnnnn', 'n...n'] },
        pupils: { waiting: { column: 2, row: 0 }, worried: { column: 2, row: 1 } },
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
  // Lorcan：舞台的领子一边高一边低，领结，尖下巴，梳平的头发，长礼服
  poster: {
    behind: [
      {
        column: 0,
        row: 13,
        rows: [
          '...ppbbbmmmllrr...',
          '..pppbbgmmfllrrr..',
          '.ppppdbbmmllfrrrr.',
          '.ppppdbbgfllfrrrr.',
          'pppdppdbmmlfqrrdrr',
          'pppdppdbgflfqrrdrr',
          'pppdpppdmlfqqrrdrr',
          'pppdpppdmlfqqrrdrr',
          '.ppdpppdmlfqqrrdr.',
          '.bbdppppdfqqqrrdl.',
          '.bbbdpppdqqqqrrlll',
          '..bbbbpddqqqqllll.',
        ],
      },
      { column: 13, row: 0, rows: ['....h', '...lh', '..llh', '..dlh', '.mdlh', '.mdlh', 'mmdlh', 'mmdlh', 'mfdlh', 'mfdl.', 'mfdl.', 'mfl..'] },
      { column: 0, row: 8, rows: ['b..', 'bb.', 'bdb', '.bd'] },
      { column: 2, row: 12, rows: ['bbbgbbmmmmflll'] },
    ],
    front: [
      { column: 3, row: 2, rows: ['.ppqdqrrr.', 'pppqdqqrrr'] },
      { column: 6, row: 14, rows: ['b..l', 'bnnl', 'b..l'] },
    ],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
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
      eyes: { columns: [3, 12], row: 2, shapes: WIDE_EYES, pupils: { waiting: { column: 3, row: 0 }, worried: { column: 2, row: 1 } } },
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
  // 雨帽的长帽檐伸向右边，圆眼睛，肩膀缩在雨披里
  'stranger-0': {
    behind: [
      {
        column: 0,
        row: 12,
        rows: [
          '..bbbbgmmmmfll....',
          '.bbbgbbgmmmflll...',
          '.bbbgbbgmmmflllf..',
          'bbbbgbbbgmmfllllf.',
          'bbbgbbbbgmmfllllfh',
          'bbbgbbbbgmmmfllllh',
          'bbbgbbbbgmmmflllfh',
          'bbgbbbbbgmmmfllllf',
          'bbgbbbbbbgmmmfllll',
          'gbgggbggggfmfffflf',
          '..ppppppdqqqqrrr..',
          '..bbppppdqqqqrll..',
          '..bbppppdqqqqrll..',
        ],
      },
    ],
    front: [
      { column: 1, row: 4, rows: ['bb', 'bb', 'bg', 'bg', 'bg', 'bb', '.b', '.b'] },
      { column: 13, row: 4, rows: ['flllfllllhhh', 'fl..', 'fl..', 'fl..', 'fl..', 'l...', 'l...', 'l...'] },
      { column: 3, row: 1, rows: ['..bbgmmmfll.........', '.bbbgmmmmfllllhh....', 'bbbbgmmmmmfllllllhhh'] },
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
        'gggbbbbbbbmmmlllhhff',
        'oggbbbbbbbmmmllllhfo',
        'ooopggbbgfffllfffooo',
        'oooooobbbmmmlloooooo',
      ],
      eyes: {
        columns: [4, 12],
        row: 3,
        shapes: { ...SMALL_EYES, waiting: ['.cc.', 'cccc', 'cccc', '.cc.'] },
        pupils: { waiting: { column: 2, row: 1 }, worried: { column: 1, row: 1 } },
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
  // 左肩上坐着一只猫，头让到右边，宽松的毛衣
  'stranger-1': {
    behind: [
      {
        column: 0,
        row: 13,
        rows: [
          '....pppppppqqrrr..',
          '..ppppppppbbmlqrr.',
          '.pppppppppbbmlqrrr',
          'pppppppppppdqqqrrr',
          'pppppppppppdqqqrrr',
          'pppppdpppppdqqqrdr',
          'pppppdpppppmqqqrdr',
          'pppppdpppppdqqqrdr',
          'pppppdpppppdqqqrdr',
          'pppppdpppppmqqqrdr',
          'bbbbbdpppppdqqqldl',
          'bbbbbbppppddqqqlll',
        ],
      },
      { column: 10, row: 12, rows: ['bbmmll'] },
    ],
    front: [
      {
        column: 0,
        row: 4,
        rows: ['b...m..', 'bb.bm..', 'bbbbm..', 'bnbnm..', 'bbcbm..', '.bbbm..', '.bgbmm.', '.bgbbm.', '.bgbbmm', 'bbbgbbm', '.b.....', '.b.....', '.b.....', '.bb....', '..b....', '.bb....'],
      },
      { column: 9, row: 3, rows: ['ppqqqrrr'] },
    ],
    face: {
      column: 8,
      rows: [
        'dddddddddddddddddddd',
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
        'ooopggbbbmmmmmlffooo',
        'ooooopgbbmmmmffooooo',
      ],
      eyes: { columns: [3, 13], row: 1, shapes: SMALL_EYES, pupils: { waiting: { column: 1, row: 0 }, worried: { column: 1, row: 1 } } },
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
  // 风把一缕长发吹向右边，细脖子，窄肩膀，大外套
  'stranger-2': {
    behind: [
      {
        column: 0,
        row: 12,
        rows: [
          '......gbmf........',
          '......gbmf........',
          '....pppgmfqrr.....',
          '...ppppbdmqqrrr...',
          '..pppppbdmqqqrrr..',
          '..ppdpppdqqqqrdrr.',
          '..ppdpppdmqqqrdrr.',
          '..ppdpppdqqqqrdrr.',
          '..ppdpppdmqqqrdrr.',
          '..ppdbbpdqqqqrdrr.',
          '..ppdgbpdmqqqrdrr.',
          '..bbdpppdqqqqrdll.',
          '..bbdpppdqqqqrdll.',
        ],
      },
    ],
    front: [
      { column: 2, row: 6, rows: ['b', 'g'] },
      { column: 13, row: 6, rows: ['h', 'f'] },
      { column: 3, row: 0, rows: ['......mmflllfllhhh', '....bmmfllllfllh..', '..bbgmmmfllll.....', 'bbbgmmmflll.......'] },
    ],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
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
        'oopgbbbbbmmmmmlfffoo',
        'oooopgbbbmmmmlffoooo',
        'oooooopbbffmlfoooooo',
        'ooooooobbbmmlooooooo',
      ],
      eyes: {
        columns: [2, 14],
        row: 1,
        shapes: { ...SMALL_EYES, waiting: ['cccc', 'cccc', '.cc.'] },
        pupils: { waiting: { column: 1, row: 0 }, worried: { column: 1, row: 1 } },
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
  // 收起的伞斜背在后面，卷起的布在左肩，弯的柄在右上；短鼻子，很大的下巴，宽肩膀
  'stranger-3': {
    behind: [
      { column: 14, row: 0, rows: ['....hhh', '....h.h', '..llh..', 'mlll...', 'ml..'] },
      { column: 0, row: 7, rows: ['...b', '..bb', '.bdb', 'bbdb', 'bdbb', 'bdbb', 'bbb.'] },
      {
        column: 0,
        row: 12,
        rows: [
          '.....bbbmmlll.....',
          '...pppbbmmllrrr...',
          '.pppppppdqqqrrrrr.',
          'ppppppppdqqqqrrrrr',
          'ppppppppdqqqqrrrrr',
          'pppdppppdqqqqrrdrr',
          'pppdbbppdqqmlrrdrr',
          'pppdgbppdqqflrrdrr',
          'pppdppppdqqqqrrdrr',
          'pppdppppdqqqqrrdrr',
          'pppdppppdqqqqrrdrr',
          'bbbdppppdqqqqrrlll',
          'bbbbdpppdqqqqrllll',
        ],
      },
    ],
    front: [
      { column: 4, row: 3, rows: ['ppqqqqrrrr'] },
      { column: 3, row: 7, rows: ['b', 'g'] },
      { column: 14, row: 7, rows: ['h', 'f'] },
    ],
    face: {
      column: 4,
      rows: [
        'dddddddddddddddddddd',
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
        'oopggbgggfffffffffoo',
        'oooopbbbbmmmmllfoooo',
      ],
      eyes: { columns: [2, 14], row: 2, shapes: SMALL_EYES, pupils: { waiting: { column: 1, row: 0 }, worried: { column: 1, row: 1 } } },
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

// 提出问题的人靠近时的样子：头占上面的 headRowCount 行，下面是肩膀。sign 与 mark 和远处的相同
const NEAR_PEOPLE = {
  // 头巾包到下巴的下面，圆脸颊，睫毛，左边落下一缕头发
  baker: {
    behind: [
      {
        column: 0,
        row: 23,
        rows: [
          '....pppppqqqrrr...',
          '..ppppbbqqqmmrrrr.',
          '.pppppbbqqqmmqrrrr',
          'ppppddbbqqqmmqqrrr',
          'ppppdbbbbmmmmlfqrr',
          'pppddbbbbmmmmllfrr',
          'pppdbbbbgmmmfllfrr',
          'ppddbbbbgmmmfllfqr',
          'ppdbbbbbgmmmmflllr',
          'ppdbbbbgggggfffllr',
        ],
      },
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
          'dpqqqqqqqqqqqrd',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'ppqqqqqqqqqqqrr',
          'dpqqqqqqqqqqqrd',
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
        'ooppppppppddddddrrrrrrrroo',
      ],
      eyes: {
        columns: [5, 15],
        row: 5,
        shapes: {
          waiting: ['cccccc', 'cccccc', 'cccccc', 'cccccc', '.cccc.'],
          worried: ['...ccc', '.ccccc', 'cccccc', 'cccccc', 'cccccc', '.cccc.'],
        },
        pupil: ['nnn', 'nnn', 'nnn'],
        pupils: { waiting: { column: 2, row: 0 }, worried: { column: 2, row: 2 } },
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
    behind: [
      {
        column: 0,
        row: 23,
        rows: [
          '...pppbbmmlrrr....',
          '..ppppbbmmlqrrr...',
          '.ppppppddqqqrrrr..',
          'ppppppppdmqqqrrrr.',
          'pppdppppdqqqqrrdrr',
          'pppdppppdmqqqrrdrr',
          'pppdbbbbdqqqqrrdrr',
          'pppdbgggdmqqqrrdrr',
          'pppdbbbbdqqqqrrdrr',
          'pppdppppdmqqqrrdrr',
        ],
      },
      { column: 14, row: 9, rows: ['...h', '..lh', '.mlh', 'mmlh', 'mflh', 'gmfh', '.mlh', '..lh', '...h'] },
    ],
    front: [
      { column: 1, row: 12, rows: ['b', 'g', 'g', 'b'] },
      { column: 5, row: 21, rows: ['bbmmll', 'gggfff'] },
      { column: 2, row: 0, rows: ['bbbbmmmmmllh', '.bbgmmmmmfl.', '.bbgmmmmmfl.', '.bbgmmmmmfl.', '.bbgmmmmmfl.', '.bggmmmmffl.'] },
      { column: 0, row: 6, rows: ['bbbbbbmmmmmllllh'] },
      { column: 5, row: 0, rows: ['.ccc.', 'cccnc', 'ccncc', 'ccccc', '.ccc.'] },
    ],
    face: {
      column: 2,
      row: 7,
      rows: [
        'dddddddddddddddddddddddd',
        'dddddddddddddddddddddddd',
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
        },
        pupil: ['nn', 'nn', 'nn'],
        pupils: { waiting: { column: 3, row: 0 }, worried: { column: 3, row: 2 } },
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

// 一个图形里同一行、同一种 ink 的方块合成一个矩形。inkAt(letter) 返回 null 时那里是空的
function rowRects({ left, top, block, rows, piece, inkAt }) {
  return rows.flatMap((line, row) => {
    const rects = [];
    [...line].forEach((letter, column) => {
      const ink = letter === '.' ? null : inkAt(letter);
      const last = rects.at(-1);
      const x = left + column * block;
      if (ink !== null && last !== undefined && last.ink === ink && last.x + last.width === x) last.width += block;
      else if (ink !== null) rects.push({ x, y: top + row * block, width: block, height: block, ink, piece });
    });
    return rects;
  });
}

// 每个矩形向外扩大 EDGE_WIDTH，在柜台的上边缘停下
function edgeRects(rects) {
  return rects.map(({ x, y, width, height }) => ({
    x: x - EDGE_WIDTH,
    y: y - EDGE_WIDTH,
    width: width + 2 * EDGE_WIDTH,
    height: Math.min(height + 2 * EDGE_WIDTH, EDGE_WIDTH - y),
    ink: 'navy',
    piece: 'edge',
  }));
}

function layerRects({ left, top }, light, piece, { column, row, rows, block = BODY_BLOCK }) {
  const place = { left: left + column * BODY_BLOCK, top: top + row * BODY_BLOCK, block, rows, piece };
  const outline = rowRects({ ...place, inkAt: () => 'navy' });
  return [...edgeRects(outline), ...rowRects({ ...place, inkAt: (letter) => inkOf(letter, light) })];
}

// 脸的方块 [行][列]，每一项是 { letter, piece }
function composeFace({ rows, eyes, mark, mouth }, mood) {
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
  const shape = eyes.shapes[mood];
  const stampEye = mood === 'served' ? stamp : stampOnNavy;
  stampEye(eyes.columns[0], eyes.row, shape, 'eyes');
  stampEye(eyes.columns[1], eyes.row, mirrored(shape), 'eyes');
  const pupil = eyes.pupils[mood];
  if (pupil !== undefined) for (const column of eyes.columns) stamp(column + pupil.column, eyes.row + pupil.row, eyes.pupil ?? ['nn', 'nn'], 'band');
  stampOnNavy(mark.column, mark.row, mark.rows, 'mark');
  stamp(mouth.column, mouth.row, mouth.shapes[mood], 'mouth');
  return cells;
}

function faceRects({ left, top }, light, face, mood) {
  const cells = composeFace(face, mood);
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

// 一个人的矩形 { x, y, width, height, ink, piece }，按绘制的次序排列，后面的盖住前面的。
// piece 是 'edge'、'body'、'head'、'face'、'band'、'eyes'、'mark' 或 'mouth'
export function personRects(person, mood = 'waiting', light = 'none', view = 'far') {
  const drawing = PEOPLE_IN[view][person];
  const frame = VIEWS[view];
  if (drawing === undefined) throw new Error(`no ${view} view of "${person}"`);
  if (!frame.moods.includes(mood)) throw new Error(`the ${view} view has no mood "${mood}"`);
  if (!LIGHTS.includes(light)) throw new Error(`unknown light "${light}"`);
  const { behind, front, face } = drawing;
  const place = { left: frame.left + face.column * BODY_BLOCK, top: frame.top + (face.row ?? 4) * BODY_BLOCK };
  const faceShape = rowRects({ ...place, block: FACE_BLOCK, rows: face.rows, piece: 'face', inkAt: (letter) => (letter === OUTSIDE ? null : 'navy') });
  return [
    ...behind.flatMap((layer) => layerRects(frame, light, 'body', layer)),
    ...edgeRects(faceShape),
    ...front.flatMap((layer) => layerRects(frame, light, 'head', layer)),
    ...faceRects(place, light, face, mood),
  ];
}

// colors 是 ink 的名称到 0xrrggbb 的对照；(x, y) 是座位的 x 与柜台的上边缘在 graphics 里的位置
export function drawPerson(graphics, colors, { person, mood, light, view, x, y }) {
  for (const rect of personRects(person, mood, light, view)) {
    if (colors[rect.ink] === undefined) throw new Error(`no color for the ink "${rect.ink}"`);
    graphics.fillStyle(colors[rect.ink]).fillRect(x + rect.x, y + rect.y, rect.width, rect.height);
  }
  return graphics;
}

const channelsOf = (color) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));

// 由 look 的 inks（'#rrggbb'）算出 PERSON_INKS 里每个 ink 的 0xrrggbb
export function personColors(inks) {
  const mix = ({ base, added, share }) => {
    const [from, to] = [channelsOf(inks[base]), channelsOf(inks[added])];
    return from.reduce((number, value, at) => number * 256 + Math.round(value + (to[at] - value) * share), 0);
  };
  const plain = (name) => channelsOf(inks[name]).reduce((number, value) => number * 256 + value, 0);
  return Object.fromEntries(Object.entries(PERSON_INKS).map(([name, mixture]) => [name, mixture === null ? plain(name) : mix(mixture)]));
}
