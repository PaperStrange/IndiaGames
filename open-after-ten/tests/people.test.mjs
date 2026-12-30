import assert from 'node:assert/strict';
import test from 'node:test';
import { houseLights } from '../src/looks/house-lights.js';
import { actPose, bodyRects, EDGE_WIDTH, FACE_BLOCK, FACE_OF_MOOD, handRects, headRects, LIGHTS, PEOPLE, PERSON_INKS, peopleIn, personRects, restPose, VIEWS } from '../src/people.js';
import { contrast, outlineOverlap } from './look-measures.mjs';

// LOOK.md 的 C4 与 C7 里不需要浏览器的检查。坐标的原点是座位的 x 与柜台的上边缘，柜台在 y 476
const COUNTER_Y = 476;
const SEATS = [400, 720, 1040];
const PICTURE = { width: 1280, height: 720 };
const SIGN_ROWS = 13;
const BODY_ROW_HEIGHT = 8;
const LIMITS = { overlap: 0.65, litDifference: 10, darkDifference: 3, markContrast: 7, figureContrast: 3, faceShare: 0.0055 };

// 每个 ink 的 0xrrggbb，来自游戏使用的颜色
const lookColors = { ...houseLights.inks, ...houseLights.steps };
const colors = Object.fromEntries(Object.keys(PERSON_INKS).map((ink) => [ink, Number.parseInt(lookColors[ink].slice(1), 16)]));

const toLinear = (value) => (value <= 0.04045 * 255 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
const luminanceOf = (ink) => 0.2126 * toLinear(colors[ink] >> 16) + 0.7152 * toLinear((colors[ink] >> 8) & 255) + 0.0722 * toLinear(colors[ink] & 255);
const lightnessOf = (ink) => {
  const luminance = luminanceOf(ink);
  return luminance > 216 / 24389 ? 116 * Math.cbrt(luminance) - 16 : (luminance * 24389) / 27;
};
const inkContrast = (first, second) => contrast(luminanceOf(first), luminanceOf(second));

// 画面上最后留下的样子：边长 FACE_BLOCK 的格子，键是 "x,y"，值是 { x, y, ink, piece }
function cellsOf(rects) {
  const cells = new Map();
  for (const { x, y, width, height, ink, piece } of rects) {
    for (let top = y; top < y + height; top += FACE_BLOCK) {
      for (let left = x; left < x + width; left += FACE_BLOCK) cells.set(`${left},${top}`, { x: left, y: top, ink, piece });
    }
  }
  return cells;
}

const boxOf = (cells) => {
  const [xs, ys] = [cells.map(({ x }) => x), cells.map(({ y }) => y)];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) + FACE_BLOCK - x, height: Math.max(...ys) + FACE_BLOCK - y };
};
const isOverlapping = (one, other) => one.x < other.x + other.width && other.x < one.x + one.width && one.y < other.y + other.height && other.y < one.y + one.height;
const isInFace = ({ piece }) => ['face', 'band', 'eyes', 'mark', 'mouth'].includes(piece);

const everyDrawing = Object.entries(VIEWS).flatMap(([view, { moods }]) =>
  peopleIn(view).flatMap((person) => moods.flatMap((mood) => LIGHTS.map((light) => ({ view, person, mood, light, name: `${view} ${person} ${mood} ${light}` })))),
);
const cellsFor = ({ person, mood, light, view }) => cellsOf(personRects(person, mood, light, view));
const worst = (values, compare) => values.toSorted((first, second) => compare * (first.value - second.value))[0];

test('eight people are drawn, and every ink has a color', () => {
  assert.deepEqual(PEOPLE, ['baker', 'reader', 'reseller', 'poster', 'stranger-0', 'stranger-1', 'stranger-2', 'stranger-3']);
  assert.deepEqual(Object.keys(colors), Object.keys(PERSON_INKS));
  const used = new Set(everyDrawing.flatMap(({ person, mood, light, view }) => personRects(person, mood, light, view).map(({ ink }) => ink)));
  assert.deepEqual([...used].toSorted(), Object.keys(PERSON_INKS).toSorted());
});

test('a missing person, mood or light stops at once', () => {
  assert.throws(() => personRects('nobody'), /no far view of "nobody"/);
  assert.throws(() => personRects('baker', 'angry'), /no mood "angry"/);
  assert.throws(() => personRects('baker', 'waiting', 'cream'), /unknown light "cream"/);
});

test('every pair of people differs in the outline of head and sign', (context) => {
  const [left, columnCount] = [-160, 80];
  const maskOf = (person) => {
    const mask = new Uint8Array(columnCount * SIGN_ROWS * 2);
    // 头、身体与标志自己的方块，也包括被另一个图形的 navy 盖住的部分
    for (const { x, y } of cellsOf(personRects(person).filter(({ piece }) => piece !== 'edge')).values()) {
      const row = (y - VIEWS.far.top) / FACE_BLOCK;
      if (row < SIGN_ROWS * 2) mask[row * columnCount + (x - left) / FACE_BLOCK] = 1;
    }
    return { width: columnCount, height: SIGN_ROWS * 2, mask };
  };
  const pairs = PEOPLE.flatMap((one, at) => PEOPLE.slice(at + 1).map((other) => ({ name: `${one} / ${other}`, value: outlineOverlap(maskOf(one), maskOf(other)) })));
  assert.equal(pairs.length, 28);
  for (const { name, value } of pairs.toSorted((one, other) => other.value - one.value).slice(0, 6)) context.diagnostic(`${name}: ${value.toFixed(3)}`);
  assert.deepEqual(pairs.filter(({ value }) => value > LIMITS.overlap), []);
});

test('five or six colors cover 90% of a face with light, four or five without', () => {
  for (const drawing of everyDrawing) {
    const cells = [...cellsFor(drawing).values()].filter(isInFace);
    const counts = Object.values(Object.groupBy(cells, ({ ink }) => ink)).map(({ length }) => length);
    let [covered, colorCount] = [0, 0];
    for (const count of counts.toSorted((one, other) => other - one)) {
      if (covered >= 0.9 * cells.length) break;
      covered += count;
      colorCount += 1;
    }
    const allowed = drawing.light === 'none' ? [4, 5] : [5, 6];
    assert.ok(allowed.includes(colorCount), `${drawing.name}: ${colorCount} colors cover 90% (${counts.join(', ')} of ${cells.length})`);
  }
});

// 光落在皮肤上。navy 与 cream 在每一种光里都相同，所以有光时比较左右两半的皮肤；没有光时，皮肤与整张脸都要相近
test('the side of a face that looks at the light is lighter, and in the dark both sides are alike', (context) => {
  const differences = everyDrawing.flatMap((drawing) => {
    const cells = [...cellsFor(drawing).values()].filter(isInFace);
    const { x, width } = boxOf(cells);
    const differenceIn = (area) => {
      const { true: right, false: left } = Object.groupBy(area, (cell) => cell.x >= x + width / 2);
      const mean = (half) => half.reduce((sum, { ink }) => sum + lightnessOf(ink), 0) / half.length;
      return mean(right) - mean(left);
    };
    const isLit = drawing.light !== 'none';
    const skin = { name: `${drawing.name} skin`, isLit, value: differenceIn(cells.filter(({ ink }) => ink !== 'navy' && ink !== 'cream')) };
    return isLit ? [skin] : [skin, { name: `${drawing.name} whole face`, isLit, value: differenceIn(cells) }];
  });
  const lit = worst(differences.filter(({ isLit }) => isLit), 1);
  const dark = worst(differences.filter(({ isLit }) => !isLit).map((entry) => ({ ...entry, value: Math.abs(entry.value) })), -1);
  context.diagnostic(`lit ${lit.name}: ${lit.value.toFixed(1)}; dark ${dark.name}: ${dark.value.toFixed(1)}`);
  assert.ok(lit.value >= LIMITS.litDifference, `${lit.name}: ${lit.value}`);
  assert.ok(dark.value <= LIMITS.darkDifference, `${dark.name}: ${dark.value}`);
});

const placesAround = ({ x, y }) => [[-FACE_BLOCK, 0], [FACE_BLOCK, 0], [0, -FACE_BLOCK], [0, FACE_BLOCK]].map(([stepX, stepY]) => ({ x: x + stepX, y: y + stepY }));
const neighboursOf = (cells, cell) => placesAround(cell).map(({ x, y }) => cells.get(`${x},${y}`));

// 眼白与 mark 是 cream，它们的底色是 navy。闭着的眼睛是皮肤上的 navy 线条，与嘴一样使用图形的界限
test('eyes and mark stand on navy with 7 to 1, and the lines of closed eyes have 3 to 1 on the skin', (context) => {
  const contrastsOf = (ink, isGround) =>
    everyDrawing.flatMap((drawing) => {
      const cells = cellsFor(drawing);
      return [...cells.values()]
        .filter((cell) => (cell.piece === 'eyes' || cell.piece === 'mark') && cell.ink === ink)
        .flatMap((cell) => neighboursOf(cells, cell).filter((neighbour) => isGround(neighbour, drawing)).map((neighbour) => ({ name: `${drawing.name} ${cell.piece}`, value: inkContrast(ink, neighbour.ink) })));
    });
  const white = worst(contrastsOf('cream', ({ ink }) => ink !== 'cream'), 1);
  const closed = worst(contrastsOf('navy', ({ piece }, { mood }) => mood === 'served' && piece === 'face'), 1);
  context.diagnostic(`${white.name}: ${white.value.toFixed(2)}; closed ${closed.name}: ${closed.value.toFixed(2)}`);
  assert.ok(white.value >= LIMITS.markContrast, `${white.name}: ${white.value}`);
  assert.ok(closed.value >= LIMITS.figureContrast, `${closed.name}: ${closed.value}`);
});

test('skin lies between the navy rings of both eyes, between eyes and mark, and between mark and mouth', () => {
  for (const drawing of everyDrawing) {
    const cells = cellsFor(drawing);
    const isDrawn = (cell) => ['eyes', 'mark', 'mouth', 'band'].includes(cell?.piece);
    // 每一组相连的方块里只有一只眼睛、一个 mark 或一张嘴
    const seen = new Set();
    let eyeGroupCount = 0;
    for (const start of cells.values()) {
      if (!isDrawn(start) || seen.has(start)) continue;
      const group = [start];
      seen.add(start);
      for (const cell of group) {
        for (const neighbour of neighboursOf(cells, cell)) {
          if (!isDrawn(neighbour) || seen.has(neighbour)) continue;
          seen.add(neighbour);
          group.push(neighbour);
        }
      }
      const pieces = new Set(group.map(({ piece }) => piece).filter((piece) => piece !== 'band'));
      assert.ok(pieces.size <= 1, `${drawing.name}: ${[...pieces].join(' and ')} touch`);
      if (pieces.has('eyes')) eyeGroupCount += 1;
    }
    assert.ok(eyeGroupCount >= 2, `${drawing.name}: the two eyes touch`);
  }
});

test('the light side, the middle and the shade of a person have 3 to 1 on the navy edge', () => {
  const inks = Object.keys(PERSON_INKS).filter((ink) => !['navy', 'personDeep'].includes(ink));
  for (const ink of inks) assert.ok(inkContrast(ink, 'navy') >= LIMITS.figureContrast, `${ink}: ${inkContrast(ink, 'navy')}`);
});

// personDeep 与 navy 的描边只差一点，所以它留在图形的里面：不挨着整个人的描边最外面的一圈，也不在下巴的最后一行方块上
test('the darkest ink stays inside a person and inside a hand, away from the outline and the jaw', () => {
  const pieces = everyDrawing.flatMap(({ person, mood, light, view, name }) => {
    const bodyAndHead = [...bodyRects(person, light, view), ...headRects(person, FACE_OF_MOOD[mood], light, view)];
    return [{ name, rects: bodyAndHead }, { name: `${name} hand`, rects: handRects(person, mood === 'served' ? 'raised' : 'rest', light) }];
  });
  const places = pieces.flatMap((drawing) => {
    const cells = cellsOf(drawing.rects);
    const isBare = ({ x, y }) => y < 0 && !cells.has(`${x},${y}`);
    const isOutline = (cell) => cell?.piece === 'edge' && neighboursOf(cells, cell).some((neighbour, at) => neighbour === undefined && isBare(placesAround(cell)[at]));
    const isJaw = (cell) => isInFace(cell) && cells.get(`${cell.x},${cell.y + FACE_BLOCK}`)?.piece === 'edge';
    return [...cells.values()]
      .filter(({ ink }) => ink === 'personDeep')
      .filter((cell) => isJaw(cell) || neighboursOf(cells, cell).some(isOutline))
      .map(({ x, y, piece }) => `${drawing.name}: ${piece} at ${x}, ${y + COUNTER_Y}`);
  });
  assert.deepEqual(places, []);
});

// LOOK.md 的 P3：下巴以下的身体，没有头与手。近看的 Wenna 与 Osric 的下巴更低
test('a garment has its own pattern of 20% to 40%, and 5 to 8 colors cover 90% of a body', (context) => {
  const chinOf = { far: -96, near: -84 };
  const patternPlaces = new Map();
  for (const [view, person, light] of ['far', 'near'].flatMap((view) => peopleIn(view).flatMap((person) => LIGHTS.map((light) => [view, person, light])))) {
    const cells = cellsOf(bodyRects(person, light, view));
    const body = [...cells.values()].filter(({ y, piece }) => y >= chinOf[view] && y < 0 && piece !== 'edge');
    const pattern = body.filter(({ piece }) => piece === 'pattern');
    const share = pattern.length / body.length;
    // 折痕与背光的花纹是同一种 ink，它们属于花纹
    const steps = pattern.flatMap((cell) => neighboursOf(cells, cell).filter(({ piece, ink }) => piece === 'body' && ink !== 'personDeep').map((neighbour) => Math.abs(lightnessOf(cell.ink) - lightnessOf(neighbour.ink))));
    const difference = Math.min(...steps);
    const counts = Object.values(Object.groupBy(body, ({ ink }) => ink)).map(({ length }) => length).toSorted((one, other) => other - one);
    let [covered, colorCount] = [0, 0];
    while (covered < 0.9 * body.length) covered += counts[colorCount++];
    if (light !== 'mint') context.diagnostic(`${view} ${person} ${light}: ${(100 * share).toFixed(0)}%, ${difference.toFixed(1)} steps, ${colorCount} colors`);
    assert.ok(share >= 0.2 && share <= 0.4, `${view} ${person}: the pattern covers ${share}`);
    if (light === 'none') {
      if (view === 'far') patternPlaces.set(person, new Set(pattern.map(({ x, y }) => `${x},${y}`)));
      continue;
    }
    assert.ok(difference >= 8, `${view} ${person} ${light}: the pattern differs by ${difference}`);
    assert.ok(colorCount >= 5 && colorCount <= 8, `${view} ${person} ${light}: ${colorCount} colors`);
  }
  const pairs = PEOPLE.flatMap((one, at) =>
    PEOPLE.slice(at + 1).map((other) => {
      const [first, second] = [patternPlaces.get(one), patternPlaces.get(other)];
      return { name: `${one} / ${other}`, value: first.intersection(second).size / first.union(second).size };
    }),
  );
  const closest = worst(pairs, -1);
  context.diagnostic(`${closest.name}: ${closest.value.toFixed(3)}`);
  assert.ok(closest.value <= 0.5, `${closest.name}: ${closest.value}`);
});

test('a face fills 0.55% of the picture and shares no pixel with the knife', () => {
  const knife = { x: -44, y: 380 - COUNTER_Y, width: 88, height: 112 };
  for (const drawing of everyDrawing.filter(({ view }) => view === 'far')) {
    const cells = [...cellsFor(drawing).values()].filter(isInFace);
    const share = (cells.length * FACE_BLOCK ** 2) / (PICTURE.width * PICTURE.height);
    assert.ok(share >= LIMITS.faceShare, `${drawing.name}: ${share}`);
    const box = boxOf(cells);
    // 下巴的两行方块在 y 372 到 380，下面是刀
    assert.deepEqual([box.width, box.height, box.y + COUNTER_Y], [80, 72, 308], drawing.name);
    assert.ok(!isOverlapping(box, knife), drawing.name);
  }
});

test('the mouth has another shape in every mood, and nothing covers it or the mark', () => {
  for (const [view, { moods }] of Object.entries(VIEWS)) {
    for (const person of peopleIn(view)) {
      const shapes = moods.map((mood) => {
        const rects = personRects(person, mood, 'none', view);
        const sizeOf = (piece) => rects.filter((rect) => rect.piece === piece).reduce((sum, { width, height }) => sum + (width * height) / FACE_BLOCK ** 2, 0);
        const cells = [...cellsOf(rects).values()];
        const seen = (piece) => cells.filter((cell) => cell.piece === piece);
        for (const piece of ['mouth', 'mark', 'eyes']) assert.equal(seen(piece).length, sizeOf(piece), `${view} ${person} ${mood}: ${piece}`);
        const place = (piece) => seen(piece).map(({ x, y, ink }) => `${x},${y},${ink}`).toSorted().join(' ');
        return { mouth: place('mouth'), eyes: place('eyes'), mark: place('mark'), darkMouth: seen('mouth').filter(({ ink }) => ink !== 'personDeep').map(({ x, y }) => `${x},${y}`) };
      });
      assert.equal(new Set(shapes.map(({ mouth }) => mouth)).size, moods.length, `${view} ${person}: mouth`);
      assert.equal(new Set(shapes.map(({ eyes }) => eyes)).size, moods.length, `${view} ${person}: eyes`);
      assert.equal(new Set(shapes.map(({ mark }) => mark)).size, 1, `${view} ${person}: mark`);
      // 每两种嘴的外形至少相差 96 像素的面积
      shapes.forEach(({ darkMouth }, at) => {
        for (const other of shapes.slice(at + 1)) {
          const difference = new Set(darkMouth).symmetricDifference(new Set(other.darkMouth)).size * FACE_BLOCK ** 2;
          assert.ok(difference >= 96, `${view} ${person}: two mouths differ by ${difference} pixels`);
        }
      });
    }
  }
});

test('the raised hand of a served person stays away from the mouth, in the jump and while standing', () => {
  const still = { seconds: 0, gaze: 'down', isStill: true };
  // Wenna 与 stranger-0 的手停在肩膀旁边（LOOK.md 的 P7）
  const lifted = PEOPLE.filter((person) => !['baker', 'stranger-0'].includes(person));
  for (const person of lifted) {
    const standing = restPose(person, still, 'served', 8);
    for (const pose of [standing, actPose(person, 'served', 0, standing, 'far')]) {
      const placed = (rects, x, y) => boxOf([...cellsOf(rects).values()].map((cell) => ({ x: cell.x + x, y: cell.y + y })));
      const mouth = placed(headRects(person, pose.face).filter(({ piece }) => piece === 'mouth'), pose.headX, pose.headY);
      const hand = placed(handRects(person, pose.hand), pose.handX, pose.handY);
      assert.ok(!isOverlapping(mouth, hand), `${person}: the hand reaches the mouth`);
    }
  }
});

test('nobody reaches the part, the wanted fruit, the roof box, its lid or the next seat', () => {
  // 机器部分包括它四周的一圈亮边；roof box 与盖子的右边缘是第一个座位左边的 252 与 257
  const obstacles = {
    part: { x: 23, y: 325 - COUNTER_Y, width: 138, height: 157 },
    want: { x: 100, y: 272 - COUNTER_Y, width: 64, height: 64 },
    roofBox: { x: -SEATS[0], y: 342 - COUNTER_Y, width: 257, height: COUNTER_Y - 342 },
    ownLeft: { x: -1000, y: -1000, width: 1000 - 140, height: 2000 },
    nextSeat: { x: SEATS[1] - SEATS[0] - 140, y: -1000, width: 1000, height: 2000 },
  };
  for (const drawing of everyDrawing) {
    const rects = personRects(drawing.person, drawing.mood, drawing.light, drawing.view);
    for (const [name, obstacle] of Object.entries(obstacles)) assert.ok(!rects.some((rect) => isOverlapping(rect, obstacle)), `${drawing.name} reaches ${name}`);
    const shape = boxOf([...cellsOf(rects).values()].filter(({ piece }) => piece !== 'edge'));
    const { left, top, columnCount } = VIEWS[drawing.view];
    assert.ok(shape.x >= left && shape.y >= top && shape.y + shape.height === 0, `${drawing.name} stands in its box`);
    const low = [...cellsOf(rects).values()].filter(({ y, piece }) => piece !== 'edge' && (drawing.view === 'near' || y >= top + 5 * BODY_ROW_HEIGHT));
    const { x, width } = boxOf(low);
    assert.ok(x + width <= left + columnCount * BODY_ROW_HEIGHT, `${drawing.name}: width of the body`);
  }
});

test('a near view is 144 × 264 with a head of 184 to 200 and shoulders of 64 or more', (context) => {
  assert.deepEqual(peopleIn('near'), ['baker', 'reader']);
  for (const drawing of everyDrawing.filter(({ view }) => view === 'near')) {
    const cells = [...cellsFor(drawing).values()].filter(({ piece }) => piece !== 'edge');
    const { x, y, width, height } = boxOf(cells);
    assert.deepEqual({ x, y: y + COUNTER_Y, width, height }, { x: -136, y: 212, width: 144, height: 264 }, drawing.name);
    const head = boxOf(cells.filter((cell) => isInFace(cell) || cell.piece === 'head'));
    const shoulders = boxOf(cells.filter((cell) => cell.y >= head.y + head.height));
    // 头的外形连同四周的描边，高是宽的多少倍
    const shape = (head.height + 2 * EDGE_WIDTH) / (head.width + 2 * EDGE_WIDTH);
    assert.ok(shape <= 1.55, `${drawing.name}: the head is ${shape.toFixed(2)} times as high as wide`);
    if (drawing.mood === 'waiting' && drawing.light === 'none') context.diagnostic(`${drawing.name}: head ${head.height} high and ${head.width} wide, its outline ${shape.toFixed(2)} times as high as wide, shoulders ${shoulders.height} high and ${shoulders.width} wide`);
    assert.ok(head.y === y && head.height >= 184 && head.height <= 200, `${drawing.name}: head ${head.height}`);
    assert.ok(shoulders.height >= 64, `${drawing.name}: shoulders ${shoulders.height}`);
    // 礼物、门上的招牌、搜查的光停下的位置、说的话与别的座位的邻居，每个范围是 [左, 右, 上, 下]
    const isFree = (seat, [left, right, top, bottom]) => !personRects(drawing.person, drawing.mood, drawing.light, 'near').some((rect) => isOverlapping({ ...rect, x: rect.x + seat, y: rect.y + COUNTER_Y }, { x: left, y: top, width: right - left, height: bottom - top }));
    for (const seat of SEATS) {
      const others = { gift: [998, 1054, 76, 136], doorSign: [1100, 1280, 160, 217], ring: [436, 540, 172, 240], speech: [252, 1098, 143, 193] };
      for (const [name, box] of Object.entries(others)) assert.ok(isFree(seat, box), `${drawing.name} at ${seat} reaches ${name}`);
      for (const other of SEATS.filter((place) => place !== seat)) assert.ok(isFree(seat, [other - 140, other + 164, 268, 476]), `${drawing.name} at ${seat} reaches ${other}`);
    }
  }
});

test('a face has its full width down to the jaw, and from there every row is as wide as the one above it or narrower', () => {
  for (const drawing of everyDrawing) {
    const cells = [...cellsFor(drawing).values()].filter((cell) => isInFace(cell));
    const box = boxOf(cells);
    const rows = Object.values(Object.groupBy(cells, ({ y }) => y - box.y)).map((row) => ({ ...boxOf(row), count: row.length }));
    rows.forEach(({ x, width, count }, at) => {
      assert.equal(count * FACE_BLOCK, width, `${drawing.name}: a gap in row ${at}`);
      if (at < 0.65 * rows.length) assert.equal(width, box.width, `${drawing.name}: width of row ${at}`);
      else assert.ok(x >= rows[at - 1].x && x + width <= rows[at - 1].x + rows[at - 1].width, `${drawing.name}: row ${at} is wider than the row above it`);
    });
    assert.ok(rows.at(-1).width <= 0.9 * box.width, `${drawing.name}: the chin is as wide as the face`);
  }
});
