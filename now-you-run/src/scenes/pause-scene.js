import * as Phaser from 'phaser';
import { addGround, addText, SIZES } from '../art.js';
import { MODE_LABEL_KEYS } from '../modes.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onTap } from '../controls.js';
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
    addGround(this, 'pause');
    this.add.image(width / 2, 92, 'circle-row').setScale(0.8);
    addText(this, width / 2, 206, t('whoRuns'), 30).setOrigin(0.5);
    addText(this, width / 2, height * 0.42, t('paused'), 72, 'title').setOrigin(0.5);
    addText(this, width / 2, height * 0.58, t('resume'), 30).setOrigin(0.5);
    addText(this, width / 2, height * 0.69, t(MODE_LABEL_KEYS[data.mode]), SIZES.smallestText, 'quiet').setOrigin(0.5);
    addText(this, width / 2, height * 0.77, t('soundKeys'), SIZES.smallestText, 'quiet').setOrigin(0.5);
    // 只有 session build 保存记录，见 src/session-log.js
    if (__SESSION_BUILD__) addText(this, width / 2, height * 0.9, t('saveLog'), SIZES.smallestText).setOrigin(0.5);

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
