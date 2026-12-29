import { writeFileSync } from 'node:fs';

const INK = '#1b1b1f';
const RED = '#d7263d';
const BLUE = '#1456c8';
const SKIN = '#ffd9b0';
const FIELD = { left: 30, right: 1250, top: 166, bottom: 590 };

const parts = [];
const figureBoxes = [];
const textBoxes = [];

// 每个画出的物体是一个 <g>, 第一个子元素是 <title>
const thing = (name, body) => parts.push(`<g><title>${name}</title>${body}</g>`);
const line = (d, width = 5, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, fill, width = 4) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`;
const circle = (x, y, r, fill, width = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
// 肢体: 深色外框上叠加彩色内线
const limb = (d, color, width = 12) => line(d, width + 8) + line(d, width, color);

// textLength 固定文字宽度, 边界框因此可以计算
function text(value, x, y, size, width, color) {
  textBoxes.push({ value, left: x - width / 2, right: x + width / 2, top: y - size * 0.8, bottom: y + size * 0.25, size });
  return `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-weight="bold" font-size="${size}" text-anchor="middle" textLength="${width}" lengthAdjust="spacingAndGlyphs" fill="${color}">${value}</text>`;
}

function mat(x, color, side) {
  thing(`The ring round the ${side} doormat`,
    `<circle cx="${x}" cy="378" r="95" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-width="6" stroke-dasharray="18 12"/>`);
  thing(`The ${side} doormat`,
    `<rect x="${x - 62}" y="350" width="124" height="66" rx="10" fill="${color}" stroke="${INK}" stroke-width="5"/>` +
    `<rect x="${x - 50}" y="361" width="100" height="44" rx="6" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="8 7"/>`);
}

function door(x, color, side) {
  thing(`The ${side} front door`,
    shape(`M${x} 462 V300 Q${x + 36} 268 ${x + 72} 300 V462 Z`, color, 6) +
    line(`M${x + 14} 330 H${x + 58} M${x + 14} 420 H${x + 58}`, 4, '#ffffff') +
    circle(x + (side === 'red' ? 56 : 16), 378, 7, '#ffd23f', 3));
}

function sleepingCat(x, y, fur, scarf, name) {
  figureBoxes.push({ name, left: x - 37, right: x + 37, top: y - 30, bottom: y + 27 });
  thing(name,
    line(`M${x + 24} ${y + 14} Q${x + 42} ${y + 8} ${x + 28} ${y - 10}`, 14) +
    line(`M${x + 24} ${y + 14} Q${x + 42} ${y + 8} ${x + 28} ${y - 10}`, 7, fur) +
    `<ellipse cx="${x + 6}" cy="${y + 7}" rx="27" ry="18" fill="${fur}" stroke="${INK}" stroke-width="4"/>` +
    shape(`M${x - 31} ${y - 12} L${x - 34} ${y - 28} L${x - 19} ${y - 20} Z M${x - 9} ${y - 20} L${x + 5} ${y - 28} L${x + 3} ${y - 12} Z`, fur) +
    circle(x - 14, y - 4, 19, fur) +
    line(`M${x - 26} ${y - 7} q5 5 10 0 M${x - 12} ${y - 7} q5 5 10 0 M${x - 18} ${y + 3} q4 4 8 0`, 3) +
    (scarf ? limb(`M${x - 28} ${y + 11} Q${x - 14} ${y + 20} ${x} ${y + 11}`, scarf, 6) : '') +
    circle(x - 2, y + 22, 5, fur, 3) + circle(x + 16, y + 22, 5, fur, 3));
}

function strollingCat(x, y, fur, name) {
  figureBoxes.push({ name, left: x - 40, right: x + 44, top: y - 40, bottom: y + 34 });
  thing(name,
    limb(`M${x + 24} ${y} Q${x + 40} ${y - 6} ${x + 36} ${y - 30}`, fur, 6) +
    limb(`M${x - 8} ${y + 10} L${x - 14} ${y + 28} M${x + 4} ${y + 10} L${x + 6} ${y + 28} M${x + 18} ${y + 10} L${x + 14} ${y + 28} M${x + 26} ${y + 8} L${x + 32} ${y + 28}`, fur, 4) +
    `<ellipse cx="${x + 9}" cy="${y + 4}" rx="26" ry="15" fill="${fur}" stroke="${INK}" stroke-width="4"/>` +
    shape(`M${x - 34} ${y - 18} L${x - 34} ${y - 37} L${x - 20} ${y - 28} Z M${x - 14} ${y - 28} L${x} ${y - 37} L${x} ${y - 18} Z`, fur) +
    circle(x - 17, y - 12, 19, fur) +
    circle(x - 25, y - 15, 3, INK, 1) + circle(x - 10, y - 15, 3, INK, 1) +
    line(`M${x - 22} ${y - 4} q5 5 10 0`, 3));
}

// 红色玩家站在自家猫旁, 面向右侧的来者
function redPlayer(x, y) {
  figureBoxes.push({ name: 'red player', left: x - 58, right: x + 82, top: y - 100, bottom: y + 92 });
  thing('The red player, standing by a crowd of cats and holding up a hand to stop the blue player',
    limb(`M${x - 14} ${y + 34} L${x - 28} ${y + 82} L${x - 44} ${y + 84}`, RED) +
    limb(`M${x + 14} ${y + 34} L${x + 28} ${y + 82} L${x + 46} ${y + 84}`, RED) +
    shape(`M${x - 26} ${y - 26} H${x + 26} L${x + 30} ${y + 40} H${x - 30} Z`, RED, 5) +
    limb(`M${x - 22} ${y - 14} L${x - 46} ${y + 8} L${x - 36} ${y + 30}`, RED) +
    limb(`M${x + 22} ${y - 14} L${x + 62} ${y - 24}`, RED) +
    circle(x + 70, y - 27, 11, SKIN) +
    circle(x, y - 56, 31, SKIN, 5) +
    shape(`M${x - 31} ${y - 64} Q${x} ${y - 112} ${x + 31} ${y - 64} Z`, RED, 5) +
    circle(x + 5, y - 56, 4, INK, 1) + circle(x + 21, y - 56, 4, INK, 1) +
    line(`M${x} ${y - 65} l11 3 M${x + 26} ${y - 65} l-10 3`, 4) +
    circle(x + 13, y - 39, 7, '#7a1020', 3));
  thing('The red tin of cat treats, held low by the red player',
    shape(`M${x - 50} ${y + 22} h30 v36 h-30 Z`, '#c9ced6') +
    shape(`M${x - 50} ${y + 32} h30 v15 h-30 Z`, RED, 3));
}

// 蓝色玩家向左奔跑, 手中的罐子伸向猫群
function bluePlayer(x, y) {
  figureBoxes.push({ name: 'blue player', left: x - 118, right: x + 76, top: y - 108, bottom: y + 94 });
  thing('The blue player, running towards the red doormat with a tin held out to lure the cats',
    limb(`M${x + 8} ${y + 32} L${x - 36} ${y + 48} L${x - 34} ${y + 84} L${x - 52} ${y + 84}`, BLUE) +
    limb(`M${x + 20} ${y + 32} L${x + 44} ${y + 62} L${x + 68} ${y + 48}`, BLUE) +
    shape(`M${x - 38} ${y - 28} L${x + 12} ${y - 34} L${x + 36} ${y + 34} L${x - 8} ${y + 42} Z`, BLUE, 5) +
    limb(`M${x + 8} ${y - 18} L${x + 46} ${y - 6} L${x + 58} ${y - 30}`, BLUE) +
    limb(`M${x - 28} ${y - 16} L${x - 72} ${y - 6}`, BLUE) +
    circle(x - 30, y - 60, 31, SKIN, 5) +
    shape(`M${x - 61} ${y - 68} Q${x - 30} ${y - 112} ${x + 1} ${y - 68} Z`, BLUE, 5) +
    circle(x - 22, y - 96, 10, '#ffffff') +
    circle(x - 50, y - 61, 4, INK, 1) + circle(x - 33, y - 61, 4, INK, 1) +
    line(`M${x - 58} ${y - 72} l13 5 M${x - 24} ${y - 72} l-13 5`, 4) +
    shape(`M${x - 56} ${y - 46} q15 18 30 0 Z`, '#ffffff', 3));
  thing('The blue tin of cat treats in the outstretched hand of the blue player',
    shape(`M${x - 106} ${y - 28} h30 v40 h-30 Z`, '#c9ced6') +
    shape(`M${x - 106} ${y - 17} h30 v17 h-30 Z`, BLUE, 3) +
    circle(x - 73, y - 6, 11, SKIN));
}

thing('The pale background', '<rect width="1280" height="720" fill="#fff7e8"/>');
thing('The playing field, a paved lane between two doormats',
  `<rect x="30" y="166" width="1220" height="424" rx="18" fill="#dcebc2" stroke="${INK}" stroke-width="6"/>`);

door(44, RED, 'red');
door(1164, BLUE, 'blue');
mat(230, RED, 'red');
mat(1050, BLUE, 'blue');

sleepingCat(177, 325, '#f4a24c', null, 'A ginger cat asleep by the red doormat');
sleepingCat(258, 310, '#b9bec9', RED, 'A grey cat in a red scarf, asleep by the red doormat');
sleepingCat(180, 385, '#fff4dc', RED, 'A cream cat in a red scarf, asleep on the red doormat');
sleepingCat(264, 375, '#f4a24c', RED, 'A ginger cat in a red scarf, asleep on the red doormat');
sleepingCat(162, 440, '#b9bec9', null, 'A grey cat asleep by the red doormat');
sleepingCat(237, 443, '#c98d5a', RED, 'A brown cat in a red scarf, asleep by the red doormat');
sleepingCat(311, 420, '#fff4dc', RED, 'A cream cat in a red scarf, asleep near the red doormat');
strollingCat(650, 222, '#c98d5a', 'A brown cat with no scarf, strolling in the lane');
strollingCat(640, 530, '#b9bec9', 'A grey cat with no scarf, strolling in the lane');

redPlayer(402, 300);
bluePlayer(608, 374);
thing('Speed lines behind the blue player', line('M702 330 H770 M696 372 H792 M704 414 H762', 8, BLUE));
thing('Footprints leading away from the bare blue doormat',
  [[930, 404], [894, 424], [858, 408], [822, 428]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="8" fill="${BLUE}" fill-opacity="0.6"/>`).join(''));

const plate = (x, width, fill) =>
  `<rect x="${x}" y="38" width="${width}" height="92" rx="22" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;
thing('The counter of the red player', plate(40, 270, RED) + text('Cats 7', 175, 102, 56, 190, '#ffffff'));
thing('The clock with the time left', plate(530, 220, '#ffffff') + text('1:05', 640, 105, 62, 140, INK));
thing('The counter of the blue player', plate(970, 270, BLUE) + text('Cats 0', 1105, 102, 56, 190, '#ffffff'));
thing('The goal line', text('Most cats on your mat wins. Rattle your tin to call them!', 640, 668, 40, 1120, INK));

// 数值检查: 文字在画面内且互不重叠, 角色在场地内
const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
for (const [index, box] of textBoxes.entries()) {
  if (box.left < 0 || box.right > 1280 || box.top < 0 || box.bottom > 720 || box.size < 30) throw new Error(`text ${box.value}`);
  if (textBoxes.slice(index + 1).some((other) => overlaps(box, other))) throw new Error(`text overlap ${box.value}`);
}
for (const box of figureBoxes) {
  if (box.left < FIELD.left || box.right > FIELD.right || box.top < FIELD.top || box.bottom > FIELD.bottom) {
    throw new Error(`figure outside field: ${box.name}`);
  }
}
for (const [index, box] of figureBoxes.entries()) {
  for (const other of figureBoxes.slice(index + 1)) {
    const width = Math.min(box.right, other.right) - Math.max(box.left, other.left);
    const height = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
    if (width > 0 && height > 0) console.log(`boxes meet: ${box.name} / ${other.name}: ${width} x ${height}`);
  }
}
console.log(`checked ${textBoxes.length} texts and ${figureBoxes.length} figures`);

writeFileSync(new URL('./picture-2.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">\n${parts.join('\n')}\n</svg>\n`);
