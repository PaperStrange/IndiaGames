import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';

const placeholders = (text) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();

test('the three required locales are present', () => {
  assert.deepEqual(LOCALES, ['en', 'ja', 'zh-Hans']);
  assert.deepEqual(Object.keys(resources).sort(), [...LOCALES].sort());
  assert.deepEqual(Object.keys(LOCALE_NAMES).sort(), [...LOCALES].sort());
});

// DESIGN.md 的 Brief：画面上的文字不说出主题
test('no text names the theme', () => {
  for (const locale of LOCALES) {
    for (const [key, text] of Object.entries(resources[locale].translation)) {
      assert.doesNotMatch(text, /dual|double|two faces|two sides|二重|双重|两面|二面/i, `${locale}.${key}`);
    }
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
