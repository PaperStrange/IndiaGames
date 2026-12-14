import * as Phaser from 'phaser';
import { TEXT_COLORS, textStyle } from '../art.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

// 结算画面。result 由 play scene 传入：{ reason, score, collected, smashed }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;

    const headlineColor = result.reason === 'caught' ? TEXT_COLORS.danger : TEXT_COLORS.accent;
    this.add.text(width / 2, height * 0.3, t(result.reason), textStyle(84, headlineColor)).setOrigin(0.5);
    this.add.text(width / 2, height * 0.5, t('result', result), textStyle(34)).setOrigin(0.5);
    const againText = this.add.text(width / 2, height * 0.7, t('again'), textStyle(32)).setOrigin(0.5);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    // 结算画面先停留一小段时间再接受输入，上一局还按着的键不会立刻开始下一局
    this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptInput());
  }

  acceptInput() {
    this.input.keyboard.on('keydown-SPACE', () => this.scene.start('play'));
    this.input.keyboard.on('keydown-ENTER', () => this.scene.start('play'));
    this.input.on('pointerup', () => this.scene.start('play'));
    this.input.gamepad.on('down', () => this.scene.start('play'));
  }
}
