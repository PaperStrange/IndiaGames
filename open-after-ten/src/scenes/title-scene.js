import * as Phaser from 'phaser';
import { addGameName, addGround, addNeighbourFigure, addText, SIZES } from '../art.js';
import { addLookControl, addMuteControl, addVolumeKeys, makeTouchTarget, onKeyPress } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { LOCALE_NAMES } from '../locales.js';
import { footlightPhaseAt, titleWindows, WALK_STEP_MILLISECONDS } from '../looks/street.js';
import { OFFERED_MODES } from '../modes.js';
import { breathGrowth, breathSeconds, createClock, prefersReducedMotion, PULSE } from '../motion.js';
import { startAudio } from '../sounds.js';
import { addMoths, partCentre } from '../street-life.js';
import { TUNING } from '../tuning.js';
import { createLedger } from '../week.js';

// 标题画面上站在柜台后面的两个人，在开始提示的左右两边：一个人的光是满的，另一个人的光快要熄灭
const NEIGHBOURS = {
  y: 456,
  calm: { x: 190, person: 'baker', part: 'hand', way: 'sealed', litCount: TUNING.light.blocks },
  worried: { x: 1080, person: 'reader', part: 'ear', way: 'wild', litCount: 2 },
};
const MOTH_COUNT = 4;
const BLINK_MILLISECONDS = 250;
// 名称在窗户与说明之间，说明在墙的上边缘的上面
const NAME_Y = 168;
const TAGLINE_Y = 268;

// 标题画面。一次按下就开始
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.clock = createClock(this);

    this.reducedMotion = prefersReducedMotion();
    this.showGround = addGround(this, 'title');
    this.showMoths = addMoths(this, MOTH_COUNT);
    this.refreshGround();
    this.addNeighbours();
    addGameName(this, width / 2, NAME_Y, 104, 'title');
    // 解释游戏或者说出主题的文字都写在这个条件里：session build 的玩家自己说出他们看到了什么。
    // tagline 说出的每一条规则在一局里再说一次，tests/game.mjs 的 TAGLINE_RULES 写出在哪里
    if (!__SESSION_BUILD__) addText(this, width / 2, TAGLINE_Y, t('tagline'), 32).setOrigin(0.5);
    const addSmallText = (x, y, content) => addText(this, x, y, content, SIZES.smallestText, 'quiet').setOrigin(0.5).setAlign('center');
    addSmallText(width - 24, height - 24, `v${__GAME_VERSION__}`).setOrigin(1, 1);

    const startText = addText(this, width / 2, height * 0.63, t('start'), 36).setOrigin(0.5);
    addSmallText(width / 2, height * 0.81, t('controls'));
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) this.tweens.add({ targets: startText, ...PULSE });

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 24, languageLabel, SIZES.smallestText, 'gain').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.lookControl = addLookControl(this, 'title');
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
    this.clock.advance(delta);
    this.refreshGround();
    this.refreshPeople();
  }

  // 飞蛾都绕着光满的那个人的机器部分
  refreshPeople() {
    for (const { figure, gaze } of this.people) figure.setRest({ seconds: this.clock.seconds, gaze, isStill: this.reducedMotion });
    const [{ figure }] = this.people;
    this.showMoths(this.reducedMotion ? 0 : this.clock.seconds, Array.from({ length: MOTH_COUNT }, () => partCentre(figure)));
  }

  // 街道的窗户与前沿的灯一格一格地走，两个人的光在呼吸；玩家要求减少动态效果时，它们停着
  refreshGround() {
    const seconds = this.reducedMotion ? 0 : this.clock.seconds;
    const lights = [NEIGHBOURS.calm, NEIGHBOURS.worried].map(({ x, way, litCount }) => ({
      x,
      way,
      litShare: litCount / TUNING.light.blocks,
      isFaced: true,
      innerGrowth: breathGrowth(seconds, breathSeconds(litCount)),
    }));
    const walkedSteps = this.reducedMotion ? null : Math.floor((seconds * 1000) / WALK_STEP_MILLISECONDS);
    this.showGround({ seconds, windowInks: titleWindows(walkedSteps), lights, footlightPhase: footlightPhaseAt(seconds) });
  }

  // 快要熄灭的光与一夜里的一样闪烁；玩家要求减少动态效果时，亮边一直显示
  addNeighbours() {
    const { y, calm, worried } = NEIGHBOURS;
    const calmFigure = addNeighbourFigure(this, calm.x, y, calm).setLight({ ...calm, mood: 'waiting' });
    const figure = addNeighbourFigure(this, worried.x, y, worried);
    // 两个人都看着中间的开始提示
    this.people = [
      { figure: calmFigure, gaze: 'right' },
      { figure, gaze: 'left' },
    ];
    this.refreshPeople();
    let isBlinking = false;
    const show = () => figure.setLight({ ...worried, mood: 'worried', isBlinking });
    show();
    if (prefersReducedMotion()) return;
    this.time.addEvent({
      delay: BLINK_MILLISECONDS,
      loop: true,
      callback: () => {
        isBlinking = !isBlinking;
        show();
      },
    });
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
    this.registry.set('ledger', createLedger(TUNING, () => Phaser.Math.RND.frac()));
    this.registry.set('learned', new Set());
    happen(this, 'start', { data: { mode: OFFERED_MODES[0], inputs: [input] } });
  }
}
