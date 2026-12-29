import * as Phaser from 'phaser';
import { addGround, addText, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onTap } from '../controls.js';
import { t } from '../i18n.js';
import { DEFAULT_MODE, MODE_CONTROLS_KEYS } from '../modes.js';
import { TUNING } from '../tuning.js';

// 覆盖在 play scene 上方的暂停画面；play scene 在此期间处于 paused 状态
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  create({ partner }) {
    const { width, height } = TUNING.view;
    addGround(this, 'pause');
    addText(this, width / 2, height * 0.3, t('paused'), 72, 'title').setOrigin(0.5);
    addText(this, width / 2, height * 0.44, t('resume'), 32).setOrigin(0.5);
    MODE_CONTROLS_KEYS[DEFAULT_MODE].forEach((key, index) => {
      const isComputer = index === 1 && partner === 'computer';
      addText(this, width * (0.3 + index * 0.4), height * 0.63, t(isComputer ? 'partnerComputer' : key), SIZES.smallestText).setOrigin(0.5).setAlign('center');
    });
    addText(this, width / 2, height * 0.82, t('soundKeys'), SIZES.smallestText, 'quiet').setOrigin(0.5);

    // play scene 在 paused 状态下接收不到输入，暂停画面自己提供静音控件、M 键与音量的按键
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);

    onKeyPress(this, 'P', () => this.resumeRound());
    onTap(this, () => this.resumeRound());
  }

  resumeRound() {
    this.scene.resume('play');
    this.scene.stop();
  }
}
