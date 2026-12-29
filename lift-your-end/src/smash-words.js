// 玻璃打碎时的文字，值是 locales.js 里的 key。规则的原因有四种；手臂用完力气让玻璃变低或歪斜的时候，文字说出这一点。
const SMASH_TEXT_KEYS = { worker: 'smashWorker', low: 'smashLow', tall: 'smashTall', slide: 'smashSlide' };

// workers 是打碎那一刻的两个人，player 是低的一端，两端都低的时候是 null
function gaveOut({ cause, player }, workers) {
  if (cause !== 'low' && cause !== 'slide') return false;
  const lowWorkers = player === null ? workers : [workers[player]];
  return lowWorkers.some(({ tiredSecondsLeft }) => tiredSecondsLeft > 0);
}

export const smashTextKey = ({ lastSmash, workers }) => (gaveOut(lastSmash, workers) ? 'smashArms' : SMASH_TEXT_KEYS[lastSmash.cause]);
