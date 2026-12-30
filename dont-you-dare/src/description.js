import { currentLocale, t } from './i18n.js';
import { LOCALE_NAMES } from './locales.js';
import { MODE_CONTROLS_KEYS, MODE_LABEL_KEYS, OFFERED_MODES, PLAYER_ROLES, ROLE_GOAL_KEYS } from './modes.js';
import { TUNING } from './tuning.js';

function createElement(tagName, words) {
  const element = document.createElement(tagName);
  element.textContent = words;
  return element;
}

// 游戏的文字都画在 canvas 上，屏幕阅读器读不到它们。index.html 的 #game-name 与 #game-description 用页面文字说明游戏：
// 名称，每个角色怎样才算赢，每个 mode 里每个玩家的按键，共用的按键，语言。这些句子与画面上的相同，所以新游戏只写一次
export function writeDescription() {
  document.getElementById('game-name').textContent = t('title');
  document
    .getElementById('game-description')
    .replaceChildren(
      ...PLAYER_ROLES.map((role) => createElement('p', t(ROLE_GOAL_KEYS[role], { count: TUNING.goalBroken }))),
      ...OFFERED_MODES.flatMap((mode) => [
        createElement('h2', t(MODE_LABEL_KEYS[mode])),
        ...MODE_CONTROLS_KEYS[mode].map((key) => createElement('p', t(key))),
      ]),
      createElement('p', t('controlsShared')),
      createElement('p', t('soundKeys')),
      createElement('p', t('language', { name: LOCALE_NAMES[currentLocale()] })),
    );
}
