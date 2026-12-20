import * as Phaser from 'phaser';
import { SIZES, TEXT_COLORS, textStyle } from '../art.js';
import { addMuteControl, makeTouchTarget, onKeyPress } from '../controls.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { OFFERED_MODES } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { playSound, startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.mode 是换语言之前选好的 mode；第一次进入标题画面时用 OFFERED_MODES 的第一个
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.mode = data.mode ?? OFFERED_MODES[0];

    this.add.text(width / 2, height * 0.28, t('title'), textStyle(120, TEXT_COLORS.accent)).setOrigin(0.5);
    this.add.text(width / 2, height * 0.45, t('tagline'), textStyle(32)).setOrigin(0.5);
    const startText = this.add.text(width / 2, height * 0.62, t('start'), textStyle(36)).setOrigin(0.5);
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }
    const smallText = textStyle(SIZES.smallestText, TEXT_COLORS.dim);
    this.add.text(width / 2, height * 0.78, t('controls'), smallText).setOrigin(0.5);
    this.add.text(width - 24, height - 24, `v${__GAME_VERSION__}`, smallText).setOrigin(1, 1);

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(
      this.add.text(24, height - 24, languageLabel, textStyle(SIZES.smallestText, TEXT_COLORS.accent)).setOrigin(0, 1),
    );
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'SPACE', () => this.startRound());
    onKeyPress(this, 'ENTER', () => this.startRound());
    // currentlyOver 里有对象，表示这次点按的位置在语言控件或静音控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.startRound();
    });
    this.input.gamepad.on('down', () => this.startRound());
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ mode: this.mode });
  }

  // startAudio 必须在用户手势的回调里调用，浏览器才会允许 AudioContext 启动
  async startRound() {
    if (this.starting) return;
    this.starting = true;
    await startAudio();
    playSound('start');
    this.scene.start('play', { mode: this.mode });
  }
}
