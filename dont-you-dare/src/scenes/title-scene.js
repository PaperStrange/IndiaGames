import * as Phaser from 'phaser';
import {
  addButton,
  addFigure,
  addGameName,
  addGround,
  addKeyCap,
  addPortrait,
  addShelf,
  addText,
  setTextRole,
  showChoice,
  SIZES,
  TITLE_TEXTURES,
} from '../art.js';
import { addMuteControl, addVolumeKeys, CONTROL_POSITIONS, DUO_KEYS, KEY_LABEL_KEYS, makeTouchTarget, onKeyPress, sideOfPointer, trackHeldCodes } from '../controls.js';
import { happen } from '../feel.js';
import { TITLE_CAT_PAW_X } from '../figures.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { DEFAULT_MODE, fullNameOf, isComputer, MODE_BUTTON_KEYS, MODE_PLAYER_COUNTS, OFFERED_MODES, PLAYER_ROLES, roleOf, shortNameOf } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { nextRoundOf, readTally } from '../tally.js';
import { TUNING } from '../tuning.js';
import { listenForLeave } from './tally-line.js';

const NAME_Y = 76;
// 猫趴在架子上，爪子搭着的杯子有一半伸在架子的外面，所以它正要掉下去
const CAT_X = 636;
const SHELF = { left: 96, right: 1030, top: 520, bottom: 558, bracketCount: 0 };
const CUP_X = CAT_X + TITLE_CAT_PAW_X + 62;
const CUP_DEGREES = 13;

// 架子下面的一行：两个玩家的 seat 在两侧，一个人玩还是两个人玩在中间。
// 每个 seat 从外侧向内侧是他的角色的图形，然后是上面的名字与下面的键帽
const SEAT_PORTRAIT = { x: 84, feetY: 700, height: 122 };
const SEAT_TEXT_X = 158;
const SEAT_NAME_Y = 610;
const SEAT_KEYS_Y = 670;
const KEY_GAP = 8;
const ACT_KEY_GAP = 22;
const PRESSED_KEY_DEPTH = 4;
const MODE_Y = 610;
// 一个人玩还是两个人玩：每个选择是它的键帽与按钮，两个选择之间隔开 MODE_GAP
// 按钮的左右留得少，所以这一排离两个 seat 的键帽也有空处
const MODE_KEY_GAP = 6;
const MODE_GAP = 26;
const MODE_PADDING = { x: 20, y: 18 };
const START_Y = 676;
// 两个人玩的时候只有一个人按下了，这么多秒之后提示说明一个人怎样开始
const ALONE_SECONDS = 0.7;
const CORNER_MARGIN = 24;
const CORNER_TEXT_GAP = 14;
// 开始的提示在这两个透明度之间来回，最淡的时候也看得清
const PROMPT_ALPHA = 0.6;

// 按钮按 OFFERED_MODES 的顺序排列，第 n 个按钮也可以用数字键 n 选择
const CHOICE_KEYS = ['ONE', 'TWO'];

const emptySeats = (mode) => Array.from({ length: MODE_PLAYER_COUNTS[mode] }, () => ({ ready: false }));

// 标题画面：猫是最大的东西，名称的旁边只有开始一局需要的字。
// 两个人都按下自己的动作键（或者点按自己那一侧）之后，一局开始；一个人玩的时候，一次按下就开始
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.mode 与 data.seats 是换语言之前的状态，或者是刚刚玩过的 mode。seats[index] 是玩家 index 有没有按下开始
  create(data) {
    const { width } = TUNING.view;
    this.starting = false;
    this.mode = data.mode ?? DEFAULT_MODE;
    this.seats = data.seats ?? emptySeats(this.mode);

    addGround(this, 'title');
    addGameName(this, width / 2, NAME_Y, 92, 'name');
    addShelf(this, SHELF);
    addFigure(this, 'titleCup', TITLE_TEXTURES.cup, CUP_X, SHELF.top).setAngle(CUP_DEGREES);
    addFigure(this, 'titleCat', TITLE_TEXTURES.cat, CAT_X, SHELF.top);

    this.createModes();

    this.seatViews = [0, 1].map((index) => this.createSeat(index));
    this.promptText = addText(this, width / 2, START_Y, '', 30, 'label').setOrigin(0.5);
    // 这行文字用变淡再变亮来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: this.promptText, alpha: PROMPT_ALPHA, duration: 900, yoyo: true, repeat: -1 });
    }
    this.showMode();

    this.createCorners();
    this.heldCodes = trackHeldCodes(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'SPACE', () => this.pressStart(0));
    onKeyPress(this, 'ENTER', () => this.pressStart(this.seats.length - 1));
    listenForLeave(this, () => this.mode);
    // currentlyOver 里有对象，表示这次点按的位置在一个控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.pressStart(Math.min(sideOfPointer(pointer), this.seats.length - 1));
    });
  }

  // 一排选择在画面的中间，每个按钮的左边是选择它的键
  createModes() {
    const choices = OFFERED_MODES.map((mode, position) => ({
      mode,
      cap: addKeyCap(this, 0, MODE_Y, String(position + 1)),
      button: addButton(this, 0, MODE_Y, t(MODE_BUTTON_KEYS[mode]), 30).setPadding(MODE_PADDING.x, MODE_PADDING.y).setOrigin(0, 0.5),
    }));
    this.modeButtons = Object.fromEntries(choices.map(({ mode, button }) => [mode, button]));
    showChoice(this.modeButtons[this.mode], true);
    const widthOf = ({ cap, button }) => cap.width + MODE_KEY_GAP + button.width;
    let x = (TUNING.view.width - choices.reduce((sum, choice) => sum + widthOf(choice), MODE_GAP * (choices.length - 1))) / 2;
    choices.forEach((choice, position) => {
      const { mode, cap, button } = choice;
      cap.setX(x);
      button.setX(x + cap.width + MODE_KEY_GAP);
      makeTouchTarget(button).on('pointerup', () => this.chooseMode(mode));
      onKeyPress(this, CHOICE_KEYS[position], () => this.chooseMode(mode));
      x += widthOf(choice) + MODE_GAP;
    });
  }

  // 左上角是语言与它的键，右上角是静音控件与它的键
  createCorners() {
    const { y } = CONTROL_POSITIONS.mute;
    const languageKey = addKeyCap(this, CORNER_MARGIN, y, 'L');
    this.languageText = makeTouchTarget(
      addText(this, languageKey.getBounds().right + CORNER_TEXT_GAP, y, LOCALE_NAMES[currentLocale()], SIZES.smallestText, 'label').setOrigin(0, 0.5),
    );
    this.languageText.on('pointerup', () => this.changeLanguage());
    const muteKey = addKeyCap(this, CONTROL_POSITIONS.pause.x, y, 'M');
    muteKey.setX(CONTROL_POSITIONS.pause.x - muteKey.width / 2);
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
  }

  // 玩家 index 的 seat：接下来那一局里他的角色、他的名字与他的键。玩家 2 的一侧是玩家 1 的镜像
  // 返回 { portraits, nameText, caps }，portraits 是 { 角色: 图形 }，caps 的每一项是 { code, cap, isAct }
  createSeat(index) {
    const { width } = TUNING.view;
    const isLeft = index === 0;
    const mirror = (x) => (isLeft ? x : width - x);
    const { x: portraitX, feetY, height } = SEAT_PORTRAIT;
    const portraits = Object.fromEntries(PLAYER_ROLES.map((role) => [role, addPortrait(this, mirror(portraitX), feetY, role, height)]));
    const nameText = addText(this, mirror(SEAT_TEXT_X), SEAT_NAME_Y, '', 32, 'label').setPadding(10, 6).setOrigin(isLeft ? 0 : 1, 0.5);

    const { left, right, dash } = DUO_KEYS[index];
    const [leftLabel, rightLabel] = t(KEY_LABEL_KEYS.duo[index].steer).split(' ');
    const caps = [
      { code: left, label: leftLabel, gap: KEY_GAP },
      { code: right, label: rightLabel, gap: ACT_KEY_GAP },
      { code: dash, label: t(KEY_LABEL_KEYS.duo[index].dash), gap: 0, isAct: true },
    ].map(({ code, label, gap, isAct = false }) => ({ code, gap, isAct, cap: addKeyCap(this, 0, SEAT_KEYS_Y, label) }));
    const rowWidth = caps.reduce((sum, { cap, gap }) => sum + cap.width + gap, 0);
    let x = isLeft ? SEAT_TEXT_X : width - SEAT_TEXT_X - rowWidth;
    for (const { cap, gap } of caps) {
      cap.setX(x);
      x += cap.width + gap;
    }
    return { portraits, nameText, caps };
  }

  // 显示选中的 mode 里谁坐在哪一个 seat、做什么角色，以及开始的提示
  showMode() {
    const { catIndex } = nextRoundOf(readTally(this.registry, this.mode));
    this.seatViews.forEach(({ portraits, nameText, caps }, index) => {
      for (const [role, portrait] of Object.entries(portraits)) portrait.setVisible(role === roleOf(catIndex, index));
      const isTaken = isComputer(this.mode, index);
      const isReady = !isTaken && this.seats[index].ready;
      const name = isTaken ? fullNameOf(t, this.mode, index) : shortNameOf(t, this.mode, index);
      setTextRole(nameText.setText(isReady ? t('seatReady') : name), isReady ? 'chosen' : 'label');
      for (const { cap } of caps) cap.setVisible(!isTaken);
    });
    this.promptText.setText(t(this.mode === 'solo' ? 'startSolo' : 'startDuo'));
    this.aloneTimer?.remove();
    const readyCount = this.seats.filter(({ ready }) => ready).length;
    if (readyCount === 0 || readyCount === this.seats.length) return;
    this.aloneTimer = this.time.delayedCall(ALONE_SECONDS * 1000, () => this.promptText.setText(t('startAlone')));
  }

  // 按住一个键的时候，它的键帽陷下去并且亮起。动作键一直亮着：开始一局按的就是它
  update() {
    for (const { caps } of this.seatViews) {
      for (const { code, cap, isAct } of caps) {
        const isHeld = this.heldCodes.has(code);
        if (cap.getData('isHeld') === isHeld) continue;
        cap.setData('isHeld', isHeld).setY(SEAT_KEYS_Y + (isHeld ? PRESSED_KEY_DEPTH : 0));
        showChoice(cap, isAct || isHeld);
      }
    }
  }

  chooseMode(mode) {
    if (this.starting || mode === this.mode) return;
    this.mode = mode;
    this.seats = emptySeats(mode);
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
    this.showMode();
    happen(this, 'ready', { player: index, sign: this.seatViews[index].nameText });
  }
}
