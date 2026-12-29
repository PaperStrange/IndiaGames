import * as Phaser from 'phaser';
import { addButton, addGameName, addGround, addPlayerMark, addText, showChoice, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, KEY_LABEL_KEYS, makeTouchTarget, onKeyPress, sideOfPointer } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { DEFAULT_MODE, MODE_CONTROLS_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

const SEAT_MARK_GAP = 36;

// 标题画面。两个人都按下自己的 pounce 键（或者点按自己那一侧）之后，第一局开始
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.seats 是换语言之前的状态。seats[index] 是玩家 index 有没有按下开始
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.mode = DEFAULT_MODE;
    this.seats = data.seats ?? KEY_LABEL_KEYS.map(() => ({ ready: false }));

    addGround(this, 'title');
    addGameName(this, width / 2, height * 0.2, 120, 'title');
    // 解释游戏或者说出主题的文字都写在这个条件里：session build 的玩家自己说出他们看到了什么。
    // 怎样才算赢写在一局进行的时候与结算画面上（modes.js 的 MODE_GOAL_KEYS）。
    // tagline 说出的每一条规则由一项教学再说一次，tests/game.mjs 的 TAGLINE_RULES 写出是哪一项
    if (!__SESSION_BUILD__) addText(this, width / 2, height * 0.4, t('tagline'), 32).setOrigin(0.5);
    const addSmallText = (x, y, content) => addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
    addSmallText(width - 24, height - 24, `v${__GAME_VERSION__}`).setOrigin(1, 1);

    // 每个玩家的标记、pounce 键与操作说明在自己那一侧，共用的按键在下面一行
    const startText = addText(this, width / 2, height * 0.53, t('startDuo'), 32).setOrigin(0.5);
    // seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    this.seatButtons = MODE_CONTROLS_KEYS[this.mode].map((controlsKey, index) => {
      const x = width * (0.25 + index * 0.5);
      const button = addButton(this, x, height * 0.66, this.seatWords(index), 34).setOrigin(0.5);
      showChoice(button, this.seats[index].ready);
      addPlayerMark(this, button.getLeftCenter().x - SEAT_MARK_GAP, button.y, index);
      addSmallText(x, height * 0.79, t(controlsKey));
      return button;
    });
    addSmallText(width / 2, height * 0.89, t('controlsShared'));
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 24, languageLabel, SIZES.smallestText, 'gain').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'SPACE', () => this.pressStart(0));
    onKeyPress(this, 'ENTER', () => this.pressStart(1));
    // currentlyOver 里有对象，表示这次点按的位置在语言控件或静音控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.pressStart(sideOfPointer(pointer));
    });
  }

  seatWords(index) {
    return this.seats[index].ready ? t('seatReady') : t('seatPress', { key: t(KEY_LABEL_KEYS[index].dash) });
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ seats: this.seats });
  }

  // 玩家 index 按下了开始。两个玩家都按下的那一刻，第一局开始
  pressStart(index) {
    if (this.starting || this.seats[index].ready) return;
    this.seats[index] = { ready: true };
    if (this.seats.every(({ ready }) => ready)) {
      this.starting = true;
      happen(this, 'start', { data: { mode: this.mode, inputs: this.seats.map(() => 'keys'), roundNumber: 1, firstHunter: null } });
      return;
    }
    this.seatButtons[index].setText(this.seatWords(index));
    happen(this, 'ready', { player: index, buttons: this.seatButtons, chosen: String(index) });
  }
}
