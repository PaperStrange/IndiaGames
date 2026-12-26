import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';

const placeholders = (text) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();

test('the three required locales are present', () => {
  assert.deepEqual(LOCALES, ['en', 'ja', 'zh-Hans']);
  assert.deepEqual(Object.keys(resources).sort(), [...LOCALES].sort());
  assert.deepEqual(Object.keys(LOCALE_NAMES).sort(), [...LOCALES].sort());
});

test('no text names the theme of the jam', () => {
  const themeWords = /transmi|contagio|infect|伝染|感染|伝達|伝送|传染|传播|传输|传递|传送/i;
  for (const locale of LOCALES) {
    for (const [key, text] of Object.entries(resources[locale].translation)) assert.doesNotMatch(text, themeWords, `${locale}.${key}`);
  }
  assert.doesNotMatch(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), themeWords, 'index.html');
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
