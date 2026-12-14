import * as Phaser from 'phaser';
import { TEXT_COLORS, textStyle } from '../art.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { playSound, startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const { width, height } = TUNING.view;
    this.starting = false;

    this.add.text(width / 2, height * 0.28, t('title'), textStyle(120, TEXT_COLORS.accent)).setOrigin(0.5);
    this.add.text(width / 2, height * 0.45, t('tagline'), textStyle(32)).setOrigin(0.5);
    const startText = this.add.text(width / 2, height * 0.62, t('start'), textStyle(36)).setOrigin(0.5);
    this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    this.add.text(width / 2, height * 0.78, t('controls'), textStyle(22, TEXT_COLORS.dim)).setOrigin(0.5);
    this.add.text(width - 24, height - 20, `v${__GAME_VERSION__}`, textStyle(18, TEXT_COLORS.dim)).setOrigin(1, 1);

    this.languageText = this.add
      .text(24, height - 20, t('language', { name: LOCALE_NAMES[currentLocale()] }), textStyle(24, TEXT_COLORS.accent))
      .setOrigin(0, 1)
      .setInteractive({ useHandCursor: true });
    this.languageText.on('pointerup', () => this.changeLanguage());

    this.input.keyboard.on('keydown-L', (event) => {
      if (!event.repeat) this.changeLanguage();
    });
    this.input.keyboard.on('keydown-SPACE', () => this.startRound());
    this.input.keyboard.on('keydown-ENTER', () => this.startRound());
    // currentlyOver 里有对象，表示点在语言按钮上，那次点击只切换语言
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.startRound();
    });
    this.input.gamepad.on('down', () => this.startRound());
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart();
  }

  // startAudio 必须在用户手势的回调里调用，浏览器才会允许 AudioContext 启动
  async startRound() {
    if (this.starting) return;
    this.starting = true;
    await startAudio();
    playSound('start');
    this.scene.start('play');
  }
}
