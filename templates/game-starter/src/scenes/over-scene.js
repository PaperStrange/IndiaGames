import * as Phaser from 'phaser';
import { PLAYER_LOOKS, SIZES, TEXT_COLORS, textStyle } from '../art.js';
import { MODE_LABEL_KEYS } from '../modes.js';
import { addMuteControl, onKeyPress } from '../controls.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

// 结算画面。result 由 play scene 传入，形状见 rules.js 的 roundResult：
// { reason, mode, players: [{ score, collected, smashed }], total, leader }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;

    const headlineColor = result.reason === 'caught' ? TEXT_COLORS.danger : TEXT_COLORS.accent;
    const solo = result.players.length === 1;
    const modeStyle = textStyle(SIZES.smallestText, TEXT_COLORS.dim);
    if (solo) {
      this.add.text(width / 2, height * 0.3, t(result.reason), textStyle(84, headlineColor)).setOrigin(0.5);
      this.add.text(width / 2, height * 0.41, t(MODE_LABEL_KEYS[result.mode]), modeStyle).setOrigin(0.5);
      this.add.text(width / 2, height * 0.5, t('result', result.players[0]), textStyle(34)).setOrigin(0.5);
    } else {
      this.add.text(width / 2, height * 0.18, t(result.reason), textStyle(84, headlineColor)).setOrigin(0.5);
      this.add.text(width / 2, height * 0.3, t(MODE_LABEL_KEYS[result.mode]), modeStyle).setOrigin(0.5);
      // 每个玩家一行成绩，玩家的标记在这一行的左边
      result.players.forEach((player, index) => {
        const line = t('resultPlayer', { number: index + 1, ...player });
        const lineText = this.add.text(width / 2 + 24, height * (0.41 + index * 0.09), line, textStyle(30)).setOrigin(0.5);
        this.add.image(lineText.getLeftCenter().x - 28, lineText.y, PLAYER_LOOKS[index].normal);
      });
      this.add.text(width / 2, height * 0.6, t('resultTotal', { total: result.total }), textStyle(30)).setOrigin(0.5);
      const verdict = result.leader === null ? t('resultTie') : t('resultLeader', { number: result.leader + 1 });
      this.add.text(width / 2, height * 0.69, verdict, textStyle(36, TEXT_COLORS.accent)).setOrigin(0.5);
    }
    const againText = this.add.text(width / 2, height * (solo ? 0.7 : 0.84), t('again'), textStyle(32)).setOrigin(0.5);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    this.muteControl = addMuteControl(this);
    // 结算画面先停留一小段时间再接受开始下一局的输入，上一局还按住的键不会立刻开始下一局
    this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  // 下一局沿用这一局的 mode
  acceptRestart() {
    const nextRound = () => this.scene.start('play', { mode: this.result.mode });
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    // currentlyOver 里有对象，表示这次点按的位置在静音控件上，它只切换静音
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) nextRound();
    });
    this.input.gamepad.on('down', nextRound);
  }
}
