// 一局的文字：街名、街名下面的一句说明、目标。值是 locales.js 里的 key
import { t } from './i18n.js';
import { tuningForRound } from './tuning.js';

const ROUND_TEXT_KEYS = {
  plainStreet: { name: 'namePlainStreet', line: 'linePlainStreet' },
  rushHour: { name: 'nameRushHour', line: 'lineRushHour' },
  truckStreet: { name: 'nameTruckStreet', line: 'lineTruckStreet' },
};

const PANE_COUNT_KEYS = { 2: 'panesTwo', 3: 'panesThree', 4: 'panesFour' };

export const SECOND_VERSION_KEYS = { onePaneMore: 'versionOnePaneMore', heavierGlass: 'versionHeavierGlass', quickShoes: 'versionQuickShoes' };

export const roundNameWords = (roundName) => t(ROUND_TEXT_KEYS[roundName].name);
export const roundLineWords = (roundName) => t(ROUND_TEXT_KEYS[roundName].line);

export function goalWords(roundName, secondVersion) {
  const { targetPanes, extraPanes, roundSeconds } = tuningForRound(roundName, secondVersion);
  return t('goal', { panes: t(PANE_COUNT_KEYS[targetPanes + extraPanes]), seconds: roundSeconds });
}
