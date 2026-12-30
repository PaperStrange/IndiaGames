import * as Phaser from 'phaser';
import {
  addGround,
  addNeighbourFigure,
  addPlate,
  addText,
  fitWidth,
  followLook,
  FRUIT_SIZE,
  fruitHeightAt,
  fruitTexture,
  GLOW_EDGES,
  KNIFE_LOOKS,
  PALETTE,
  personLight,
  personOrigin,
  personTexture,
  SIZES,
  toolTexture,
  wantTexture,
} from '../art.js';
import {
  addLookControl,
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
import { BEAM_EDGE } from '../effects-art.js';
import { EVENTS } from '../events.js';
import { addSparks, arrivalKey, CLOSING_KEY, CRACKS_KEY, ENDING_KEY, fullInkKey, HALVES_KEY, happen, lostKey, NEW_WINDOW_KEY, playShortAct, servedKey } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { openMorning } from '../morning.js';
import { footlightPhaseAt, HOUSE_WINDOWS, MORNING_LIGHT, nightWindows, WINDOW } from '../looks/street.js';
import { breathGrowth, closeShare, createClock, lightGrowth, openShare, POOL_BREATH_SECONDS, prefersReducedMotion, winkWindows } from '../motion.js';
import { NAMED_NEIGHBOURS, STRANGERS } from '../neighbours.js';
import { createNightRules, NIGHTS } from '../nights.js';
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
import { addMoths, addWalkerAtHome, partCentre } from '../street-life.js';
import { storyById } from '../stories.js';
import { TUNING } from '../tuning.js';
import { closeNight, openShop, rentOf, rulesOfNight } from '../week.js';

const HUD_DEPTH = 10;
// 画在邻居前面的东西：案板与果子，然后是刀，最后是刀上面的标记与探照灯的光柱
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

// 画面最上面的一行，与右边的两个控件一样高：钱与房租从左边开始，目标以 goalX 为中心，时间在 timeRight 结束。
// paddingY 让这一行停在电表的消息上面
const COUNTS = { y: CONTROL_POSITIONS.pause.y, paddingY: 2, coinsX: 24, rentX: 272, goalX: 672, timeRight: 1072 };

// 公司的电表：左边是箱子，右边上面是一排点，下面写着被抓住要付的钱
const METER = { x: 44, y: 194, dotX: 86, dotSpacing: 18, dotY: 173, fineX: 76, fineY: 201 };
// 探照灯在街道的窗户上来回找，扫过柜台的时候是一条光柱，从墙的上边缘到柜台木头的接缝
const SPOT = { x: 640, restX: 488, y: 206, travelX: 300, travelY: 3, scale: 0.7 };
const BEAM_ALPHA = 0.35;
// 光柱的中心离开一个位置这么远之后，那里的光回来，新的一件果子放上案板
const SWEPT_DISTANCE = 60;
// 墙上的光在有人到来的时候打开、在光熄灭的时候收起来需要多久
const OPENING_MILLISECONDS = 220;
const CLOSING_MILLISECONDS = 200;
const HALVES_JUMP = { distance: 18, milliseconds: EVENTS.cut.effects.partHalves.milliseconds };
// 飞蛾绕着至少亮着 MOTH_BLOCKS 块的机器部分飞；早上绕着店门的光
const MOTHS_PER_PART = 2;
const MOTH_BLOCKS = 3;
const MOTHS_AT_DOOR = 3;
// 光柱的中心离一个人这么近的时候，他用手挡住眼睛
const SQUINT_DISTANCE = 120;
// 街道的窗户一扇接一扇改变的时候，走过的部分从 0 到 1
const { width: STREET_WIDTH } = TUNING.view;
const CLOSING_WINDOWS_MILLISECONDS = EVENTS.check.effects.closeWindows.milliseconds;
// 一夜结束：windows 是窗户全部改变用的毫秒数；关门的时候，前沿的灯与刀下面的光在它们之后熄灭
const ENDING_MILLISECONDS = { windows: 500, footlights: 500, pool: 600 };
// 一夜结束的时候前沿的灯：付得起房租时全部亮着，关门时全部熄灭
const ENDING_FOOTLIGHTS = { rentPaid: 'all', shopClosed: 'none' };
const SHELF_Y = 268;
// 电表的消息在最上面一行的下面，光圈在消息的下面找，所以两者同时看得见；说的话在窗户的下面、邻居的上面。
// 说的话从 NOTICE_LEFT 开始，架子在它的左边；消息在画面的中间，两边是电表与 Osric 留下的东西
const NOTICE_LEFT = 252;
const WIDEST_ALARM = 712;
const ALARM_Y = 100;
const ALARM_SIZE = 34;
const SPEECH = { y: 248, right: 1268 };
// 有人靠近的时候，他的头占着平时的那一行，说的话写在他的上面，在门的招牌的左边结束
const NEAR_SPEECH = { y: 168, right: 1098 };
// Wenna 的箱子在架子的下面，果子分成两行，箱子的正面盖住下面一行的一部分
const ROOF_BOX = { x: 150, y: 392, scale: 0.86, fromX: 70, spacing: 40, rowY: [326, 358], rowLength: 5 };
// 案板上的箱子正面，盖住果子的下半部分
const BOX_FRONT_Y = 586;
// 盖子的中心在箱子正面的上边缘
const LID_OFFSET_Y = -40;
// 店门上面的招牌，right 是门的右边缘
const DOOR_SIGN = { right: 1272, y: 188 };
// Osric 留下的东西站在对面的屋顶上，在电表的消息与音量的那一行之间：他的铃，或者他的摊子
const OSRIC_GIFT = { x: 1026, y: 106 };
const OSRIC_GIFT_IDS = ['warning-bell', 'rival-stall'];
// 告别的人站在柜台的最右边，第三个位置的机器部分与画面的右边缘之间
const FAREWELL_FIGURE = { x: 1236, y: 476, scale: 0.5 };
// 有故事的客人的两块牌子，在柜台的亮线下面、教学那一行的上面
const ANSWER_PLATE = { width: 330, height: 78, y: [523, 605] };
const SIGN_KEYS = { wild: 'signWild', sealed: 'signSealed' };

const random = () => Phaser.Math.RND.frac();
const range = (count) => Array.from({ length: count }, (unused, index) => index);

// 一个星期里电表上最多有几个点
const HIGHEST_DOT_COUNT = Math.max(...NIGHTS.map(({ id }) => createNightRules(TUNING, { nightId: id, sign: 'wild' }).meter.dots));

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
    // 画面上的动作的时间，规则不读取它
    this.clock = createClock(this);
    // 每个位置在上一步是不是在探照灯的黑暗里
    this.wasDark = TUNING.layout.seatX.map(() => false);
    this.ending = null;
    this.updateGround = addGround(this, 'play');
    this.showWalker = addWalkerAtHome(this);
    this.showMoths = addMoths(this, MOTHS_PER_PART * TUNING.layout.seatX.length);
    addVolumeKeys(this);
    // 目标紧接着背景画出，所以每个人与物件都在它的上面
    this.addCount(COUNTS.goalX, 0.5, t(MODE_GOAL_KEYS[this.mode]), SIZES.smallestText);

    // 一夜的规则与全部可变状态，形状见 nights.js 与 rules.js。scene 每次 start 都会重新执行 create，状态随之重建
    this.prepareNight(this.ledger.week);
    // neighbourFigures[seat] 是坐在这个位置的邻居的图形，没有人的时候是 null
    this.neighbourFigures = this.state.seats.map(() => null);
    // leavingWays[seat] 是最后一个离开这个位置的人的果子的种类，他的光还在墙上的时候使用它
    this.leavingWays = this.state.seats.map(() => null);
    // 最近一次得到果子的人的窗户是第几扇
    this.newWindowIndex = null;
    this.nearView = null;
    this.speakingFigure = null;
    // 已经离开座位、还在画面上的图形
    this.leavingFigures = [];
    this.answerPlates = [];
    this.questionStatus = 'none';
    this.createShop();
    this.createBoard();
    this.sparks = addSparks(this).setDepth(MARK_DEPTH);
    this.refusalMark = this.add.image(0, 0, 'refused').setDepth(MARK_DEPTH).setVisible(false);
    this.createHud();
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
    const { cut, sign: signLabel, tool } = CONTROL_LABELS[this.inputs[0]];
    const labels = { open: cut, sign: signLabel, tool };
    this.morning = openMorning(this, this.week, labels, (sign, toolId) => {
      this.morning = null;
      this.prepareNight(openShop(TUNING, this.week, sign, toolId));
      this.setShopVisible(true);
      this.showShop();
      this.lessons.show();
      this.refresh();
    });
  }

  // 早上的时候刀与架子收起来，箱子由 refreshShelf 收起来
  setShopVisible(isVisible) {
    for (const object of [this.knife, ...this.shelfObjects]) object.setVisible(isVisible);
  }

  // ---- 创建 ----

  createShop() {
    const { shelfX } = TUNING.layout;
    const board = this.add.rectangle(shelfX, SHELF_Y + 30, 200, 8, PALETTE.body);
    followLook(board, () => board.setFillStyle(PALETTE.body));
    this.shelfPieces = range(TUNING.shelf.places).map((index) =>
      this.add.image(shelfX - 48 + index * 96, SHELF_Y, fruitTexture('wild')).setScale(0.38),
    );
    this.shelfObjects = [board, ...this.shelfPieces];

    const { fromX, spacing, rowY, rowLength } = ROOF_BOX;
    this.boxPieces = range(TUNING.gifts['roof-box'].pieces).map((index) =>
      this.add.image(fromX + (index % rowLength) * spacing, rowY[Math.floor(index / rowLength)], wantTexture('wild')).setScale(0.5),
    );
    this.roofBox = this.add.image(ROOF_BOX.x, ROOF_BOX.y, 'roof-box').setScale(ROOF_BOX.scale);
    this.roofBoxLid = this.add.image(ROOF_BOX.x, ROOF_BOX.y + LID_OFFSET_Y * ROOF_BOX.scale, 'box-lid').setScale(ROOF_BOX.scale);
    // 切了一半、放在主人前面等着的果子
    this.waitingPieces = this.state.seats.map((neighbour, seat) =>
      this.add.image(this.placeX(seat), 512, fruitTexture('sealed')).setScale(0.4).setDepth(BOARD_DEPTH).setVisible(false),
    );
    this.toolImages = [];

    this.meterBox = this.add.image(METER.x, METER.y, 'meter');
    this.meterDots = range(HIGHEST_DOT_COUNT).map((index) => this.add.image(METER.dotX + index * METER.dotSpacing, METER.dotY, 'dot').setScale(0.8).setData({ homeY: METER.dotY }));
    // 在街上找的光圈，位置由 refreshMeter 计算；扫过柜台的光柱，位置由 sweep 这个 effect 改变
    this.spot = this.add.image(SPOT.x, SPOT.y, 'spot').setScale(SPOT.scale).setVisible(false);
    // 光柱找到了刀下面的 wild，它离开那里之前案板是空的
    this.isPieceTaken = false;
    // 墙上的一段由背景画在人的后面，这里只有柜台上的一段
    this.beam = this.add.image(0, COUNTER_TOP, 'beam').setOrigin(0.5, 0).setAlpha(BEAM_ALPHA).setDepth(MARK_DEPTH).setVisible(false);
    // 光柱的左右两条边线在人的前面，从墙的上边缘一直到光柱的下边缘
    this.beamEdges = [false, true].map((isRight) =>
      this.add.image(0, BEAM_EDGE.top, 'beam-edge').setOrigin(isRight ? 0 : 1, 0).setFlipX(isRight).setDepth(MARK_DEPTH).setVisible(false),
    );
    this.osricGift = this.add.image(OSRIC_GIFT.x, OSRIC_GIFT.y, OSRIC_GIFT_IDS[0]);
  }

  // 招牌、工具、电表的罚金与 Osric 留下的东西，在开门的时候按这一夜的规则换成新的样子
  showShop() {
    const { sign, tools, gifts, meter } = this.rules;
    this.doorSign.setText(t(SIGN_KEYS[sign]));
    this.fineText.setText(t('caughtTag', { coins: meter.fineCoins }));
    const osricGift = OSRIC_GIFT_IDS.find((id) => gifts.includes(id));
    this.osricGift.setVisible(osricGift !== undefined);
    if (osricGift !== undefined) this.osricGift.setTexture(osricGift);
    for (const image of this.toolImages) image.destroy();
    this.toolImages = tools.map((toolId, index) => this.add.image(52 + index * 84, 664, toolTexture(toolId)));
  }

  createBoard() {
    const x = this.placeX(this.state.place);
    // 一件果子最多分成 cuts + 1 条，每一条是同一个 texture 的一部分
    const sliceCount = Math.max(...Object.values(TUNING.ways).map(({ cuts }) => cuts)) + 1;
    this.slices = range(sliceCount).map(() => this.add.image(x, BOARD_Y, fruitTexture('wild')).setDepth(BOARD_DEPTH).setVisible(false));
    this.glow = this.add.image(x, BOARD_Y, 'glow').setDepth(BOARD_DEPTH + 1).setVisible(false);
    this.boxFront = this.add.image(x, BOX_FRONT_Y, 'roof-box').setDepth(BOARD_DEPTH + 1).setVisible(false);
    this.boxFrontLid = this.add.image(x, BOX_FRONT_Y + LID_OFFSET_Y, 'box-lid').setDepth(BOARD_DEPTH + 1).setVisible(false);
    this.knife = this.add.image(x, KNIFE_Y, KNIFE_LOOKS.normal).setDepth(KNIFE_DEPTH).setData({ homeX: x, homeY: KNIFE_Y });
  }

  // 钱、房租、目标与时间在同一行，右边是两个控件
  addCount(x, originX, content, size) {
    return addText(this, x, COUNTS.y, content, size).setPadding(0, COUNTS.paddingY).setOrigin(originX, 0.5);
  }

  createHud() {
    const { width } = TUNING.view;
    this.coinsText = this.addCount(COUNTS.coinsX, 0, '', 36).setDepth(HUD_DEPTH).setData({ homeX: COUNTS.coinsX });
    this.addCount(COUNTS.rentX, 0, t('rentDue', { coins: rentOf(this.week) }), SIZES.smallestText).setDepth(HUD_DEPTH);
    this.timeText = this.addCount(COUNTS.timeRight, 1, '', SIZES.smallestText).setDepth(HUD_DEPTH);
    this.fineText = addText(this, METER.fineX, METER.fineY, '', SIZES.smallestText).setPadding(0).setOrigin(0, 0.5).setDepth(HUD_DEPTH);
    this.boardText = addText(this, 0, BOARD_TEXT.y, '', SIZES.smallestText, 'loss').setOrigin(0.5).setDepth(MARK_DEPTH).setVisible(false);
    this.doorSign = addText(this, DOOR_SIGN.right, DOOR_SIGN.y, '', 34, 'other').setOrigin(1, 0.5).setDepth(HUD_DEPTH);
    this.showShop();

    // 有名字的人说的话，与电表的消息，每一种只有一行
    // 说的话的底板高 48，正好在窗台与人之间
    this.speech = addText(this, 0, SPEECH.y, '', SIZES.smallestText, 'gain').setPadding(14, 7).setOrigin(0.5).setDepth(SPEECH_DEPTH).setVisible(false);
    this.alarm = addText(this, width / 2, ALARM_Y, '', ALARM_SIZE, 'loss').setOrigin(0.5).setDepth(HUD_DEPTH).setVisible(false);
    this.farewellFigure = this.add.image(FAREWELL_FIGURE.x, FAREWELL_FIGURE.y, personTexture('baker'));
    this.farewellFigure.setScale(FAREWELL_FIGURE.scale).setData('person', 'baker').setVisible(false);

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
    this.lookControl = addLookControl(this, 'corner');
    this.lookControl.text.setDepth(HUD_DEPTH);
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
    this.clock.advance(delta);
    this.readPads();
    if (this.morning !== null) {
      // 门上的招牌在选的时候就跟着改变
      this.doorSign.setText(t(SIGN_KEYS[this.morning.state.sign]));
      this.morning.advance(delta / 1000);
      this.refreshGround();
      return;
    }
    if (this.state.finished) {
      // 一夜结束的那一刻，光柱可能还在街上
      this.refreshGround();
      return;
    }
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
        happen(this, 'arrive', { neighbour: this.neighbourFigures[seat], seat });
        const { lineKey, nameKey } = NAMED_NEIGHBOURS[neighbour.person] ?? {};
        if (lineKey !== undefined && !this.speech.visible) this.speak('greeting', this.placeX(seat), nameKey, lineKey);
      },
      visit: () => {
        this.neighbourFigures[seat] = this.addNeighbour(this.placeX(seat), neighbour);
        this.speak('visit', this.placeX(seat), storyById(neighbour.visit.story).nameKey, neighbour.visit.lineKey, { neighbour: this.neighbourFigures[seat], seat });
      },
      answer: () => this.showAnswer(happening),
      farewell: () => {
        const { person, story, lineKey } = happening.visit;
        this.farewellFigure.setData('person', person).setVisible(true);
        this.refreshDark();
        this.time.delayedCall(TUNING.visits.endSeconds * 1000, () => this.farewellFigure.setVisible(false));
        this.speak('farewell', FAREWELL_FIGURE.x, storyById(story).nameKey, lineKey);
      },
      cut: () => {
        const { way, cutNumber, isHelped, paid } = happening;
        const isLastCut = cutNumber === this.rules.ways[way].cuts;
        happen(this, isHelped ? 'handCut' : 'cut', { x: this.placeX(place), y: BOARD_Y, way, cutNumber, isLastCut, knife: this.knife, neighbour: this.neighbourFigures[place] ?? null });
        if (paid > 0) happen(this, 'stockPaid', { notice: this.boardTextAt(place), words: t('stockPaid', { coins: paid }) });
      },
      dull: () => happen(this, 'dull', { x: this.placeX(place), y: BOARD_Y, knife: this.knife, neighbour: this.neighbourFigures[place] ?? null, notice: this.boardTextAt(place), words: t('cutMissed') }),
      refused: () => happen(this, 'refused', { x: this.placeX(place), y: KNIFE_Y, mark: this.refusalMark }),
      shelved: () => happen(this, 'shelved', { target: this.shelfPieces[Math.max(0, this.state.shelf.length - 1)] }),
      made: () => happen(this, 'made', { target: this.shelfPieces[Math.max(0, this.state.shelf.length - 1)] }),
      handed: () => {
        this.lessons.learn('ready');
        happen(this, 'handed', { knife: this.knife });
      },
      sale: () => {
        this.lessons.learn('cut');
        if (neighbour.way === 'sealed') this.lessons.learn('sealed');
        if (happening.thanks === 0 && !happening.isGift) {
          happen(this, 'latePay', { notice: this.boardTextAt(seat), words: t('latePay', { coins: this.rules.light.thanksCoins }) });
        }
        const figure = this.takeFigure(seat);
        figure.setLight({ way: neighbour.way, litCount: TUNING.light.blocks, mood: 'served' });
        // 果子已经给了这个人，所以他不再举着想要的果子
        figure.getData('want').setVisible(false);
        this.leavingWays[seat] = neighbour.way;
        this.newWindowIndex = this.newestWindowIndex();
        happen(this, 'sale', { words: `+${happening.coins}`, figure, neighbour: figure, seat, coinsText: this.coinsText, homeWindow: this.windowCentre(this.newWindowIndex) });
      },
      lightOut: () => {
        const figure = this.takeFigure(seat);
        figure.setLight({ way: neighbour.way, litCount: 0, mood: 'worried' });
        if (isAsking(neighbour)) this.speech.setVisible(false);
        const words = happening.coins === 0 ? t('guestLeft') : t('guestLost', { coins: -happening.coins });
        this.leavingWays[seat] = neighbour.way ?? 'sealed';
        happen(this, 'lightOut', { words, figure, neighbour: figure, seat });
      },
      checkNear: () => this.warn('checkNear', t('checkNear')),
      check: () => this.warn('check', t(this.state.boxLeft > 0 ? 'checkComesBox' : 'checkComes'), { dots: this.meterDots }),
      bell: () => this.warn('bell', t(this.state.boxLeft > 0 ? 'bellRingsBox' : 'bellRings')),
      caught: () => {
        this.isPieceTaken = true;
        const words = happening.coins === 0 ? t('caughtFree') : t('caught', { coins: -happening.coins });
        this.warn('caught', words, { beam: this.beam, x: this.placeX(place), y: BOARD_Y, coinsText: this.coinsText });
      },
      checkPasses: () => {
        this.isPieceTaken = false;
        this.warn('checkPasses', t(happening.taken > 0 ? 'shelfTaken' : 'checkPasses'), { beam: this.beam, x: this.placeX(place) });
      },
    };
    HANDLERS[id]();
  }

  showAnswer({ seat, neighbour, answer }) {
    const { story } = neighbour.visit;
    const { nameKey, replies } = storyById(story);
    this.speak('answer', this.placeX(seat), nameKey, replies[answer]);
    const figure = this.neighbourFigures[seat];
    // Osric 收下果子之后，被叫来的探照灯不来了
    if (answer === 'serve') this.alarm.setVisible(false);
    if (answer !== 'refuse') {
      const { way } = this.state.seats[seat];
      figure.getData('want').setTexture(wantTexture(way)).setVisible(true);
      return;
    }
    this.takeFigure(seat);
    figure.destroy();
  }

  // x 是说话的人的位置
  speak(eventId, x, nameKey, lineKey, details = {}) {
    const words = t('speech', { name: t(nameKey), words: t(lineKey) });
    happen(this, eventId, { ...details, notice: this.speech, words });
    this.speakerX = x;
    this.placeSpeech();
  }

  // 一句话写在说话的人上面，整行留在架子与 right 之间
  placeSpeech() {
    const { y, right } = this.nearView === null ? SPEECH : NEAR_SPEECH;
    fitWidth(this.speech, SIZES.smallestText, right - NOTICE_LEFT);
    const half = this.speech.width / 2;
    this.speech.setPosition(Math.min(Math.max(this.speakerX, NOTICE_LEFT + half), right - half), y);
  }

  // 刀在一个正在问的人前面的时候，这个人靠近柜台，nearView 是他靠近的样子，其余的时候是 null
  refreshNearView() {
    const { place, finished } = this.state;
    const figure = !finished && isAsking(facedNeighbour(this.state)) ? this.neighbourFigures[place] : null;
    for (const other of this.neighbourFigures) if (other !== null && other !== figure) other.setNear(false);
    const nearView = figure === null ? null : figure.setNear(true);
    if (nearView === this.nearView) return;
    this.nearView = nearView;
    // 走近看的人开口说话；还在升起的人站好之后再说，见 refreshPeople
    this.speakingFigure = figure;
    if (this.speech.visible) this.placeSpeech();
  }

  warn(eventId, words, details = {}) {
    happen(this, eventId, { ...details, notice: this.alarm, words });
    fitWidth(this.alarm, ALARM_SIZE, WIDEST_ALARM);
  }

  // 一刀的结果写在案板的下面；架子前面的写在工具的右边
  boardTextAt(place) {
    return this.boardText.setX(place === SHELF ? BOARD_TEXT.shelfX : this.placeX(place));
  }

  // 离开的邻居的图形由 effect 移走，这个位置空出来
  takeFigure(seat) {
    const figure = this.neighbourFigures[seat];
    this.neighbourFigures[seat] = null;
    figure.setNear(false);
    this.leavingFigures = [...this.leavingFigures.filter(({ active }) => active), figure];
    return figure;
  }

  // 画出来的人。同一个 stranger 已经在画面上的时候，新来的人使用另一个 stranger 的样子：先选画面上没有的，再选只是正在离开的
  drawnPerson(person) {
    if (!STRANGERS.includes(person)) return person;
    const personsOf = (figures) => figures.filter((figure) => figure !== null && figure.active).map((figure) => figure.getData('person'));
    const seated = personsOf(this.neighbourFigures);
    const shown = [...seated, ...personsOf(this.leavingFigures)];
    const first = STRANGERS.indexOf(person);
    const candidates = STRANGERS.map((unused, index) => STRANGERS[(first + index) % STRANGERS.length]);
    return candidates.find((candidate) => !shown.includes(candidate)) ?? candidates.find((candidate) => !seated.includes(candidate));
  }

  // 有故事的客人在回答之前没有要买的果子，身上的光是 sealed 的颜色
  addNeighbour(x, neighbour) {
    const want = this.add.image(WANT.x, WANT.y, wantTexture(neighbour.way ?? 'sealed')).setVisible(neighbour.way !== null);
    const person = this.drawnPerson(neighbour.person);
    return addNeighbourFigure(this, x, NEIGHBOUR_Y, { person, part: neighbour.part }).add(want).setData({ want });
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
      figure.setLight({ way: neighbour.way, litCount, mood: isAlarmed ? 'worried' : 'waiting', isBlinking });
    });
    this.refreshNearView();
    this.refreshShelf();
    this.refreshAnswers();
    this.refreshQuestion();
    if (this.morning === null) this.refreshBoard();
    this.refreshMeter();
    this.refreshGround();
  }

  // 光柱出现的时候整条街变暗，它的中心离开 x 之后那里的光才回来。减少动态效果时，全部的光在光柱消失的时候一起回来
  isDarkAt(x) {
    return this.beam.visible && (this.reducedMotion || this.beam.x > x - SWEPT_DISTANCE);
  }

  // 街道变暗的时候，每个人身上的光也熄灭，正在离开的与告别的人也一样。告别的人得到了光，它是 sealed 的颜色
  refreshDark() {
    for (const figure of [...this.neighbourFigures, ...this.leavingFigures]) if (figure?.active) figure.setDark(this.isDarkAt(figure.x));
    const { farewellFigure } = this;
    const person = farewellFigure.getData('person');
    const light = personLight('sealed', TUNING.light.blocks, this.isDarkAt(farewellFigure.x));
    const origin = personOrigin(person);
    farewellFigure.setTexture(personTexture(person, 'served', light)).setOrigin(origin.x, origin.y);
  }

  // 一个位置上的光，形状见 src/look.js 的 grounds。坐着的人的光在他到来的时候从中间打开，然后呼吸；
  // 空着的位置上，得到果子的人的光满着停留片刻，光熄灭的人的光收到中间
  lightsAt(seat, neighbour, isFaced) {
    const { clock } = this;
    const { blocks } = this.rules.light;
    const x = this.placeX(seat);
    const steady = { outerShare: 1, innerGrowth: 0, isFullInk: false };
    if (neighbour !== null) {
      const litCount = litBlocks(neighbour, this.rules);
      const outerShare = openShare(clock.elapsed(arrivalKey(seat)), OPENING_MILLISECONDS);
      const innerGrowth = this.reducedMotion ? 0 : lightGrowth(clock.seconds, litCount);
      return [{ ...steady, x, way: neighbour.way ?? 'sealed', litShare: litCount / blocks, isFaced, outerShare, innerGrowth }];
    }
    const way = this.leavingWays[seat];
    if (clock.elapsed(servedKey(seat)) !== null) return [{ ...steady, x, way, litShare: 1, isFaced: true, isFullInk: clock.elapsed(fullInkKey(seat)) !== null }];
    const lostFor = clock.elapsed(lostKey(seat));
    if (lostFor === null || lostFor >= CLOSING_MILLISECONDS || this.reducedMotion) return [];
    return [{ ...steady, x, way, litShare: 1 / blocks, isFaced, outerShare: closeShare(lostFor, CLOSING_MILLISECONDS) }];
  }

  // 刚刚得到果子的人的家的窗户是第几扇
  newestWindowIndex() {
    const { servedWays, lostCount } = this.state;
    return servedWays.length - lostCount - 1;
  }

  // 第 index 扇窗户的中心，没有这扇窗户的时候是 null，例如全部窗户都已经亮起
  windowCentre(index) {
    const place = HOUSE_WINDOWS[index];
    return place === undefined ? null : { x: place.left + WINDOW.width / 2, y: place.top + WINDOW.height / 2 };
  }

  refreshGround() {
    this.refreshDark();
    const { seats, place, servedWays, lostCount } = this.state;
    const { clock, ending, reducedMotion } = this;
    const seconds = reducedMotion ? 0 : clock.seconds;
    const lights = seats.flatMap((neighbour, seat) => (this.isDarkAt(this.placeX(seat)) ? [] : this.lightsAt(seat, neighbour, seat === place)));
    const knifeX = this.placeX(place);
    const isMorning = this.morning !== null;
    const closingFor = clock.elapsed(CLOSING_KEY);
    // 关门的时候 name 的光是不是已经熄灭
    const isOut = (name) => ending === 'shopClosed' && (clock.elapsed(ENDING_KEY) ?? Infinity) >= ENDING_MILLISECONDS[name];
    this.refreshPeople();
    for (const edge of this.beamEdges) edge.setVisible(this.beam.visible).setX(this.beam.x);
    const windowInks = this.windowInks({ servedWays, lostCount, ending }, seconds);
    const isSearched = this.state.meter.lightSecondsLeft !== null || this.beam.visible;
    this.showMoths(seconds, this.mothCentres());
    // 减少动态效果、探照灯被叫来与一夜结束的时候，没有人在家里走过
    const hasWalker = !reducedMotion && !isSearched && ending === null;
    this.showWalker(seconds, hasWalker ? HOUSE_WINDOWS.filter((place, index) => (windowInks[index] ?? null) !== null) : []);
    this.updateGround({
      seconds,
      windowInks,
      lights,
      lossColumns: seats.flatMap((neighbour, seat) => (clock.elapsed(lostKey(seat)) === null ? [] : [this.placeX(seat)])),
      poolGrowth: breathGrowth(seconds, POOL_BREATH_SECONDS),
      isPoolWeak: clock.elapsed(CRACKS_KEY) !== null,
      doorGrowth: breathGrowth(seconds, POOL_BREATH_SECONDS),
      footlightPhase: isOut('footlights') || ending === 'rentPaid' ? ENDING_FOOTLIGHTS[ending] : footlightPhaseAt(seconds),
      searchedFromX: closingFor === null ? 0 : STREET_WIDTH * (1 - closingFor / CLOSING_WINDOWS_MILLISECONDS),
      poolX: isMorning || isOut('pool') || this.isDarkAt(knifeX) ? null : knifeX,
      beamX: this.beam.visible ? this.beam.x : null,
      isDoorLit: isMorning || this.farewellFigure.visible,
      isMorning,
      isSearched,
    });
  }

  // 每只飞蛾的中心，见 street-life.js。一个人的光只剩两块的时候，他的飞蛾去最亮的人那里；街道变暗的时候它们不见了
  mothCentres() {
    if (this.morning !== null) return Array.from({ length: MOTHS_AT_DOOR }, () => MORNING_LIGHT);
    if (this.beam.visible) return [];
    const { seats } = this.state;
    const litCounts = seats.map((neighbour) => (neighbour === null ? 0 : litBlocks(neighbour, this.rules)));
    const brightest = litCounts.indexOf(Math.max(...litCounts));
    if (litCounts[brightest] < MOTH_BLOCKS) return [];
    return seats.flatMap((neighbour, seat) => {
      if (neighbour === null) return [];
      const centre = partCentre(this.neighbourFigures[litCounts[seat] < MOTH_BLOCKS ? brightest : seat]);
      return Array.from({ length: MOTHS_PER_PART }, () => centre);
    });
  }

  // 每扇窗的 ink。一夜里亮着的窗轮流熄灭片刻。刚刚得到果子的人的窗在框出现之前是熄灭的，框还在的时候一直亮着。
  // 一夜结束的时候，付得起房租的街道从左到右亮起来，关门的街道从右到左熄灭
  windowInks(night, seconds) {
    const inks = nightWindows(night);
    if (night.ending === null) {
      if (this.reducedMotion) return inks;
      const newWindowFor = this.clock.elapsed(NEW_WINDOW_KEY);
      if (newWindowFor === null) return winkWindows(inks, seconds, this.newWindowIndex);
      const isOpen = newWindowFor >= EVENTS.sale.effects.openWindow.delayMilliseconds;
      const shown = isOpen ? inks : inks.map((ink, index) => (index === this.newWindowIndex ? null : ink));
      return winkWindows(shown, seconds, this.newWindowIndex);
    }
    const endingFor = this.clock.elapsed(ENDING_KEY);
    if (endingFor === null) return inks;
    const share = endingFor / ENDING_MILLISECONDS.windows;
    const isChanged = ({ left }) => (night.ending === 'rentPaid' ? left < STREET_WIDTH * share : left >= STREET_WIDTH * (1 - share));
    const before = nightWindows({ ...night, ending: null });
    return HOUSE_WINDOWS.map((place, index) => (isChanged(place) ? inks : before)[index] ?? null);
  }

  // 等着的人看着刀，光柱靠近的时候挡住眼睛，光回来的时候跳一下；付得起房租的时候举起手
  refreshPeople() {
    const { clock, beam, reducedMotion } = this;
    const knifeX = this.placeX(this.state.place);
    this.neighbourFigures.forEach((figure, seat) => {
      if (figure === null) return;
      const towardsKnife = figure.x < knifeX ? 'right' : 'left';
      figure.setRest({ seconds: clock.seconds, gaze: figure.x === knifeX ? 'down' : towardsKnife, isStill: reducedMotion });
      const isDark = this.isDarkAt(figure.x);
      const isBack = this.wasDark[seat] && !isDark;
      this.wasDark[seat] = isDark;
      if (isBack) playShortAct(this, figure, 'hop');
      if (figure === this.speakingFigure && !this.tweens.isTweening(figure)) {
        playShortAct(this, figure, 'speak');
        this.speakingFigure = null;
      }
      if (clock.elapsed(figure) !== null || this.tweens.isTweening(figure)) return;
      const isSquinting = beam.visible && Math.abs(beam.x - figure.x) < SQUINT_DISTANCE;
      const restingAct = this.ending === 'rentPaid' ? 'raise' : 'none';
      figure.setAct(isSquinting ? 'squint' : restingAct);
    });
  }

  refreshShelf() {
    const { shelf, boxLeft } = this.state;
    this.shelfPieces.forEach((image, index) => {
      image.setVisible(index < shelf.length && this.morning === null);
      if (index < shelf.length) image.setTexture(fruitTexture(shelf[index]));
    });
    // 探照灯被叫来的时候箱子盖上，里面的果子看不见
    const isClosed = this.state.meter.lightSecondsLeft !== null;
    this.boxPieces.forEach((image, index) => image.setVisible(index < boxLeft && !isClosed && this.morning === null));
    this.roofBox.setVisible(this.rules.boxPieces > 0 && this.morning === null);
    this.roofBoxLid.setVisible(this.roofBox.visible && isClosed);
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
    // 牌子打开的时候，点按只回答问题
    this.lookControl.takeTaps(!isShown);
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
    const isResting = state.stuckSecondsLeft > 0 || state.restSecondsLeft > 0;
    const usualLook = isResting ? KNIFE_LOOKS.cooling : KNIFE_LOOKS.normal;
    this.knife.setTexture(this.reducedMotion && isResting ? KNIFE_LOOKS.dash : usualLook).setVisible(!isAsking(facedNeighbour(state)));
    // 现成的果子不用等光：它整个躺在案板上，任何一次按下都把它递出去
    const source = readySource(state);
    const isReady = source !== null;
    const isBoardSwept = this.isPieceTaken && this.beam.visible && this.beam.x > x - SWEPT_DISTANCE;
    const isBoxClosed = source === 'box' && state.meter.lightSecondsLeft !== null;
    this.glow.setVisible(piece !== null && !isReady && !isBoardSwept);
    this.boxFront.setX(x).setVisible(source === 'box');
    this.boxFrontLid.setX(x).setVisible(isBoxClosed);
    const boardLesson = piece?.way === 'sealed' ? 'sealed' : null;
    this.lessons.showBoard(isReady ? 'ready' : boardLesson, piece?.cuts);
    if (piece === null || isBoardSwept || isBoxClosed) {
      for (const slice of this.slices) slice.setVisible(false);
      return;
    }

    const { width, height } = FRUIT_SIZE;
    const { cuts, cutsLeft, way } = piece;
    const cutsDone = isReady ? cuts : cuts - cutsLeft;
    const sliceWidth = width / (cuts + 1);
    // 下一刀离果子中心的距离，左边是负数
    const nextCutOffset = isReady ? 0 : (cutsDone + 1) * sliceWidth - width / 2;
    // 刚切开的一刀，左边的部分跳开 HALVES_JUMP.distance，再靠拢
    const halvesFor = this.clock.elapsed(HALVES_KEY);
    const jumpGap = halvesFor === null ? 0 : HALVES_JUMP.distance * (1 - halvesFor / HALVES_JUMP.milliseconds);
    this.slices.forEach((slice, index) => {
      slice.setVisible(index <= cuts);
      if (index > cuts) return;
      const gap = isReady || index >= cutsDone ? 0 : SLICE_GAP * (cutsDone - index) + jumpGap;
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

  // 电表的点是一把能数的尺：全亮的时候探照灯被叫来，一个光圈在街上来回找。光圈的位置不说出它什么时候扫过柜台。
  // 减少动态效果时，光圈停在 restX
  refreshMeter() {
    const { meter, elapsedSeconds } = this.state;
    this.meterDots.forEach((image, index) => {
      image.setVisible(index < this.rules.meter.dots).setTexture(index < meter.lit ? 'dot-lit' : 'dot');
    });
    this.spot.setVisible(meter.lightSecondsLeft !== null);
    if (this.reducedMotion) this.spot.setPosition(SPOT.restX, SPOT.y);
    else this.spot.setPosition(SPOT.x + Math.sin(elapsedSeconds * 2.6) * SPOT.travelX, SPOT.y + Math.sin(elapsedSeconds * 4.1) * SPOT.travelY);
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
