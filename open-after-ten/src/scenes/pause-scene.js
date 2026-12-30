import * as Phaser from 'phaser';
import { addGround, addText, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onPadPress, onTap, PAD_BUTTONS } from '../controls.js';
import { t } from '../i18n.js';
import { TUNING } from '../tuning.js';

// 覆盖在 play scene 上方的暂停画面；play scene 在此期间处于 paused 状态
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  create() {
    const { width, height } = TUNING.view;
    addGround(this, 'pause');
    addText(this, width / 2, height * 0.42, t('paused'), 72, 'title').setOrigin(0.5);
    addText(this, width / 2, height * 0.58, t('resume'), 30).setOrigin(0.5);
    const { bestCoins } = this.registry.get('ledger');
    if (bestCoins !== null) addText(this, width / 2, height * 0.69, t('bestWeek', { coins: bestCoins }), SIZES.smallestText, 'quiet').setOrigin(0.5);
    addText(this, width / 2, height * 0.8, t('soundKeys'), SIZES.smallestText, 'quiet').setOrigin(0.5);

    // play scene 在 paused 状态下接收不到输入，暂停画面自己提供静音控件、M 键与音量的按键
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);

    onKeyPress(this, 'P', () => this.resumeRound());
    onTap(this, () => this.resumeRound());
    onPadPress(this, (button) => {
      if (Object.values(PAD_BUTTONS).includes(button)) this.resumeRound();
    });
  }

  resumeRound() {
    this.scene.resume('play');
    this.scene.stop();
  }
}
