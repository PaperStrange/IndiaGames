import * as Phaser from 'phaser';
import { addText, drawClock, fitWidth, PALETTE, paneEnd, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, CONTROL_POSITIONS, makeTouchTarget, onKeyPress, readInputs } from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { CONTROL_LABEL_KEYS } from '../keys.js';
import { addLessons, countSmash, WALK_LESSON_SECONDS } from '../lessons.js';
import { createPartner } from '../partner.js';
import { givenWords, goalWords, roundLineWords, roundNameWords } from '../round-words.js';
import { createRoundState, step } from '../rules.js';
import { afterRound, panesGivenIn, roundNameAt, startsClosedIn } from '../sitting.js';
import { smashTextKey } from '../smash-words.js';
import { STEPS_PER_SECOND } from '../steps.js';
import { countStep, createTally, togetherShare } from '../tally.js';
import { TUNING } from '../tuning.js';
import { createTurnWatch, watchTurn } from '../turn-watch.js';
import { createWayWatch, isWaiting, showsWay, watchWay } from '../way-watch.js';
import { ClosedLaneSigns } from './closed-lane.js';
import { smashPlace, STREET_DEPTHS, StreetView } from './street-view.js';

const STEP_SECONDS = 1 / STEPS_PER_SECOND;
const HUD_DEPTH = 90;
const HUD_HEIGHT = 64;
// HUD 的底板伸到画面外面，震动的时候边缘没有缝
const SHAKE_MARGIN = 40;
const GOAL_PLACE = { x: 8, y: 32, widest: 472 };
// 这次坐下来送到第一块玻璃之后，下一块往哪里送的那一句代替目标，显示这么久
const NEXT_PANE_SECONDS = 2.6;
// 时钟的每一段上面是这一段时间里要送到的玻璃：玻璃已经填满而下面的一段还是白色，两个人就领先
const CLOCK_BAR = { x: 540, y: 44, width: 420, height: 13 };
const OUTLINE_Y = 23;
const OUTLINE_SCALE = 0.84;
const TIME_PLACE = { x: 974, y: 32 };
// 街名、说明、街让出一块玻璃的那一句。卡车道的地面上画着玻璃与路的宽度（见 street-view.js），那条街的文字在它们的上面
const BANNER = { nameY: 250, lineY: 340, givenY: 410, givenSize: 36 };
const TRUCK_BANNER = { nameY: 130, lineY: 212, givenY: 269, givenSize: 30 };
// 一次坐下来第一次到卡车街的时候，新内容的那一句在说明的下面；街让出玻璃的时候，它再往下
const NEW_TRUCKS_Y = { alone: 270, belowGiven: 324 };
const FIRST_TRUCK_ROUND = 2;
const PULLED_WORDS_ABOVE_FEET = 208;
const CARS_COMING_PLACE = { x: 640, y: 250 };
const TIRED_WORDS_ABOVE_FEET = 250;
// 文字离开搭档这么远，两个人同时累了的时候，两段文字并排显示
const TIRED_WORDS_ASIDE = 44;
const tiredWordsPlace = (workers, player) => ({
  x: workers[player].x + Math.sign(workers[player].x - workers[1 - player].x) * TIRED_WORDS_ASIDE,
  y: workers[player].y - TIRED_WORDS_ABOVE_FEET,
});

// 一局：每一步把两个玩家的操作交给 rules.js 的 step，画出它返回的 round，把每个 event 交给 happen。
// 每一件事的声音与画面写在 src/events.js 里。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：
  //   mode, inputs   一局的 mode，以及每个玩家的输入方式，session log 用它们读懂记录
  //   partner        'person' 或 'computer'，玩家 2 由谁担任，见 partner.js
  //   sitting        见 sitting.js，说明这是第几局
  //   seed           这一局的随机序列，同样的 seed 与同样的按键得到同样的一局
  //   secondVersion  打开的 SECOND_VERSION 的名称
  create(data) {
    const { width } = TUNING.view;
    this.roundData = data;
    this.roundName = roundNameAt(data.sitting.roundNumber);
    // 规则函数返回新的 round，scene 每一步都把 this.state 换成新的 round
    this.panesGiven = panesGivenIn(data.sitting);
    this.state = createRoundState(this.roundName, data.seed, data.secondVersion, this.panesGiven, startsClosedIn(data.sitting, data.partner));
    this.tally = createTally();
    this.walkedSeconds = [0, 0];
    this.introSecondsLeft = this.state.tuning.intro.seconds;

    const isComputer = data.partner === 'computer';
    this.decidePartner = isComputer ? createPartner({ roundName: this.roundName, seed: data.seed }) : null;

    this.street = new StreetView(this, this.state, { hasStreet: true, hudHeight: HUD_HEIGHT, hasPartnerSign: isComputer });
    // 电脑担任的玩家 2 没有教学
    this.lessons = addLessons(this, isComputer ? CONTROL_LABEL_KEYS.slice(0, 1) : CONTROL_LABEL_KEYS, data.sitting.learned, this.state.tuning.laneKinds, STREET_DEPTHS.lesson);
    // 车道关着的时候，只有轮到的人看到走路的教学
    this.closedLane = this.state.closedLane === null ? null : new ClosedLaneSigns(this, this.state, HUD_DEPTH);
    this.lessons.showOnlyWalk(this.state.closedLane?.puller ?? null);
    this.turnWatch = createTurnWatch();
    this.wayWatch = createWayWatch();
    this.smashCounts = {};
    this.sparks = addSparks(this);
    this.createHud(width);
    const hasTrucks = this.roundName === 'truckStreet';
    const { nameY, lineY, givenY, givenSize } = hasTrucks ? TRUCK_BANNER : BANNER;
    const isGiven = this.panesGiven > 0;
    const isNew = hasTrucks && data.sitting.roundNumber === FIRST_TRUCK_ROUND;
    this.banner = [
      addText(this, width / 2, nameY, roundNameWords(this.roundName), 72, 'chosen'),
      addText(this, width / 2, lineY, roundLineWords(this.roundName), 36, 'other'),
      ...(isGiven ? [addText(this, width / 2, givenY, givenWords(this.state.panesNeeded), givenSize, 'gain')] : []),
      ...(isNew ? [addText(this, width / 2, isGiven ? NEW_TRUCKS_Y.belowGiven : NEW_TRUCKS_Y.alone, t('newTrucks'), SIZES.smallestText, 'chosen')] : []),
    ].map((text) => text.setOrigin(0.5).setDepth(HUD_DEPTH));
    onKeyPress(this, 'P', () => this.pauseRound());
    if (isComputer) onKeyPress(this, 'ENTER', () => this.takeSeat());
  }

  // 街名还显示着的时候，第二个人按下 Enter：他代替电脑坐下，两个人自己的一局重新开始
  takeSeat() {
    if (this.introSecondsLeft <= 0) return;
    const sitting = this.registry.get('sittings').person;
    happen(this, 'start', { data: { ...this.roundData, partner: 'person', inputs: [this.roundData.inputs[0], 'keys'], sitting } });
  }

  createHud(width) {
    this.add.rectangle(-SHAKE_MARGIN, -SHAKE_MARGIN, width + SHAKE_MARGIN * 2, HUD_HEIGHT + SHAKE_MARGIN, PALETTE.edge).setOrigin(0).setDepth(HUD_DEPTH);
    const addGoalLine = (words, role) =>
      fitWidth(addText(this, GOAL_PLACE.x, GOAL_PLACE.y, words, SIZES.smallestText, role), SIZES.smallestText, GOAL_PLACE.widest).setOrigin(0, 0.5).setDepth(HUD_DEPTH);
    this.goalText = addGoalLine(goalWords(this.roundName, this.roundData.secondVersion, this.panesGiven), 'main');
    this.nextPaneText = addGoalLine(t('nextPaneBack'), 'chosen');
    this.showNextPane(0);
    const { panesNeeded } = this.state;
    this.outlines = Array.from({ length: panesNeeded }, (unused, index) =>
      this.add.image(CLOCK_BAR.x + (CLOCK_BAR.width * (index + 0.5)) / panesNeeded, OUTLINE_Y, 'outline').setScale(OUTLINE_SCALE).setDepth(HUD_DEPTH),
    );
    this.clockGraphics = this.add.graphics().setDepth(HUD_DEPTH);
    this.timeText = addText(this, TIME_PLACE.x, TIME_PLACE.y, '', 34).setOrigin(0, 0.5).setDepth(HUD_DEPTH);

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36, 'title').setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
    addVolumeKeys(this, HUD_DEPTH);
    this.refreshHud();
  }

  // 下一块往哪里送的那一句显示 seconds 秒，之后目标回来；0 立刻换回目标
  showNextPane(seconds) {
    this.nextPaneSecondsLeft = seconds;
    this.nextPaneText.setVisible(seconds > 0);
    this.goalText.setVisible(seconds <= 0);
  }

  update() {
    if (this.state.finished) return;
    if (this.introSecondsLeft > 0) {
      this.introSecondsLeft -= STEP_SECONDS;
      if (this.introSecondsLeft <= 0) {
        for (const text of this.banner) text.setVisible(false);
        this.closedLane?.update(this.state);
      }
      return;
    }

    const before = this.state;
    const inputs = readInputs();
    if (this.decidePartner !== null) inputs[1] = this.decidePartner(before);
    const { round, events } = step(before, inputs, STEP_SECONDS);
    this.state = round;
    this.tally = countStep(this.tally, before, round, inputs, events, STEP_SECONDS);
    if (before.phase === 'carry') this.noteWalking(inputs);
    this.noteTurning(round);
    this.wayWatch = watchWay(this.wayWatch, round, events, STEP_SECONDS);
    // 关着的车道前面没有路，所以没有前进的时间从打开的时候算起
    if (events.some(({ type }) => type === 'laneOpens')) this.wayWatch = createWayWatch();
    this.lessons.showOnlyWalk(round.closedLane?.puller ?? null);
    this.lessons.showWaiting(isWaiting(this.wayWatch));
    this.closedLane?.update(round);
    this.street.update(round, STEP_SECONDS, inputs, round.closedLane === null && showsWay(this.wayWatch));
    this.refreshHud();
    if (this.nextPaneSecondsLeft > 0) this.showNextPane(this.nextPaneSecondsLeft - STEP_SECONDS);
    for (const event of events) this.showEvent(event);
  }

  noteWalking(inputs) {
    for (const player of this.lessons.texts.keys()) {
      const { x, y } = inputs[player];
      if (x === 0 && y === 0) continue;
      this.walkedSeconds[player] += STEP_SECONDS;
      if (this.walkedSeconds[player] >= WALK_LESSON_SECONDS) this.lessons.learn(player, 'walk');
    }
  }

  noteTurning(round) {
    this.turnWatch = watchTurn(this.turnWatch, round);
    this.lessons.showSecond(this.turnWatch.turned && !this.turnWatch.done);
    if (this.turnWatch.done) this.learnTogether('turn');
  }

  learnTogether(id) {
    for (const player of this.lessons.texts.keys()) this.lessons.learn(player, id);
  }

  // 同一种错误第二次打碎玻璃：解决它的教学再次出现
  noteSmash(cause) {
    const { counts, recalledId } = countSmash(this.smashCounts, cause);
    this.smashCounts = counts;
    if (recalledId === null) return;
    if (recalledId === 'turn') this.turnWatch = createTurnWatch();
    this.lessons.recall(recalledId);
  }

  // event 是 rules.js 的 step 返回的一项
  showEvent(event) {
    const { workers, lastSmash, delivered, panesNeeded } = this.state;
    const ends = workers.map(paneEnd);
    const paneMiddle = { x: (ends[0].x + ends[1].x) / 2, y: (ends[0].y + ends[1].y) / 2 };
    switch (event.type) {
      case 'lift':
        happen(this, 'lift', { ...event, places: event.together ? ends : [ends[event.player]] });
        break;
      case 'passedUnder':
        happen(this, 'passedUnder', { ...event, places: [paneMiddle] });
        this.learnTogether('lift');
        break;
      case 'creak':
        happen(this, 'creak', { ...event, mark: this.street.marks[event.player] });
        break;
      case 'tiring':
        happen(this, 'tiring', {
          ...event,
          words: t('armsTired'),
          wordsPlace: tiredWordsPlace(workers, event.player),
        });
        break;
      case 'tired':
        happen(this, 'tired', {
          ...event,
          mark: this.street.marks[event.player],
          words: t('smashArms'),
          wordsPlace: tiredWordsPlace(workers, event.player),
        });
        break;
      case 'smash': {
        const place = smashPlace(lastSmash);
        happen(this, 'smash', { ...event, places: [place], words: t(smashTextKey(this.state)), wordsPlace: { x: place.x, y: place.y - 200 } });
        this.noteSmash(event.cause);
        break;
      }
      case 'delivered': {
        this.learnTogether('gap');
        const isFirst = this.roundData.sitting.panesDelivered === 0 && delivered === 1 && panesNeeded > 1;
        if (isFirst) this.showNextPane(NEXT_PANE_SECONDS);
        const words = t('deliveredCount', { delivered, needed: panesNeeded });
        happen(this, 'delivered', { ...event, places: ends, words, wordsPlace: { x: paneMiddle.x, y: paneMiddle.y - 160 } });
        break;
      }
      case 'newPane':
        happen(this, 'newPane', { ...event, places: ends });
        break;
      case 'pulled': {
        const { x, y } = workers[event.player];
        happen(this, 'pulled', { ...event, words: t('pulledWords'), wordsPlace: { x, y: y - PULLED_WORDS_ABOVE_FEET } });
        break;
      }
      case 'laneOpens':
        happen(this, 'laneOpens', { ...event, words: t('carsComing'), wordsPlace: CARS_COMING_PLACE });
        break;
      case 'roundOver':
        this.showNextPane(0);
        if (event.won) happen(this, 'roundWon', { data: this.createResult() });
        else happen(this, 'roundLost', { data: this.createResult() });
        break;
      default:
        throw new Error(`Unknown event "${event.type}"`);
    }
  }

  refreshHud() {
    const { secondsLeft, delivered, panesNeeded, tuning } = this.state;
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft - 1e-9) }));
    drawClock(this.clockGraphics, CLOCK_BAR, 1 - secondsLeft / tuning.roundSeconds, panesNeeded);
    this.outlines.forEach((outline, index) => outline.setTexture(index < delivered ? 'outline-full' : 'outline'));
  }

  // 结算画面与 session log 收到的数据。reason 是结算画面的标题在 locales.js 里的 key；sitting 已经算进这一局
  createResult() {
    const { won, delivered, panesNeeded, smashed, elapsedSeconds } = this.state;
    const { mode, partner, inputs, sitting, seed, secondVersion } = this.roundData;
    return {
      reason: won ? 'beatStreet' : 'streetWins',
      mode,
      partner,
      inputs,
      seed,
      secondVersion,
      roundName: this.roundName,
      won,
      delivered,
      panesNeeded,
      panesGiven: this.panesGiven,
      smashed,
      elapsedSeconds,
      tally: { ...this.tally, togetherShare: togetherShare(this.tally) },
      sitting: afterRound(sitting, { won, delivered, learned: this.lessons.readLearned() }),
    };
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { partner: this.roundData.partner });
  }
}
