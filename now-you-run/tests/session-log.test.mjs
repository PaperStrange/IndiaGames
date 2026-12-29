import assert from 'node:assert/strict';
import test from 'node:test';
import { describeMeasures, readMeasures } from './session-measures.mjs';

const KEY_OWNERS = {
  1: [{ steer: ['KeyA', 'KeyD'], act: ['Space'] }],
  2: [
    { steer: ['KeyA', 'KeyD'], act: ['Space'] },
    { steer: ['ArrowLeft', 'ArrowRight'], act: ['Enter'] },
  ],
};

// 每一项写成 [毫秒, type, 其他内容]。页面打开时的语言是第一项
function createSession(savedAtMilliseconds, laterLines) {
  const lines = [[0, 'language', { locale: 'en' }], ...laterLines];
  return {
    game: 'a-game',
    version: '0.1.0',
    commit: '0123456789abcdef0123456789abcdef01234567',
    openedAt: '2027-01-02T10:00:00.000Z',
    browser: 'a browser',
    savedAtMilliseconds,
    keyOwners: KEY_OWNERS,
    tapMilliseconds: 250,
    entries: lines.map(([at, type, details]) => ({ at, type, ...details })),
  };
}

const enter = (at, scene, data = {}) => [at, 'scene', { scene, data }];
const down = (at, code) => [at, 'keydown', { code }];
const up = (at, code) => [at, 'keyup', { code }];
const press = (at, pointer, x) => [at, 'pointerdown', { pointer, kind: 'touch', x }];
const lift = (at, pointer, x) => [at, 'pointerup', { pointer, kind: 'touch', x }];

test('two rounds by keys: start, first steering, first action, result, restart and keys held at once', () => {
  const session = createSession(60000, [
    enter(1000, 'title'),
    down(4000, 'Space'),
    up(4100, 'Space'),
    enter(5000, 'play', { mode: 'duo', inputs: ['keys', 'keys'] }),
    [5010, 'gap', { milliseconds: 80 }],
    down(6500, 'KeyD'),
    down(7000, 'ArrowLeft'),
    down(7200, 'Space'),
    down(7300, 'Enter'),
    up(7400, 'Space'),
    up(7400, 'Enter'),
    up(7500, 'KeyD'),
    up(7500, 'ArrowLeft'),
    down(9000, 'Enter'),
    up(9100, 'Enter'),
    enter(35000, 'over', { reason: 'timeUp' }),
    [36000, 'gap', { milliseconds: 900 }],
    down(39000, 'Enter'),
    enter(39100, 'play', { mode: 'duo', inputs: ['keys', 'keys'] }),
    enter(50000, 'over', { reason: 'noLives' }),
  ]);
  const measures = readMeasures(session);
  assert.equal(measures.secondsToStart, 4);
  assert.deepEqual(
    measures.rounds.map(({ seconds, reason }) => ({ seconds, reason })),
    [
      { seconds: 30, reason: 'timeUp' },
      { seconds: 10.9, reason: 'noLives' },
    ],
  );
  assert.deepEqual(measures.rounds[0].players, [
    { firstSteerSeconds: 1.5, firstActSeconds: 2.2, acts: 1 },
    { firstSteerSeconds: 2, firstActSeconds: 2.3, acts: 2 },
  ]);
  assert.deepEqual(measures.results, [{ seconds: 4.1, endedBy: 'Enter' }, { seconds: null, endedBy: null }]);
  assert.deepEqual(measures.restarts, [4.1]);
  assert.deepEqual(measures.mostKeys, { codes: ['KeyD', 'ArrowLeft', 'Space', 'Enter'], atSeconds: 7.3 });
  // 结算画面上的停顿不属于一局
  assert.equal(measures.longestGapMilliseconds, 80);
  assert.equal(measures.gapCount, 1);
  assert.equal(measures.isRunning, false);
});

test('a pause belongs to the same round, and presses during it are no actions of the round', () => {
  const session = createSession(20000, [
    enter(0, 'title'),
    enter(1000, 'play', { mode: 'solo', inputs: ['keys'] }),
    down(3000, 'KeyP'),
    enter(3010, 'pause'),
    down(4000, 'Space'),
    up(4100, 'Space'),
    enter(5000, 'play', { mode: 'solo', inputs: ['keys'] }),
    down(6000, 'Space'),
    enter(11000, 'over', { reason: 'timeUp' }),
  ]);
  const { rounds } = readMeasures(session);
  assert.equal(rounds.length, 1);
  assert.equal(rounds[0].seconds, 10);
  assert.deepEqual(rounds[0].players, [{ firstSteerSeconds: null, firstActSeconds: 5, acts: 1 }]);
});

test('a tap during a round is no action of a player, and a tap that ends the result screen is named', () => {
  const session = createSession(20000, [
    enter(0, 'title'),
    enter(1000, 'play', { mode: 'duo', inputs: ['keys', 'keys'] }),
    press(2000, 1, 0.95),
    lift(2100, 1, 0.95),
    enter(2110, 'pause'),
    press(3000, 1, 0.2),
    lift(3100, 1, 0.2),
    enter(3110, 'play', { mode: 'duo', inputs: ['keys', 'keys'] }),
    down(4000, 'Enter'),
    enter(9000, 'over', { reason: 'timeUp' }),
    press(12000, 1, 0.5),
    lift(12100, 1, 0.5),
    enter(12110, 'play', { mode: 'duo', inputs: ['keys', 'keys'] }),
  ]);
  const { rounds, results } = readMeasures(session);
  assert.deepEqual(rounds[0].players, [
    { firstSteerSeconds: null, firstActSeconds: null, acts: 0 },
    { firstSteerSeconds: null, firstActSeconds: 3, acts: 1 },
  ]);
  assert.deepEqual(results, [{ seconds: 3.11, endedBy: 'touch' }]);
});

test('M11 names the longest gap, and says so when no gap was above the 50 ms from which the log keeps one', () => {
  const play = (gaps) =>
    createSession(20000, [
      enter(0, 'title'),
      enter(1000, 'play', { mode: 'solo', inputs: ['keys'] }),
      ...gaps.map((milliseconds, index) => [2000 + index * 1000, 'gap', { milliseconds }]),
      enter(11000, 'over', { reason: 'timeUp' }),
    ]);
  const describeGaps = (session) => describeMeasures(session).filter((line) => line.startsWith('M11'));
  assert.equal(readMeasures(play([])).longestGapMilliseconds, null);
  assert.deepEqual(describeGaps(play([])), ['M11 no gap between two frames above 50 ms during a round, in 10.0 s']);
  assert.deepEqual(describeGaps(play([60, 90])), ['M11 longest gap between two frames during a round: 90 ms; 2 above 50 ms in 10.0 s (0.20 each second)']);
});

test('an unfinished round and a page error are named, with the last ten seconds of the log', () => {
  const session = createSession(30000, [
    enter(0, 'title'),
    enter(1000, 'play', { mode: 'duo', inputs: ['keys', 'keys'] }),
    down(5000, 'KeyD'),
    [21000, 'error', { message: 'Uncaught Error: broken' }],
  ]);
  const lines = describeMeasures(session);
  assert.ok(lines.includes('M4  no round was finished'));
  assert.ok(lines.includes('page errors: Uncaught Error: broken at 21.0 s'));
  assert.ok(lines.includes('  21.0 s error {"message":"Uncaught Error: broken"}'));
  assert.ok(!lines.some((line) => line.includes('5.0 s keydown')), 'earlier entries are left out');
});

test('the build with its commit and each language are named first', () => {
  const build = 'session of a-game 0.1.0, commit 0123456789abcdef0123456789abcdef01234567';
  assert.deepEqual(describeMeasures(createSession(5000, [])).slice(0, 3), [build, 'opened 2027-01-02T10:00:00.000Z, saved after 5.0 s', 'language: en']);
  const switched = createSession(9000, [enter(500, 'title'), [2000, 'language', { locale: 'ja' }], [3500, 'language', { locale: 'zh-Hans' }]]);
  assert.equal(describeMeasures(switched)[2], 'language: en, ja from 2.0 s, zh-Hans from 3.5 s');
});

test('a session without a round is read as well', () => {
  const lines = describeMeasures(createSession(5000, [enter(0, 'title')]));
  assert.ok(lines.includes('M1  no round started'));
  assert.ok(lines.includes('M12 most keys held at once: 0'));
  assert.ok(lines.includes('page errors: none'));
});
