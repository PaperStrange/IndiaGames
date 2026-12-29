// 一局的文字：街名、街名下面的一句说明、目标。值是 locales.js 里的 key
import { t } from './i18n.js';
import { panesNeededFor } from './rules.js';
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

export function goalWords(roundName, secondVersion, panesGiven = 0) {
  const tuning = tuningForRound(roundName, secondVersion);
  const panesNeeded = panesNeededFor(tuning, panesGiven);
  const seconds = tuning.roundSeconds;
  return panesNeeded === 1 ? t('goalOne', { seconds }) : t('goal', { panes: t(PANE_COUNT_KEYS[panesNeeded]), seconds });
}

// 街让出了一块玻璃的时候，一局开始之前的那一句
const GIVEN_KEYS = { 1: 'givenOne', 2: 'givenTwo', 3: 'givenThree' };
export const givenWords = (panesNeeded) => t(GIVEN_KEYS[panesNeeded]);
