import * as Phaser from 'phaser';
import { addButton, addGameName, addGround, addPlayerMark, addText, showChoice, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, controlLabelKeys, makeTouchTarget, onKeyPress, sideOfPointer } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { DEFAULT_MODE, MODE_CONTROLS_KEYS, MODE_PLAYER_COUNTS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

const SEAT_MARK_GAP = 56;
// 标题画面上的玩家图形比 HUD 里的标记大
const SEAT_MARK_SCALE = 1.8;

// 标题画面。两个玩家都按下自己的动作键（或者点按自己那一侧）时，一局开始。
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.seats 是换语言之前的状态
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.mode = DEFAULT_MODE;
    this.seats = data.seats ?? this.createSeats();

    addGround(this, 'title');
    addGameName(this, width / 2, height * 0.2, 120, 'title');
    // 解释游戏或者说出主题的文字都写在这个条件里：session build 的玩家自己说出他们看到了什么。
    // 怎样才算赢写在一局进行的时候与结算画面上（modes.js 的 MODE_GOAL_KEYS）
    if (!__SESSION_BUILD__) addText(this, width / 2, height * 0.38, t('tagline'), 32).setOrigin(0.5);
    const addSmallText = (x, y, content) => addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
    addSmallText(width - 24, height - 24, `v${__GAME_VERSION__}`).setOrigin(1, 1);

    // 每个玩家的图形、动作键与操作说明在自己那一侧，共用的按键在下面一行
    const startText = addText(this, width / 2, height * 0.53, t('startDuo'), 32).setOrigin(0.5);
    const labelKeys = controlLabelKeys(this.seats.map(() => 'keys'));
    // seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    this.seatButtons = MODE_CONTROLS_KEYS[this.mode].map((controlsKey, index) => {
      const x = width * (0.25 + index * 0.5);
      const { ready } = this.seats[index];
      const button = addButton(this, x, height * 0.67, t('seatPress', { key: t(labelKeys[index].slap) }), 34).setOrigin(0.5);
      const mark = addPlayerMark(this, button.getLeftCenter().x - SEAT_MARK_GAP, button.y, index);
      mark.setScale(mark.scaleX * SEAT_MARK_SCALE);
      if (ready) button.setText(t('seatReady'));
      showChoice(button, ready);
      addSmallText(x, height * 0.81, t(controlsKey));
      return button;
    });
    addSmallText(width / 2, height * 0.925, t('controlsShared'));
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

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ seats: this.seats });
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
