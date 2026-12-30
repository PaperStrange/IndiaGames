import * as Phaser from 'phaser';
import { addButton, addGameName, addGround, addPortrait, addText, fitWidth, ROLE_TEXTS, showChoice, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, KEY_LABEL_KEYS, makeTouchTarget, onKeyPress, sideOfPointer } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { DEFAULT_MODE, MODE_CONTROLS_KEYS, MODE_LABEL_KEYS, MODE_PLAYER_COUNTS, OFFERED_MODES, PLAYER_ROLES, ROLE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { nextRoundOf, readTally, roundsOf } from '../tally.js';
import { TUNING } from '../tuning.js';
import { tuningOfRound } from './round-tuning.js';
import { addTally, listenForLeave } from './tally-line.js';

// 按 PLAYER_ROLES 的顺序排列：猫在左边，管家在右边
const PORTRAIT_X = [110, 1170];
const PORTRAIT_HEIGHT = 200;
const GOAL_X = [430, 850];
const GOAL_WIDTH = 400;
// 按钮按 OFFERED_MODES 的顺序排列，第 n 个按钮也可以用数字键 n 选择
const CHOICE_KEYS = ['ONE', 'TWO'];
const MODE_BUTTON_SPACING = 340;

const emptySeats = (mode) => Array.from({ length: MODE_PLAYER_COUNTS[mode] }, () => ({ ready: false }));

// 标题画面。两个人都按下自己的动作键（或者点按自己那一侧）之后，一局开始；一个人玩的时候，一次按下就开始
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.mode 与 data.seats 是换语言之前的状态，或者是刚刚玩过的 mode。seats[index] 是玩家 index 有没有按下开始
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.mode = data.mode ?? DEFAULT_MODE;
    this.seats = data.seats ?? emptySeats(this.mode);

    addGround(this, 'title');
    addGameName(this, width / 2, height * 0.17, 116, 'title');
    // 每个角色与他怎样才算赢，图形站在这一句的外侧。这一句在每一个 build 里都有
    this.goalTexts = PLAYER_ROLES.map((role, position) => {
      addPortrait(this, PORTRAIT_X[position], height * 0.44, role, PORTRAIT_HEIGHT);
      return addText(this, GOAL_X[position], height * 0.325, '', 34, ROLE_TEXTS[role]).setOrigin(0.5);
    });
    // session build 能够保存记录，所以版本的左边写着保存用的键
    const versionWords = __SESSION_BUILD__ ? `${t('saveLog')}   v${__GAME_VERSION__}` : `v${__GAME_VERSION__}`;
    this.addSmallText(width - 24, height - 24, versionWords).setOrigin(1, 1);

    this.modeButtons = {};
    OFFERED_MODES.forEach((mode, position) => {
      const x = width / 2 + (position - (OFFERED_MODES.length - 1) / 2) * MODE_BUTTON_SPACING;
      const button = addButton(this, x, height * 0.45, t(MODE_LABEL_KEYS[mode]), 30).setOrigin(0.5);
      makeTouchTarget(button).on('pointerup', () => this.chooseMode(mode));
      this.modeButtons[mode] = button;
      onKeyPress(this, CHOICE_KEYS[position], () => this.chooseMode(mode));
    });
    showChoice(this.modeButtons[this.mode], true);

    // startParts[mode] 是选中 mode 时显示的对象，seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    const duo = this.createDuoSeats();
    this.seatButtons = duo.buttons;
    this.startParts = { solo: this.createSoloSeat(), duo: duo.parts };
    this.addSmallText(width / 2, height * 0.852, t('controlsShared'));
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) {
      const startTexts = Object.values(this.startParts).map(([startText]) => startText);
      this.tweens.add({ targets: startTexts, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }
    this.showMode();

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 24, languageLabel, SIZES.smallestText, 'gain').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'SPACE', () => this.pressStart(0));
    onKeyPress(this, 'ENTER', () => this.pressStart(this.seats.length - 1));
    listenForLeave(this, () => this.mode);
    // currentlyOver 里有对象，表示这次点按的位置在一个控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.pressStart(Math.min(sideOfPointer(pointer), this.seats.length - 1));
    });
  }

  addSmallText(x, y, content) {
    return addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
  }

  // 每个玩家的动作键与操作说明在自己那一侧
  createDuoSeats() {
    const { width, height } = TUNING.view;
    const parts = [addText(this, width / 2, height * 0.56, t('startDuo'), 30).setOrigin(0.5)];
    const buttons = MODE_CONTROLS_KEYS.duo.map((controlsKey, index) => {
      const x = width * (0.25 + index * 0.5);
      const button = addButton(this, x, height * 0.67, t('seatPress', { key: t(KEY_LABEL_KEYS.duo[index].dash) }), 34).setOrigin(0.5);
      parts.push(button, this.addSmallText(x, height * 0.78, t(controlsKey)));
      return button;
    });
    return { parts, buttons };
  }

  createSoloSeat() {
    const { width, height } = TUNING.view;
    return [
      addText(this, width / 2, height * 0.63, t('startSolo'), 34).setOrigin(0.5),
      this.addSmallText(width / 2, height * 0.78, t(MODE_CONTROLS_KEYS.solo[0])),
    ];
  }

  // 显示选中的 mode 的操作说明、两个玩家的准备情况，以及这个 mode 已经玩过的局数
  showMode() {
    const { width, height } = TUNING.view;
    for (const [mode, parts] of Object.entries(this.startParts)) {
      for (const part of parts) part.setVisible(mode === this.mode);
    }
    if (this.mode === 'duo') {
      this.seats.forEach(({ ready }, index) => {
        if (ready) this.seatButtons[index].setText(t('seatReady'));
        showChoice(this.seatButtons[index], ready);
      });
    }
    this.tallyText?.destroy();
    const tally = readTally(this.registry, this.mode);
    // 猫要打碎的件数属于接下来的那一局
    const { goalBroken } = tuningOfRound(nextRoundOf(tally).roundNumber);
    PLAYER_ROLES.forEach((role, position) => fitWidth(this.goalTexts[position].setText(t(ROLE_GOAL_KEYS[role], { count: goalBroken })), 34, GOAL_WIDTH));
    this.tallyText = roundsOf(tally) > 0 ? addTally(this, width / 2, height * 0.935, this.mode, tally) : null;
  }

  chooseMode(mode) {
    if (this.starting || mode === this.mode) return;
    this.mode = mode;
    this.seats = emptySeats(mode);
    MODE_CONTROLS_KEYS.duo.forEach((controlsKey, index) => this.seatButtons[index].setText(t('seatPress', { key: t(KEY_LABEL_KEYS.duo[index].dash) })));
    this.showMode();
    happen(this, 'choose', { buttons: this.modeButtons, chosen: mode });
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ mode: this.mode, seats: this.seats });
  }

  // 玩家 index 按下了开始。这个 mode 的全部玩家都按下的那一刻，一局开始
  pressStart(index) {
    if (this.starting || this.seats[index].ready) return;
    this.seats[index] = { ready: true };
    if (this.seats.every(({ ready }) => ready)) {
      this.starting = true;
      const inputs = this.seats.map(() => 'keys');
      happen(this, 'start', { data: { mode: this.mode, inputs, ...nextRoundOf(readTally(this.registry, this.mode)) } });
      return;
    }
    this.seatButtons[index].setText(t('seatReady'));
    happen(this, 'ready', { player: index, buttons: this.seatButtons, chosen: String(index) });
  }
}
