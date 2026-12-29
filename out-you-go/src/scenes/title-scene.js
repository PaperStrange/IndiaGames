import * as Phaser from 'phaser';
import {
  addBorder,
  addButton,
  addGameName,
  addGround,
  addPlayerMark,
  addSeams,
  addText,
  HAS_BORDER,
  LONG_THREAD,
  PALETTE,
  PLAYER_LOOKS,
  showChoice,
  SIZES,
} from '../art.js';
import { addMuteControl, addVolumeKeys, controlLabelKeys, makeTouchTarget, onKeyPress, sideOfPointer, VOLUME_AREA } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { DEFAULT_MODE, MODE_CONTROLS_KEYS, MODE_LABEL_KEYS, MODE_PLAYER_COUNTS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

const SEAT_MARK_GAP = 36;
// 有边框的 look 让两个人站在按钮两边，玩家 2 身上的线连到游戏名称的最后一个字
const FIGURE_X = [105, 1175];
const BUTTON_INSET = 70;
const THREAD_HEAD_OFFSET_Y = 40;

// 标题画面。两个人都按下自己的动作键（或者点按自己那一侧）才开始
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
    const name = addGameName(this, width / 2, height * 0.2, 120, 'title');
    // 解释游戏或者说出主题的文字都写在这个条件里：session build 的玩家自己说出他们看到了什么。
    // tagline 说出的每一条规则由目标或一项教学再说一次，tests/game.mjs 的 TAGLINE_RULES 写出是哪一项
    if (!__SESSION_BUILD__) addText(this, width / 2, height * 0.358, t('tagline'), 32).setOrigin(0.5);
    // 怎样才算赢，每一个 build 的标题画面都有它；完整的一句是 modes.js 的 MODE_GOAL_KEYS
    addText(this, width / 2, height * 0.435, t('goalShort'), 32).setOrigin(0.5);
    const addSmallText = (x, y, content) => addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
    addSmallText(width - 24, height - 24, `v${__GAME_VERSION__}`).setOrigin(1, 1);
    addSmallText(width / 2, height * 0.511, t(MODE_LABEL_KEYS[this.mode]));

    // 每个玩家的标记、动作键与操作说明在自己那一侧，共用的按键在下面一行
    const startText = addText(this, width / 2, height * 0.588, t('startDuo'), 32).setOrigin(0.5);
    const labelKeys = controlLabelKeys(this.seats.map(() => 'keys'));
    // seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    this.seatButtons = MODE_CONTROLS_KEYS[this.mode].map((controlsKey, index) => {
      // 有边框的 look 里两个人的图形就是标记，按钮向中间让开
      const x = width * (0.25 + index * 0.5) + (HAS_BORDER ? BUTTON_INSET * (1 - 2 * index) : 0);
      const button = addButton(this, x, height * 0.695, t('seatPress', { key: t(labelKeys[index].hold) }), 34).setOrigin(0.5);
      if (!HAS_BORDER) addPlayerMark(this, button.getLeftCenter().x - SEAT_MARK_GAP, button.y, index);
      addSmallText(width * (0.25 + index * 0.5), height * 0.82, t(controlsKey));
      if (this.seats[index].ready) button.setText(t('seatReady'));
      showChoice(button, this.seats[index].ready);
      return button;
    });
    addSmallText(width / 2, height * 0.925, t('controlsShared'));
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 24, languageLabel, SIZES.smallestText, 'gain').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);
    if (HAS_BORDER) {
      const [, blue] = FIGURE_X.map((x, index) => this.add.image(x, this.seatButtons[index].y, PLAYER_LOOKS[index].normal));
      const end = { x: name.getRightCenter().x - name.padding.right, y: name.y + name.height / 4 };
      const points = [new Phaser.Math.Vector2(blue.x, blue.y - THREAD_HEAD_OFFSET_Y), new Phaser.Math.Vector2(blue.x, name.y), new Phaser.Math.Vector2(end.x, end.y)];
      new Phaser.Curves.QuadraticBezier(...points).draw(this.add.graphics().lineStyle(LONG_THREAD.width, PALETTE.wall), 48);
    }
    addBorder(this, [VOLUME_AREA]);
    addVolumeKeys(this);
    addSeams(this, { name });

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

  // 玩家 index 按下了开始。两个玩家都按下的那一刻，一局开始
  pressStart(index, input) {
    if (this.starting) return;
    const seat = this.seats[index];
    if (seat === undefined || seat.ready) return;
    this.seats[index] = { ready: true, input };
    if (this.seats.every(({ ready }) => ready)) {
      this.starting = true;
      happen(this, 'start', { data: { mode: this.mode, inputs: this.seats.map((ready) => ready.input) } });
      return;
    }
    this.seatButtons[index].setText(t('seatReady'));
    happen(this, 'ready', { player: index, buttons: this.seatButtons, chosen: String(index) });
  }
}
