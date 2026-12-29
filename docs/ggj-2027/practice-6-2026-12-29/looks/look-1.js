// 十字绣：画面是一块挂在墙上的绣布，每个对象都由 STITCH 像素的十字组成。
// 只有扯断的线是光滑的曲线，它破坏整块布的格子。
{
  const STITCH = 6;
  const INKS = { cloth: '#e6d5ae', snow: '#ffffff', red: '#a8142a', blue: '#1c3f86', dark: '#24140f' };
  const FONT = "Georgia, 'Noto Serif', 'Hiragino Mincho ProN', 'Songti SC', serif";
  const LETTER_INKS = { K: 'dark', W: 'snow', R: 'red', B: 'blue' };

  const LONG = {
    stand: ['..K.K.K.K..', '..KKKKKKK..', '...RRRRR...', '...RWRWR...', '...RRRRR...', '...RWWWR...', '....RRR....', '.RRRRRRRRR.', 'RR..RRR..RR', '....RRR....', '...WKWKW...', '...WKWKW...', '...RR.RR...', '...R...R...', '...R...R...', '...RR..RR..'],
    glow: ['..K.K.K.K....', '..KKKKKKK....', '...RRRRR.....', '...RWRWR.....', '...RRRRR.....', '...RWWWR.....', '...RWWWR.....', '....RRRRRRRR.', '....RRR....RR', '....RRRRRRR..', '...WKWKW.....', '...WKWKW.....', '...RR.RR.....', '...R...R.....', '...R...R.....', '...RR..RR....'],
  };
  const ROUND = {
    stand: ['.KK.......KK.', 'KKKKKKKKKKKKK', '..BBBBBBBBB..', '..BBWBBBWBB..', '..BBBBBBBBB..', '..BBBWWWBBB..', '.BBBBBBBBBBB.', 'BBBBBBBBBBBBB', 'B.BBBBBBBBB.B', '..WWWWWWWWW..', '..WKWWKWWKW..', '...BB...BB...', '..BBB...BBB..'],
    fly: ['.KK.......KK.', 'KKKKKKKKKKKKK', 'B.BBBBBBBBB.B', 'BBBWWBBBWWBBB', '.BBWWBBBWWBB.', '..BBBWWWBBB..', '..BBBWWWBBB..', '..BBBBBBBBB..', '..BBBBBBBBB..', '..WWWWWWWWW..', '..WKWWKWWKW..', '.BBB.....BBB.', 'BBB.......BBB'],
  };
  const LEGS = [
    ['BBB.....BBB', '.BB.....BB.', '.BB.....BB.', '.BBB...BBB.', '..BB...BB..', '..WWWWWWW..', '..WKWWWKW..'],
    ['..BBB.BBB..', '..BB...BB..', '.BB.....BB.', '.BBB...BBB.', '..BB...BB..', '..WWWWWWW..', '..WKWWWKW..'],
  ];
  const MOUND = ['..WWW.WWW..WWW.', '.WWWWWWWWWWWWW.', 'WWWWWWWWWWWWWWW', 'KKKKKKKKKKKKKKK'];
  const FLAME = ['....R....', '...RR.R..', '..RRRRR..', '.RRRWRRR.', '.RRWWWRR.', '.RRWWWRR.', '..RRWRR..', 'KKKKKKKKK', '.KK...KK.'];
  // 边框上的图案：带烟囱的尖顶、心、钥匙、松树
  const MOTIFS = [
    ['...R.R.', '..RRRR.', '.RRRRR.', 'RRRRRRR', '.RWRWR.', '.RRRRR.', '.RRWRR.'],
    ['.......', '.BB.BB.', 'BBBBBBB', 'BBBBBBB', '.BBBBB.', '..BBB..', '...B...'],
    ['.RRR...', '.R.R...', '.RRR...', '..R....', '..R....', '..RRR..', '..RR...'],
    ['...B...', '..BBB..', '..BBB..', '.BBBBB.', '.BBBBB.', 'BBBBBBB', '...B...'],
  ];
  const TREE = ['....B....', '...BBB...', '..BWWBB..', '...BBB...', '..BBBBB..', '.BWWBBBB.', '..BBBBB..', '.BBBBBBB.', 'BBWWWBBBB', '....K....', '....K....'];

  const toCell = (pixels) => Math.round(pixels / STITCH);
  const rotateRight = (rows) => [...rows[0]].map((unused, column) => rows.map((row) => row[column]).reverse().join(''));

  function drawStitch(context, column, row, ink) {
    const x = column * STITCH;
    const y = row * STITCH;
    context.strokeStyle = INKS[ink];
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x + 1.3, y + 1.3);
    context.lineTo(x + STITCH - 1.3, y + STITCH - 1.3);
    context.moveTo(x + STITCH - 1.3, y + 1.3);
    context.lineTo(x + 1.3, y + STITCH - 1.3);
    context.stroke();
  }

  // hasMargin 让图案的四周留出一圈没有绣的布，地毯的花纹不会贴着人
  function drawPattern(context, rows, column, row, hasMargin = false) {
    const cells = rows.flatMap((line, y) => [...line].flatMap((letter, x) => (letter === '.' ? [] : [{ letter, x: column + x, y: row + y }])));
    if (hasMargin) {
      context.fillStyle = INKS.cloth;
      for (const { x, y } of cells) context.fillRect((x - 1) * STITCH, (y - 1) * STITCH, STITCH * 3, STITCH * 3);
    }
    for (const { letter, x, y } of cells) drawStitch(context, x, y, LETTER_INKS[letter]);
  }

  const drawCentred = (context, rows, x, y, hasMargin) =>
    drawPattern(context, rows, toCell(x) - Math.floor(rows[0].length / 2), toCell(y) - Math.floor(rows.length / 2), hasMargin);

  function drawCloth(context) {
    context.fillStyle = INKS.cloth;
    context.fillRect(0, 0, WORLD.width, WORLD.height);
    context.fillStyle = INKS.dark;
    for (let x = 0; x < WORLD.width; x += STITCH) for (let y = 0; y < WORLD.height; y += STITCH) context.fillRect(x, y, 0.7, 0.7);
  }

  function drawBorder(context) {
    for (let index = 0; index < 21; index += 1) {
      const column = 3 + index * 10;
      drawPattern(context, MOTIFS[index % MOTIFS.length], column, 20);
      drawPattern(context, MOTIFS[(index + 2) % MOTIFS.length], column, 99);
    }
    for (let row = 28; row < 98; row += 1) {
      const offset = [0, 1, 2, 1][row % 4];
      drawStitch(context, 1 + offset, row, 'red');
      drawStitch(context, 211 - offset, row, 'red');
    }
  }

  function drawSnow(context) {
    for (let row = 29; row < 98; row += 1) {
      for (let column = 6; column < 208; column += 1) {
        const isRoom = column > 73 && column < 140 && row > 41 && row < 84;
        if (!isRoom && (column * 7 + row * 13 + ((column * row) % 11)) % 17 === 0) drawStitch(context, column, row, 'snow');
      }
    }
    for (const [x, y] of [[120, 270], [250, 480], [380, 540], [1190, 250], [1010, 530]]) drawCentred(context, TREE, x, y);
  }

  // 房间里只有一个人的时候，地毯用这个人的花纹：长人是红色的菱形格
  function drawRug(context, isAlone) {
    for (let row = 47; row < 80; row += 1) {
      for (let column = 79; column < 135; column += 1) {
        const isOnLattice = (column + row) % 8 === 0 || (column - row + 80) % 8 === 0;
        if (isOnLattice && isAlone) drawStitch(context, column, row, 'red');
        else if (isOnLattice && (column + row) % 16 === 0) drawStitch(context, column, row, 'snow');
      }
    }
  }

  function drawWalls(context, isBroken) {
    for (const [x, y, width, height] of wallPieces(isBroken)) {
      for (let column = toCell(x); column < toCell(x + width); column += 1) {
        for (let row = toCell(y); row < toCell(y + height); row += 1) drawStitch(context, column, row, 'dark');
      }
    }
  }

  function strokeThread(context, path, ink) {
    context.strokeStyle = INKS[ink];
    context.lineWidth = 4;
    context.lineCap = 'round';
    context.stroke(new Path2D(path));
  }

  function drawTornThreads(context, endX, time) {
    const sway = Math.sin(time * 6) * 6;
    const top = HOLE.y - HOLE.half;
    const bottom = HOLE.y + HOLE.half;
    strokeThread(context, `M 816 ${top} q -20 12 -8 24 q 12 10 -4 ${20 + sway}`, 'dark');
    strokeThread(context, `M 824 ${top} q 26 4 18 ${20 + sway} q -6 14 14 10`, 'dark');
    strokeThread(context, `M 818 ${bottom} q -22 -8 -14 ${-22 - sway}`, 'dark');
    strokeThread(context, `M 826 ${bottom} C 860 ${bottom + 34} ${mix(826, endX, 0.5)} ${bottom + 34 + sway} ${endX} ${HOLE.y + 18}`, 'dark');
  }

  function drawLabel(context, x, y, width, height, ink) {
    context.fillStyle = INKS.snow;
    context.fillRect(x, y, width, height);
    context.strokeStyle = INKS[ink];
    context.lineWidth = 3;
    context.setLineDash([9, 6]);
    context.strokeRect(x + 5, y + 5, width - 10, height - 10);
    context.setLineDash([]);
  }

  const staticLayers = new Map();
  function staticLayer(state) {
    const key = `${state.isBroken}-${state.isAlone}`;
    if (!staticLayers.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = WORLD.width;
      canvas.height = WORLD.height;
      const context = canvas.getContext('2d');
      drawCloth(context);
      drawBorder(context);
      drawSnow(context);
      drawRug(context, state.isAlone);
      drawWalls(context, state.isBroken);
      drawCentred(context, FLAME, FIRE.x, FIRE.y, true);
      staticLayers.set(key, canvas);
    }
    return staticLayers.get(key);
  }

  function drawTexts(context, { warm, seconds }, isHidden) {
    const text = (options) => drawText(context, { font: FONT, ink: INKS.dark, isHidden, ...options });
    drawLabel(context, 130, 18, 280, 88, 'red');
    drawLabel(context, 870, 18, 280, 88, 'blue');
    drawLabel(context, 570, 10, 140, 104, 'dark');
    drawPattern(context, LONG.stand.slice(0, 7), 9, 6);
    drawPattern(context, ROUND.stand.slice(0, 7), 194, 6);
    text({ content: WORDS.warm, x: 152, y: 62, size: 32, align: 'left' });
    text({ content: `${warm[0]} s`, x: 388, y: 62, size: 52, align: 'right' });
    text({ content: WORDS.warm, x: 892, y: 62, size: 32, align: 'left' });
    text({ content: `${warm[1]} s`, x: 1128, y: 62, size: 52, align: 'right' });
    text({ content: seconds, x: 640, y: 64, size: 76 });
    context.fillStyle = INKS.snow;
    context.fillRect(60, 641, 1160, 74);
    text({ content: WORDS.goal, x: 640, y: 660, size: 34 });
    text({ content: WORDS.lesson, x: 640, y: 697, size: 28 });
  }

  function drawOne(context, one) {
    const rows = one.pose === 'glow' || one.pose === 'dash' ? LONG.glow : LONG.stand;
    const facingRows = one.facing < 0 ? rows.map((row) => [...row].reverse().join('')) : rows;
    drawCentred(context, facingRows, one.x, one.y, true);
    if (one.pose !== 'glow') return;
    const column = toCell(one.x);
    const row = toCell(one.y);
    for (const [x, y] of [[-8, -9], [-9, -10], [-9, -3], [-10, -3], [-8, 4], [-9, 5], [0, -11], [0, -12], [5, -10], [6, -11]]) drawStitch(context, column + x, row + y, 'red');
  }

  function drawTwo(context, two) {
    if (two.pose === 'fly') drawCentred(context, rotateRight(ROUND.fly), two.x, two.y, true);
    else drawCentred(context, ROUND.stand, two.x, two.y, true);
  }

  function drawLegs(context, legs) {
    drawCentred(context, LEGS[legs.kick > 0 ? 0 : 1], legs.x, legs.y - 22, true);
    drawCentred(context, MOUND, legs.x, legs.y + 10);
  }

  LOOKS.push({
    name: 'Torn Sampler',
    line: 'The whole game is a cross-stitch picture, the kind that hangs framed above a fireplace. Every throw rips it, and the loose thread shows the way back in.',
    inks: INKS,
    draw(context, state, hidden = []) {
      context.drawImage(staticLayer(state), 0, 0);
      if (state.isBroken) drawTornThreads(context, state.legs?.x ?? state.two.x, state.time);
      if (!hidden.includes('one')) drawOne(context, state.one);
      if (state.legs && !hidden.includes('legs')) drawLegs(context, state.legs);
      if (state.two && !hidden.includes('two')) drawTwo(context, state.two);
      drawTexts(context, state, hidden.includes('texts'));
    },
  });
}
