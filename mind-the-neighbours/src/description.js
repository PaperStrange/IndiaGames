import { currentLocale, t } from './i18n.js';
import { LOCALE_NAMES } from './locales.js';
import { MODE_GOAL_KEYS, OFFERED_MODES } from './modes.js';

function createElement(tagName, words) {
  const element = document.createElement(tagName);
  element.textContent = words;
  return element;
}

// 游戏的文字都画在 canvas 上，屏幕阅读器读不到它们。index.html 的 #game-name 与 #game-description 用页面文字说明游戏：
// 名称，目标，按键，语言。这些句子与画面上的相同，所以每一句只写一次
export function writeDescription() {
  document.getElementById('game-name').textContent = t('title');
  document
    .getElementById('game-description')
    .replaceChildren(
      ...OFFERED_MODES.map((mode) => createElement('p', t(MODE_GOAL_KEYS[mode]))),
      createElement('p', t('controls')),
      createElement('p', t('soundKeys')),
      createElement('p', t('language', { name: LOCALE_NAMES[currentLocale()] })),
    );
}
