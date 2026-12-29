import * as Phaser from 'phaser';
import {
  addGround,
  addNeighbourFigure,
  addPlate,
  addText,
  bodyTexture,
  fitWidth,
  FRUIT_SIZE,
  fruitHeightAt,
  fruitTexture,
  GLOW_EDGES,
  KNIFE_LOOKS,
  PALETTE,
  SIZES,
  toolTexture,
  wantTexture,
} from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_LABELS,
  CONTROL_POSITIONS,
  followPadDirections,
  makeTouchTarget,
  onDirectionPress,
  onKeyPress,
  onPadPress,
  PAD_BUTTONS,
} from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { openMorning } from '../morning.js';
import { prefersReducedMotion } from '../motion.js';
import { NAMED_NEIGHBOURS } from '../neighbours.js';
import {
  advanceRound,
  answerVisit,
  canCut,
  createRoundState,
  facedNeighbour,
  isAsking,
  isGlowUnderKnife,
  isNightOver,
  litBlocks,
  pieceUnderKnife,
  pressKnife,
  readySource,
  secondsToPass,
  SHELF,
  turnBy,
  turnTo,
} from '../rules.js';
import { storyById } from '../stories.js';
import { TUNING } from '../tuning.js';
import { closeNight, openShop, rentOf, rulesOfNight } from '../week.js';

const HUD_DEPTH = 10;
// 画在邻居前面的东西：案板与果子，然后是刀，最后是刀上面的标记与飞蛾
const BOARD_DEPTH = 3;
const KNIFE_DEPTH = 5;
const MARK_DEPTH = 6;
const SPEECH_DEPTH = 8;

const NEIGHBOUR_Y = 396;
const BOARD_Y = 556;
const KNIFE_Y = 436;
const BOARD_TEXT = { y: 636, shelfX: 280 };
// 要买的果子在机器部分的上面，刀不遮住它们
const WANT = { x: 132, y: -92 };
// 柜台的上边缘。手指点在它上面时转到那个人面前，点在它下面时切
const COUNTER_TOP = 476;

// 光每秒走过的距离，与它在果子外面的高度
const GLOW_SPEED = 190;
const GLOW_HEIGHT_OUTSIDE = 24;
const SLICE_GAP = 18;

// 光快要熄灭的时候，邻居的脸变成担心的样子，机器部分的亮边与光轮流闪烁：还亮着这么多块，每秒两次
const BLINK_BLOCKS = 2;
const BLINK_SECONDS = 0.5;

const LAMP = { x: 44, y: 192, perchX: 92, perchSpacing: 30, rowY: [178, 210], rowLength: 5 };
const SHELF_Y = 268;
// 消息在街道的窗户上面，说的话在它的下面、邻居的上面。两者都从 NOTICE_LEFT 开始，灯与架子在它的左边
const NOTICE_LEFT = 252;
const ALARM_Y = 152;
const SPEECH_Y = 245;
// 藤挂在架子的下面，两行
const VINE = { fromX: 70, spacing: 40, rowY: [324, 358], rowLength: 5 };
// 告别的人站在柜台的最右边
const FAREWELL_FIGURE = { x: 1238, y: 474, scale: 0.5 };
// 有故事的客人的两块牌子，在柜台的亮线下面、教学那一行的上面
const ANSWER_PLATE = { width: 330, height: 78, y: [523, 605] };
const SIGN_KEYS = { wild: 'signWild', sealed: 'signSealed' };

const random = () => Phaser.Math.RND.frac();
const range = (count) => Array.from({ length: count }, (unused, index) => index);

// 柜台的一夜，第二夜起在早上之后开始。规则在 rules.js 里，这里读取输入，画出 this.state，并用 happen 说明发生了什么。
// 账本（形状见 week.js）在 game 的 registry 里，由标题画面放进去
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或账本：mode 是 modes.js 里的 id，inputs[0] 是玩家按下开始时使用的输入方式，见 controls.js 的 CONTROL_LABELS
  create(data) {
    const { width } = TUNING.view;
    this.mode = data.mode;
    this.inputs = data.inputs;
    this.ledger = this.registry.get('ledger');
    this.reducedMotion = prefersReducedMotion();
    this.ending = null;
    this.updateGround = addGround(this, 'play');
    addVolumeKeys(this);
    addText(this, width / 2, 66, t(MODE_GOAL_KEYS[this.mode]), SIZES.smallestText).setOrigin(0.5, 0);

    // 一夜的规则与全部可变状态，形状见 nights.js 与 rules.js。scene 每次 start 都会重新执行 create，状态随之重建
    this.prepareNight(this.ledger.week);
    // neighbourFigures[seat] 是坐在这个位置的邻居的图形，没有人的时候是 null
    this.neighbourFigures = this.state.seats.map(() => null);
    this.answerPlates = [];
    this.questionStatus = 'none';
    this.createShop();
    this.createBoard();
    this.sparks = addSparks(this).setDepth(MARK_DEPTH);
    this.refusalMark = this.add.image(0, 0, 'refused').setDepth(MARK_DEPTH).setVisible(false);
    this.createHud(width);
    this.createInput();

    this.lessons = addLessons(this, CONTROL_LABELS[this.inputs[0]], this.registry.get('learned'));
    // 第一夜没有早上：招牌已经是 WILD，门马上打开
    this.morning = null;
    if (this.ledger.week.nightNumber > 1) this.openMorning();
    this.refresh();
  }

  prepareNight(week) {
    this.week = week;
    this.rules = rulesOfNight(TUNING, week);
    this.state = createRoundState(this.rules, week.coins);
  }

  openMorning() {
    this.lessons.text.setVisible(false);
    this.setShopVisible(false);
    const labels = { open: CONTROL_LABELS[this.inputs[0]].cut };
    this.morning = openMorning(this, this.week, labels, (sign, toolId) => {
      this.morning = null;
      this.prepareNight(openShop(TUNING, this.week, sign, toolId));
      this.setShopVisible(true);
      this.showShop();
      this.lessons.show();
      this.refresh();
    });
  }

  // 早上的时候刀、架子与藤收起来
  setShopVisible(isVisible) {
    for (const object of [this.knife, ...this.shelfObjects]) object.setVisible(isVisible);
  }

  // ---- 创建 ----

  createShop() {
    const { shelfX } = TUNING.layout;
    const board = this.add.rectangle(shelfX, SHELF_Y + 30, 200, 8, PALETTE.spark);
    this.shelfPieces = range(TUNING.shelf.places).map((index) =>
      this.add.image(shelfX - 48 + index * 96, SHELF_Y, fruitTexture('wild')).setScale(0.38),
    );
    this.shelfObjects = [board, ...this.shelfPieces];

    this.vinePieces = range(TUNING.gifts.vine.pieces).map((index) =>
      this.add.image(VINE.fromX + (index % VINE.rowLength) * VINE.spacing, VINE.rowY[Math.floor(index / VINE.rowLength)], wantTexture('wild')).setScale(0.5),
    );
    // 切了一半、放在主人前面等着的果子
    this.waitingPieces = this.state.seats.map((neighbour, seat) =>
      this.add.image(this.placeX(seat), 512, fruitTexture('sealed')).setScale(0.4).setDepth(BOARD_DEPTH).setVisible(false),
    );
    this.toolImages = [];

    this.lamp = this.add.image(LAMP.x, LAMP.y, 'lamp');
    const highestPerchCount = LAMP.rowY.length * LAMP.rowLength;
    this.perches = range(highestPerchCount).map((index) =>
      this.add.image(LAMP.perchX + (index % LAMP.rowLength) * LAMP.perchSpacing, LAMP.rowY[Math.floor(index / LAMP.rowLength)], 'perch').setScale(0.8),
    );
    // 出发了的蛾群，位置由 refreshMoths 计算
    this.swarm = range(highestPerchCount).map(() => this.add.image(0, 0, 'moth').setDepth(MARK_DEPTH).setVisible(false));
  }

  // 招牌、工具与藤，在开门的时候按这一夜的规则换成新的样子
  showShop() {
    const { sign, tools } = this.rules;
    this.doorSign.setText(t(SIGN_KEYS[sign]));
    for (const image of this.toolImages) image.destroy();
    this.toolImages = tools.map((toolId, index) => this.add.image(52 + index * 84, 664, toolTexture(toolId)));
  }

  createBoard() {
    const x = this.placeX(this.state.place);
    // 一件果子最多分成 cuts + 1 条，每一条是同一个 texture 的一部分
    const sliceCount = Math.max(...Object.values(TUNING.ways).map(({ cuts }) => cuts)) + 1;
    this.slices = range(sliceCount).map(() => this.add.image(x, BOARD_Y, fruitTexture('wild')).setDepth(BOARD_DEPTH).setVisible(false));
    this.glow = this.add.image(x, BOARD_Y, 'glow').setDepth(BOARD_DEPTH + 1).setVisible(false);
    this.knife = this.add.image(x, KNIFE_Y, KNIFE_LOOKS.normal).setDepth(KNIFE_DEPTH).setData({ homeX: x, homeY: KNIFE_Y });
  }

  createHud(width) {
    this.timeText = addText(this, width / 2, 12, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.coinsText = addText(this, 24, 4, '', 36).setDepth(HUD_DEPTH);
    addText(this, 24, 64,t('rentDue', { coins: rentOf(this.week) }), SIZES.smallestText).setDepth(HUD_DEPTH);
    const { bestCoins } = this.ledger;
    if (bestCoins !== null) addText(this, 24, 114, t('bestWeek', { coins: bestCoins }), SIZES.smallestText, 'quiet').setDepth(HUD_DEPTH);
    this.boardText = addText(this, 0, BOARD_TEXT.y, '', SIZES.smallestText, 'loss').setOrigin(0.5).setDepth(MARK_DEPTH).setVisible(false);
    this.doorSign = addText(this, 1190, 188, '', 34, 'other').setOrigin(0.5).setDepth(HUD_DEPTH);
    this.showShop();

    // 有名字的人说的话，与飞蛾的消息，每一种只有一行
    this.speech = addText(this, 0, SPEECH_Y, '', SIZES.smallestText, 'gain').setOrigin(0.5).setDepth(SPEECH_DEPTH).setVisible(false);
    this.alarm = addText(this, width / 2, ALARM_Y, '', 40, 'loss').setOrigin(0.5).setDepth(HUD_DEPTH).setVisible(false);
    this.farewellFigure = this.add.image(FAREWELL_FIGURE.x, FAREWELL_FIGURE.y, bodyTexture('baker')).setOrigin(0.5, 1).setScale(FAREWELL_FIGURE.scale).setVisible(false);

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  // 刀在按下的那一刻落下，所以手指与鼠标使用 pointerdown
  createInput() {
    onKeyPress(this, 'SPACE', () => this.act());
    onDirectionPress(this, (direction) => this.steer(direction));
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.tap(pointer);
    });
    onPadPress(this, (button) => {
      if (button === PAD_BUTTONS.cut) this.act();
      if (button === PAD_BUTTONS.pause) this.pauseRound();
    });
    this.readPads = followPadDirections(this, (direction) => this.steer(direction));
  }

  placeX(place) {
    const { shelfX, seatX } = TUNING.layout;
    return place === SHELF ? shelfX : seatX[place];
  }

  // ---- 输入 ----

  act() {
    if (this.morning !== null) this.morning.open();
    else if (!this.state.finished) this.applyInput(pressKnife(this.state, this.rules, random));
  }

  steer({ x, y }) {
    if (this.morning !== null) this.morning.choose({ x, y });
    else if (this.state.finished) return;
    else if (x !== 0) this.applyInput(turnBy(this.state, x));
    else if (isAsking(facedNeighbour(this.state))) this.answer(y < 0 ? 0 : 1);
  }

  answer(choice) {
    this.applyInput(answerVisit(this.state, choice, this.rules));
  }

  // 点在一个人或者架子上：转到那里；点在刀已经对着的人身上，或者柜台下面：切
  tap({ x, y }) {
    if (this.morning !== null || this.state.finished) return;
    const places = [SHELF, ...this.state.seats.keys()];
    const nearest = places.reduce((best, place) => (Math.abs(this.placeX(place) - x) < Math.abs(this.placeX(best) - x) ? place : best));
    if (y < COUNTER_TOP && nearest !== this.state.place) this.applyInput(turnTo(this.state, nearest));
    else this.act();
  }

  applyInput(result) {
    this.apply(result);
    this.refresh();
  }

  update(time, delta) {
    this.readPads();
    if (this.morning !== null) {
      this.morning.advance(delta / 1000);
      return;
    }
    if (this.state.finished) return;
    this.apply(advanceRound(this.state, delta / 1000, this.rules, random));
    this.refresh();
    if (isNightOver(this.state)) this.finish();
  }

  // ---- 发生的事 ----

  // 换成规则函数返回的 round，并让每一件发生的事有声音与画面
  apply({ round, happenings }) {
    this.state = round;
    for (const happening of happenings) this.show(happening);
  }

  show(happening) {
    const { id, seat, place, neighbour } = happening;
    const HANDLERS = {
      turn: () => {
        const x = this.placeX(place);
        this.knife.setData('homeX', x);
        if (place !== SHELF) this.lessons.learn('turn');
        happen(this, 'turn', { knife: this.knife, x });
      },
      arrive: () => {
        this.neighbourFigures[seat] = this.addNeighbour(this.placeX(seat), neighbour);
        happen(this, 'arrive', { neighbour: this.neighbourFigures[seat] });
        const { lineKey, nameKey } = NAMED_NEIGHBOURS[neighbour.person] ?? {};
        if (lineKey !== undefined && !this.speech.visible) this.speak('greeting', this.placeX(seat), nameKey, lineKey);
      },
      visit: () => {
        this.neighbourFigures[seat] = this.addNeighbour(this.placeX(seat), neighbour);
        this.speak('visit', this.placeX(seat), storyById(neighbour.visit.story).nameKey, neighbour.visit.lineKey, { neighbour: this.neighbourFigures[seat] });
      },
      answer: () => this.showAnswer(happening),
      farewell: () => {
        const { person, story, lineKey } = happening.visit;
        this.farewellFigure.setTexture(bodyTexture(person)).setVisible(true);
        this.time.delayedCall(TUNING.visits.endSeconds * 1000, () => this.farewellFigure.setVisible(false));
        this.speak('farewell', FAREWELL_FIGURE.x, storyById(story).nameKey, lineKey);
      },
      cut: () => {
        const { way, cutNumber, isHelped, paid } = happening;
        happen(this, isHelped ? 'handCut' : 'cut', { x: this.placeX(place), y: BOARD_Y, way, cutNumber, knife: this.knife });
        if (paid > 0) happen(this, 'stockPaid', { notice: this.boardTextAt(place), words: t('stockPaid', { coins: paid }) });
      },
      dull: () => happen(this, 'dull', { knife: this.knife, notice: this.boardTextAt(place), words: t('cutMissed') }),
      refused: () => happen(this, 'refused', { x: this.placeX(place), y: KNIFE_Y, mark: this.refusalMark }),
      shelved: () => happen(this, 'shelved', { target: this.shelfPieces[Math.max(0, this.state.shelf.length - 1)] }),
      made: () => happen(this, 'made', { target: this.shelfPieces[Math.max(0, this.state.shelf.length - 1)] }),
      handed: () => happen(this, 'handed', { knife: this.knife }),
      sale: () => {
        this.lessons.learn('cut');
        const figure = this.takeFigure(seat);
        figure.setLight(neighbour.way, TUNING.light.blocks, false);
        happen(this, 'sale', { words: `+${happening.coins}`, figure, neighbour: figure });
      },
      lightOut: () => {
        const figure = this.takeFigure(seat);
        figure.setLight(neighbour.way, 0, true);
        if (isAsking(neighbour)) this.speech.setVisible(false);
        const words = happening.coins === 0 ? t('guestLeft') : t('guestLost', { coins: -happening.coins });
        happen(this, 'lightOut', { words, figure, neighbour: figure });
      },
      swarmNear: () => this.warn('swarmNear', 'swarmNear'),
      swarm: () => this.warn('swarm', 'swarmComes'),
      swarmDrinks: () => this.warn('swarmDrinks', 'swarmDrinks'),
      swarmPasses: () => {
        if (this.rules.moths.drinkBlocks > 0) this.warn('swarmPasses', 'swarmPasses');
      },
    };
    HANDLERS[id]();
  }

  showAnswer({ seat, neighbour, answer }) {
    const { story } = neighbour.visit;
    const { nameKey, replies } = storyById(story);
    this.speak('answer', this.placeX(seat), nameKey, replies[answer]);
    const figure = this.neighbourFigures[seat];
    if (answer !== 'refuse') {
      const { way } = this.state.seats[seat];
      figure.getData('want').setTexture(wantTexture(way)).setVisible(true);
      return;
    }
    this.takeFigure(seat);
    figure.destroy();
  }

  // 一句话写在说话的人上面，整行留在架子与画面的右边缘之间
  speak(eventId, x, nameKey, lineKey, details = {}) {
    const words = t('speech', { name: t(nameKey), words: t(lineKey) });
    happen(this, eventId, { ...details, notice: this.speech, words });
    const right = TUNING.view.width - 12;
    fitWidth(this.speech, SIZES.smallestText, right - NOTICE_LEFT);
    const half = this.speech.width / 2;
    this.speech.setX(Math.min(Math.max(x, NOTICE_LEFT + half), right - half));
  }

  warn(eventId, textKey) {
    happen(this, eventId, { notice: this.alarm, words: t(textKey) });
    fitWidth(this.alarm, 40, TUNING.view.width - 2 * NOTICE_LEFT);
  }

  // 一刀的结果写在案板的下面；架子前面的写在工具的右边
  boardTextAt(place) {
    return this.boardText.setX(place === SHELF ? BOARD_TEXT.shelfX : this.placeX(place));
  }

  // 离开的邻居的图形由 effect 移走，这个位置空出来
  takeFigure(seat) {
    const figure = this.neighbourFigures[seat];
    this.neighbourFigures[seat] = null;
    return figure;
  }

  // 有故事的客人在回答之前没有要买的果子，身上的光是 sealed 的颜色
  addNeighbour(x, neighbour) {
    const want = this.add.image(WANT.x, WANT.y, wantTexture(neighbour.way ?? 'sealed')).setVisible(neighbour.way !== null);
    return addNeighbourFigure(this, x, NEIGHBOUR_Y, neighbour).add(want).setData({ want });
  }

  // ---- 画面 ----

  refresh() {
    const { state } = this;
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    this.coinsText.setText(t('coins', { coins: state.coins }));
    state.seats.forEach((neighbour, seat) => {
      const isBegun = neighbour !== null && seat !== state.place && neighbour.cutsLeft < neighbour.cuts;
      this.waitingPieces[seat].setVisible(isBegun);
      if (neighbour === null) return;
      if (isBegun) this.waitingPieces[seat].setTexture(fruitTexture(neighbour.way));
      const figure = this.neighbourFigures[seat];
      const litCount = litBlocks(neighbour, this.rules);
      const isAlarmed = litCount <= BLINK_BLOCKS;
      const isBlinking = isAlarmed && !this.reducedMotion && state.elapsedSeconds % BLINK_SECONDS > BLINK_SECONDS / 2;
      figure.setLight(neighbour.way, litCount, isAlarmed, isBlinking);
    });
    this.refreshShelf();
    this.refreshAnswers();
    this.refreshQuestion();
    if (this.morning === null) this.refreshBoard();
    this.refreshMoths();
    const { servedWays, lostCount, secondsLeft } = state;
    this.updateGround({ servedWays, lostCount, secondsLeft, ending: this.ending, reducedMotion: this.reducedMotion });
  }

  refreshShelf() {
    const { shelf, vineLeft } = this.state;
    this.shelfPieces.forEach((image, index) => {
      image.setVisible(index < shelf.length && this.morning === null);
      if (index < shelf.length) image.setTexture(fruitTexture(shelf[index]));
    });
    this.vinePieces.forEach((image, index) => image.setVisible(index < vineLeft && this.morning === null));
  }

  // 教学的那一行说明怎样回答正在问的人。问的人或者刀的位置改变的时候，这一行才重新写
  refreshQuestion() {
    const { seats, place } = this.state;
    const seat = seats.findIndex(isAsking);
    const status = seat === -1 ? 'none' : `${seat} ${seat === place}`;
    if (status === this.questionStatus) return;
    this.questionStatus = status;
    this.lessons.showQuestion(seat === -1 ? null : { name: t(storyById(seats[seat].visit.story).nameKey), isFaced: seat === place });
  }

  // 有故事的客人在刀前面等着：柜台上面是两块牌子，一块在另一块上面
  refreshAnswers() {
    const neighbour = facedNeighbour(this.state);
    const isShown = isAsking(neighbour) && !this.state.finished;
    if (isShown === this.answerPlates.length > 0) return;
    for (const plate of this.answerPlates) plate.destroy();
    this.answerPlates = [];
    if (!isShown) return;
    const { answers, signKeys } = storyById(neighbour.visit.story);
    this.answerPlates = answers.map((answer, choice) => {
      const words = `${choice === 0 ? '↑' : '↓'} ${t(signKeys[answer])}`;
      const icon = answer in SIGN_KEYS ? wantTexture(answer) : null;
      const { width, height, y } = ANSWER_PLATE;
      const plate = addPlate(this, this.placeX(this.state.place), y[choice], { width, height, words, size: 36, icon });
      plate.setChosen(true).setDepth(MARK_DEPTH);
      makeTouchTarget(plate).on('pointerdown', () => this.answer(choice));
      return plate;
    });
  }

  // 果子的下一刀总在刀的正下方。切下的几条在左边，每条之间有一个空隙
  refreshBoard() {
    const { state, rules } = this;
    const x = this.placeX(state.place);
    const piece = pieceUnderKnife(state);
    const isResting = state.stuckSecondsLeft > 0 || state.restSecondsLeft > 0 || state.moths.coverSecondsLeft > 0;
    const usualLook = isResting ? KNIFE_LOOKS.cooling : KNIFE_LOOKS.normal;
    this.knife.setTexture(this.reducedMotion && isResting ? KNIFE_LOOKS.dash : usualLook).setVisible(!isAsking(facedNeighbour(state)));
    // 现成的果子不用等光：它整个躺在案板上，任何一次按下都把它递出去
    const isReady = readySource(state) !== null;
    this.glow.setVisible(piece !== null && !isReady);
    if (piece === null) {
      for (const slice of this.slices) slice.setVisible(false);
      return;
    }

    const { width, height } = FRUIT_SIZE;
    const { cuts, cutsLeft, way } = piece;
    const cutsDone = isReady ? cuts : cuts - cutsLeft;
    const sliceWidth = width / (cuts + 1);
    // 下一刀离果子中心的距离，左边是负数
    const nextCutOffset = isReady ? 0 : (cutsDone + 1) * sliceWidth - width / 2;
    this.slices.forEach((slice, index) => {
      slice.setVisible(index <= cuts);
      if (index > cuts) return;
      const gap = isReady ? 0 : SLICE_GAP * Math.max(0, cutsDone - index);
      slice.setTexture(fruitTexture(way)).setCrop(index * sliceWidth, 0, sliceWidth, height).setX(x - nextCutOffset - gap);
    });
    if (isReady) return;

    // 光从右边走向刀，经过刀下面之后很快消失，下一道光再从右边出现
    const { passSeconds, cleanSeconds } = rules.knife;
    const toPass = secondsToPass(state, rules);
    const speed = GLOW_SPEED / passSeconds;
    const distance = (toPass >= -cleanSeconds ? toPass : toPass + passSeconds) * speed;
    const heightInside = fruitHeightAt(way, nextCutOffset + distance);
    const isUnderKnife = isGlowUnderKnife(state, rules);
    this.glow
      .setPosition(x + distance, BOARD_Y)
      .setDisplaySize((isUnderKnife ? 22 : 10) + GLOW_EDGES, Math.max(GLOW_HEIGHT_OUTSIDE, heightInside) + (isUnderKnife ? 20 : 0))
      .setAlpha(canCut(state) || isUnderKnife ? 1 : 0.6);
  }

  // 灯旁边的飞蛾是一把能数的尺：坐满的时候蛾群出发，先绕着柜台飞，喝过光之后盖住案板。
  // 减少动态效果时，蛾群停在柜台四周的位置上
  refreshMoths() {
    const { moths, elapsedSeconds, place } = this.state;
    const { perches, arriveSeconds } = this.rules.moths;
    const isFlying = moths.swarmSecondsLeft !== null;
    this.perches.forEach((image, index) => {
      image.setVisible(index < perches).setTexture(index < moths.perched && !isFlying ? 'moth' : 'perch');
    });
    const isCovering = moths.coverSecondsLeft > 0;
    const phase = this.reducedMotion ? 0 : elapsedSeconds;
    const nearness = isFlying && !this.reducedMotion ? 1 - moths.swarmSecondsLeft / arriveSeconds[1] : 1;
    this.swarm.forEach((image, index) => {
      image.setVisible(isFlying || isCovering);
      if (!isFlying && !isCovering) return;
      const angle = (index / this.swarm.length) * Math.PI * 2;
      if (isCovering) {
        image.setPosition(this.placeX(place) + Math.cos(angle) * 88 + Math.sin(phase * 9 + index) * 3, BOARD_Y + Math.sin(angle * 2) * 34).setScale(1.5);
        return;
      }
      const targetX = 640 + Math.cos(angle + phase * 2.4) * 420;
      const targetY = 330 + Math.sin(angle * 3 + phase * 3) * 90;
      image.setPosition(LAMP.x + (targetX - LAMP.x) * nearness, LAMP.y + (targetY - LAMP.y) * nearness).setScale(1 + 0.4 * nearness);
    });
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause');
  }

  // 一夜结束：付房租，账本多一行。reason 是 'rentPaid' 或 'shopClosed'，也是账本的标题在 locales.js 里的 key
  finish() {
    this.state = { ...this.state, finished: true };
    const ledger = closeNight(TUNING, { ...this.ledger, week: this.week }, this.state);
    this.registry.set('ledger', ledger);
    const line = ledger.lines.at(-1);
    this.ending = line.reason;
    this.refresh();
    happen(this, 'over', { data: { ...line, nightId: this.rules.nightId, tools: this.week.tools, mode: this.mode, inputs: this.inputs } });
  }
}
