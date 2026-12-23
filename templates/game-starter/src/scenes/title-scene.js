import * as Phaser from 'phaser';
import { addButton, addGameName, addGround, addPlayerMark, addText, plateWithGround, showChoice, SIZES } from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  controlLabelKeys,
  createControlRow,
  listenToPads,
  makeTouchTarget,
  onKeyPress,
  sideOfPointer,
} from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { MODE_LABEL_KEYS, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { startAudio } from '../sounds.js';
import { bySize, currentTextSize, switchTextSize } from '../text-size.js';
import { TUNING } from '../tuning.js';

// 两种版面（见 src/text-size.js）：每一行文字的中心占画面高度的比例，与它的字号（world 像素）。
// large 省略 details，也就是每个玩家的操作说明；一局里的教学告诉每个玩家他自己的按键。
// seats 是两个玩家时每个玩家要按的键，isShort 为 true 时只写键的名称
const LAYOUTS = {
  usual: {
    name: { y: 0.12, size: 104 },
    tagline: { y: 0.28, size: 32 },
    modes: { y: 0.385, size: 32, spacing: 320 },
    soloStart: { y: 0.57, size: 36 },
    duoStart: { y: 0.49, size: 32 },
    seats: { y: 0.6, size: 34, isShort: false },
    details: { soloY: 0.75, duoY: 0.73, sharedY: 0.838, size: SIZES.smallestText.usual },
  },
  large: {
    name: { y: 0.16, size: 150 },
    tagline: { y: 0.367, size: 56 },
    modes: { y: 0.51, size: 44, spacing: 400 },
    soloStart: { y: 0.71, size: 60 },
    duoStart: { y: 0.645, size: 56 },
    seats: { y: 0.795, size: 60, isShort: true },
    details: null,
  },
};

const TEXT_SIZE_NAME_KEYS = { usual: 'textSizeUsual', large: 'textSizeLarge' };

// 按钮按 OFFERED_MODES 的顺序排列，第 n 个按钮也可以用数字键 n 选择
const MODE_KEYS = ['ONE', 'TWO'];

// 浏览器允许这个页面进入全屏。别的页面用 frame 嵌入游戏而没有允许全屏时，以及 iPhone 上，返回 false
const canFillScreen = () => (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) === true;

// 标题画面。一个玩家时，一次按下就开始；两个玩家时，两个人都按下自己的动作键（或者点按自己那一侧）才开始。
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data.mode 与 data.seats 是换语言或换文字尺寸之前的状态；第一次进入标题画面时用 OFFERED_MODES 的第一个
  create(data) {
    const { width, height } = TUNING.view;
    const layout = bySize(LAYOUTS);
    // 一局开始了，或者这个画面正在用新的语言或文字尺寸重新打开；之后的按键不再起作用，所以同一帧里两个人的按键只换一次画面
    this.leaving = false;
    this.mode = data.mode ?? OFFERED_MODES[0];
    this.seats = data.seats ?? this.createSeats();

    // 名称与文字的后面是 demo scene 里 bot 玩的一局。玩家要求减少动态效果时，后面是 look 的标题背景；
    // session build 也是，它的玩家自己说出他们看到了什么，所以在一局开始之前看不到游戏
    this.hasDemo = !__SESSION_BUILD__ && !prefersReducedMotion();
    if (this.hasDemo) {
      this.scene.launch('demo');
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scene.stop('demo'));
    } else addGround(this, 'title');
    // 演示里的图形从文字的下面经过，所以每段文字都有底板
    const plateOverDemo = (text) => (this.hasDemo ? plateWithGround(text) : text);
    const addLine = (x, y, content, size, role) =>
      plateOverDemo(addText(this, x, y, content, size, role).setOrigin(0.5).setAlign('center'));

    const { name, tagline, modes, soloStart, duoStart, seats, details } = layout;
    plateOverDemo(addGameName(this, width / 2, height * name.y, name.size, 'title'));
    // 解释游戏或者说出主题的文字都写在这个条件里：session build 的玩家自己说出他们看到了什么
    if (!__SESSION_BUILD__) addLine(width / 2, height * tagline.y, t('tagline'), tagline.size);
    addLine(width - 24, height - 24, `v${__GAME_VERSION__}`, bySize(SIZES.smallestText), 'quiet').setOrigin(1, 1);

    // startParts[playerCount] 是选中的 mode 有 playerCount 个玩家时显示的对象。
    // 两个玩家时，每个玩家的标记、动作键与操作说明在自己那一侧，共用的按键在下面一行
    const soloStartText = addLine(width / 2, height * soloStart.y, t('start'), soloStart.size);
    const duoStartText = addLine(width / 2, height * duoStart.y, t('startDuo'), duoStart.size);
    this.seatPressTexts = controlLabelKeys(['keys', 'keys']).map(({ dash }) => (seats.isShort ? t(dash) : t('seatPress', { key: t(dash) })));
    const seatParts = this.seatPressTexts.map((words, index) => {
      const button = addButton(this, width * (0.25 + index * 0.5), height * seats.y, words, seats.size).setOrigin(0.5);
      const mark = addPlayerMark(this, button.getLeftCenter().x - seats.size, button.y, index, seats.size);
      return { button, mark };
    });
    // seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    this.seatButtons = seatParts.map(({ button }) => button);
    this.startParts = { 1: [soloStartText], 2: [duoStartText, ...seatParts.flatMap(({ button, mark }) => [button, mark])] };
    if (details !== null) {
      const addDetail = (x, y, textKey) => addLine(x, height * y, t(textKey), details.size, 'quiet');
      this.startParts[1].push(addDetail(width / 2, details.soloY, 'controls'));
      this.startParts[2].push(
        addDetail(width * 0.25, details.duoY, 'controlsPlayerOne'),
        addDetail(width * 0.75, details.duoY, 'controlsPlayerTwo'),
        addDetail(width / 2, details.sharedY, 'controlsShared'),
      );
    }
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) {
      this.tweens.add({ targets: [soloStartText, duoStartText], alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    // 只提供一种 mode 时没有选择按钮，1 键与 2 键也不起作用
    this.modeButtons = {};
    if (OFFERED_MODES.length > 1) {
      OFFERED_MODES.forEach((mode, position) => {
        const x = width / 2 + (position - (OFFERED_MODES.length - 1) / 2) * modes.spacing;
        const button = addButton(this, x, height * modes.y, t(MODE_LABEL_KEYS[mode]), modes.size).setOrigin(0.5);
        showChoice(button, mode === this.mode);
        makeTouchTarget(button).on('pointerup', () => this.chooseMode(mode));
        this.modeButtons[mode] = button;
        onKeyPress(this, MODE_KEYS[position], () => this.chooseMode(mode));
      });
    }
    this.showStartParts();

    const addControl = createControlRow(this);
    this.languageText = addControl(t('language', { name: LOCALE_NAMES[currentLocale()] }), () => this.changeLanguage());
    this.textSizeText = addControl(t('textSize', { name: t(TEXT_SIZE_NAME_KEYS[currentTextSize()]) }), () => this.changeTextSize());
    if (canFillScreen()) {
      this.fullScreenText = addControl(t('fullScreen'), () => this.scale.toggleFullscreen());
      onKeyPress(this, 'F', () => this.scale.toggleFullscreen());
    }
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'B', () => this.changeTextSize());
    onKeyPress(this, 'SPACE', () => this.pressStart(0, 'keys'));
    onKeyPress(this, 'ENTER', () => this.pressStart(1, 'keys'));
    // currentlyOver 里有对象，表示这次点按的位置在一个控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.pressStart(sideOfPointer(pointer), pointer.wasTouch ? 'touch' : 'keys');
    });
    // gamepad 的按钮没有 DOM 事件，所以在这里调用 startAudio。浏览器不把按钮算作手势时，声音从下一次按键或点按开始。
    // 0 号 gamepad 属于玩家 1，1 号属于玩家 2
    listenToPads(this, {
      ready: (pad) => {
        startAudio();
        this.pressStart(pad, 'pad');
      },
    });

    this.readyTimer = null;
    if (this.seats.some(({ ready }) => ready)) this.waitForOthers();
  }

  // seats[index] 是玩家 index 的准备情况：ready 是他有没有按下开始，input 是他按下时使用的输入方式，见 controls.js 的 controlLabelKeys
  createSeats() {
    return Array.from({ length: MODE_PLAYER_COUNTS[this.mode] }, () => ({ ready: false, input: 'keys' }));
  }

  // 还没有人碰过这个画面：mode 是默认的，没有玩家准备好
  isUntouched() {
    return this.mode === OFFERED_MODES[0] && this.seats.every(({ ready }) => !ready);
  }

  chooseMode(mode) {
    if (this.leaving) return;
    this.mode = mode;
    this.clearSeats();
    happen(this, 'choose', { buttons: this.modeButtons, chosen: mode });
  }

  // 没有一个玩家准备好
  clearSeats() {
    this.readyTimer?.remove();
    this.seats = this.createSeats();
    this.showStartParts();
  }

  // 一个玩家已经准备好，另一个 readySeconds 秒之内没有按下时，这个玩家重新按：走开的人不会替下一个人按下开始
  waitForOthers() {
    this.readyTimer?.remove();
    this.readyTimer = this.time.delayedCall(TUNING.input.readySeconds * 1000, () => this.clearSeats());
  }

  // 显示选中的 mode 的操作说明，两个玩家时也显示每个玩家的准备情况
  showStartParts() {
    for (const [playerCount, parts] of Object.entries(this.startParts)) {
      for (const part of parts) part.setVisible(Number(playerCount) === this.seats.length);
    }
    if (this.seats.length === 1) return;
    this.seatButtons.forEach((button, index) => {
      const { ready } = this.seats[index];
      button.setText(ready ? t('seatReady') : this.seatPressTexts[index]);
      showChoice(button, ready);
    });
  }

  async changeLanguage() {
    if (this.leaving) return;
    this.leaving = true;
    await switchToNextLocale();
    this.scene.restart({ mode: this.mode, seats: this.seats });
  }

  changeTextSize() {
    if (this.leaving) return;
    this.leaving = true;
    switchTextSize();
    this.scene.restart({ mode: this.mode, seats: this.seats });
  }

  // 玩家 index 按下了开始。一个玩家时，每一种按法都属于这个玩家；全部玩家都按下的那一刻，一局开始
  pressStart(index, input) {
    if (this.leaving) return;
    const seatIndex = this.seats.length === 1 ? 0 : index;
    const seat = this.seats[seatIndex];
    if (seat === undefined || seat.ready) return;
    this.seats[seatIndex] = { ready: true, input };
    if (this.seats.every(({ ready }) => ready)) {
      this.startRound();
      return;
    }
    this.seatButtons[seatIndex].setText(t('seatReady'));
    this.waitForOthers();
    happen(this, 'ready', { player: seatIndex, buttons: this.seatButtons, chosen: String(seatIndex) });
  }

  startRound() {
    this.leaving = true;
    happen(this, 'start', { data: { mode: this.mode, inputs: this.seats.map(({ input }) => input) } });
  }
}
