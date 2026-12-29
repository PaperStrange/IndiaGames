import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';

const placeholders = (text) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();

test('the three required locales are present', () => {
  assert.deepEqual(LOCALES, ['en', 'ja', 'zh-Hans']);
  assert.deepEqual(Object.keys(resources).sort(), [...LOCALES].sort());
  assert.deepEqual(Object.keys(LOCALE_NAMES).sort(), [...LOCALES].sort());
});

// 画面从不说出主题，玩家自己说出它。英文按整个单词比较
const THEME_WORDS = {
  en: /\b(homes?|houses?|shelters?|cabins?|roofs?|huts?|my place|let in|locked out|indoors)\b/i,
  ja: /家|房|屋|宿|住|避難|締め出/,
  'zh-Hans': /家|房|屋|宿|居|住所|庇护|锁在/,
};

test('no text names the theme, in any language', () => {
  for (const locale of LOCALES) {
    for (const [key, text] of Object.entries(resources[locale].translation)) assert.doesNotMatch(text, THEME_WORDS[locale], `${locale}.${key}`);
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
