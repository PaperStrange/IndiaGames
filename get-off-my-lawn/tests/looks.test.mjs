import assert from 'node:assert/strict';
import test from 'node:test';
import { checkLook, chooseLook, ROLES, TEXT_ROLES } from '../src/look.js';
import { GAME_LOOK_ID, LOOKS } from '../src/looks/index.js';

const without = (object, key) => Object.fromEntries(Object.entries(object).filter(([name]) => name !== key));

test('every look in src/looks/ is complete and has its own id', () => {
  for (const look of LOOKS) assert.equal(checkLook(look), look);
  assert.equal(new Set(LOOKS.map((look) => look.id)).size, LOOKS.length);
});

test('?look= chooses a look, and without it the game uses its own', () => {
  assert.equal(chooseLook('').id, GAME_LOOK_ID);
  assert.equal(chooseLook('?lang=ja').id, GAME_LOOK_ID);
  for (const look of LOOKS) assert.equal(chooseLook(`?seed=7&look=${look.id}`), look);
  assert.throws(() => chooseLook('?look=no-such-look'), /Unknown look "no-such-look"/);
});

test('a look with a missing part or an unknown ink stops at the start and names the part', () => {
  const [look] = LOOKS;
  for (const role of ROLES) {
    assert.throws(() => checkLook({ ...look, roles: without(look.roles, role) }), new RegExp(`roles\\.${role} names`));
  }
  for (const role of TEXT_ROLES) {
    assert.throws(() => checkLook({ ...look, texts: without(look.texts, role) }), new RegExp(`texts\\.${role} is missing`));
  }
  for (const role of ['gain', 'loss', 'chosen', 'other']) {
    const texts = { ...look.texts, [role]: without(look.texts[role], 'plate') };
    assert.throws(() => checkLook({ ...look, texts }), new RegExp(`texts\\.${role}\\.plate names`));
  }
  assert.throws(() => checkLook({ ...look, inks: { ...look.inks, extra: '#FFF' } }), /inks\.extra is "#FFF"/);
  assert.throws(() => checkLook({ ...look, players: [look.players[0]] }), /players\[1\]\.normal is missing/);
  assert.throws(() => checkLook({ ...look, grounds: without(look.grounds, 'over') }), /grounds\.over is missing/);
  assert.throws(() => checkLook(without(look, 'id')), /id is missing/);
  assert.throws(() => checkLook({ ...look, id: 'Two Words' }), /id is missing or not in kebab-case/);
  for (const part of ['inks', 'roles', 'texts', 'figure', 'players', 'grounds']) {
    assert.throws(() => checkLook(without(look, part)), new RegExp(`look "${look.id}": ${part} is missing`));
  }
  for (const size of ['width', 'height']) {
    assert.throws(() => checkLook({ ...look, figure: without(look.figure, size) }), new RegExp(`figure\\.${size} is undefined`));
  }
  assert.throws(() => checkLook({ ...look, figure: without(look.figure, 'centre') }), /figure\.centre\.x is undefined/);
  for (const axis of ['x', 'y']) {
    const figure = { ...look.figure, centre: without(look.figure.centre, axis) };
    assert.throws(() => checkLook({ ...look, figure }), new RegExp(`figure\\.centre\\.${axis} is undefined`));
  }
});
