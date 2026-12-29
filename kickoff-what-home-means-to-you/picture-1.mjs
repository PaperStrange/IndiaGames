import { writeFileSync } from 'node:fs';

const INK = '#1a1210';
const SNOW = '#e8f1fb';
const SKIN = '#f6c79c';
const FLUSH = '#ff5a45';
const WOOD = '#8a4b23';

// 场地与建筑的尺寸取自规则
const FIELD = { left: 30, right: 1250, top: 166, bottom: 590 };
const WALLS = { left: 460, right: 820, top: 268, bottom: 488 };
const DOORWAY_HALF_PX = 32;

const thing = (title, body) => `<g><title>${title}</title>${body}</g>`;
const path = (d, fill, width = 4, stroke = INK) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circle = (x, y, r, fill, width = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
const rect = (x, y, w, h, fill, width = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
const limb = (d, width = 11) => path(d, 'none', width + 7, INK) + path(d, 'none', width, SKIN);
const label = (x, y, size, fill, content, anchor = 'middle') =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-weight="bold" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${content}</text>`;

// 人形以站位中心为原点, facing 为 1 时面向右
function figure(title, x, y, facing, pants, hair, extra = '') {
  const body = [
    limb('M -8 16 L -30 30 L -44 48'),
    limb('M 10 16 L 24 30 L 18 48'),
    limb('M -10 -8 L -34 -10 L -46 8'),
    path('M -18 -16 Q 4 -24 22 -12 L 18 22 L -18 22 Z', SKIN),
    path('M -20 8 L 20 8 L 18 28 L 4 28 L 0 19 L -4 28 L -20 28 Z', pants),
    limb('M 12 -8 L 2 8 L -20 6'),
    hair,
    circle(8, -34, 23, FLUSH),
    path('M 4 -46 L 14 -41 M 30 -47 L 21 -41', 'none', 4),
    circle(12, -36, 3.5, INK, 1),
    circle(23, -36, 3.5, INK, 1),
    rect(8, -28, 20, 9, '#ffffff', 2.5),
    path('M 15 -28 L 15 -19 M 22 -28 L 22 -19', 'none', 2),
    path('M -22 -46 Q -28 -38 -22 -35 Q -17 -38 -22 -46 Z', '#9fd8ff', 2.5),
    extra,
  ].join('');
  return thing(title, `<g transform="translate(${x} ${y}) scale(${facing} 1)">${body}</g>`);
}

// 身体形状, 以胸口为原点, 头朝上
const BODY_SHAPE =
  'M -11 -22 C -22 -46 22 -46 11 -22 L 33 -27 L 36 -12 L 14 -4 L 16 10 L 30 36 L 15 43 L 0 18 L -15 43 L -30 36 L -16 10 L -14 -4 L -36 -12 L -33 -27 Z';

const parts = [];
parts.push(thing('Night sky strip above the field', rect(0, 0, 1280, FIELD.top, '#17233f', 0)));
parts.push(thing('Dark strip below the field', rect(0, FIELD.bottom, 1280, 720 - FIELD.bottom, '#17233f', 0)));
parts.push(thing('The snowy field', rect(FIELD.left, FIELD.top, FIELD.right - FIELD.left, FIELD.bottom - FIELD.top, SNOW)));

for (const [x, y] of [[120, 290], [215, 500], [1180, 520]]) {
  parts.push(thing('A snowy pine tree', [
    rect(x - 8, y + 28, 16, 26, WOOD),
    path(`M ${x} ${y - 60} L ${x + 38} ${y} L ${x + 18} ${y} L ${x + 46} ${y + 32} L ${x - 46} ${y + 32} L ${x - 18} ${y} L ${x - 38} ${y} Z`, '#2f6b55'),
    path(`M ${x} ${y - 60} L ${x + 16} ${y - 34} L ${x} ${y - 38} L ${x - 16} ${y - 34} Z`, '#ffffff', 3),
  ].join('')));
}
for (const [x, y] of [[80, 200], [250, 215], [330, 420], [380, 190], [880, 200], [960, 530], [1150, 230], [700, 560], [400, 560]]) {
  parts.push(thing('A snowflake', path(`M ${x - 8} ${y} h 16 M ${x} ${y - 8} v 16`, 'none', 3, '#7f9cc4')));
}

parts.push(thing('Warm lit floor of the wooden square', rect(WALLS.left, WALLS.top, WALLS.right - WALLS.left, WALLS.bottom - WALLS.top, '#ffd57d', 0)));

const wall = (x, y, w, h) => thing('A wooden wall', rect(x, y, w, h, WOOD));
parts.push(wall(451, 259, 378, 18));
parts.push(wall(451, 479, 378, 18));
parts.push(wall(451, 302 + DOORWAY_HALF_PX, 18, 497 - 302 - DOORWAY_HALF_PX));
parts.push(wall(811, 259, 18, 454 - DOORWAY_HALF_PX - 259));
parts.push(wall(811, 454 + DOORWAY_HALF_PX, 18, 497 - 454 - DOORWAY_HALF_PX));

parts.push(thing('A hole in the wall in the shape of a body', [
  `<g transform="translate(820 345) rotate(90) scale(1.12)">${path(BODY_SHAPE, SNOW, 6)}</g>`,
  path('M 838 300 l 22 -14 M 846 372 l 26 8 M 836 398 l 20 16', 'none', 9),
  path('M 838 300 l 22 -14 M 846 372 l 26 8 M 836 398 l 20 16', 'none', 4, '#c9823f'),
].join('')));

parts.push(thing('The dent in the snow where the blue player was stuck', [
  `<g transform="translate(1085 345) rotate(90) scale(1.15)">${path(BODY_SHAPE, '#a9c3e6', 4)}</g>`,
].join('')));
parts.push(thing('Footprints of the blue player running back to the hole',
  [[1025, 366], [990, 338], [955, 362], [920, 336], [885, 358]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="8" fill="#7f9cc4" stroke="${INK}" stroke-width="2"/>`)
    .join('')));

parts.push(thing('The fire', [
  path('M 615 402 L 665 390 M 615 390 L 665 402', 'none', 12),
  path('M 615 402 L 665 390 M 615 390 L 665 402', 'none', 6, WOOD),
  path('M 640 326 Q 672 356 662 378 Q 656 394 640 394 Q 616 394 618 372 Q 620 358 630 352 Q 630 366 638 366 Q 628 344 640 326 Z', '#ff8a1f'),
  path('M 641 362 Q 656 378 648 386 Q 638 394 632 384 Q 630 374 641 362 Z', '#ffe94a', 2),
].join('')));

parts.push(figure('The red player taking a run-up toward the blue player', 543, 421, 1, '#d7192d',
  path('M -10 -50 L -12 -70 L 0 -58 L 6 -74 L 14 -58 L 28 -68 L 26 -48 Z', '#5a2a12')));
parts.push(figure('The blue player, back from the snow, taking a run-up toward the red player', 737, 421, -1, '#1556d6',
  circle(-12, -50, 11, '#1d1d2b') + circle(2, -60, 11, '#1d1d2b'),
  // 回来时身上带的雪
  path('M -6 -53 Q 6 -68 24 -53 Q 14 -49 6 -55 Q 0 -49 -6 -53 Z', '#ffffff', 2.5)
    + circle(-16, -12, 7, '#ffffff', 2.5) + circle(-44, 48, 8, '#ffffff', 2.5)));

parts.push(thing('Arrow on the floor: the red player is about to dash right',
  path('M 596 436 h 24 v -9 l 18 15 l -18 15 v -9 h -24 Z', '#d7192d', 3)));
parts.push(thing('Arrow on the floor: the blue player is about to dash left',
  path('M 684 436 h -24 v -9 l -18 15 l 18 15 v -9 h 24 Z', '#1556d6', 3)));

const tag = (title, x, fill, content) =>
  thing(title, rect(x - 62, 509, 124, 46, fill) + label(x, 544, 34, '#ffffff', content));
parts.push(tag('Name tag of the red player', 543, '#d7192d', 'RED'));
parts.push(tag('Name tag of the blue player', 737, '#1556d6', 'BLUE'));
parts.push(thing('Shout above the two players', label(640, 232, 40, INK, 'HNNNG!')));

parts.push(thing('Counter of warm seconds of the red player',
  rect(40, 34, 380, 98, '#d7192d') + label(230, 98, 42, '#ffffff', 'RED warm 5.8 s')));
parts.push(thing('Clock with the seconds left',
  circle(640, 83, 68, '#ffffff', 6) + label(640, 105, 62, INK, '50')));
parts.push(thing('Counter of warm seconds of the blue player',
  rect(860, 34, 380, 98, '#1556d6') + label(1050, 98, 42, '#ffffff', 'BLUE warm 1.2 s')));

parts.push(thing('Goal line', label(640, 643, 38, '#ffffff', 'Be alone by the fire. Throw the other one through the wall!')));
parts.push(thing('Lesson about the key', label(640, 695, 32, '#ffd57d', 'Hold your key to run up. Let go to dash!')));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
${parts.join('\n')}
</svg>
`;
writeFileSync(new URL('picture-1.svg', import.meta.url), svg);
