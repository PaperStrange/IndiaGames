import * as Phaser from 'phaser';
import { addGround, addText, fitWidth, ROLE_TEXTS, SIZES } from '../art.js';
import { MODE_LABEL_KEYS, ROLE_GOAL_KEYS, roleOf, shortNameOf } from '../modes.js';
import { addMuteControl, addVolumeKeys, MODE_KEYS, onCodePress, onKeyPress, onTap, VOLUME_TEXT_POSITIONS } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { TUNING } from '../tuning.js';
import { listenForLeave } from './tally-line.js';

// 覆盖在 play scene 上方的暂停画面；play scene 在此期间处于 paused 状态
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  // data 来自暂停的这一局：{ mode, catIndex, goalBroken }
  create({ mode, catIndex, goalBroken }) {
    const { width, height } = TUNING.view;
    addGround(this, 'pause');
    // 每个玩家怎样才算赢，写在他自己那一侧
    for (const index of [0, 1]) {
      const role = roleOf(catIndex, index);
      const words = `${shortNameOf(t, mode, index)}  ${t(ROLE_GOAL_KEYS[role], { count: goalBroken })}`;
      const text = addText(this, width * (0.25 + index * 0.5), height * 0.34, words, 32, ROLE_TEXTS[role]).setOrigin(0.5).setAngle(0);
      fitWidth(text, 32, width / 2 - 60);
    }
    addText(this, width / 2, height * 0.47, t('paused'), 72, 'title').setOrigin(0.5).setAngle(0);
    const resumeText = addText(this, width / 2, height * 0.61, t('resume'), 30).setOrigin(0.5);
    addText(this, width / 2, height * 0.7, t(MODE_LABEL_KEYS[mode]), SIZES.smallestText, 'quiet').setOrigin(0.5);
    addText(this, width / 2, height * 0.79, t('soundKeys'), SIZES.smallestText, 'quiet').setOrigin(0.5);
    addText(this, width / 2, height * 0.88, t('leave'), SIZES.smallestText, 'quiet').setOrigin(0.5);

    // play scene 在 paused 状态下接收不到输入，暂停画面自己提供静音控件、M 键与音量的按键
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this, VOLUME_TEXT_POSITIONS.besideMute);

    // 玩家按下一局里的键，写着怎样继续的一行亮一下，告诉他现在按什么
    MODE_KEYS[mode].forEach((sets, player) => {
      for (const { left, right, dash } of sets) {
        for (const code of [left, right, dash]) onCodePress(this, code, () => happen(this, 'remind', { player, sign: resumeText }));
      }
    });
    onKeyPress(this, 'P', () => this.resumeRound());
    onTap(this, () => this.resumeRound());
    listenForLeave(this, () => mode, () => this.scene.stop('play'));
  }

  resumeRound() {
    this.scene.resume('play');
    this.scene.stop();
  }
}
