import { addText } from '../art.js';
import { onKeyPress } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { OFFERED_MODES, shortNameOf } from '../modes.js';
import { createTally, writeTally } from '../tally.js';

// 从打开页面开始两边各赢了几局的一行，结算画面显示它。中心在 (x, y)
export function addTally(scene, x, y, mode, { wins }, size = 30) {
  const [one, two] = [0, 1].map((index) => shortNameOf(t, mode, index));
  return addText(scene, x, y, t('tally', { one, two, oneWins: wins[0], twoWins: wins[1] }), size, 'gain').setOrigin(0.5).setAngle(0);
}

// T 键回到标题画面，N 键在新的客人坐下时使用：全部 mode 的计数从 0 开始，再回到标题画面。readMode 返回标题画面要选中的 mode
// beforeLeave 在离开之前执行，暂停画面用它结束被暂停的那一局
export function listenForLeave(scene, readMode, beforeLeave = () => {}) {
  const leave = () => {
    beforeLeave();
    happen(scene, 'leave', { data: { mode: readMode() } });
  };
  onKeyPress(scene, 'T', leave);
  onKeyPress(scene, 'N', () => {
    for (const mode of OFFERED_MODES) writeTally(scene.registry, mode, createTally());
    leave();
  });
}
