import { currentLocale, t } from './i18n.js';
import { LOCALE_NAMES } from './locales.js';
import { MODE_CONTROLS_KEYS, MODE_LABEL_KEYS, OFFERED_MODES } from './modes.js';
import { goalWords } from './round-words.js';
import { ROUND_ORDER } from './tuning.js';

function createElement(tagName, words) {
  const element = document.createElement(tagName);
  element.textContent = words;
  return element;
}

// 一局的结果，写进 index.html 的 #game-result。它是 role 为 status 的元素，屏幕阅读器在文字改变时读出它
export function describeResult(words) {
  document.getElementById('game-result').textContent = words;
}

// 游戏的文字都画在 canvas 上，屏幕阅读器读不到它们。index.html 的 #game-name 与 #game-description 用页面文字说明游戏：
// 名称，每个 mode 的目标与每个玩家的按键，共用的按键，语言。这些句子与画面上的相同，所以新游戏只写一次
export function writeDescription() {
  document.getElementById('game-name').textContent = t('title');
  document
    .getElementById('game-description')
    .replaceChildren(
      ...OFFERED_MODES.flatMap((mode) => [
        createElement('h2', t(MODE_LABEL_KEYS[mode])),
        createElement('p', goalWords(ROUND_ORDER[0], [])),
        ...MODE_CONTROLS_KEYS[mode].map((key) => createElement('p', t(key))),
      ]),
      createElement('p', t('controlsShared')),
      createElement('p', t('soundKeys')),
      createElement('p', t('language', { name: LOCALE_NAMES[currentLocale()] })),
    );
}
