import * as Phaser from 'phaser';
import { addGround, addText, bodyTexture, FRUIT_SIZE, fruitTexture, KNIFE_LOOKS, partTexture, SIZES, wantTexture } from '../art.js';
import { addMuteControl, addVolumeKeys, CONTROL_LABELS, CONTROL_POSITIONS, makeTouchTarget, onKeyPress } from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { NAMED_NEIGHBOURS, pickStranger } from '../neighbours.js';
import {
  advanceRound,
  canCut,
  createRoundState,
  facedNeighbour,
  isGlowUnderKnife,
  litBlocks,
  pressKnife,
  roundEndReason,
  roundResult,
  secondsToPass,
} from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 画在邻居前面的东西：案板与果子，然后是刀，最后是刀上面的标记
const BOARD_DEPTH = 3;
const KNIFE_DEPTH = 5;
const MARK_DEPTH = 6;

const NEIGHBOUR_Y = 396;
const BOARD_Y = 556;
const KNIFE_Y = 436;
// 邻居的身体在位置中心的左边，机器部分与要买的果子在右边，刀不遮住它们
const BODY_X = -70;
const PART_X = 74;
const WANT_X = 150;

// 光每秒走过的距离，与它在果子外面的高度
const GLOW_SPEED = 190;
const GLOW_HEIGHT_OUTSIDE = 24;
const SLICE_GAP = 18;

// 光快要熄灭的时候闪烁：还亮着这么多块，每秒两次
const BLINK_BLOCKS = 2;
const BLINK_SECONDS = 0.5;

// 柜台的一夜。规则在 rules.js 里，这里读取输入，画出 this.state，并用 happen 说明发生了什么
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 modes.js 里的 id，inputs[0] 是玩家按下开始时使用的输入方式，见 controls.js 的 CONTROL_LABELS
  create(data) {
    const { width } = TUNING.view;
    this.mode = data.mode;
    this.inputs = data.inputs;
    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建
    this.state = createRoundState(TUNING);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    addVolumeKeys(this);
    addText(this, width / 2, 66, t(MODE_GOAL_KEYS[this.mode]), SIZES.smallestText).setOrigin(0.5, 0);

    // neighbourFigures[seat] 是站在这个位置的邻居的图形，没有人的时候是 null
    this.neighbourFigures = this.state.seats.map(() => null);
    this.createBoard();
    this.sparks = addSparks(this).setDepth(MARK_DEPTH);
    this.refusalMark = this.add.image(0, 0, 'refused').setDepth(MARK_DEPTH).setVisible(false);

    this.createHud(width);
    this.lessons = addLessons(this, CONTROL_LABELS[this.inputs[0]]);
    this.createInput();
    this.refresh();
  }

  createBoard() {
    const x = this.seatX(this.state.place);
    // 一件果子最多分成 cuts + 1 条，每一条是同一个 texture 的一部分
    const sliceCount = Math.max(...Object.values(TUNING.ways).map(({ cuts }) => cuts)) + 1;
    this.slices = Array.from({ length: sliceCount }, () => this.add.image(x, BOARD_Y, fruitTexture('wild')).setDepth(BOARD_DEPTH).setVisible(false));
    this.glow = this.add.image(x, BOARD_Y, 'glow').setDepth(BOARD_DEPTH + 1).setVisible(false);
    this.knife = this.add.image(x, KNIFE_Y, KNIFE_LOOKS.normal).setDepth(KNIFE_DEPTH).setData('homeY', KNIFE_Y);
  }

  createHud(width) {
    this.timeText = addText(this, width / 2, 12, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.coinsText = addText(this, 24, 12, '', 36).setDepth(HUD_DEPTH);
    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  // 刀在按下的那一刻落下，所以手指与鼠标使用 pointerdown
  createInput() {
    onKeyPress(this, 'SPACE', () => this.cut());
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.cut();
    });
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）
    this.input.gamepad.on('down', (pad, button) => {
      if (button.index === 0) this.cut();
    });
  }

  seatX(seat) {
    return TUNING.seats.x[seat];
  }

  update(time, delta) {
    if (this.state.finished) return;
    this.apply(advanceRound(this.state, delta / 1000, TUNING, (arrivedCount) => this.nextPerson(arrivedCount)));
    this.refresh();
    const reason = roundEndReason(this.state);
    if (reason !== null) this.finish(reason);
  }

  // 第一个邻居是 Wenna，后面的人随机出现
  nextPerson(arrivedCount) {
    return arrivedCount === 0 ? NAMED_NEIGHBOURS.baker : pickStranger(() => Phaser.Math.RND.frac());
  }

  cut() {
    if (this.state.finished) return;
    this.apply(pressKnife(this.state, TUNING));
    this.refresh();
  }

  // 换成规则函数返回的 round，并让每一件发生的事有声音与画面
  apply({ round, happenings }) {
    this.state = round;
    for (const happening of happenings) this.show(happening);
  }

  show({ id, seat, neighbour, way, cutNumber, coins }) {
    const x = this.seatX(seat);
    if (id === 'arrive') {
      this.neighbourFigures[seat] = this.addNeighbour(x, neighbour);
      happen(this, 'arrive', { neighbour: this.neighbourFigures[seat] });
    } else if (id === 'cut') {
      happen(this, 'cut', { x, y: BOARD_Y, way, cutNumber, knife: this.knife });
    } else if (id === 'dull') {
      happen(this, 'dull', { knife: this.knife });
    } else if (id === 'refused') {
      happen(this, 'refused', { x, y: this.knife.y, mark: this.refusalMark });
    } else if (id === 'sale') {
      this.lessons.learn('cut');
      const figure = this.takeFigure(seat);
      this.showPart(figure, neighbour, TUNING.light.blocks);
      happen(this, 'sale', { words: `+${coins}`, figure, neighbour: figure });
    } else if (id === 'lightOut') {
      const figure = this.takeFigure(seat);
      this.showPart(figure, neighbour, 0);
      happen(this, 'lightOut', { words: String(coins), figure, neighbour: figure });
    }
  }

  // 离开的邻居的图形由 effect 移走，这个位置空出来
  takeFigure(seat) {
    const figure = this.neighbourFigures[seat];
    this.neighbourFigures[seat] = null;
    return figure;
  }

  addNeighbour(x, neighbour) {
    const body = this.add.image(BODY_X, 80, bodyTexture(neighbour.person)).setOrigin(0.5, 1);
    const part = this.add.image(PART_X, 10, partTexture(neighbour.part, neighbour.way, TUNING.light.blocks));
    const want = this.add.image(WANT_X, -52, wantTexture(neighbour.way));
    return this.add.container(x, NEIGHBOUR_Y, [body, part, want]).setData('part', part);
  }

  showPart(figure, { part, way }, litCount) {
    figure.getData('part').setTexture(partTexture(part, way, litCount)).setAlpha(1);
  }

  refresh() {
    const { state } = this;
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    this.coinsText.setText(t('coins', { coins: state.coins }));
    state.seats.forEach((neighbour, seat) => {
      if (neighbour === null) return;
      const figure = this.neighbourFigures[seat];
      const litCount = litBlocks(neighbour, TUNING);
      this.showPart(figure, neighbour, litCount);
      const isDim = litCount <= BLINK_BLOCKS && !this.reducedMotion && state.elapsedSeconds % BLINK_SECONDS > BLINK_SECONDS / 2;
      figure.getData('part').setAlpha(isDim ? 0.45 : 1);
    });
    this.refreshBoard();
    const { servedWays, lostCount, secondsLeft } = state;
    this.updateGround({ servedWays, lostCount, secondsLeft, reducedMotion: this.reducedMotion });
  }

  // 果子的下一刀总在刀的正下方。切下的几条在左边，每条之间有一个空隙
  refreshBoard() {
    const { state } = this;
    const x = this.seatX(state.place);
    const neighbour = facedNeighbour(state);
    const isResting = state.stuckSecondsLeft > 0 || state.restSecondsLeft > 0;
    const usualLook = isResting ? KNIFE_LOOKS.cooling : KNIFE_LOOKS.normal;
    this.knife.setTexture(this.reducedMotion && isResting ? KNIFE_LOOKS.dash : usualLook);
    this.glow.setVisible(neighbour !== null);
    if (neighbour === null) {
      for (const slice of this.slices) slice.setVisible(false);
      return;
    }

    const { width, height } = FRUIT_SIZE;
    const { cuts, cutsLeft, way } = neighbour;
    const cutsDone = cuts - cutsLeft;
    const sliceWidth = width / (cuts + 1);
    // 下一刀离果子中心的距离，左边是负数
    const nextCutOffset = (cutsDone + 1) * sliceWidth - width / 2;
    this.slices.forEach((slice, index) => {
      slice.setVisible(index <= cuts);
      if (index > cuts) return;
      const gap = SLICE_GAP * Math.max(0, cutsDone - index);
      slice.setTexture(fruitTexture(way)).setCrop(index * sliceWidth, 0, sliceWidth, height).setX(x - nextCutOffset - gap);
    });

    // 光从右边走向刀，经过刀下面之后很快消失，下一道光再从右边出现
    const { passSeconds, cleanSeconds } = TUNING.knife;
    const toPass = secondsToPass(state, TUNING);
    const distance = (toPass >= -cleanSeconds ? toPass : toPass + passSeconds) * GLOW_SPEED;
    const fromCentre = (nextCutOffset + distance) / (width / 2);
    const heightInside = Math.abs(fromCentre) < 1 ? height * Math.sqrt(1 - fromCentre * fromCentre) : 0;
    const isUnderKnife = isGlowUnderKnife(state, TUNING);
    this.glow
      .setPosition(x + distance, BOARD_Y)
      .setDisplaySize(isUnderKnife ? 22 : 10, Math.max(GLOW_HEIGHT_OUTSIDE, heightInside) + (isUnderKnife ? 20 : 0))
      .setAlpha(canCut(state) || isUnderKnife ? 1 : 0.6);
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause');
  }

  // reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    happen(this, 'over', { data: { ...roundResult(this.state, reason), mode: this.mode, inputs: this.inputs } });
  }
}
