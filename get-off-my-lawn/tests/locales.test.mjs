import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';

const placeholders = (text) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();

test('the three required locales are present', () => {
  assert.deepEqual(LOCALES, ['en', 'ja', 'zh-Hans']);
  assert.deepEqual(Object.keys(resources).sort(), [...LOCALES].sort());
  assert.deepEqual(Object.keys(LOCALE_NAMES).sort(), [...LOCALES].sort());
});

// 主题的词与意思相同的词：玩家自己说出主题，所以画面上哪里都没有它们
const THEME_WORDS =
  /repair|\bfix|mend|restor|patch|heal|whole again|back together|kintsugi|修|補|补|繕|缮|直す|直し|直そ|なお[すしそ]|治|元通り|元どおり|つなぎ合わ|継|複原|复原|還原|还原|癒|愈|金継|リペア|粘好|拼好|拼回|grows? back|生え|長回|长回|再生/i;

test('no text says the word of the theme or a word with the same meaning', () => {
  for (const locale of LOCALES) {
    for (const [key, text] of Object.entries(resources[locale].translation)) assert.doesNotMatch(text, THEME_WORDS, `${locale}.${key}`);
  }
});

test('every locale has the same keys, text for every key and the same placeholders', () => {
  const english = resources.en.translation;
  for (const locale of LOCALES) {
    const translation = resources[locale].translation;
    assert.deepEqual(Object.keys(translation).sort(), Object.keys(english).sort(), `${locale}: keys differ from en`);
    for (const [key, text] of Object.entries(translation)) {
      assert.ok(text.trim().length > 0, `${locale}.${key} has no text`);
      assert.deepEqual(placeholders(text), placeholders(english[key]), `${locale}.${key}: placeholders differ from en`);
    }
  }
});
