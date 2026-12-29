// 灯光从洞里漏出来：黑夜里只有一个亮着的房间。
// 光照到的地方，人是黑影；光照不到的地方，人是冰的颜色。两种画法在光的边沿上互换。
{
  const INKS = { night: '#080b18', snow: '#22325f', amber: '#ffb52e', ice: '#cdeeff', red: '#f0402f' };
  const FONT = "'Trebuchet MS', 'Hiragino Maru Gothic ProN', 'PingFang SC', system-ui, sans-serif";
  const IN_LIGHT = { fill: INKS.night, head: INKS.night, hair: INKS.night, shorts: INKS.ice, shortsMark: INKS.night, detail: INKS.ice };
  const IN_DARK = { fill: INKS.ice, head: INKS.ice, hair: INKS.ice, shorts: INKS.night, shortsMark: INKS.ice, detail: INKS.night };

  const polygon = (path, points) => {
    points.forEach(([x, y], index) => (index === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
    path.closePath();
  };

  // 只有一个人在房间里的时候，光从门洞与墙洞里照到雪上
  function litArea({ isAlone, isBroken }) {
    const path = new Path2D();
    path.rect(ROOM.left, ROOM.top, ROOM.right - ROOM.left, ROOM.bottom - ROOM.top);
    if (!isAlone) return path;
    polygon(path, [[ROOM.left, 270], [ROOM.left, 334], [250, 420], [250, 238]]);
    polygon(path, [[ROOM.right, 422], [980, 470], [980, 585], [ROOM.right, 486]]);
    if (isBroken) polygon(path, [[ROOM.right, HOLE.y - HOLE.half], [1035, 232], [1035, 456], [ROOM.right, HOLE.y + HOLE.half]]);
    return path;
  }

  const fillPolygon = (context, ink, points) => {
    const path = new Path2D();
    polygon(path, points);
    context.fillStyle = ink;
    context.fill(path);
  };

  const fillCircle = (context, ink, x, y, radius) => {
    context.fillStyle = ink;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  };

  function drawOutside(context) {
    context.fillStyle = INKS.night;
    context.fillRect(0, 0, WORLD.width, WORLD.height);
    context.fillStyle = INKS.snow;
    context.fillRect(FIELD.left, FIELD.top, FIELD.right - FIELD.left, FIELD.bottom - FIELD.top);
    for (const [x, y] of [[110, 300], [190, 540], [370, 560], [1190, 280], [1160, 550]]) {
      fillPolygon(context, INKS.night, [[x, y - 76], [x + 36, y - 10], [x - 36, y - 10]]);
      fillPolygon(context, INKS.night, [[x, y - 40], [x + 48, y + 28], [x - 48, y + 28]]);
      fillPolygon(context, INKS.ice, [[x, y - 76], [x + 13, y - 52], [x, y - 57], [x - 13, y - 52]]);
    }
  }

  // 房间上方的尖顶与烟囱画在雪面上，人从它前面走过
  function drawGable(context, time) {
    context.fillStyle = INKS.night;
    context.fillRect(728, 184, 32, 60);
    fillPolygon(context, INKS.night, [[424, 270], [640, 172], [856, 270]]);
    context.strokeStyle = INKS.ice;
    context.lineWidth = 7;
    context.lineJoin = 'round';
    context.stroke(new Path2D('M 424 266 L 640 170 L 856 266'));
    fillCircle(context, INKS.amber, 640, 226, 18);
    context.fillStyle = INKS.night;
    context.fillRect(638, 206, 4, 40);
    context.fillRect(620, 224, 40, 4);
    for (const index of [0, 1, 2]) {
      const rise = (index + (time * 0.6) % 1) * 17;
      fillCircle(context, INKS.ice, 746 + rise * 0.7, 172 - rise, 6 + rise * 0.16);
    }
  }

  function drawSnowflakes(context, time, lit) {
    for (let index = 0; index < 46; index += 1) {
      const x = 44 + ((index * 197 + time * 22) % 1192);
      const y = 172 + ((index * 83 + time * 34) % 410);
      if (!context.isPointInPath(lit, x, y)) fillCircle(context, INKS.ice, x, y, index % 3 === 0 ? 3 : 2);
    }
  }

  function drawFire(context, time) {
    const lick = Math.sin(time * 9) * 5;
    context.strokeStyle = INKS.night;
    context.lineWidth = 11;
    context.lineCap = 'round';
    context.stroke(new Path2D('M 612 408 L 668 396 M 612 396 L 668 408'));
    const flame = new Path2D(`M ${640 + lick} 326 Q 676 358 664 382 Q 658 398 640 398 Q 620 398 616 382 Q 612 362 628 350 Q 630 362 636 360 Q 632 342 ${640 + lick} 326 Z`);
    context.lineWidth = 8;
    context.stroke(flame);
    context.fillStyle = INKS.red;
    context.fill(flame);
    context.fillStyle = INKS.amber;
    context.fill(new Path2D('M 642 358 Q 656 376 648 388 Q 640 395 632 387 Q 628 374 642 358 Z'));
  }

  function drawWalls(context, isBroken) {
    context.fillStyle = INKS.night;
    for (const piece of wallPieces(isBroken)) context.fillRect(...piece);
    if (!isBroken) return;
    const top = HOLE.y - HOLE.half;
    const bottom = HOLE.y + HOLE.half;
    fillPolygon(context, INKS.night, [[811, top], [829, top], [825, top + 16], [820, top + 6], [814, top + 20]]);
    fillPolygon(context, INKS.night, [[811, bottom], [829, bottom], [827, bottom - 18], [821, bottom - 6], [815, bottom - 14]]);
  }

  // 墙的碎片飞在人的前面
  function drawSplinters(context, two) {
    if (two?.pose !== 'fly' || two.x < ROOM.right) return;
    const gone = (two.x - ROOM.right) / 92;
    for (const [x, y, turn] of [[36, -66, 0.4], [70, -84, 1.1], [64, 70, -0.5], [26, 62, 0.8], [110, -58, -0.2], [118, 62, 0.3]]) {
      context.save();
      context.translate(ROOM.right + x * gone, HOLE.y + y);
      context.rotate(turn * gone);
      context.fillStyle = INKS.night;
      context.fillRect(-15, -4, 30, 8);
      context.restore();
    }
  }

  function drawBothWays(context, lit, action) {
    action(IN_DARK);
    context.save();
    context.clip(lit);
    action(IN_LIGHT);
    context.restore();
  }

  function drawOne(context, lit, one) {
    const isHot = one.pose === 'glow' || one.pose === 'runup';
    drawBothWays(context, lit, (style) => drawPerson(context, one, isHot ? { ...style, head: INKS.red, detail: INKS.night } : style));
    if (!isHot) return;
    // 热气
    context.strokeStyle = INKS.red;
    context.lineWidth = 6;
    context.lineCap = 'round';
    context.stroke(new Path2D(`M ${one.x - 30} ${one.y - 32} q -10 -9 0 -18 q 10 -9 0 -18 M ${one.x - 46} ${one.y - 8} q -10 -9 0 -18 q 10 -9 0 -18`));
  }

  function drawLegs(context, lit, legs) {
    drawBothWays(context, lit, (style) => drawStuckLegs(context, legs.build, legs.x, legs.y, legs.kick, style));
    context.fillStyle = INKS.ice;
    context.fill(new Path2D(`M ${legs.x - 56} ${legs.y + 20} Q ${legs.x - 44} ${legs.y - 8} ${legs.x - 20} ${legs.y - 4} Q ${legs.x} ${legs.y - 16} ${legs.x + 22} ${legs.y - 4} Q ${legs.x + 46} ${legs.y - 6} ${legs.x + 56} ${legs.y + 20} Z`));
  }

  function drawTexts(context, { warm, seconds, isAlone }, isHidden) {
    const text = (options) => drawText(context, { font: FONT, isHidden, ...options });
    // 时间写在月亮上
    fillCircle(context, INKS.ice, 640, 82, 70);
    text({ content: seconds, x: 640, y: 86, size: 80, ink: INKS.night });
    if (isAlone) {
      context.fillStyle = INKS.amber;
      context.beginPath();
      context.roundRect(122, 34, 300, 98, 16);
      context.fill();
    }
    const ownInk = isAlone ? INKS.night : INKS.ice;
    drawPerson(context, { build: 'long', pose: 'stand', x: 76, y: 100 }, IN_DARK);
    drawPerson(context, { build: 'round', pose: 'stand', x: 1204, y: 90, facing: -1 }, IN_DARK);
    text({ content: WORDS.warm, x: 144, y: 86, size: 34, ink: ownInk, align: 'left' });
    text({ content: `${warm[0]} s`, x: 402, y: 84, size: 58, ink: ownInk, align: 'right' });
    text({ content: WORDS.warm, x: 878, y: 86, size: 34, ink: INKS.ice, align: 'left' });
    text({ content: `${warm[1]} s`, x: 1136, y: 84, size: 58, ink: INKS.ice, align: 'right' });
    text({ content: WORDS.goal, x: 640, y: 634, size: 38, ink: INKS.ice });
    text({ content: WORDS.lesson, x: 640, y: 687, size: 32, ink: INKS.amber });
  }

  LOOKS.push({
    name: 'Light Gets Out',
    line: 'One warm room burns in a black night, and every hole lets its light spill over the snow. Step into the light and you turn into a shadow; get thrown out and you freeze pale.',
    inks: INKS,
    draw(context, state, hidden = []) {
      const lit = litArea(state);
      drawOutside(context);
      drawGable(context, state.time);
      context.fillStyle = INKS.amber;
      context.fill(lit);
      if (state.isBroken) drawPersonShape(context, 'round', 822, HOLE.y, INKS.amber);
      drawSnowflakes(context, state.time, lit);
      drawWalls(context, state.isBroken);
      drawFire(context, state.time);
      drawSplinters(context, state.two);
      if (!hidden.includes('one')) drawOne(context, lit, state.one);
      if (state.legs && !hidden.includes('legs')) drawLegs(context, lit, state.legs);
      if (state.two && !hidden.includes('two')) drawBothWays(context, lit, (style) => drawPerson(context, state.two, style));
      drawTexts(context, state, hidden.includes('texts'));
    },
  });
}
