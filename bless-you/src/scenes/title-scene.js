import * as Phaser from 'phaser';
import { addButton, addGameName, addGround, addPlayerMark, addText, showChoice, SIZES } from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  controlLabelKeys,
  makeTouchTarget,
  onKeyPress,
  readDirectionKeys,
  readStick,
  sideOfPointer,
  trackHeldCodes,
} from '../controls.js';
import { happen } from '../feel.js';
import { createFigure } from '../figure.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { MODE_LABEL_KEYS, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, createRoundState } from '../rules.js';
import { startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

// 按钮按 OFFERED_MODES 的顺序排列，第 n 个按钮也可以用数字键 n 选择
const MODE_KEYS = ['ONE', 'TWO'];
const MODE_BUTTON_SPACING = 320;
const SEAT_MARK_GAP = 36;

// 标题与开始提示之间的一条横线，两个图形在上面走动。时间没有尽头，germ 不增加
const STROLL_TUNING = {
  ...TUNING,
  roundSeconds: Infinity,
  field: { left: 100, top: 358, width: 1080, height: 0 },
  germs: { ...TUNING.germs, growSeconds: Infinity },
};

// 标题画面。每个玩家的方向键马上让自己的图形走动；两个人都按下自己的动作键（或者点按自己那一侧）之后，一局开始。
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.mode 与 data.seats 是换语言之前的状态；第一次进入标题画面时用 OFFERED_MODES 的第一个
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.mode = data.mode ?? OFFERED_MODES[0];
    this.seats = data.seats ?? this.createSeats();

    addGround(this, 'title');
    addGameName(this, width / 2, height * 0.17, 120, 'title');
    // 解释游戏或者说出主题的文字都写在这个条件里：session build 的玩家自己说出他们看到了什么
    if (!__SESSION_BUILD__) addText(this, width / 2, height * 0.335, t('tagline'), 32).setOrigin(0.5);
    const addSmallText = (x, y, content) => addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
    addSmallText(width - 24, height - 24, `v${__GAME_VERSION__}`).setOrigin(1, 1);

    // 每个玩家的标记、动作键与操作说明在自己那一侧，共用的按键在下面一行
    const startText = addText(this, width / 2, height * 0.598, t('startDuo'), 32).setOrigin(0.5);
    const labelKeys = controlLabelKeys(['keys', 'keys']);
    // seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    this.seatButtons = [t('controlsPlayerOne'), t('controlsPlayerTwo')].map((controls, index) => {
      const x = width * (0.25 + index * 0.5);
      const button = addButton(this, x, height * 0.695, t('seatPress', { key: t(labelKeys[index].sneeze) }), 34).setOrigin(0.5);
      addPlayerMark(this, button.getLeftCenter().x - SEAT_MARK_GAP, button.y, index);
      addSmallText(x, height * 0.82, controls);
      return button;
    });
    addSmallText(width / 2, height * 0.925, t('controlsShared'));
    this.reducedMotion = prefersReducedMotion();
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    // stroll 的形状与一局相同，见 rules.js 的 createRoundState，这里只用到走动
    this.stroll = createRoundState(this.mode, STROLL_TUNING);
    this.figures = this.stroll.players.map((player, index) => createFigure(this, index));
    this.heldCodes = trackHeldCodes(this);

    // 只提供一种 mode 时没有选择按钮，1 键与 2 键也不起作用
    this.modeButtons = {};
    if (OFFERED_MODES.length > 1) {
      OFFERED_MODES.forEach((mode, position) => {
        const x = width / 2 + (position - (OFFERED_MODES.length - 1) / 2) * MODE_BUTTON_SPACING;
        const button = addButton(this, x, height * 0.485, t(MODE_LABEL_KEYS[mode]), 32).setOrigin(0.5);
        showChoice(button, mode === this.mode);
        makeTouchTarget(button).on('pointerup', () => this.chooseMode(mode));
        this.modeButtons[mode] = button;
        onKeyPress(this, MODE_KEYS[position], () => this.chooseMode(mode));
      });
    }
    this.showSeats();

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 24, languageLabel, SIZES.smallestText, 'gain').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'SPACE', () => this.pressStart(0, 'keys'));
    onKeyPress(this, 'ENTER', () => this.pressStart(1, 'keys'));
    // currentlyOver 里有对象，表示这次点按的位置在语言控件或静音控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.pressStart(sideOfPointer(pointer), pointer.wasTouch ? 'touch' : 'keys');
    });
    // gamepad 的按钮没有 DOM 事件，所以在这里调用 startAudio。浏览器不把按钮算作手势时，声音从下一次按键或点按开始。
    // 0 号 gamepad 属于玩家 1，1 号属于玩家 2
    this.input.gamepad.on('down', (pad) => {
      startAudio();
      this.pressStart(pad.index, 'pad');
    });
  }

  // seats[index] 是玩家 index 的准备情况：ready 是他有没有按下开始，input 是他按下时使用的输入方式，见 controls.js 的 controlLabelKeys
  createSeats() {
    return Array.from({ length: MODE_PLAYER_COUNTS[this.mode] }, () => ({ ready: false, input: 'keys' }));
  }

  chooseMode(mode) {
    if (this.starting) return;
    this.mode = mode;
    this.seats = this.createSeats();
    this.showSeats();
    happen(this, 'choose', { buttons: this.modeButtons, chosen: mode });
  }

  // 显示每个玩家的准备情况
  showSeats() {
    const labelKeys = controlLabelKeys(this.seats.map(() => 'keys'));
    this.seatButtons.forEach((button, index) => {
      const { ready } = this.seats[index];
      button.setText(ready ? t('seatReady') : t('seatPress', { key: t(labelKeys[index].sneeze) }));
      showChoice(button, ready);
    });
  }

  update(time, delta) {
    const inputs = this.figures.map((figure, index) => {
      const { x, y } = readDirectionKeys(this.heldCodes, index).add(readStick(this, index));
      return { x, y, held: false, pressed: false, released: false, interrupted: false };
    });
    this.stroll = advanceRound(this.stroll, inputs, delta / 1000, STROLL_TUNING).round;
    for (const figure of this.figures) figure.show(this.stroll, this.reducedMotion);
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ mode: this.mode, seats: this.seats });
  }

  // 玩家 index 按下了开始。全部玩家都按下的那一刻，一局开始
  pressStart(index, input) {
    if (this.starting) return;
    const seat = this.seats[index];
    if (seat === undefined || seat.ready) return;
    this.seats[index] = { ready: true, input };
    if (this.seats.every(({ ready }) => ready)) {
      this.startRound();
      return;
    }
    this.seatButtons[index].setText(t('seatReady'));
    happen(this, 'ready', { player: index, buttons: this.seatButtons, chosen: String(index) });
  }

  startRound() {
    if (this.starting) return;
    this.starting = true;
    happen(this, 'start', { data: { mode: this.mode, inputs: this.seats.map(({ input }) => input) } });
  }
}
