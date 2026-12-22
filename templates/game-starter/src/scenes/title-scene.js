import * as Phaser from 'phaser';
import { addButton, addGround, addText, showChoice, SIZES } from '../art.js';
import { addMuteControl, makeTouchTarget, onKeyPress } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { MODE_LABEL_KEYS, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

// 按钮按 OFFERED_MODES 的顺序排列，第 n 个按钮也可以用数字键 n 选择
const MODE_KEYS = ['ONE', 'TWO'];
const MODE_BUTTON_SPACING = 320;

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.mode 是换语言之前选好的 mode；第一次进入标题画面时用 OFFERED_MODES 的第一个
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.mode = data.mode ?? OFFERED_MODES[0];

    addGround(this, 'title');
    addText(this, width / 2, height * 0.2, t('title'), 120, 'title').setOrigin(0.5);
    addText(this, width / 2, height * 0.36, t('tagline'), 32).setOrigin(0.5);
    const startText = addText(this, width / 2, height * 0.63, t('start'), 36).setOrigin(0.5);
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }
    const addSmallText = (x, y, content) => addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
    // 操作说明随选中的 mode 改变：一个玩家一行；两个玩家时每个玩家的说明在自己那一侧，共用的按键在下面一行
    this.controlTexts = {
      solo: [addSmallText(width / 2, height * 0.79, t('controls'))],
      duo: [
        addSmallText(width * 0.25, height * 0.77, t('controlsPlayerOne')),
        addSmallText(width * 0.75, height * 0.77, t('controlsPlayerTwo')),
        addSmallText(width / 2, height * 0.89, t('controlsShared')),
      ],
    };
    addSmallText(width - 24, height - 24, `v${__GAME_VERSION__}`).setOrigin(1, 1);

    // 只提供一种 mode 时没有选择按钮，1 键与 2 键也不起作用
    this.modeButtons = {};
    if (OFFERED_MODES.length > 1) {
      OFFERED_MODES.forEach((mode, position) => {
        const x = width / 2 + (position - (OFFERED_MODES.length - 1) / 2) * MODE_BUTTON_SPACING;
        const button = addButton(this, x, height * 0.5, t(MODE_LABEL_KEYS[mode]), 32).setOrigin(0.5);
        showChoice(button, mode === this.mode);
        makeTouchTarget(button).on('pointerup', () => this.chooseMode(mode));
        this.modeButtons[mode] = button;
        onKeyPress(this, MODE_KEYS[position], () => this.chooseMode(mode));
      });
    }
    this.showControls();

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 24, languageLabel, SIZES.smallestText, 'gain').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'SPACE', () => this.startRound());
    onKeyPress(this, 'ENTER', () => this.startRound());
    // currentlyOver 里有对象，表示这次点按的位置在语言控件或静音控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.startRound();
    });
    // gamepad 的按钮没有 DOM 事件，所以在这里调用 startAudio。浏览器不把按钮算作手势时，声音从下一次按键或点按开始
    this.input.gamepad.on('down', () => {
      startAudio();
      this.startRound();
    });
  }

  chooseMode(mode) {
    if (this.starting) return;
    this.mode = mode;
    this.showControls();
    happen(this, 'choose', { buttons: this.modeButtons, chosen: mode });
  }

  // 操作说明换成选中的 mode 的说明
  showControls() {
    for (const [mode, texts] of Object.entries(this.controlTexts)) {
      for (const text of texts) text.setVisible(MODE_PLAYER_COUNTS[mode] === MODE_PLAYER_COUNTS[this.mode]);
    }
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ mode: this.mode });
  }

  startRound() {
    if (this.starting) return;
    this.starting = true;
    happen(this, 'start', { data: { mode: this.mode } });
  }
}
