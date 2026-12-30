import assert from 'node:assert/strict';
import test from 'node:test';
import { describeMeasures, readMeasures } from './session-measures.mjs';

const KEY_OWNERS = { 1: [{ steer: ['ArrowLeft', 'ArrowRight'], act: ['Space'] }] };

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
    entries: lines.map(([at, type, details]) => ({ at, type, ...details })),
  };
}

const enter = (at, scene, data = {}) => [at, 'scene', { scene, data }];
const play = (at, input = 'keys') => enter(at, 'play', { mode: 'solo', inputs: [input] });
const down = (at, code) => [at, 'keydown', { code }];
const up = (at, code) => [at, 'keyup', { code }];
const over = (at, day) =>
  enter(at, 'over', { mode: 'solo', inputs: ['keys'], dayNumber: 1, dayId: 'plain', wallCount: 6, fullCount: 2, roofCount: 0, keepsake: null, added: 40, bricks: 60, reason: 'crewPaid', ...day });

test('two days by keys: first press, start, first chip and swing, result, restart and keys held at once', () => {
  const session = createSession(60000, [
    enter(1000, 'title'),
    down(4000, 'Space'),
    up(4100, 'Space'),
    play(5000),
    [5010, 'gap', { milliseconds: 80 }],
    down(6500, 'ArrowRight'),
    down(7200, 'Space'),
    down(7300, 'KeyH'),
    up(7400, 'Space'),
    up(7500, 'ArrowRight'),
    up(7500, 'KeyH'),
    over(35000),
    [36000, 'gap', { milliseconds: 900 }],
    down(39000, 'Space'),
    play(39100),
  ]);
  const measures = readMeasures(session);
  assert.equal(measures.secondsToFirstPress, 3);
  assert.equal(measures.secondsToStart, 4);
  const [first, second] = measures.rounds;
  assert.deepEqual([first.seconds, first.reason, first.firstChipSeconds, first.firstHammerSeconds, first.chips, first.hammers], [30, 'crewPaid', 1.5, 2.2, 1, 1]);
  assert.deepEqual([second.seconds, second.day], [null, null]);
  assert.deepEqual(measures.results, [{ seconds: 4.1, endedBy: 'Space' }]);
  assert.deepEqual(measures.restarts, [4.1]);
  assert.deepEqual(measures.mostKeys, { codes: ['ArrowRight', 'Space', 'KeyH'], atSeconds: 7.3 });
  // 账本画面上的停顿不属于一天
  assert.deepEqual([measures.longestGapMilliseconds, measures.gapCount], [80, 1]);
  assert.equal(measures.isRunning, true);
});

test('the days and the weeks: a crew that goes home ends its week', () => {
  const session = createSession(90000, [
    enter(0, 'title'),
    play(1000),
    over(2000),
    play(3000),
    down(3200, 'ArrowLeft'),
    over(4000, { dayNumber: 2, wallCount: 1, fullCount: 0, roofCount: 3, keepsake: 'key', added: -60, bricks: 0, reason: 'crewLeft' }),
    play(5000),
    over(6000),
  ]);
  assert.equal(readMeasures(session).weeksStarted, 2);
  const lines = describeMeasures(session);
  assert.ok(lines.includes('days played to the end: 3; weeks started: 2'));
  assert.ok(
    lines.includes('    round 2: day 2, 1 walls down (0 with all eight), 3 roofs broken, -60 bricks added, 0 bricks, found key, 1 chips and 0 hammer presses, ended by "crewLeft" after 1.0 s'),
  );
});

test('a week of seven days is followed by a new week', () => {
  const days = [1, 2, 3, 4, 5, 6, 7].flatMap((dayNumber) => [play(dayNumber * 1000), over(dayNumber * 1000 + 500, { dayNumber })]);
  assert.equal(readMeasures(createSession(20000, [enter(0, 'title'), ...days, play(9000)])).weeksStarted, 2);
});

test('a pause belongs to the same day, and presses during it are no presses of the day', () => {
  const session = createSession(20000, [
    enter(0, 'title'),
    play(1000),
    down(3000, 'KeyP'),
    enter(3010, 'pause'),
    down(4000, 'Space'),
    up(4100, 'Space'),
    play(5000),
    down(6000, 'Space'),
    over(11000),
  ]);
  const { rounds } = readMeasures(session);
  assert.equal(rounds.length, 1);
  assert.deepEqual([rounds[0].seconds, rounds[0].firstHammerSeconds, rounds[0].hammers], [10, 5, 1]);
});

test('touch: a finger on the plate of the hammer swings, a finger elsewhere chips', () => {
  const press = (at, x, y) => [at, 'pointerdown', { pointer: 1, kind: 'touch', x, y }];
  const session = createSession(9000, [enter(0, 'title'), press(900, 0.5, 0.7), play(1000, 'touch'), press(2000, 0.2, 0.6), press(3000, 0.6, 0.6), press(4000, 0.9, 0.6), press(4500, 0.9, 0.95)]);
  const [round] = readMeasures(session).rounds;
  assert.deepEqual([round.firstChipSeconds, round.firstHammerSeconds, round.chips, round.hammers], [1, 3, 3, 1]);
  assert.equal(readMeasures(session).secondsToFirstPress, 0.9);
});

test('gamepad: the stick and the direction pad chip, button 0 swings', () => {
  const button = (at, number) => [at, 'padbutton', { pad: 0, button: number, pressed: true }];
  const session = createSession(9000, [enter(0, 'title'), play(1000, 'pad'), [2000, 'padstick', { pad: 0, moved: true }], button(2200, 14), button(2500, 0), button(2700, 3)]);
  const [round] = readMeasures(session).rounds;
  assert.deepEqual([round.firstChipSeconds, round.firstHammerSeconds, round.chips, round.hammers], [1, 1.5, 2, 1]);
});

test('M11 names the longest gap, and says so when no gap was above the 50 ms from which the log keeps one', () => {
  const session = (gaps) =>
    createSession(20000, [enter(0, 'title'), play(1000), ...gaps.map((milliseconds, index) => [2000 + index * 1000, 'gap', { milliseconds }]), over(11000)]);
  const describeGaps = (lines) => describeMeasures(lines).filter((line) => line.startsWith('M11'));
  assert.equal(readMeasures(session([])).longestGapMilliseconds, null);
  assert.deepEqual(describeGaps(session([])), ['M11 no gap between two frames above 50 ms during a round, in 10.0 s']);
  assert.deepEqual(describeGaps(session([60, 90])), ['M11 longest gap between two frames during a round: 90 ms; 2 above 50 ms in 10.0 s (0.20 each second)']);
});

test('an unfinished day and a page error are named, with the last ten seconds of the log', () => {
  const session = createSession(30000, [enter(0, 'title'), play(1000), down(5000, 'ArrowLeft'), [21000, 'error', { message: 'Uncaught Error: broken' }]]);
  const lines = describeMeasures(session);
  assert.ok(lines.includes('M4  no round was finished'));
  assert.ok(lines.includes('    round 1: not finished when the log was saved'));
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

test('a session without a day is read as well', () => {
  const lines = describeMeasures(createSession(5000, [enter(0, 'title')]));
  assert.ok(lines.includes('first press: none'));
  assert.ok(lines.includes('M1  no round started'));
  assert.ok(lines.includes('M12 most keys held at once: 0'));
  assert.ok(lines.includes('page errors: none'));
});
