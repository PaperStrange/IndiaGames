import * as Phaser from 'phaser';
import { addGround, addText, SIZES } from '../art.js';
import { MODE_LABEL_KEYS } from '../modes.js';
import { addMuteControl, addTitleControl, addVolumeKeys, listenToPads, onKeyPress } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { bySize } from '../text-size.js';
import { TUNING } from '../tuning.js';

// 两种版面（见 src/text-size.js）：每一行文字的中心占画面高度的比例，与它的字号（world 像素）。
// details 是给玩家自己看的几行说明，large 省略它们
const LAYOUTS = {
  usual: {
    paused: { y: 0.38, size: 72 },
    resume: { y: 0.53, size: 30 },
    details: { modeY: 0.63, soundY: 0.72, padY: 0.81, size: SIZES.smallestText.usual },
  },
  large: { paused: { y: 0.4, size: 120 }, resume: { y: 0.62, size: 56 }, details: null },
};

// 覆盖在 play scene 上方的暂停画面；play scene 在此期间处于 paused 状态
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  // data.mode 是暂停的这一局的 mode
  create(data) {
    const { width, height } = TUNING.view;
    const { paused, resume, details } = bySize(LAYOUTS);
    // 继续与离开之中先发生的一个有效，所以同一帧里两个人的按键只换一次画面
    this.leaving = false;
    const addLine = (y, content, size, role) => addText(this, width / 2, height * y, content, size, role).setOrigin(0.5);
    addGround(this, 'pause');
    addLine(paused.y, t('paused'), paused.size, 'title');
    addLine(resume.y, t('resume'), resume.size);
    if (details !== null) {
      addLine(details.modeY, t(MODE_LABEL_KEYS[data.mode]), details.size, 'quiet');
      addLine(details.soundY, t('soundKeys'), details.size, 'quiet');
      addLine(details.padY, t('pausePad'), details.size, 'quiet');
    }

    // play scene 在 paused 状态下接收不到输入，暂停画面自己提供静音控件、M 键与音量的按键
    this.muteControl = addMuteControl(this);
    this.titleControl = addTitleControl(this, () => this.leaveRound());
    addVolumeKeys(this);

    onKeyPress(this, 'P', () => this.resumeRound());
    // currentlyOver 里有对象，表示这次点按的位置在一个控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.resumeRound();
    });
    listenToPads(this, { resume: () => this.resumeRound(), leave: () => this.leaveRound() });
  }

  resumeRound() {
    if (this.leaving) return;
    this.leaving = true;
    this.scene.resume('play');
    this.scene.stop();
  }

  // 放弃暂停着的这一局，回到标题画面。data 是 {}：标题画面从默认的 mode 开始
  leaveRound() {
    if (this.leaving) return;
    this.leaving = true;
    this.scene.stop('play');
    happen(this, 'leave', { data: {} });
  }
}
