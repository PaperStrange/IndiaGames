// 平面图：场地是建筑师的一张图纸，床、浴缸与桌子是图纸上的符号，没有碰撞。
// 图纸上的一切都用尺子画，只有人、破洞与投掷的轨迹是手画的。
{
  const INKS = { paper: '#bfeadd', white: '#ffffff', ink: '#14203a', vermilion: '#cf3218', violet: '#5b2ba3' };
  const FONT = "'Courier New', 'Liberation Mono', 'Osaka-Mono', 'PingFang SC', monospace";
  const OUTLINE = { fill: INKS.white, head: INKS.white, shortsMark: INKS.white, detail: INKS.ink, line: INKS.ink, lineWidth: 4 };
  const STYLES = {
    long: { ...OUTLINE, hair: INKS.vermilion, shorts: INKS.vermilion },
    round: { ...OUTLINE, hair: INKS.violet, shorts: INKS.violet },
  };

  function strokePath(context, path, width = 3, ink = INKS.ink, dash = []) {
    context.strokeStyle = ink;
    context.lineWidth = width;
    context.lineCap = 'butt';
    context.lineJoin = 'miter';
    context.setLineDash(dash);
    context.stroke(new Path2D(path));
    context.setLineDash([]);
  }

  function drawSheet(context) {
    context.fillStyle = INKS.paper;
    context.fillRect(0, 0, WORLD.width, WORLD.height);
    context.fillStyle = INKS.white;
    for (let x = FIELD.left; x <= FIELD.right; x += 40) context.fillRect(x, FIELD.top, 2, FIELD.bottom - FIELD.top);
    for (let y = FIELD.top; y <= FIELD.bottom; y += 40) context.fillRect(FIELD.left, y, FIELD.right - FIELD.left, 2);
    strokePath(context, `M 30 166 H 1250 V 590 H 30 Z`, 4);
    // 图纸上的树：一个圆与放射的枝
    for (const [x, y, radius] of [[120, 250, 42], [230, 500, 52], [1180, 510, 46], [380, 540, 30]]) {
      const branches = Array.from({ length: 10 }, (unused, index) => {
        const angle = (index * Math.PI) / 5;
        return `M ${x} ${y} L ${x + Math.cos(angle) * radius * 0.8} ${y + Math.sin(angle) * radius * 0.8}`;
      });
      strokePath(context, branches.join(' '), 2.5);
      strokePath(context, `M ${x + radius} ${y} A ${radius} ${radius} 0 1 1 ${x - radius} ${y} A ${radius} ${radius} 0 1 1 ${x + radius} ${y}`, 3);
    }
  }

  // 只有一个人在房间里的时候，地面是这个人的阴影线
  function drawFloor(context, isAlone) {
    const { left, right, top, bottom } = ROOM;
    context.save();
    context.beginPath();
    context.rect(left, top, right - left, bottom - top);
    context.clip();
    context.fillStyle = INKS.white;
    context.fillRect(left, top, right - left, bottom - top);
    if (isAlone) {
      const lines = Array.from({ length: 34 }, (unused, index) => `M ${left - 220 + index * 18} ${bottom} l 220 -220`);
      strokePath(context, lines.join(' '), 4, INKS.vermilion);
    }
    context.restore();
  }

  function drawSymbol(context, path) {
    context.fillStyle = INKS.white;
    context.fill(new Path2D(path));
    strokePath(context, path);
  }

  function drawFurniture(context) {
    drawSymbol(context, 'M 474 424 H 560 V 474 H 474 Z');
    strokePath(context, 'M 480 430 H 498 V 468 H 480 Z M 512 424 V 474');
    drawSymbol(context, 'M 716 284 H 790 Q 806 284 806 299 Q 806 314 790 314 H 716 Z');
    strokePath(context, 'M 724 291 H 786 Q 798 291 798 299 Q 798 307 786 307 H 724 Z');
    drawSymbol(context, 'M 712 436 H 762 V 470 H 712 Z M 696 444 H 708 V 462 H 696 Z M 766 444 H 778 V 462 H 766 Z');
    // 门扇与它转过的弧
    strokePath(context, 'M 460 334 H 396 M 396 334 A 64 64 0 0 1 460 270 M 820 422 H 884 M 884 422 A 64 64 0 0 1 820 486');
  }

  function drawFire(context) {
    for (const radius of [30, 44, 58]) {
      context.beginPath();
      context.arc(FIRE.x, FIRE.y, radius, 0, Math.PI * 2);
      if (radius === 30) {
        context.fillStyle = INKS.white;
        context.fill();
      }
      context.strokeStyle = INKS.vermilion;
      context.lineWidth = 4;
      context.setLineDash(radius === 30 ? [] : [10, 7]);
      context.stroke();
      context.setLineDash([]);
    }
    context.fillStyle = INKS.vermilion;
    context.fill(new Path2D('M 641 354 Q 664 376 654 392 Q 640 404 626 392 Q 620 378 630 370 Q 634 376 638 374 Q 634 362 641 354 Z'));
  }

  function drawWalls(context, isBroken) {
    context.fillStyle = INKS.ink;
    for (const piece of wallPieces(isBroken)) context.fillRect(...piece);
    if (!isBroken) return;
    drawPerson(context, { build: 'round', pose: 'fly', x: 820, y: HOLE.y }, {
      fill: INKS.paper, head: INKS.paper, hair: INKS.paper, shorts: INKS.paper, shortsMark: INKS.paper, detail: INKS.paper, line: INKS.ink, lineWidth: 4,
    });
  }

  // 投掷的距离标成一条尺寸线，100 个 world 像素是一米
  function drawThrowMeasure(context, endX, isHidden) {
    const startX = 660;
    strokePath(context, `M ${startX} 232 H ${endX} M ${startX} 218 V 258 M ${endX} 218 V 300 M ${startX - 7} 239 l 14 -14 M ${endX - 7} 239 l 14 -14`);
    const content = `${((endX - startX) / 100).toFixed(1)} m`;
    context.fillStyle = INKS.paper;
    context.fillRect((startX + endX) / 2 - 62, 208, 124, 46);
    drawText(context, { content, x: (startX + endX) / 2, y: 232, size: 36, ink: INKS.ink, font: FONT, isHidden });
  }

  function drawScribble(context, endX) {
    context.lineCap = 'round';
    strokePath(context, `M 842 ${HOLE.y - 50} l 22 -20 l -4 26 l 26 -14 M 840 ${HOLE.y + 52} l 24 16 l -2 -22 l 24 10`, 5, INKS.violet);
    strokePath(context, `M 850 ${HOLE.y + 6} Q ${mix(850, endX, 0.35)} ${HOLE.y - 22} ${mix(850, endX, 0.6)} ${HOLE.y + 4} T ${endX} ${HOLE.y + 6}`, 5, INKS.violet, [16, 11]);
  }

  function drawLegs(context, legs) {
    drawStuckLegs(context, legs.build, legs.x, legs.y, legs.kick, STYLES[legs.build]);
    const mound = new Path2D(`M ${legs.x - 54} ${legs.y + 18} q 4 -22 24 -20 q 12 -14 30 -6 q 16 -10 28 6 q 22 -2 26 20 Z`);
    context.fillStyle = INKS.white;
    context.fill(mound);
    context.strokeStyle = INKS.ink;
    context.lineWidth = 4;
    context.stroke(mound);
  }

  function drawTexts(context, { warm, seconds, isAlone }, isHidden) {
    const text = (options) => drawText(context, { font: FONT, ink: INKS.ink, isHidden, ...options });
    context.fillStyle = INKS.white;
    context.fillRect(30, 20, 400, 124);
    context.fillRect(850, 20, 400, 124);
    strokePath(context, 'M 30 20 H 430 V 144 H 30 Z M 130 20 V 144', isAlone ? 7 : 3);
    strokePath(context, 'M 850 20 H 1250 V 144 H 850 Z M 1150 20 V 144');
    drawPerson(context, { build: 'long', pose: 'stand', x: 78, y: 92 }, STYLES.long);
    drawPerson(context, { build: 'round', pose: 'stand', x: 1200, y: 82, facing: -1 }, STYLES.round);
    text({ content: WORDS.warm, x: 146, y: 84, size: 32, align: 'left' });
    text({ content: `${warm[0]} s`, x: 416, y: 82, size: 54, align: 'right' });
    text({ content: WORDS.warm, x: 866, y: 84, size: 32, align: 'left' });
    text({ content: `${warm[1]} s`, x: 1136, y: 82, size: 54, align: 'right' });
    strokePath(context, 'M 712 82 A 72 72 0 1 1 568 82 A 72 72 0 1 1 712 82 M 540 82 H 568 M 712 82 H 740', 5);
    text({ content: seconds, x: 640, y: 86, size: 80 });
    context.fillStyle = INKS.ink;
    context.fillRect(30, 604, 1220, 104);
    text({ content: WORDS.goal, x: 640, y: 634, size: 33, ink: INKS.white });
    text({ content: WORDS.lesson, x: 640, y: 682, size: 30, ink: INKS.paper });
  }

  LOOKS.push({
    name: 'Redrawn Plan',
    line: 'You play on an architect’s drawing with a bed, a bath and a table. Everything is ruled with a ruler except you two, and the drawing measures how far you threw the other one.',
    inks: INKS,
    draw(context, state, hidden = []) {
      drawSheet(context);
      drawFloor(context, state.isAlone);
      drawFurniture(context);
      drawFire(context);
      drawWalls(context, state.isBroken);
      const thrownX = state.legs?.x ?? (state.two.pose === 'fly' ? state.two.x : null);
      if (thrownX > ROOM.right + 100) {
        drawScribble(context, thrownX);
        drawThrowMeasure(context, thrownX, hidden.includes('texts'));
      }
      if (!hidden.includes('one')) drawPerson(context, state.one, STYLES.long);
      if (state.legs && !hidden.includes('legs')) drawLegs(context, state.legs);
      if (state.two && !hidden.includes('two')) drawPerson(context, state.two, STYLES.round);
      drawTexts(context, state, hidden.includes('texts'));
    },
  });
}
