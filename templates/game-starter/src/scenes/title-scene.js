import * as Phaser from 'phaser';
import { CHOICE_COLORS, SIZES, TEXT_COLORS, textStyle } from '../art.js';
import { addMuteControl, makeTouchTarget, onKeyPress } from '../controls.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { playSound, startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

// 每个 mode 的按钮文字。按钮按 OFFERED_MODES 的顺序排列，第 n 个按钮也可以用数字键 n 选择
const MODE_LABEL_KEYS = { solo: 'modeSolo', duo: 'modeDuo' };
const MODE_KEYS = ['ONE', 'TWO'];
const MODE_BUTTON_SPACING = 320;
const MODE_BUTTON_STYLE = { ...textStyle(32), padding: { x: 28, y: 18 } };

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.mode 是换语言之前选好的 mode；第一次进入标题画面时用 OFFERED_MODES 的第一个
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.mode = data.mode ?? OFFERED_MODES[0];

    this.add.text(width / 2, height * 0.2, t('title'), textStyle(120, TEXT_COLORS.accent)).setOrigin(0.5);
    this.add.text(width / 2, height * 0.36, t('tagline'), textStyle(32)).setOrigin(0.5);
    const startText = this.add.text(width / 2, height * 0.63, t('start'), textStyle(36)).setOrigin(0.5);
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }
    const smallText = textStyle(SIZES.smallestText, TEXT_COLORS.dim);
    // 操作说明随选中的 mode 改变：一个玩家一行；两个玩家时每个玩家的说明在自己那一侧，共用的按键在下面一行
    this.controlTexts = {
      solo: [this.add.text(width / 2, height * 0.79, t('controls'), smallText).setOrigin(0.5)],
      duo: [
        this.add.text(width * 0.25, height * 0.77, t('controlsPlayerOne'), smallText).setOrigin(0.5).setAlign('center'),
        this.add.text(width * 0.75, height * 0.77, t('controlsPlayerTwo'), smallText).setOrigin(0.5).setAlign('center'),
        this.add.text(width / 2, height * 0.89, t('controlsShared'), smallText).setOrigin(0.5),
      ],
    };
    this.add.text(width - 24, height - 24, `v${__GAME_VERSION__}`, smallText).setOrigin(1, 1);

    // 只提供一种 mode 时没有选择按钮，1 键与 2 键也不起作用
    this.modeButtons = {};
    if (OFFERED_MODES.length > 1) {
      OFFERED_MODES.forEach((mode, position) => {
        const x = width / 2 + (position - (OFFERED_MODES.length - 1) / 2) * MODE_BUTTON_SPACING;
        const button = this.add.text(x, height * 0.5, t(MODE_LABEL_KEYS[mode]), MODE_BUTTON_STYLE).setOrigin(0.5);
        makeTouchTarget(button).on('pointerup', () => this.chooseMode(mode));
        this.modeButtons[mode] = button;
        onKeyPress(this, MODE_KEYS[position], () => this.chooseMode(mode));
      });
    }
    this.showMode();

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

  // 选择 mode 可能是玩家在标题画面的第一次输入，声音从这里开始
  async chooseMode(mode) {
    if (this.starting) return;
    this.mode = mode;
    this.showMode();
    await startAudio();
    playSound('choose');
  }

  // 选中的按钮填满强调色，操作说明换成这个 mode 的说明
  showMode() {
    for (const [mode, button] of Object.entries(this.modeButtons)) {
      const chosen = mode === this.mode;
      button.setBackgroundColor(chosen ? CHOICE_COLORS.chosen : CHOICE_COLORS.other);
      button.setColor(chosen ? TEXT_COLORS.onAccent : TEXT_COLORS.main);
    }
    for (const [mode, texts] of Object.entries(this.controlTexts)) {
      for (const text of texts) text.setVisible(MODE_PLAYER_COUNTS[mode] === MODE_PLAYER_COUNTS[this.mode]);
    }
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
