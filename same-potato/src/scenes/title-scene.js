import * as Phaser from 'phaser';
import { addButton, addGround, addPlayerMark, addText, showChoice, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, makeTouchTarget, onKeyPress, onPadPress, PLAYER_KEY_LABELS, sideOfPointer } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { OFFERED_MODES } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

const SEAT_MARK_GAP = 36;

// 标题画面。两个人都按下自己的键（或者点按自己那一侧），一局才开始。
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.seats 是换语言之前每个玩家的准备情况。
  // seats[index] 的 ready 是玩家 index 有没有按下开始，input 是他按下时使用的输入方式：'keys'（键盘或鼠标）、'touch' 或 'pad'
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    [this.mode] = OFFERED_MODES;
    this.seats = data.seats ?? PLAYER_KEY_LABELS.map(() => ({ ready: false, input: 'keys' }));

    addGround(this, 'title');
    addText(this, width / 2, height * 0.2, t('title'), 116, 'title').setOrigin(0.5);
    // 解释游戏或者说出主题的文字都写在这个条件里：session build 的玩家自己说出他们看到了什么
    if (!__SESSION_BUILD__) addText(this, width / 2, height * 0.455, t('tagline'), 32).setOrigin(0.5);
    addText(this, width / 2, height * 0.36, t('roundName'), 38).setOrigin(0.5);
    const addSmallText = (x, y, content) => addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
    addSmallText(width - 24, height - 24, `v${__GAME_VERSION__}`).setOrigin(1, 1);

    // 每个玩家的标记、键与操作说明在自己那一侧，共用的按键在下面一行
    const startText = addText(this, width / 2, height * 0.56, t('startDuo'), 32).setOrigin(0.5);
    // seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    this.seatButtons = [t('controlsPlayerOne'), t('controlsPlayerTwo')].map((controls, index) => {
      const x = width * (0.25 + index * 0.5);
      const button = addButton(this, x, height * 0.68, this.seatText(index), 34).setOrigin(0.5);
      showChoice(button, this.seats[index].ready);
      addPlayerMark(this, button.getLeftCenter().x - SEAT_MARK_GAP, button.y, index);
      addSmallText(x, height * 0.81, controls);
      return button;
    });
    addSmallText(width / 2, height * 0.92, t('controlsShared'));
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
    this.pressPad = onPadPress(this, (index) => {
      startAudio();
      this.pressStart(index, 'pad');
    });
  }

  seatText(index) {
    return this.seats[index].ready ? t('seatReady') : t('seatPress', { key: t(PLAYER_KEY_LABELS[index]) });
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ seats: this.seats });
  }

  // 玩家 index 按下了开始。两个玩家都按下的那一刻，一局开始
  pressStart(index, input) {
    if (this.starting) return;
    if (this.seats[index].ready) return;
    this.seats[index] = { ready: true, input };
    if (this.seats.every(({ ready }) => ready)) {
      this.startRound();
      return;
    }
    this.seatButtons[index].setText(this.seatText(index));
    happen(this, 'ready', { player: index, buttons: this.seatButtons, chosen: String(index) });
  }

  startRound() {
    if (this.starting) return;
    this.starting = true;
    happen(this, 'start', { data: { mode: this.mode, inputs: this.seats.map(({ input }) => input) } });
  }
}
