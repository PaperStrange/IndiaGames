import * as Phaser from 'phaser';
import { PALETTE, SIZES, textStyle, TEXT_COLORS } from '../art.js';
import { MODE_LABEL_KEYS } from '../modes.js';
import { addMuteControl, onKeyPress } from '../controls.js';
import { t } from '../i18n.js';
import { TUNING } from '../tuning.js';

// 覆盖在 play scene 上方的暂停画面；play scene 在此期间处于 paused 状态
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  // data.mode 是暂停的这一局的 mode
  create(data) {
    const { width, height } = TUNING.view;
    this.add.rectangle(width / 2, height / 2, width, height, PALETTE.dim, 0.6);
    this.add.text(width / 2, height * 0.42, t('paused'), textStyle(72, TEXT_COLORS.accent)).setOrigin(0.5);
    this.add.text(width / 2, height * 0.58, t('resume'), textStyle(30)).setOrigin(0.5);
    const modeStyle = textStyle(SIZES.smallestText, TEXT_COLORS.dim);
    this.add.text(width / 2, height * 0.69, t(MODE_LABEL_KEYS[data.mode]), modeStyle).setOrigin(0.5);

    // play scene 在 paused 状态下接收不到输入，暂停画面自己提供静音控件与 M 键
    this.muteControl = addMuteControl(this);

    onKeyPress(this, 'P', () => this.resumeRound());
    // currentlyOver 里有对象，表示这次点按的位置在静音控件上，它只切换静音
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.resumeRound();
    });
  }

  resumeRound() {
    this.scene.resume('play');
    this.scene.stop();
  }
}
