import { canFillScreen } from './controls.js';
import { currentLocale, t } from './i18n.js';
import { LOCALE_NAMES } from './locales.js';
import { MODE_CONTROLS_KEYS, MODE_GOAL_KEYS, MODE_LABEL_KEYS, OFFERED_MODES } from './modes.js';
import { currentTextSize, TEXT_SIZE_NAME_KEYS } from './text-size.js';

function createElement(tagName, words) {
  const element = document.createElement(tagName);
  element.textContent = words;
  return element;
}

// 游戏的文字都画在 canvas 上，屏幕阅读器读不到它们。index.html 的 #game-name 与 #game-description 用页面文字说明游戏：
// 名称，每个 mode 的目标与每个玩家的按键，共用的按键，语言与文字的尺寸，全屏与回到标题画面的按键。
// 这些句子与画面上的相同，所以新游戏只写一次
export function writeDescription() {
  document.getElementById('game-name').textContent = t('title');
  document
    .getElementById('game-description')
    .replaceChildren(
      ...OFFERED_MODES.flatMap((mode) => [
        createElement('h2', t(MODE_LABEL_KEYS[mode])),
        createElement('p', t(MODE_GOAL_KEYS[mode])),
        ...MODE_CONTROLS_KEYS[mode].map((key) => createElement('p', t(key))),
      ]),
      createElement('p', t('controlsShared')),
      createElement('p', t('soundKeys')),
      createElement('p', t('language', { name: LOCALE_NAMES[currentLocale()] })),
      createElement('p', t('textSize', { name: t(TEXT_SIZE_NAME_KEYS[currentTextSize()]) })),
      ...(canFillScreen() ? [createElement('p', t('fullScreen'))] : []),
      createElement('p', t('toTitle')),
    );
}
