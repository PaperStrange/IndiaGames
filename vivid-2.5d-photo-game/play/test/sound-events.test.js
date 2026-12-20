import test from 'node:test';
import assert from 'node:assert/strict';
import { createIonaPack } from '../src/stories/iona/index.js';
import { createMaraPack } from '../src/stories/mara/index.js';
import { soundForEvent } from '../src/sound-events.js';

// 用真实的 reducer 走审计路线，记下每一步得出的声音 id
function sounds(pack, events) {
  let state = pack.createState();
  return events.map(event => {
    const next = pack.reduce(state, event);
    const sound = soundForEvent(event, state, next, { alignmentTarget: 3 });
    state = next;
    return sound.step === undefined ? sound.id : `${sound.id}:${sound.step}`;
  });
}

test('every Iona event on the audit route has its own sound', () => {
  assert.deepEqual(sounds(createIonaPack(), [
    { type: 'START' }, { type: 'SIGNAL' }, { type: 'SURVEY', id: 'ledger' }, { type: 'SURVEY', id: 'plate' }, { type: 'VIEW', value: -1 },
    { type: 'SET_BEARING', value: 'west' }, { type: 'SET_RHYTHM', value: 'sss' }, { type: 'SIGNAL' },
    { type: 'SET_BEARING', value: 'east' }, { type: 'SIGNAL' }, { type: 'SET_RHYTHM', value: 'sls' }, { type: 'SIGNAL' },
    { type: 'BEGIN_RECOLLECTION' }, { type: 'BRACE' }, { type: 'PLACE_WEDGE', destination: 'notch' }, { type: 'FINISH_RECOLLECTION' },
    { type: 'INSPECT', id: 'letter' }, { type: 'REMEMBER', value: 'private' }, { type: 'RETURN' },
    { type: 'PLACE_MEMORY', object: 'letter', destination: 'recess' },
  ]), [
    'begin', 'not-yet', 'mark-found:1', 'mark-found:2', 'view:0', 'aim:0', 'rhythm-sss', 'signal-shoals',
    'aim:1', 'signal-buoy', 'rhythm-sls', 'signal-home', 'recollection', 'brace', 'wedge-placed', 'present',
    'inspect', 'promise', 'another-evening', 'memory-placed',
  ]);
});

test('every Mara event on the audit route has its own sound', () => {
  assert.deepEqual(sounds(createMaraPack(), [
    { type: 'START' }, { type: 'INSPECT', id: 'timetable' }, { type: 'INSPECT', id: 'postcard' }, { type: 'INSPECT', id: 'sketches' },
    { type: 'INSPECT', id: 'postcard' }, { type: 'REVEAL' }, { type: 'ALIGN', value: 1 }, { type: 'ALIGN', value: 2 }, { type: 'ALIGN', value: 3 },
    { type: 'REVEAL' }, { type: 'SELECT_PIECE', piece: 'table' }, { type: 'MOVE_PIECE', zone: 'door' }, { type: 'PREVIEW_ROOM' },
    { type: 'MOVE_PIECE', zone: 'window' }, { type: 'PREVIEW_ROOM' }, { type: 'OPEN_ROOM' }, { type: 'REVISE_ROOM' }, { type: 'MOVE_PIECE', zone: 'wall' },
  ]), [
    'begin', 'mark-found:1', 'mark-found:2', 'mark-found:3', 'inspect', 'not-yet', 'align:1', 'align:2', 'alignment-reached',
    'picture-revealed', 'select', 'same-place', 'rehearsal-blocked', 'plan-changed', 'rehearsal-clear', 'room-opened', 'rearrange', 'piece-moved',
  ]);
});

test('an event the table does not know fails at once', () => {
  const pack = createMaraPack(), state = pack.createState();
  assert.throws(() => soundForEvent({ type: 'UNKNOWN' }, state, { ...state, phase: 'x' }), /No sound for story event UNKNOWN/);
});
