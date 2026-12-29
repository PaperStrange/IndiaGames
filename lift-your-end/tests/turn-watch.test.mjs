import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playRound } from '../model/play.js';
import { createRoundState } from '../src/rules.js';
import { createTurnWatch, watchTurn } from '../src/turn-watch.js';

const start = createRoundState('truckStreet', 1);
const at = (firstX, secondX, changes = {}) => ({ ...start, workers: [{ x: firstX, y: 300 }, { x: secondX, y: 560 }], ...changes });
const follow = (rounds) => rounds.reduce(watchTurn, createTurnWatch()).turned;

function turnedInRound(plan, seed) {
  let watch = createTurnWatch();
  playRound({ roundName: 'truckStreet', plan, people: 'practised', seed, roundNumber: 0, watch: (before, after) => (watch = watchTurn(watch, after)) });
  return watch.turned;
}

test('the turn is learned when both cross a truck lane side by side, in either direction', () => {
  assert.equal(follow([at(290, 290), at(380, 380), at(460, 470)]), true);
  assert.equal(follow([at(470, 460, { direction: -1 }), at(380, 380, { direction: -1 }), at(300, 310, { direction: -1 })]), true);
});

test('one behind the other, a step back, a smash and a car lane teach nothing', () => {
  assert.equal(follow([at(290, 550), at(380, 640), at(460, 720)]), false, 'one behind the other');
  assert.equal(follow([at(380, 380), at(300, 330), at(380, 450), at(460, 470)]), false, 'one of the two went back');
  assert.equal(follow([at(380, 380), at(380, 380, { phase: 'smashed' }), at(460, 470)]), false, 'the glass broke in the lane');
  assert.equal(follow([at(640, 640), at(720, 720)]), false, 'the middle lane carries cars');
});

test('the second half ends with a car under the glass or behind the car lane, and a smash begins again with the first half', () => {
  const pastTruck = [at(290, 290), at(380, 380), at(460, 470)];
  const watchOf = (rounds) => rounds.reduce(watchTurn, createTurnWatch());
  assert.equal(watchOf(pastTruck).done, false);
  assert.equal(watchOf([...pastTruck, at(510, 640)]).done, false, 'one of the two is in the car lane');
  assert.equal(watchOf([...pastTruck, at(720, 760)]).done, true, 'both are behind the car lane');
  assert.equal(watchOf([...pastTruck, at(510, 760, { pane: { ...start.pane, vehiclesUnder: 1 } })]).done, true, 'a car passed under');
  assert.deepEqual(watchOf([...pastTruck, at(510, 640, { phase: 'smashed' })]), createTurnWatch());
});

test('the pair that turns the glass learns it in a played round, the pair that stays one behind the other never does', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    assert.equal(turnedInRound('choose', seed), true, `choose, seed ${seed}`);
    assert.equal(turnedInRound('under', seed), false, `under, seed ${seed}`);
  }
});
