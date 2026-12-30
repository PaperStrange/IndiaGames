import assert from 'node:assert/strict';
import test from 'node:test';
import { resources } from '../src/locales.js';
import { checkLook, chooseLook, nextLook, REQUIRED_STEPS, ROLES, TEXT_ROLES } from '../src/look.js';
import { houseLights } from '../src/looks/house-lights.js';
import { GAME_LOOK_ID, LOOKS } from '../src/looks/index.js';
import { createStreetLook } from '../src/looks/street.js';
import { contrastOf, lightnessOf } from './light-measures.mjs';

const without = (object, key) => Object.fromEntries(Object.entries(object).filter(([name]) => name !== key));

test('every look in src/looks/ is complete and has its own id', () => {
  for (const look of LOOKS) assert.equal(checkLook(look), look);
  assert.equal(new Set(LOOKS.map((look) => look.id)).size, LOOKS.length);
});

// LOOK.md 写出每一级由哪两种 ink 混合，下面是混合的结果
test('the steps of light of House lights are the mixtures of its look record', () => {
  assert.deepEqual(houseLights.steps, {
    wall: '#1d274a',
    wallStripe: '#1d274a',
    house: '#2a355a',
    houseFar: '#212c50',
    coralWall1: '#5c3e4e',
    coralWall2: '#894f51',
    mintWall1: '#3c5067',
    mintWall2: '#55717f',
    creamWall: '#3f455c',
    wood1: '#58352f',
    wood2: '#6a4a40',
    personShade: '#596696',
    personDeep: '#444f7b',
    personCoral1: '#ab7683',
    personCoral2: '#c97874',
    personCoral3: '#f07961',
    personMint1: '#83a1b9',
    personMint2: '#90b4c1',
    personMint3: '#a0cecc',
    quietCoral: '#9f544d',
    quietMint: '#65888b',
    wildFlesh1: '#d46953',
    wildFlesh2: '#a9574e',
    meterRest: '#88857e',
  });
});

test('a description of a street look stops at a missing ink and at a part that the street does not have', () => {
  const { id, nameKey, inks } = houseLights;
  assert.throws(() => createStreetLook({ id, nameKey, inks: without(inks, 'coral') }), /look "house-lights": inks\.coral is missing/);
  assert.throws(() => createStreetLook({ id, nameKey, inks, parts: { moon() {} } }), /look "house-lights": parts\.moon is not a part of the street/);
});

// LOOK.md 的 L6，由颜色计算。画面上的对比度由 look-browser.mjs 量
test('in every look text, figures, the glow and the lit steps keep their contrast', () => {
  for (const { id, inks, steps } of LOOKS) {
    const colors = { ...inks, ...steps };
    const hold = (over, under, floor) => {
      const measured = contrastOf(colors[over], colors[under]);
      assert.ok(measured >= floor, `${id}: ${over} on ${under} has ${measured.toFixed(2)} to 1, the floor is ${floor}`);
    };
    for (const ground of ['navy', 'wood', 'wood1', 'wood2', 'wall', 'wallStripe', 'house', 'houseFar', 'grey']) hold('cream', ground, 4.5);
    for (const person of ['slate', ...Object.keys(steps).filter((name) => /^person(Shade|Coral|Mint)/.test(name))]) hold(person, 'navy', 3);
    for (const flesh of ['wildFlesh1', 'wildFlesh2', 'quietMint']) hold('cream', flesh, 3);
    for (const fruit of ['coral', 'mint']) for (const ground of ['wood', 'wood1', 'wood2']) hold(fruit, ground, 3);
    hold('slate', 'wall', 3);
    // 光的每一级离墙更远，方向在一个 look 里只有一个：Negative 的光比墙深，另外两个的光比墙亮
    const wall = lightnessOf(steps.wall);
    const direction = id === 'negative' ? -1 : 1;
    for (const way of ['coral', 'mint']) {
      const [first, second] = [1, 2].map((level) => (lightnessOf(steps[`${way}Wall${level}`]) - wall) * direction);
      assert.ok(first > 0 && second > first, `${id}: ${way}Wall1 and ${way}Wall2 lead away from the wall by ${first.toFixed(1)} and ${second.toFixed(1)}`);
    }
  }
});

test('?look= chooses a look, and without it the game uses its own', () => {
  assert.equal(chooseLook('').id, GAME_LOOK_ID);
  assert.equal(chooseLook('?lang=ja').id, GAME_LOOK_ID);
  for (const look of LOOKS) assert.equal(chooseLook(`?seed=7&look=${look.id}`), look);
  assert.throws(() => chooseLook('?look=no-such-look'), /Unknown look "no-such-look"/);
});

test('the key C visits every look once and comes back to the first, and each look has a name in every language', () => {
  const visited = LOOKS.map((unused, count) => Array.from({ length: count }).reduce(nextLook, LOOKS[0]));
  assert.deepEqual(visited.map(({ id }) => id), ['house-lights', 'loud-slant', 'negative']);
  assert.equal(nextLook(LOOKS.at(-1)), LOOKS[0]);
  for (const { nameKey } of LOOKS) for (const [locale, { translation }] of Object.entries(resources)) assert.ok(translation[nameKey], `${locale}.${nameKey}`);
});

test('a look with a missing part or an unknown ink stops at the start and names the part', () => {
  const [look] = LOOKS;
  for (const role of ROLES) {
    assert.throws(() => checkLook({ ...look, roles: without(look.roles, role) }), new RegExp(`roles\\.${role} names`));
  }
  for (const role of TEXT_ROLES) {
    assert.throws(() => checkLook({ ...look, texts: without(look.texts, role) }), new RegExp(`texts\\.${role} is missing`));
  }
  for (const role of ['gain', 'loss', 'other']) {
    const texts = { ...look.texts, [role]: without(look.texts[role], 'plate') };
    assert.throws(() => checkLook({ ...look, texts }), new RegExp(`texts\\.${role}\\.plate names`));
  }
  // 文字与 ground 只能写 ink，其余的 role 也能写 step
  assert.throws(() => checkLook({ ...look, texts: { ...look.texts, main: { ...look.texts.main, ink: 'creamWall' } } }), /texts\.main\.ink names the ink "creamWall", which is missing in inks/);
  assert.throws(() => checkLook({ ...look, texts: { ...look.texts, gain: { ...look.texts.gain, plate: 'wood1' } } }), /texts\.gain\.plate names the ink "wood1", which is missing in inks/);
  assert.throws(() => checkLook({ ...look, roles: { ...look.roles, ground: 'wall' } }), /roles\.ground names the ink "wall", which is missing in inks/);
  const withStepRole = { ...look, roles: { ...look.roles, meter: 'wood2' } };
  assert.equal(checkLook(withStepRole), withStepRole);
  assert.ok(REQUIRED_STEPS.includes('personCoral1') && REQUIRED_STEPS.includes('wildFlesh1'));
  for (const step of REQUIRED_STEPS) assert.throws(() => checkLook({ ...look, steps: without(look.steps, step) }), new RegExp(`steps\\.${step} is missing`));
  assert.throws(() => checkLook({ ...look, inks: { ...look.inks, extra: '#FFF' } }), /inks\.extra is "#FFF"/);
  assert.throws(() => checkLook({ ...look, steps: { ...look.steps, extra: 'red' } }), /steps\.extra is "red"/);
  const [inkName] = Object.keys(look.inks);
  assert.throws(() => checkLook({ ...look, steps: { ...look.steps, [inkName]: '#000000' } }), new RegExp(`steps\\.${inkName} has the name of an ink`));
  assert.throws(() => checkLook({ ...look, players: [] }), /players\[0\]\.normal is missing/);
  assert.throws(() => checkLook({ ...look, grounds: without(look.grounds, 'over') }), /grounds\.over is missing/);
  assert.throws(() => checkLook(without(look, 'id')), /id is missing/);
  assert.throws(() => checkLook({ ...look, id: 'Two Words' }), /id is missing or not in kebab-case/);
  for (const part of ['nameKey', 'inks', 'steps', 'roles', 'texts', 'figure', 'players', 'personStyle', 'grounds']) {
    assert.throws(() => checkLook(without(look, part)), new RegExp(`look "${look.id}": ${part} is missing`));
  }
  assert.throws(() => checkLook({ ...look, personStyle: { shadow: -8, rows: false } }), /personStyle\.shadow is -8/);
  assert.throws(() => checkLook({ ...look, personStyle: { shadow: 0 } }), /personStyle\.rows is undefined/);
  for (const size of ['width', 'height']) {
    assert.throws(() => checkLook({ ...look, figure: without(look.figure, size) }), new RegExp(`figure\\.${size} is undefined`));
  }
});
