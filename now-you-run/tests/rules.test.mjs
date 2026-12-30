import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_MODE, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { ANIMALS, canPounce, createRoundState, HUNTER_OF, hunterIndex, PREY, roundResult, step, turningAnimal, walkSpeed } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { roundNameOf, ROUNDS, SECOND_VERSIONS, tuneRound, TUNING } from '../src/tuning.js';

const SECONDS = 1 / STEPS_PER_SECOND;
const REST = { x: 0, y: 0, act: false };
const FAR_AWAY = { x: 1200, y: 600 };

// 走 seconds 秒，每一步使用同样的 inputs。返回最后的 round 与途中的全部 events
function run(round, inputs, seconds, tuning = TUNING) {
  const events = [];
  let current = round;
  for (let count = Math.round(seconds * STEPS_PER_SECOND); count > 0; count -= 1) {
    const next = step(current, inputs, SECONDS, tuning);
    current = next.round;
    events.push(...next.events);
  }
  return { round: current, events };
}

// 名字的时间已经过去、场地上没有 cheese 的一局。players[index] 是玩家 index 要改变的部分
function openRound(players, { seed = 1, tuning = TUNING } = {}) {
  const { round } = run(createRoundState('duo', tuning, seed, 0), [REST, REST], tuning.introSeconds, tuning);
  return {
    ...round,
    players: round.players.map((player, index) => ({ ...player, ...players[index] })),
    cheeses: round.cheeses.map((cheese) => ({ ...cheese, restSecondsLeft: 100 })),
  };
}
const idsOf = (events) => events.map(({ id }) => id);

test('every offered mode has a number of people, and the title opens with one of them', () => {
  for (const mode of OFFERED_MODES) assert.ok(MODE_PLAYER_COUNTS[mode] > 0);
  assert.ok(OFFERED_MODES.includes(DEFAULT_MODE));
  assert.throws(() => createRoundState('trio', TUNING, 1), /Unknown mode "trio"/);
});

test('the three animals make a circle: each one hunts one and fears the other', () => {
  for (const animal of ANIMALS) {
    assert.equal(PREY[PREY[PREY[animal]]], animal);
    assert.equal(HUNTER_OF[PREY[animal]], animal);
  }
});

test('hunterIndex names the hunter for all nine pairs', () => {
  for (const one of ANIMALS) {
    for (const two of ANIMALS) {
      const expected = one === two ? null : PREY[one] === two ? 0 : 1;
      assert.equal(hunterIndex({ players: [{ animal: one }, { animal: two }] }), expected, `${one} and ${two}`);
    }
  }
});

// 画面在这个 pad 上画出被追的玩家，所以谁踩上去都必须是他开始追
test('the picture with the star gives the hunt to the one who runs, whoever steps on it, and between equal animals to the one who steps', () => {
  for (const one of ANIMALS) {
    for (const two of ANIMALS) {
      const round = { players: [{ animal: one }, { animal: two }] };
      const hunter = hunterIndex(round);
      for (const stepper of [0, 1]) {
        const players = round.players.map((player, index) => (index === stepper ? { animal: turningAnimal(round) } : player));
        assert.equal(hunterIndex({ players }), hunter === null ? stepper : 1 - hunter, `${one} and ${two}, player ${stepper + 1} steps`);
      }
    }
  }
});

test('each animal has its own speed as the hunter and as the one who runs, and no change of the evening makes a hunter slower than its prey', () => {
  for (const id of [null, ...Object.keys(SECOND_VERSIONS)]) {
    const tuning = tuneRound('plain', id);
    for (const [hunter, prey] of Object.entries(PREY)) {
      const round = { players: [{ animal: hunter }, { animal: prey }] };
      assert.ok(walkSpeed(round, 0, tuning) >= walkSpeed(round, 1, tuning), `${id}: ${hunter} hunts ${prey}`);
    }
    for (const index of [0, 1]) assert.equal(walkSpeed({ players: [{ animal: 'cat' }, { animal: 'cat' }] }, index, tuning), tuning.player.speed);
  }
});

test('a round begins with a hunt: the named player hunts, and without a name both come up', () => {
  const hunters = new Set();
  const animals = new Set();
  for (let seed = 1; seed <= 60; seed += 1) {
    assert.equal(hunterIndex(createRoundState('duo', TUNING, seed, 1)), 1);
    const round = createRoundState('duo', TUNING, seed);
    hunters.add(hunterIndex(round));
    animals.add(round.players[0].animal);
  }
  assert.deepEqual(hunters, new Set([0, 1]));
  assert.deepEqual(animals, new Set(ANIMALS));
});

test('the same seed and the same keys give the same round', () => {
  const play = (seed) => run(createRoundState('duo', TUNING, seed), [{ x: 1, y: 0, act: true }, { x: 0, y: -1, act: true }], 12).round;
  assert.deepEqual(play(5), play(5));
  assert.notDeepEqual(play(5).cheeses, play(6).cheeses);
});

test('while the name shows, the clock and the players stand still and a pounce is refused', () => {
  const start = createRoundState('duo', TUNING, 1);
  const { round, events } = run(start, [{ x: 1, y: 0, act: true }, REST], TUNING.introSeconds - SECONDS);
  assert.equal(round.secondsLeft, TUNING.roundSeconds);
  assert.equal(round.players[0].x, start.players[0].x);
  assert.deepEqual(new Set(idsOf(events)), new Set(['refused']));
  assert.deepEqual(idsOf(run(round, [REST, REST], SECONDS).events), ['go']);
});

test('the hunter walks a little faster than the one who runs', () => {
  const round = openRound([{ animal: 'mouse', x: 100, y: 200 }, { animal: 'elephant', x: 100, y: 400 }]);
  const { round: after } = run(round, [{ x: 1, y: 0, act: false }, { x: 1, y: 0, act: false }], 1);
  const [hunted, ran] = after.players.map(({ x }) => x - 100);
  assert.ok(hunted > ran, `${hunted} and ${ran}`);
  assert.ok(Math.abs(hunted - walkSpeed(round, 0, TUNING)) < 25);
});

test('a player stays inside the field', () => {
  const { left, top } = TUNING.field;
  const { round } = run(openRound([{ x: 100, y: 220 }, FAR_AWAY]), [{ x: -1, y: -1, act: false }, REST], 1);
  assert.deepEqual([round.players[0].x, round.players[0].y], [left, top]);
});

test('a pounce leaps in the held direction, and the key rests after it', () => {
  const round = openRound([{ x: 300, y: 400 }, FAR_AWAY]);
  const { round: leaping, events } = run(round, [{ x: 1, y: 0, act: true }, REST], SECONDS);
  assert.deepEqual(idsOf(events), ['pounce']);
  assert.equal(canPounce(leaping, 0), false);
  const { round: landed } = run(leaping, [REST, REST], TUNING.pounce.seconds - SECONDS);
  assert.ok(Math.abs(landed.players[0].x - 300 - TUNING.pounce.speed * TUNING.pounce.seconds) < 20, `${landed.players[0].x}`);
  assert.deepEqual(idsOf(run(landed, [{ ...REST, act: true }, REST], SECONDS).events), ['refused']);
  assert.equal(canPounce(run(landed, [REST, REST], TUNING.pounce.cooldownSeconds).round, 0), true);
});

test('stepping on a picture changes the animal, and the event names who hunts now', () => {
  for (const { animal, x, y } of TUNING.pads) {
    const round = openRound([{ animal: PREY[animal], x, y }, { animal, ...FAR_AWAY }]);
    const { round: after, events } = run(round, [REST, REST], SECONDS);
    assert.equal(after.players[0].animal, animal);
    assert.equal(after.players[0].turns, 1);
    assert.deepEqual(events.map(({ id, player, hunter }) => ({ id, player, hunter })), [{ id: 'turn', player: 0, hunter: null }]);
  }
});

test('the hunter catches: three points, a pause, both at home, and the caught player hunts', () => {
  const round = openRound([{ animal: 'mouse', x: 600, y: 420 }, { animal: 'elephant', x: 640, y: 420 }]);
  const { round: caught, events } = run(round, [REST, REST], SECONDS);
  assert.deepEqual(events.map(({ id, player, victim, gained }) => ({ id, player, victim, gained })), [{ id: 'catch', player: 0, victim: 1, gained: 3 }]);
  assert.equal(caught.players[0].score, TUNING.catch.score);
  const { round: home, events: homeEvents } = run(caught, [REST, REST], TUNING.catch.stillSeconds);
  assert.deepEqual(idsOf(homeEvents), ['home']);
  assert.equal(hunterIndex(home), 1);
  assert.deepEqual(home.players.map(({ x, y }) => ({ x, y })), TUNING.player.starts);
});

test('two equal animals pass each other', () => {
  const round = openRound([{ animal: 'cat', x: 600, y: 420 }, { animal: 'cat', x: 610, y: 420 }]);
  assert.deepEqual(run(round, [REST, REST], 1).events, []);
});

test('the one who runs eats, the hunter does not, and with equal animals the nearer one eats', () => {
  const withCheese = (players) => ({ ...openRound(players), cheeses: [{ x: 500, y: 420, restSecondsLeft: 0 }] });
  const eaten = (players) => run(withCheese(players), [REST, REST], SECONDS).events.map(({ id, player }) => ({ id, player }));
  assert.deepEqual(eaten([{ animal: 'mouse', x: 500, y: 420 }, { animal: 'elephant', ...FAR_AWAY }]), []);
  assert.deepEqual(eaten([{ animal: 'elephant', x: 500, y: 420 }, { animal: 'mouse', ...FAR_AWAY }]), [{ id: 'eat', player: 0 }]);
  assert.deepEqual(eaten([{ animal: 'cat', x: 530, y: 420 }, { animal: 'cat', x: 505, y: 420 }]), [{ id: 'eat', player: 1 }]);
});

test('an eaten piece of cheese comes back elsewhere, away from the pictures and the players', () => {
  const round = { ...openRound([{ animal: 'elephant', x: 500, y: 420 }, { animal: 'mouse', ...FAR_AWAY }]), cheeses: [{ x: 500, y: 420, restSecondsLeft: 0 }] };
  const { round: eaten } = run(round, [REST, REST], SECONDS);
  assert.ok(eaten.cheeses[0].restSecondsLeft > 0);
  const [cheese] = run(eaten, [REST, REST], TUNING.cheese.returnSeconds).round.cheeses;
  assert.equal(cheese.restSecondsLeft, 0);
  for (const pad of TUNING.pads) assert.ok(Math.hypot(cheese.x - pad.x, cheese.y - pad.y) >= TUNING.cheese.padDistance);
});

test('no catch happens within the first second after both came home, in either direction', () => {
  const { starts, speed, huntSpeed } = TUNING.player;
  const distance = Math.hypot(starts[0].x - starts[1].x, starts[0].y - starts[1].y) - TUNING.catch.distance;
  assert.ok(distance / (speed + huntSpeed + 2 * TUNING.pounce.speed * TUNING.pounce.seconds) > 0.8);
});

test('the clock ends every round within 60 seconds, and the result names the leader or a tie', () => {
  for (const name of Object.keys(ROUNDS)) {
    const tuning = tuneRound(name);
    assert.ok(tuning.introSeconds + tuning.roundSeconds <= 60);
  }
  const { round, events } = run(createRoundState('duo', TUNING, 3), [REST, REST], 60);
  assert.equal(round.endReason, 'timeUp');
  assert.equal(events.at(-1).id, 'over');
  assert.deepEqual(step(round, [REST, REST], SECONDS, TUNING), { round, events: [] });
  const withScores = (one, two) => ({ ...round, players: [{ ...round.players[0], score: one }, { ...round.players[1], score: two }] });
  assert.equal(roundResult(withScores(4, 7)).leader, 1);
  assert.equal(roundResult(withScores(8, 7)).leader, 0);
  assert.equal(roundResult(withScores(7, 7)).leader, null);
});

test('the third round is the changed one, and every change for the evening reaches its number', () => {
  assert.deepEqual([1, 2, 3, 4].map(roundNameOf), ['plain', 'plain', 'cheeseParty', 'plain']);
  assert.deepEqual(tuneRound('plain'), TUNING);
  assert.equal(tuneRound('cheeseParty').cheese.count, ROUNDS.cheeseParty.changes.cheese.count);
  for (const [id, changes] of Object.entries(SECOND_VERSIONS)) {
    const tuned = tuneRound('plain', id);
    for (const [part, values] of Object.entries(changes)) {
      for (const [key, value] of Object.entries(values)) {
        assert.equal(tuned[part][key], value);
        assert.notEqual(value, TUNING[part][key], `${id} changes ${part}.${key}`);
      }
    }
  }
  assert.throws(() => tuneRound('plain', 'no-such-change'), /Unknown change/);
});
