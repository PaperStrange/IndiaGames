import assert from 'node:assert/strict';
import { test } from 'node:test';
import i18next from 'i18next';
import { currentLocale, initI18n, onLocaleChange, switchToNextLocale, t } from '../src/i18n.js';
import { LOCALES, resources } from '../src/locales.js';

// 真实的 i18next 与 LanguageDetector 在 Node 里初始化，起始 locale 来自 Node 的 navigator.language
const announcedLocales = [];
onLocaleChange((locale) => announcedLocales.push(locale));
await initI18n();

async function switchTo(locale) {
  while (currentLocale() !== locale) await switchToNextLocale();
}

test('the starting locale is one of the three and reaches the locale listener', () => {
  assert.ok(LOCALES.includes(currentLocale()), `unexpected starting locale ${currentLocale()}`);
  assert.equal(announcedLocales.at(-1), currentLocale());
});

test('each locale returns its own text and fills the placeholders', async () => {
  for (const locale of LOCALES) {
    await switchTo(locale);
    assert.equal(announcedLocales.at(-1), locale);
    assert.equal(t('paused'), resources[locale].translation.paused);
    const filled = resources[locale].translation.sittingCount.replace('{{street}}', '2').replace('{{pair}}', '3');
    assert.equal(t('sittingCount', { street: 2, pair: 3 }), filled);
  }
});

test('t throws for a key that no locale has', async () => {
  for (const locale of LOCALES) {
    await switchTo(locale);
    assert.throws(() => t('noSuchKey'), new RegExp(`"noSuchKey" does not exist in locale "${locale}"`));
  }
});

test('t throws for a key that only another locale has', async () => {
  // 三个 locale 的 key 完全一致（locales.test.mjs 保证这一点），这里通过 i18next 给 en 单独添加一个 key
  i18next.addResource('en', 'translation', 'onlyInEnglish', 'English only');
  await switchTo('en');
  assert.equal(t('onlyInEnglish'), 'English only');
  for (const locale of ['ja', 'zh-Hans']) {
    await switchTo(locale);
    assert.throws(() => t('onlyInEnglish'), new RegExp(`"onlyInEnglish" does not exist in locale "${locale}"`));
  }
});
