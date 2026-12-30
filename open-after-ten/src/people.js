// 街上的八个人，与 Wenna、Osric 靠近时的样子。规则的说明在 LOOK.md 的 C4 与 C7。
// 这个文件不使用 Phaser 与浏览器：personRects 返回矩形的列表，drawPerson 把它们画在一个 Phaser Graphics 上。
//
// 坐标的原点是座位的 x 与柜台的上边缘，y 向上是负数。每个人是一组图形，由后向前画，每个图形的四周有一圈 navy：
//   behind    在脸的后面：身体、领子、猫、伞
//   front     头的其余部分：帽子、头发、耳朵、下巴
//   face      脸，边长 FACE_BLOCK 的方块。眼睛与 mark 的四周是 navy，嘴有三种样子
// 一个图形是 { column, row, rows }：rows 的一个字母是一个边长 BODY_BLOCK 的方块，'.' 是空的，字母的 ink 在 LETTERS 里。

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
  d: { dark: 'personDeep', lit: 'personDeep' },
  n: { dark: 'navy', lit: 'navy' },
  c: { dark: 'cream', lit: 'cream' },
};

function inkOf(letter, light) {
  const { dark, lit } = LETTERS[letter];
  if (light === 'none') return dark;
  return typeof lit === 'number' ? LIT_INKS[light][lit] : lit;
}

// 右边的眼睛是左边的镜像，pupil 在两只眼睛里的位置相同，所以两只眼睛看着同一个方向
const mirrored = (rows) => rows.map((line) => [...line].reverse().join(''));

const FAR_PEOPLE = {
  // Wenna：头巾在左边打结，围裙，圆脸，大鼻子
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
      { column: 0, row: 5, rows: ['bbm', 'bgb', 'bbb', 'b.m', 'b.m', 'b.m', 'g.m', 'b.g', 'b.m', 'b.m', '..m'] },
    ],
    front: [
      { column: 3, row: 1, rows: ['..bbmmll..', '.bgmmffll.', 'bbgmmmfllh'] },
      { column: 13, row: 7, rows: ['h', 'h', 'h'] },
      { column: 4, row: 12, rows: ['bbbmmlll'] },
    ],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
        'dbbbbbbbbmmmmmllllhd',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbnnnnnnllllhhh',
        'bbbbbbbnnnnnnllllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bggbbbbbmmmmmlllffhh',
        'ggggbbbbmmmmmllffffh',
        'bggggbbbmmmmmlfffffh',
        'bbggbbdddddddmlfffhh',
        'bbbbbbbbmmmmmmlllhhh',
        'bbbbbbbbmmmmmmlllhhh',
        'dbbbbbbbmmmmmmlllhhd',
        'odbbbbgggggfffllhhdo',
      ],
      eyes: {
        columns: [2, 13],
        row: 2,
        shapes: {
          waiting: ['.ccc.', 'ccccc', 'ccccc'],
          worried: ['..ccc', 'ccccc', 'ccccc', 'ccccc'],
          served: ['.....', '.ccc.', 'cc.cc'],
        },
        pupils: { waiting: { column: 2, row: 1 }, worried: { column: 2, row: 1 } },
      },
      mark: { column: 6, row: 8, rows: ['cccccccc', 'cccccccc'] },
      mouth: {
        column: 6,
        row: 12,
        shapes: {
          waiting: ['........', 'nnnnnnnn', '.dddddd.'],
          worried: ['.nnnnnn.', 'nnnnnnnn', 'nn....nn'],
          served: ['nn....nn', 'nccccccn', '.nnnnnn.'],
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
      { column: 5, row: 12, rows: ['bbmmll'] },
      { column: 3, row: 0, rows: ['bbbmmmmllh', '.bgmmmmfl.', '.bgmmmmfl.'] },
      { column: 1, row: 3, rows: ['bbbbbmmmmmlllh'] },
      { column: 6, row: 0, rows: ['ccn', 'cnc', 'ccc'] },
    ],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
        'dbbbbbbbbmmmmlllllhd',
        'bbbgggbbbmmmmlllllhh',
        'bbbbbbbbbmmmmlllllhh',
        'bbbbbbbbbmmmmlllllhh',
        'bbbbbbbbgnnnnlllllhh',
        'bbbbbbbbgnnnnlllllhh',
        'bbbbbbbbgmmmmlllllhh',
        'bggbbbbbgmmmllllffhh',
        'bgggbbbbgmmmlllfffhh',
        'dbgggbbggmmmllfffhhd',
        'dbbggbbgdddddlffhhhd',
        'dbbbbbbbbmmmlllfhhhd',
        'ddbbbbbbbmmmllllhhdd',
        'dddbbbbbbmmmlllhhddd',
        'ddddbbbbgffflllhdddd',
      ],
      eyes: {
        columns: [3, 13],
        row: 4,
        shapes: {
          waiting: ['cccc', 'cccc', 'cccc'],
          worried: ['..cc', 'cccc', 'cccc', 'cccc'],
          served: ['....', '.cc.', 'cccc', 'c..c'],
        },
        pupil: ['n', 'n'],
        pupils: { waiting: { column: 2, row: 1 }, worried: { column: 2, row: 1 } },
      },
      mark: { column: 8, row: 1, rows: ['..ccccccccc', 'ccc......cc'] },
      mouth: {
        column: 6,
        row: 12,
        shapes: {
          waiting: ['.......', 'nnnnnnn', '..ddd..'],
          worried: ['..nnn..', '.nnnnn.', '.nn.nn.'],
          served: ['nn...nn', 'ncccccn', '.nnnnn.'],
        },
      },
    },
  },
  // Mirrin：右肩上的架子挂着旧零件，宽下巴，短发，工作服
  reseller: {
    behind: [
      {
        column: 14,
        row: 0,
        rows: ['mlllllll', 'm.l..h..', 'm.l.lhh.', 'm.l.lhh.', 'm...', 'mlll', 'm.l.', 'm.l.', 'mlfh', 'mlhh', 'm...', 'm...', 'm...', 'm...'],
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
    front: [
      { column: 2, row: 3, rows: ['.pppqqqrrr.', 'p.........r', 'p.........r', 'p.........r', 'p.........r', 'p..........'] },
      { column: 3, row: 12, rows: ['bbbbmmllll'] },
    ],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
        'ddbbbbbbbmmmmmlllhdd',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbnnnnmmlllhhh',
        'bbbbbbbbnnnnmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmllllhhh',
        'bbbbbbbbgmmmmlllfhhh',
        'bbbbbbbbgmmmmllfffhh',
        'bbbbbbbggmmmmmlffffh',
        'bbbbbbbdggmmmddlffhh',
        'bbbbbbbbbddddmmlfhhh',
        'bggbbbbbbmmmmmlllhhh',
        'bgggbbbbbmmmmmlllffh',
        'bgggbbbbbmmmmmllfffh',
        'bggggbbbddddddllfffh',
      ],
      eyes: {
        columns: [2, 13],
        row: 2,
        shapes: {
          waiting: ['.....', 'ccccc', 'ccccc'],
          worried: ['...cc', 'ccccc', 'ccccc', '.ccc.'],
          served: ['.....', 'ccccc', 'c...c'],
        },
        pupils: { waiting: { column: 2, row: 1 }, worried: { column: 2, row: 1 } },
      },
      mark: { column: 1, row: 7, rows: ['.ccccc', 'cccccc', 'cccccc', 'ccccc.'] },
      mouth: {
        column: 5,
        row: 12,
        shapes: {
          waiting: ['...........', 'nnnnnnnnnnn', '...ddddd...'],
          worried: ['..nnnnnnn..', 'nnnnnnnnnnn', 'nn.......nn'],
          served: ['nn.......nn', 'nncccccccnn', '..nnnnnnn..'],
        },
      },
    },
  },
  // Lorcan：舞台的领子一边高一边低，尖下巴，梳平的头发，长礼服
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
      { column: 13, row: 0, rows: ['....h', '...lh', '..llh', '.mflh', '.mflh', '.mflh', 'mmflh', 'mmflh', 'mfllh', 'mfllh', 'mfll.', 'mfl..'] },
      { column: 0, row: 8, rows: ['bbb', 'bgb', 'bgb', '.bb'] },
      { column: 2, row: 12, rows: ['bbbgbbmmmmflll'] },
    ],
    front: [{ column: 3, row: 2, rows: ['.ppqdqrrr.', 'pppqdqqrrr'] }],
    face: {
      column: 3,
      rows: [
        'dddddddddddddddddddd',
        'gbbbbbbbddddmlllllhf',
        'gbbbbbbbbddmmllllhhf',
        'bbbbbbbbbmmmmllllhhh',
        'bbbbbbbbbnnnmllllhhh',
        'bbbbbbbbbnnnmllllhhh',
        'bbbbbbbbgmmmmllllhhh',
        'bbbbbbbbgmmmmllllhhh',
        'bbbbbbbbgmmmmlllffhh',
        'bbbbbbbbgmmmmllfffhh',
        'gbbbbbbggmmmmlfffhhf',
        'gggbbbbbbdddmmlffhhf',
        'dgggbbbbbmmmmllhhffd',
        'ddggbbbbbmmmmllhffdd',
        'dddggbbbbmmmmllffddd',
        'ddddggbbbffffllfdddd',
      ],
      eyes: {
        columns: [3, 12],
        row: 3,
        shapes: {
          waiting: ['ccc..', 'ccccc', '.cccc'],
          worried: ['...cc', '.cccc', 'ccccc', '.cccc'],
          served: ['.....', '.ccc.', 'cc.cc'],
        },
        pupils: { waiting: { column: 2, row: 1 }, worried: { column: 2, row: 1 } },
      },
      mark: { column: 2, row: 8, rows: ['..cc..', '.cccc.', 'cccccc', '.cccc.', '..cc..'] },
      mouth: {
        column: 8,
        row: 12,
        shapes: {
          waiting: ['......nn', 'nnnnnnn.', '..ddd...'],
          worried: ['..nnnn..', '.nnnnnn.', 'nn....nn'],
          served: ['n......n', 'nccccccn', '.nnnnnn.'],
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
        'dggbbbbbbbmmmllllhff',
        'ggbbbbbbbbmmmllllhhf',
        'gbbbbbbbbbmmmllllhhh',
        'gbbbbbbbbbmmmllllhhh',
        'gbbbbbbbnnnnmllllhhh',
        'gbbbbbbbnnnnmllllhhh',
        'gbbbbbbbbbmmmlllhhhh',
        'gbbbbbbbbgmmmlllhhhh',
        'dbggbbbbggmmlllhhhhh',
        'dgggbbbbbdddllhhhhhh',
        'dbggbbbbbbmmllhhhhhh',
        'gbbbbbbbbbmmllhhhhhh',
        'dggbbbbbbbmmmllhhhff',
        'ddggbbbbbbmmmlllhhff',
        'dddggbbbggfffllllhff',
      ],
      eyes: {
        columns: [4, 12],
        row: 3,
        shapes: {
          waiting: ['.cc.', 'cccc', 'cccc', '.cc.'],
          worried: ['.ccc', 'cccc', 'cccc', 'cccc'],
          served: ['....', '.cc.', 'cccc', 'c..c'],
        },
        pupils: { waiting: { column: 2, row: 1 }, worried: { column: 1, row: 1 } },
      },
      mark: { column: 13, row: 9, rows: ['...cc', '.cccc', 'ccccc', 'cccc.', 'cc...'] },
      mouth: {
        column: 5,
        row: 12,
        shapes: {
          waiting: ['......', 'nnnnnn', '.dddd.'],
          worried: ['.nnnn.', '.nnnn.', '.n..n.'],
          served: ['n....n', 'nccccn', '.nnnn.'],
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
        rows: ['b...m..', 'bb.bm..', 'bbbbm..', 'bnbnm..', 'bbnbm..', '.bbbm..', '.bgbmm.', '.bgbbm.', '.bgbbmm', 'bbbgbbm', '.b.....', '.b.....', '.b.....', '.bb....', '..b....', '.bb....'],
      },
      { column: 9, row: 3, rows: ['ppqqqrrr'] },
    ],
    face: {
      column: 8,
      rows: [
        'dddddddddddddddddddd',
        'dgbbbbbbbmmmmmlllhfd',
        'gbbbbbbbbmmmmmlllhhf',
        'bbbbbbbbbnnnmmlllhhh',
        'bbbbbbbbbnnnmmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bggbbbbbgmmmmmllffhh',
        'ggggbbbggmmmmmlffffh',
        'bgggbbbbddddmmlfffhh',
        'bbggbbbbbmmmmmllffhh',
        'bbbggbbbbmmmmmlffhhh',
        'gbbbbbbbbmmmmmlllhhf',
        'gbbbbbbbbmmmmmlllhhf',
        'dgbbbbbbbmmmmmlllhfd',
        'dggbbbbbbmmmmmllhffd',
        'odddbbbbbmmmmmllhddo',
      ],
      eyes: {
        columns: [3, 13],
        row: 2,
        shapes: {
          waiting: ['cccc', 'cccc', 'cccc'],
          worried: ['..cc', 'cccc', 'cccc', 'cccc'],
          served: ['....', '.cc.', 'cccc', 'c..c'],
        },
        pupils: { waiting: { column: 1, row: 1 }, worried: { column: 1, row: 1 } },
      },
      mark: { column: 6, row: 13, rows: ['..cccccccc', 'cccccccccc'] },
      mouth: {
        column: 6,
        row: 9,
        shapes: {
          waiting: ['n........', '.nnnnnnnn', '...dddd..'],
          worried: ['..nnnnn..', '.nnnnnnn.', '.nn...nn.'],
          served: ['nn.....nn', 'nncccccnn', '..nnnnn..'],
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
        'gdbbbbbbbmmmmmlllhdf',
        'gbbbbbbbbmmmmmlllhhf',
        'bbbbbbbbnnnnmmlllhhh',
        'bbbbbbbbnnnnmmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bggbbbbbbmmmmmllffhh',
        'gggbbbbbbmmmmmllffhf',
        'gbggbbbbbmmmmmlffhhf',
        'gbbgbbbbbmmmmmlfhhhf',
        'dgbbbbbbbmmmmmlllhfd',
        'dggbbbbbbmmmmmllhffd',
        'ddggbbbbbmmmmmlhffdd',
        'ddddggbbgfffmmlfdddd',
      ],
      eyes: {
        columns: [2, 14],
        row: 2,
        shapes: {
          waiting: ['.cc.', 'cccc', 'cccc'],
          worried: ['..cc', 'cccc', 'cccc', '.ccc'],
          served: ['....', '.cc.', 'c..c'],
        },
        pupils: { waiting: { column: 1, row: 1 }, worried: { column: 1, row: 1 } },
      },
      mark: { column: 7, row: 6, rows: ['cc..cc', 'cc..cc', 'cccccc', 'cccccc', 'cc..cc'] },
      mouth: {
        column: 7,
        row: 12,
        shapes: {
          waiting: ['......', 'nnnnn.', '.ddd..'],
          worried: ['.nnnn.', 'nnnnnn', 'n....n'],
          served: ['n....n', 'nccccn', '.nnnn.'],
        },
      },
    },
  },
  // 收起的伞斜背在后面，小眼睛，短鼻子，很大的下巴，宽肩膀
  'stranger-3': {
    behind: [
      { column: 14, row: 0, rows: ['....hhh', '....h.h', '..llh..', 'mlll...', 'ml..'] },
      { column: 0, row: 9, rows: ['..bb', '.bbb', 'bbgb', 'bgbb', 'bbb.', 'bb..'] },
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
      { column: 2, row: 14, rows: ['b.', 'gb', '.b', '.g', '.b'] },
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
        'ddbbbbbbbmmmmmlllhdd',
        'bbbbbbbnnnnnnmlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbbgmmmmmlllhhh',
        'bbbbbbbdddddddlllhhh',
        'bbbbbbbbbmmmmmlllhhh',
        'gggbbbbbbmmmmmllffhh',
        'bgggbbbbbmmmmmlfffhh',
        'bbgggbbbbmmmmmlffhhh',
        'gbbggbbbbmmmmmlffhhf',
        'gbbbbbbbbmmmmmlllhhf',
        'dgbbbbbbbmmmmmlllhfd',
        'dddggbbbbmmmmmllfddd',
        'dddggbdddddddmlffddd',
      ],
      eyes: {
        columns: [2, 14],
        row: 1,
        shapes: {
          waiting: ['ccc.', 'cccc', 'cccc'],
          worried: ['.ccc', 'cccc', 'cccc'],
          served: ['....', '.cc.', 'cccc'],
        },
        pupils: { waiting: { column: 1, row: 1 }, worried: { column: 1, row: 1 } },
      },
      mark: { column: 8, row: 11, rows: ['ccccc', 'ccccc', 'ccccc', 'ccccc'] },
      mouth: {
        column: 5,
        row: 7,
        shapes: {
          waiting: ['..........', 'nnnnnnnnnn', '..........'],
          worried: ['..nnnnnn..', '.nnnnnnnn.', 'nn......nn'],
          served: ['nn......nn', 'nnccccccnn', '..nnnnnn..'],
        },
      },
    },
  },
};

// 提出问题的人靠近时的样子：头占上面的 headRowCount 行，下面是肩膀。sign 与 mark 和远处的相同
const NEAR_PEOPLE = {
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
      { column: 0, row: 9, rows: ['.bm', 'bbm', 'bgb', 'gbb', 'bbm', 'b.m', 'b.m', 'b.m', 'g.m', 'b.m', 'b.f', 'b.m', 'b.m', 'g.m', 'b.b', '..m', '..m'] },
    ],
    front: [
      { column: 3, row: 0, rows: ['...bbmmmll...', '.bbgmmmmflll.', 'bbgmmmmmfllll', 'bgbbmmmmflllh', 'gbbbmmmmmfllh', 'bbbggmmmffllh'] },
      { column: 16, row: 12, rows: ['h', 'h', 'h', 'h', 'h', 'h', 'h'] },
      { column: 4, row: 20, rows: ['bbbbmmmlllh', '.bbbmmmlll.', '..gggffff..'] },
    ],
    face: {
      column: 3,
      row: 6,
      rows: [
        'dddddddddddddddddddddddddd',
        'dddddddddddddddddddddddddd',
        'dddbbbbbbbbbmmmmmlllllhddd',
        'gbbgggggbbbbmmmmmfffffhhhf',
        'bbggbbbbgbbbmmmmfllllffhhh',
        'bbbbbbbbbbbbmmmmmlllllhhhh',
        'bbbbbbbbbbbbmmmmmlllllhhhh',
        'bbbbbbbbbbnnnnnnlllllhhhhh',
        'bbbbbbbbbbnnnnnnlllllhhhhh',
        'bbbbbbbbbbbbmmmmmlllllhhhh',
        'bbbbbbbbbbbbmmmmmlllllhhhh',
        'bbbbbbbbbbbgmmmmmllllfhhhh',
        'bbbbbbbbbbggmmmmmlllllhhhh',
        'bgggbbbbbbbbmmmmmlllffffhh',
        'ggggbbbbbbbbmmmmmlllffffhh',
        'bgggbbbbbbbbmmmmmlllffffhh',
        'bbggbbbbbbbbmmmmmllllffhhh',
        'bbbbbbbbggggmmmmmllllhhhhh',
        'bbbbbbbbdddggmmdddlllhhhhh',
        'bbbbbbbbbddddddddllllhhhhh',
        'bbbbbgbbbbbbmmmmmlllflhhhh',
        'bbbbggbbbbbbmmmmmllllffhhh',
        'bbbbgggbbbbbmmmmmlllfffhhh',
        'bbbggbbbbbbbmmmmmlllllffhh',
        'gbbbbbbbbbbbmmmmmlllllhhhf',
        'ggbbbbbbbbbbmmmmmlllllhhff',
        'ggbbbbbbbdddddddmllllhhhff',
        'dddgbbbbbbbbmmmmmlllllfddd',
      ],
      eyes: {
        columns: [3, 16],
        row: 5,
        shapes: {
          waiting: ['..ccc..', '.ccccc.', 'ccccccc', 'ccccccc', '.ccccc.'],
          worried: ['....ccc', '..ccccc', 'ccccccc', 'ccccccc', 'ccccccc', '.ccccc.'],
        },
        pupil: ['nnn', 'nnn', 'nnn'],
        pupils: { waiting: { column: 3, row: 1 }, worried: { column: 2, row: 2 } },
      },
      mark: { column: 6, row: 13, rows: ['cccccccccccccc', 'cccccccccccccc', 'cccccccccccccc'] },
      mouth: {
        column: 7,
        row: 20,
        shapes: {
          waiting: ['............', 'nn........nn', '.nnnnnnnnnn.', '...dddddd...'],
          worried: ['...nnnnnn...', '..nnnnnnnn..', '.nnnddddnnn.', '.nn......nn.', 'nn........nn'],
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
      { column: 4, row: 21, rows: ['bbbmmlll', '.gggfff.'] },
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
        'dgbbbbbbbbbmmmmmlllllhfd',
        'gbbggggbbbbmmmmmlllllhhf',
        'bbggbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbbbmmmmmlllllhhh',
        'bbbbbbbbbnnnnnmmllllhhhh',
        'bbbbbbbbbnnnnnmmllllhhhh',
        'bbbbbbbbbbgmmmmmllllfhhh',
        'bbbbbbbbbbgmmmmmllllfhhh',
        'bbggbbbbbbgmmmmllllffhhh',
        'bbbggbbbbbgmmmmlllffhhhh',
        'gbbbbbbbbggmmmmmlllllhhf',
        'gggbbbbbbggmmmmmllllfffh',
        'dggggbbbbggmmmmmllffffhd',
        'dgggggbbdddgmmmdddffffhd',
        'ddgggbbbbddddddfllfffhdd',
        'ddbggbbbbbbmmmmmllffhhdd',
        'ddbbggbbbbbmmmmmlfflhhdd',
        'dddbbgbbbbbmmmmmlflhhddd',
        'dddbbbbbbbbmmmmmlllhhddd',
        'ddddbbbbbbbmmmmmlllhdddd',
        'ddddgbbbbbbmmmmmllfhdddd',
        'dddddgbbbggfffmmlfhddddd',
        'ddddddgbbbbmmmmlffdddddd',
      ],
      eyes: {
        columns: [2, 14],
        row: 7,
        shapes: {
          waiting: ['ccccccc', 'ccccccc', 'ccccccc', '.ccccc.'],
          worried: ['....ccc', '..ccccc', 'ccccccc', 'ccccccc', 'ccccccc', '.ccccc.'],
        },
        pupil: ['nn', 'nn', 'nn'],
        pupils: { waiting: { column: 3, row: 0 }, worried: { column: 3, row: 2 } },
      },
      mark: { column: 10, row: 2, rows: ['.ccccccccccc.', 'ccccccccccccc', 'cc.........cc'] },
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

function layerRects({ left, top }, light, piece, { column, row, rows }) {
  const place = { left: left + column * BODY_BLOCK, top: top + row * BODY_BLOCK, block: BODY_BLOCK, rows, piece };
  const outline = rowRects({ ...place, inkAt: () => 'navy' });
  return [...edgeRects(outline), ...rowRects({ ...place, inkAt: (letter) => inkOf(letter, light) })];
}

// 脸的方块 [行][列]，每一项是 { letter, piece }，'o' 是脸的外面
function composeFace({ rows, eyes, mark, mouth }, mood) {
  const cells = rows.map((line) => [...line].map((letter) => (letter === 'o' ? { letter: 'n', piece: 'edge' } : { letter, piece: 'face' })));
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
        if (letter !== '.') stamp(column + x - 1, row + y - 1, ['nnn', 'nnn', 'nnn'].slice(0, cells.length - (row + y - 1)), 'band');
      }),
    );
    stamp(column, row, shape, piece);
  };
  const shape = eyes.shapes[mood];
  stampOnNavy(eyes.columns[0], eyes.row, shape, 'eyes');
  stampOnNavy(eyes.columns[1], eyes.row, mirrored(shape), 'eyes');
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
      const ink = inkOf(letter, light);
      const last = rects.at(-1);
      if (last?.ink === ink && last.piece === piece) last.width += FACE_BLOCK;
      else rects.push({ x: left + column * FACE_BLOCK, y: top + row * FACE_BLOCK, width: FACE_BLOCK, height: FACE_BLOCK, ink, piece });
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
  const faceBox = { x: place.left, y: place.top, width: face.rows[0].length * FACE_BLOCK, height: face.rows.length * FACE_BLOCK };
  return [
    ...behind.flatMap((layer) => layerRects(frame, light, 'body', layer)),
    ...edgeRects([faceBox]),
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
