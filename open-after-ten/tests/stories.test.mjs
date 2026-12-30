import assert from 'node:assert/strict';
import test from 'node:test';
import { LOCALES, resources } from '../src/locales.js';
import { NAMED_NEIGHBOURS } from '../src/neighbours.js';
import { NIGHTS as NIGHT_KINDS } from '../src/nights.js';
import { advanceStories, createProgress, endingsOf, giftsOf, STORIES, visitsOfNight } from '../src/stories.js';
import { TUNING } from '../src/tuning.js';
import { averageIncome } from './week-model.mjs';

const NIGHTS = [1, 2, 3, 4, 5, 6, 7];

// 玩过一个星期：choose(visit) 给出回答，返回 null 表示这个客人没有得到回答。返回 { progress, visitsByNight }
function playStories(choose) {
  let progress = createProgress();
  const visitsByNight = NIGHTS.map((nightNumber) => {
    const visits = visitsOfNight(progress, nightNumber, TUNING);
    const told = visits.flatMap((visit) => {
      if (visit.beat === 'end') return [{ story: visit.story, beat: 'end', answer: null }];
      const answer = choose(visit, nightNumber);
      return answer === null ? [] : [{ story: visit.story, beat: visit.beat, answer }];
    });
    progress = advanceStories(progress, told);
    return visits;
  });
  return { progress, visitsByNight };
}

test('the calendar: Wenna on the nights 1 to 3, Osric on the nights 2, 4 and 5, at most two visits a night', () => {
  const { visitsByNight } = playStories(({ answers }) => answers[0]);
  assert.deepEqual(visitsByNight.map((visits) => visits.map(({ story, beat }) => `${story} ${beat}`)), [
    ['hand ask'],
    ['hand turn', 'meter ask'],
    ['hand end'],
    ['meter turn'],
    ['meter end'],
    [],
    [],
  ]);
});

test('a missed visit comes back on the next night with the same beat, and both stories still end', () => {
  const { progress, visitsByNight } = playStories(({ answers }, nightNumber) => (nightNumber === 1 ? null : answers[1]));
  assert.deepEqual(visitsByNight[1].map(({ beat }) => beat), ['ask', 'ask']);
  assert.deepEqual(giftsOf(progress), ['cutting-hand', 'rival-stall']);
});

test('every path of two answers reaches its ending, and the second answer decides it', () => {
  for (const { id, answers, gifts } of STORIES) {
    for (const ask of answers) {
      for (const turn of answers) {
        const { progress } = playStories((visit) => (visit.story === id ? { ask, turn }[visit.beat] : visit.answers[0]));
        assert.ok(giftsOf(progress).includes(gifts[turn]));
        assert.ok(endingsOf(progress).includes(`${id}-${turn}`));
      }
    }
  }
});

test('every line, reply and ledger entry of a story exists in every language, and its person has a name', () => {
  for (const story of STORIES) {
    assert.ok(Object.hasOwn(NAMED_NEIGHBOURS, story.person));
    const keys = [story.nameKey, ...Object.values(story.signKeys), ...Object.values(story.lines).flatMap(Object.values), ...Object.values(story.replies), ...Object.values(story.ledger)];
    for (const locale of LOCALES) for (const key of keys) assert.ok(Object.hasOwn(resources[locale].translation, key), `${locale}: ${key}`);
  }
});

test('each gift helps one of the two signs, as an average of the nights 4 to 7', () => {
  const laterNights = NIGHT_KINDS.slice(3);
  const gain = (gift, sign) => {
    const gains = laterNights.map(({ id }) => {
      const [without, withGift] = [[], [gift]].map((gifts) => averageIncome({ nightId: id, sign, gifts }, 200));
      return withGift - without;
    });
    return gains.reduce((sum, coins) => sum + coins, 0) / gains.length;
  };
  assert.ok(gain('roof-box', 'wild') >= 5 && gain('roof-box', 'sealed') === 0);
  assert.ok(gain('cutting-hand', 'sealed') >= 5 && gain('cutting-hand', 'wild') === 0);
  assert.ok(gain('warning-bell', 'wild') >= 3);
  assert.ok(gain('rival-stall', 'sealed') >= 5 && gain('rival-stall', 'wild') < 0);
});
