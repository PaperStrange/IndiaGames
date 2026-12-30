import * as Phaser from 'phaser';
import { addGameName, addGround, addText, fitWidth, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, makeTouchTarget, onKeyPress } from '../controls.js';
import { happen } from '../feel.js';
import { DRAWN_TILT, drawHouse, drawWall, drawWorker, STILL_SECONDS } from '../figures.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { createLedger } from '../ledger.js';
import { LOCALE_NAMES } from '../locales.js';
import { OFFERED_MODES } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { startAudio } from '../sounds.js';
import { TUNING } from '../tuning.js';

const FOOT = { x: 640, y: 622 };
// 标题画面上的墙在左右两边的邻居之间慢慢摇动。STILL_LEAN 是玩家要求减少动态效果时的角度
const SWAY = { degrees: 9, seconds: 5 };
const STILL_LEAN = 7;
const WIDEST_LINE = 1180;

// 标题画面。一次按下就开始
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.elapsedSeconds = 0;
    this.reducedMotion = prefersReducedMotion();

    addGround(this, 'title');
    this.houses = [-1, 1].map(() => this.add.graphics(FOOT));
    this.wall = this.add.graphics(FOOT);
    drawWall(this.wall, { height: 'low', chips: { left: 3, right: 1 }, number: 2, isTobit: false });
    this.worker = this.add.graphics({ x: FOOT.x - 126, y: FOOT.y });
    this.drawSway();

    addGameName(this, width / 2 - 60, 84, 84, 'title');
    fitWidth(addText(this, width / 2, 196, t('goalWeek'), 34).setOrigin(0.5), 34, WIDEST_LINE);
    const startText = addText(this, width / 2, 262, t('start'), 40, 'gain').setOrigin(0.5);
    addText(this, width / 2, 324, t('controls'), SIZES.smallestText, 'quiet').setOrigin(0.5);
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!this.reducedMotion) this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    // 只有 session build 能够保存记录
    if (__SESSION_BUILD__) addText(this, width / 2 + 40, height - 24, t('saveLog'), SIZES.smallestText, 'quiet').setOrigin(0.5, 1);
    addText(this, width - 24, height - 24, `v${__GAME_VERSION__}`, SIZES.smallestText, 'quiet').setOrigin(1, 1);
    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 20, languageLabel, SIZES.smallestText, 'gain').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);

    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'SPACE', () => this.startRound('keys'));
    onKeyPress(this, 'ENTER', () => this.startRound('keys'));
    // currentlyOver 里有对象，表示这次点按的位置在语言控件或静音控件上，它只操作那个控件
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.startRound(pointer.wasTouch ? 'touch' : 'keys');
    });
    // gamepad 的按钮没有 DOM 事件，所以在这里调用 startAudio。浏览器不把按钮算作手势时，声音从下一次按键或点按开始
    this.input.gamepad.on('down', () => {
      startAudio();
      this.startRound('pad');
    });
  }

  update(time, delta) {
    if (this.reducedMotion) return;
    this.elapsedSeconds += delta / 1000;
    this.drawSway();
  }

  drawSway() {
    const lean = this.reducedMotion ? STILL_LEAN : SWAY.degrees * Math.sin((this.elapsedSeconds / SWAY.seconds) * 2 * Math.PI + 0.6);
    this.wall.setAngle(lean * DRAWN_TILT);
    const seconds = this.reducedMotion ? STILL_SECONDS : this.elapsedSeconds;
    drawWorker(this.worker, { side: -1, lunge: 0.4, swing: null, stride: 0, seconds });
    [-1, 1].forEach((side, index) => drawHouse(this.houses[index], { side, lean, fallLean: TUNING.wall.fallLean, isBroken: false, isDear: false, seconds }));
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart();
  }

  // input 是玩家按下开始时使用的输入方式，见 controls.js 的 CONTROL_LABELS
  startRound(input) {
    if (this.starting) return;
    this.starting = true;
    // 一场游玩从这里开始：账本与已经学会的教学在页面关闭之前一直保留
    this.registry.set('ledger', createLedger(TUNING));
    this.registry.set('learned', new Set());
    happen(this, 'start', { data: { mode: OFFERED_MODES[0], inputs: [input] } });
  }
}
