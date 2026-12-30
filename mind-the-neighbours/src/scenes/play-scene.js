import * as Phaser from 'phaser';
import { addGround, addText, fitWidth, PALETTE, setTextRole, SIZES } from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_LABELS,
  CONTROL_POSITIONS,
  followPadSides,
  makeTouchTarget,
  onKeyPress,
  onPadPress,
  onSidePress,
  PAD_BUTTONS,
} from '../controls.js';
import { addSparks, happen } from '../feel.js';
import {
  DRAWN_TILT,
  drawArrow,
  drawHammer,
  drawHouse,
  drawLamp,
  drawLimits,
  drawRubble,
  drawSlots,
  drawWall,
  drawWind,
  drawWorker,
  HOUSE,
  WALL,
} from '../figures.js';
import { t } from '../i18n.js';
import { closeDay, roundSettings } from '../ledger.js';
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, bricksOfWall, canSwing, chip, chipAnswer, createRoundState, isDayOver, looseCount, swingHammer } from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
const FIGURE_DEPTH = 4;
// 墙的脚的中央
const FOOT = { x: TUNING.view.width / 2, y: 580 };
const WORKER_X = 122;
const ARROW = { x: 170, y: 44 };
const HAMMER = { x: 1142, y: 350, slotsY: 518, signY: 474, keyY: 612 };
// 一秒钟走过的 world 像素
const WALK_SPEED = 900;
const LAMP_DISTANCE = 620;
const LAMP_COUNT = 3;
const NEWS_WIDTH = 360;
const NEWS_X = 24;
const WORDS_Y = 400;
const TOBIT_WORDS_Y = 676;
// 凿子伸出去之后这么久收回来
const LUNGE_SECONDS = 0.16;
// 墙倒在屋顶上的时候转到这个角度（度）
const LYING_DEGREES = 82;

const smooth = (progress) => progress * progress * (3 - 2 * progress);
const nextRandom = () => Phaser.Math.RND.frac();

// 一天：一面墙接着一面墙。规则在 src/rules.js，这个 scene 只画出 round，并说明发生了什么。
// 每一帧的图形只由 round 决定；粒子、文字与晃动来自 src/events.js 里的事件
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或账本：mode 是 MODE_PLAYER_COUNTS 里的 id，inputs[0] 是玩家按下开始时使用的输入方式，见 controls.js 的 CONTROL_LABELS
  create(data) {
    const { width } = TUNING.view;
    this.inputs = data.inputs;
    this.reducedMotion = prefersReducedMotion();
    // 一天的全部可变状态，形状见 rules.js 的 createRoundState。规则函数返回新的 round，scene 每次都换成新的 round
    this.state = createRoundState(roundSettings(this.registry.get('ledger'), data.mode), TUNING, nextRandom);
    // 工人站的一侧，-1 是左边。他先站在墙倾斜的反面，也就是第一下应该凿的那一侧
    this.workerSide = -Math.sign(this.state.wall.lean);
    this.blinkSecondsLeft = 0;

    addGround(this, 'play');
    // 屋顶被砸坏的那一刻，天空变成 flash 的颜色
    this.sky = this.add.rectangle(width / 2, 290, width, 580, PALETTE.flash).setAlpha(0);
    addVolumeKeys(this);
    this.goalText = addText(this, width / 2, 69, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText).setOrigin(0.5, 0);

    this.wind = this.add.graphics();
    this.lamps = Array.from({ length: LAMP_COUNT }, () => this.add.graphics({ y: FOOT.y }));
    for (const lamp of this.lamps) drawLamp(lamp);
    // 两块地：一块是现在的墙，另一块是刚刚离开的墙。走路的时候两块都看得见
    this.plots = [this.createPlot(), this.createPlot()];
    this.worker = this.add.graphics({ y: FOOT.y }).setDepth(FIGURE_DEPTH);
    this.arrows = [-1, 1].map((side) => this.add.graphics({ x: FOOT.x + side * ARROW.x, y: FOOT.y + ARROW.y }).setDepth(FIGURE_DEPTH));
    this.sparks = addSparks(this).setDepth(FIGURE_DEPTH);

    this.createHammer();
    this.createHud(data.inputs[0]);
    this.refusalMark = this.add.image(0, 0, 'refused').setVisible(false).setDepth(HUD_DEPTH);
    this.lessons = addLessons(this, CONTROL_LABELS[this.inputs[0]], this.registry.get('learned'));
    this.createInput();
    this.refresh();
  }

  createPlot() {
    const { day } = this.state;
    const limits = this.add.graphics();
    const houses = [-1, 1].map(() => this.add.graphics());
    const prices = [-1, 1].map((side) =>
      addText(this, side * (HOUSE.nearX + HOUSE.width / 2), -HOUSE.bodyHeight - 20, `−${day.roofCost}`, SIZES.smallestText, 'loss').setOrigin(0.5).setPadding(4, 0),
    );
    const figure = this.add.graphics();
    // 每面墙另外得到的砖写在墙上，跟着墙倾斜
    const pay = addText(this, -4, -WALL.heights[day.wallHeight] * 0.5, `+${day.wallPay}`, 52, 'gain').setOrigin(0.5).setVisible(day.wallPay > 0);
    const wall = this.add.container(0, 0, [figure, pay]);
    const rubble = this.add.graphics();
    const container = this.add.container(FOOT.x, FOOT.y, [limits, ...houses, ...prices, wall, rubble]);
    return { container, limits, houses, prices, wall, figure, rubble };
  }

  // 锤子的牌子，它的数字是现在打倒这面墙得到的砖；下面是八个缺口
  createHammer() {
    const { day } = this.state;
    this.hammer = this.add.graphics({ x: HAMMER.x, y: HAMMER.y }).setDepth(FIGURE_DEPTH);
    this.slots = this.add.graphics({ x: HAMMER.x, y: HAMMER.slotsY }).setDepth(FIGURE_DEPTH);
    this.hammerText = addText(this, HAMMER.x, HAMMER.y - 5, '', 58).setOrigin(0.5).setAngle(-4).setPadding(6, 0).setDepth(FIGURE_DEPTH);
    // 八块全松的时候另外得到的砖，写在第八个缺口的旁边
    this.fullSign = addText(this, HAMMER.x + 34, HAMMER.signY, `+${day.fullPay}`, 40, 'gain').setOrigin(0.5).setPadding(8, 0).setDepth(FIGURE_DEPTH).setVisible(day.fullPay > 0);
    this.keyText = addText(this, HAMMER.x, HAMMER.keyY, t(CONTROL_LABELS[this.inputs[0]].hammer), SIZES.smallestText, 'gain').setOrigin(0.5).setDepth(FIGURE_DEPTH);
    fitWidth(this.keyText, SIZES.smallestText, 250);
    // 整块牌子都可以点按
    this.hammerZone = this.add.zone(HAMMER.x, 450, 270, 390).setInteractive({ useHandCursor: true }).setName('hammer');
  }

  createHud() {
    const { width } = TUNING.view;
    const { day, dayNumber } = this.state;
    this.timeText = addText(this, width / 2, 8, '', 34).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.bricksText = addText(this, NEWS_X, 14, '', 40, 'gain').setDepth(HUD_DEPTH);
    const title = addText(this, NEWS_X, 140, t('dayTitle', { number: dayNumber, name: t(`day-${day.id}`) }), 32).setDepth(HUD_DEPTH);
    fitWidth(title, 32, NEWS_WIDTH);
    this.newsText = addText(this, NEWS_X, 197, t(`news-${day.id}`), 30, 'gain').setDepth(HUD_DEPTH);
    this.newsText.setWordWrapWidth(NEWS_WIDTH - 28, true);
    // 发生一件事的时候说的一句话
    this.sayText = addText(this, width / 2, WORDS_Y, '', 36, 'gain').setOrigin(0.5).setDepth(HUD_DEPTH).setVisible(false);

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36, 'gain').setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  createInput() {
    onSidePress(this, (side) => this.chipSide(side));
    onKeyPress(this, 'SPACE', () => this.swing());
    onKeyPress(this, 'P', () => this.pauseRound());
    // 手指或鼠标按下的那一刻就凿，画面的左半边是左边，右半边是右边；锤子的牌子是锤子
    this.input.on('pointerdown', (pointer, currentlyOver) => {
      if (currentlyOver.includes(this.hammerZone)) this.swing();
      else if (currentlyOver.length === 0) this.chipSide(pointer.worldX < FOOT.x ? -1 : 1);
    });
    this.followPads = followPadSides(this, (side) => this.chipSide(side));
    onPadPress(this, (button) => {
      if (button === PAD_BUTTONS.hammer) this.swing();
      if (button === PAD_BUTTONS.pause) this.pauseRound();
    });
  }

  chipSide(side) {
    if (chipAnswer(this.state, TUNING) === 'ok') this.workerSide = side;
    this.apply(chip(this.state, side, TUNING, nextRandom));
  }

  swing() {
    this.apply(swingHammer(this.state, TUNING));
  }

  // 换成规则函数返回的 round，然后让发生的事有声音与画面
  apply({ round, happenings }) {
    this.state = round;
    for (const happening of happenings) this.show(happening);
  }

  show(happening) {
    const { id, side, gained } = happening;
    const above = { x: FOOT.x, y: FOOT.y - 40, wordsX: FOOT.x, wordsY: 300 };
    if (id === 'chip') {
      happen(this, 'chip', { x: FOOT.x + side * WALL.halfWidth, y: FOOT.y - 30, target: this.hammerText, loose: happening.loose });
      if (happening.isAgainstLean) this.lessons.learn('chip');
    } else if (id === 'refused') {
      if (happening.reason === 'few') this.blinkSecondsLeft = 0.7;
      const place = happening.act === 'chip' && happening.reason === 'early' ? { x: FOOT.x + side * ARROW.x, y: FOOT.y + ARROW.y } : HAMMER;
      happen(this, 'refused', { x: place.x, y: place.y, mark: this.refusalMark });
    } else if (id === 'swing') {
      happen(this, 'swing', { target: this.hammerText });
    } else if (id === 'down') {
      happen(this, 'down', { ...above, words: `+${gained}` });
      this.lessons.learn('hammer');
    } else if (id === 'fullEight') {
      happen(this, 'fullEight', { ...above, words: `${t('fullEight')} +${gained}` });
      this.lessons.learn('hammer');
    } else if (id === 'keepsake') {
      this.say('keepsake', t('found', { thing: t(`keepsake-${happening.keepsake}`) }));
    } else if (id === 'tip') {
      this.workerSide = -side;
      this.say('tip', t('lookOut'));
    } else if (id === 'roof') {
      const x = FOOT.x + side * (HOUSE.nearX + HOUSE.width / 2);
      this.sayText.setVisible(false);
      happen(this, 'roof', { x, y: FOOT.y - 120, wordsX: x, wordsY: 370, words: t('roofBroken', { bricks: happening.cost }) });
    } else if (id === 'arrive') {
      happen(this, 'arrive', { target: this.hammerText });
    } else if (id === 'tobitWall') {
      // 这时玩家已经开始凿墙，所以这句话在画面的最下面
      this.say('tobitWall', t('tobitMove'), TOBIT_WORDS_Y);
    }
  }

  say(id, words, y = WORDS_Y) {
    this.sayText.setY(y);
    happen(this, id, { notice: this.sayText, words });
  }

  update(time, delta) {
    if (this.state.finished) return;
    this.followPads();
    this.blinkSecondsLeft = Math.max(0, this.blinkSecondsLeft - delta / 1000);
    const wallNumber = this.state.wall.number;
    this.apply(advanceRound(this.state, delta / 1000, TUNING, nextRandom));
    // 走向新的墙的时候，工人站到它倾斜的反面
    if (this.state.wall.number !== wallNumber) this.workerSide = -Math.sign(this.state.wall.lean);
    this.refresh();
    if (isDayOver(this.state)) this.finish();
  }

  // ---- 画出 round ----

  refresh() {
    const round = this.state;
    const [here, other] = round.wall.number % 2 === 1 ? this.plots : [...this.plots].reverse();
    const isWalking = round.phase === 'walk';
    const walked = isWalking ? this.walkedShare() : 1;
    const distance = WALK_SPEED * round.day.walkSeconds;

    here.container.setX(FOOT.x + (1 - walked) * distance);
    this.drawStanding(here, round);
    other.container.setVisible(isWalking).setX(FOOT.x - walked * distance);
    if (isWalking) this.drawFallen(other, round, 1);

    this.lamps.forEach((lamp, index) => {
      const x = FOOT.x + (index + 1) * LAMP_DISTANCE + 160 - walked * distance;
      lamp.setX(x).setVisible(isWalking && round.day.id === 'long' && x > -40 && x < TUNING.view.width + 40);
    });
    drawWind(this.wind, { push: round.day.gustPush === 0 ? 0 : round.gust / round.day.gustPush, seconds: round.elapsedSeconds, isStill: this.reducedMotion });
    this.drawPlayer(round, isWalking);
    this.drawPanel(round);
    this.refreshHud(round);
  }

  // 减少动态效果时街道不滚动：走到一半，换成新的墙
  walkedShare() {
    const progress = 1 - this.state.phaseSecondsLeft / this.state.day.walkSeconds;
    if (this.reducedMotion) return progress < 0.5 ? 0 : 1;
    return smooth(progress);
  }

  drawStanding(plot, round) {
    const { phase, wall, day, outcome, phaseSecondsLeft } = round;
    if (phase === 'dust') {
      this.drawFallen(plot, round, 1 - phaseSecondsLeft / TUNING.dustSeconds);
      return;
    }
    plot.container.setVisible(true);
    plot.rubble.clear();
    plot.wall.setVisible(true);
    drawWall(plot.figure, wall);
    const fallProgress = phase === 'fall' ? (1 - phaseSecondsLeft / TUNING.fallSeconds) ** 2 : 0;
    const drawnLean = wall.lean * DRAWN_TILT;
    const degrees = phase === 'fall' ? drawnLean + (outcome.side * LYING_DEGREES - drawnLean) * fallProgress : drawnLean;
    plot.wall.setAngle(degrees);
    const warningOf = (side) => Math.max(0, (side * wall.lean) / TUNING.wall.fallLean);
    drawLimits(plot.limits, { height: day.wallHeight, fallLean: TUNING.wall.fallLean, warningLeft: warningOf(-1), warningRight: warningOf(1) });
    this.drawHouses(plot, round, wall.lean, 0);
  }

  // 墙已经倒下的一块地：六大块，以及砸坏的屋顶
  drawFallen(plot, { outcome, day }, progress) {
    plot.container.setVisible(true);
    plot.wall.setVisible(false);
    plot.limits.clear();
    drawRubble(plot.rubble, { height: day.wallHeight, side: outcome.side, progress });
    this.drawHouses(plot, { day }, 0, outcome.side);
  }

  drawHouses(plot, { day }, lean, brokenSide) {
    [-1, 1].forEach((side, index) => {
      const isBroken = brokenSide === side;
      drawHouse(plot.houses[index], { side, lean, fallLean: TUNING.wall.fallLean, isBroken, isDear: day.id === 'roofs' });
      plot.prices[index].setVisible(!isBroken);
    });
  }

  drawPlayer(round, isWalking) {
    const { phase, chipSecondsLeft, phaseSecondsLeft, elapsedSeconds } = round;
    const sinceChip = TUNING.chip.pauseSeconds - chipSecondsLeft;
    const isLunging = phase === 'stand' && chipSecondsLeft > 0 && sinceChip < LUNGE_SECONDS;
    this.worker.setX(FOOT.x + this.workerSide * WORKER_X);
    drawWorker(this.worker, {
      side: this.workerSide,
      lunge: isLunging ? 1 - sinceChip / LUNGE_SECONDS : 0,
      swing: phase === 'swing' ? 1 - phaseSecondsLeft / TUNING.hammer.swingSeconds : null,
      stride: isWalking && !this.reducedMotion ? Math.sin(elapsedSeconds * 16) : 0,
    });
    const isActive = chipAnswer(round, TUNING) === 'ok';
    // 第一面墙：应该凿的那一侧的箭头更大，直到玩家凿过它
    const askedSide = looseCount(round.wall) === 0 && round.wall.number === 1 ? -Math.sign(round.wall.lean) : 0;
    [-1, 1].forEach((side, index) => drawArrow(this.arrows[index], { side, isAsked: side === askedSide, isActive }));
  }

  drawPanel(round) {
    const { hasKeepsake, foundKeepsake, day, wall } = round;
    const isReady = canSwing(round, TUNING);
    drawHammer(this.hammer, { isReady });
    const gained = String(bricksOfWall(round, TUNING));
    if (this.hammerText.text !== gained) this.hammerText.setText(gained);
    if (this.hammerText.getData('isReady') !== isReady) {
      setTextRole(this.hammerText, isReady ? 'main' : 'gain').setData('isReady', isReady);
    }
    const isHidden = hasKeepsake || foundKeepsake;
    drawSlots(this.slots, {
      loose: round.phase === 'walk' ? 0 : looseCount(wall),
      least: TUNING.hammer.leastLoose,
      blinks: Math.floor(this.blinkSecondsLeft / 0.12) % 2 === 1,
      keepsake: isHidden ? null : day.keepsake,
    });
  }

  refreshHud({ secondsLeft, bricks, wall, isStarted }) {
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    this.bricksText.setText(t('bricks', { bricks }));
    // 新闻留到第一面墙倒下
    this.newsText.setVisible(!isStarted || wall.number === 1);
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause');
  }

  // 一天结束：付工钱，写下账本的一行，然后打开账本
  finish() {
    this.state = { ...this.state, finished: true };
    const ledger = closeDay(TUNING, this.registry.get('ledger'), this.state);
    this.registry.set('ledger', ledger);
    happen(this, 'over', { data: { ...ledger.lines.at(-1), mode: this.state.mode, inputs: this.inputs } });
  }
}
