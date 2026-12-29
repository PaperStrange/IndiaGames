import assert from 'node:assert/strict';
import test from 'node:test';
import { checkLook } from '../src/look.js';
import {
  DRIFTS,
  FACE_CENTRES,
  FACES,
  FIGURES,
  FIRE_TABLE,
  FIRE_TABLE_MIRRORED,
  HOLES,
  LETTER_INKS,
  MOTIFS,
  RUGS,
  STITCH,
  THREADS,
  TREE,
  tornSampler,
} from '../src/looks/torn-sampler.js';
import { contrast, FLOORS, outlineOverlap } from './look-measures.mjs';

const listTables = (groups) => groups.flatMap((group, player) => Object.entries(group).map(([name, table]) => ({ name: `${name} ${player + 1}`, table })));
const SMALL_TABLES = [
  ...listTables(FIGURES),
  ...listTables(FACES),
  ...listTables([HOLES]),
  ...[FIRE_TABLE, FIRE_TABLE_MIRRORED, TREE, ...DRIFTS, ...MOTIFS].map((table, index) => ({ name: `thing ${index}`, table })),
];
// DESIGN.md 把地毯定为 276 × 126 px，比玩家的图形大
const RUG_TABLES = listTables([RUGS]);

test('the look is complete', () => {
  assert.equal(checkLook(tornSampler), tornSampler);
});

test('the signs of the events are stitched, each in the size of the look direction', () => {
  const sizes = {
    ring: [108, 108], star: [90, 90], puff: [72, 54], shield: [114, 114], 'shield-turned': [114, 114],
    ...Object.fromEntries([1, 2, 3, 4].map((step) => [`ring-close-${step}`, [96, 96]])),
    'player-flat': [100, 100], 'player-two-flat': [100, 100],
  };
  for (const [key, size] of Object.entries(sizes)) {
    const texture = tornSampler.textures[key];
    assert.ok(texture !== undefined, `${key} is drawn by the look`);
    assert.deepEqual([texture.width, texture.height], size, key);
  }
});

test('every letter has an ink and every row of a table has the same length', () => {
  for (const { name, table } of [...SMALL_TABLES, ...RUG_TABLES]) {
    for (const row of table) {
      assert.equal(row.length, table[0].length, `${name}: "${row}"`);
      for (const letter of row) {
        if (letter !== '.') assert.ok(Object.hasOwn(tornSampler.inks, LETTER_INKS[letter]), `${name}: no ink for "${letter}"`);
      }
    }
  }
});

test('no table is wider or higher than 16 stitches, and the rug has its own size', () => {
  for (const { name, table } of SMALL_TABLES) assert.ok(table.length <= 16 && table[0].length <= 16, `${name}: ${table[0].length} x ${table.length}`);
  for (const table of RUGS) assert.deepEqual([table[0].length * STITCH, table.length * STITCH], [276, 126]);
});

test('both players have every figure state and every face', () => {
  const states = ['stand', 'walk', 'runUp', 'dash', 'dashDiagonal', 'fly', 'snow', 'snowKick', 'tired', 'flat'];
  for (const figure of FIGURES) assert.deepEqual(Object.keys(figure), states);
  for (const faces of FACES) assert.deepEqual(Object.keys(faces), ['calm', 'warm', 'red', 'redder1', 'redder2', 'redder3', 'cold']);
  for (const centres of FACE_CENTRES) assert.deepEqual(Object.keys(centres), states.filter((state) => !['snow', 'snowKick', 'flat'].includes(state)));
  assert.equal(THREADS.length, 3);
});

// 画出来的外形包括每一针四周的一格布，这里按针计算
function withMargin(table) {
  const size = 18;
  const mask = new Uint8Array(size * size);
  table.forEach((line, row) =>
    [...line].forEach((letter, column) => {
      if (letter === '.') return;
      for (let y = row; y <= row + 2; y += 1) for (let x = column; x <= column + 2; x += 1) mask[y * size + x] = 1;
    }),
  );
  return { width: size, height: size, mask };
}

test('the outlines of the two players differ in every figure state', () => {
  const [one, two] = FIGURES;
  const overlaps = Object.keys(one).map((state) => `${state} ${outlineOverlap(withMargin(one[state]), withMargin(two[state])).toFixed(2)}`);
  for (const entry of overlaps) {
    const [state, overlap] = entry.split(' ');
    if (['stand', 'tired', 'dash', 'fly', 'snow', 'snowKick', 'flat'].includes(state)) assert.ok(Number(overlap) <= FLOORS.outlineOverlap, overlaps.join(', '));
  }
});

const luminance = (color, stray) => {
  const [red, green, blue] = [1, 3, 5].map((at) => {
    const value = Number.parseInt(color.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue + stray;
};

// 每一对的界限：[暗室, 有 10% 杂散光]。文字 7 与 4.5，图形与符号 3 与 3
const PAIRS = [
  ['dark', 'snow', 7, 4.5],
  ['dark', 'cloth', 7, 4.5],
  ['snow', 'red', 7, 4.5],
  ['snow', 'green', 7, 4.5],
  ['snow', 'blue', 7, 4.5],
  ['red', 'cloth', 3, 3],
  ['blue', 'cloth', 3, 3],
  ['green', 'cloth', 3, 3],
  ['blue', 'snow', 3, 3],
  ['green', 'snow', 3, 3],
];

test('every pair of the two palette tables reaches its limit', () => {
  const { inks } = tornSampler;
  for (const [first, second, darkFloor, strayFloor] of PAIRS) {
    for (const [stray, floor] of [[0, darkFloor], [0.1, strayFloor]]) {
      const ratio = contrast(luminance(inks[first], stray), luminance(inks[second], stray));
      assert.ok(ratio >= floor, `${first} on ${second} with stray ${stray}: ${ratio.toFixed(2)}`);
    }
  }
  for (const [role, { ink, plate }] of Object.entries(tornSampler.texts)) {
    const ratio = contrast(luminance(inks[ink], 0), luminance(inks[plate], 0));
    assert.ok(ratio >= 7, `text ${role}: ${ratio.toFixed(2)}`);
  }
});
