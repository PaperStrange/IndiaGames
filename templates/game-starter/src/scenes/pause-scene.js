import * as Phaser from 'phaser';
import { PALETTE, textStyle, TEXT_COLORS } from '../art.js';
import { t } from '../i18n.js';
import { TUNING } from '../tuning.js';

// 覆盖在 play scene 上方的暂停画面；play scene 在此期间处于 paused 状态
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  create() {
    const { width, height } = TUNING.view;
    this.add.rectangle(width / 2, height / 2, width, height, PALETTE.dim, 0.6);
    this.add.text(width / 2, height * 0.42, t('paused'), textStyle(72, TEXT_COLORS.accent)).setOrigin(0.5);
    this.add.text(width / 2, height * 0.58, t('resume'), textStyle(30)).setOrigin(0.5);

    this.input.keyboard.on('keydown-P', (event) => {
      if (!event.repeat) this.resumeRound();
    });
    this.input.on('pointerup', () => this.resumeRound());
  }

  resumeRound() {
    this.scene.resume('play');
    this.scene.stop();
  }
}
