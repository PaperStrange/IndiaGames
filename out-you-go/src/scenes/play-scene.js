import * as Phaser from 'phaser';
import {
  addFire,
  addGround,
  addHole,
  addLongThread,
  addLooseEnd,
  addMugs,
  addOpeningFrame,
  addPlayerMark,
  addRoom,
  addRug,
  addSeams,
  addText,
  holeRimOf,
  INSIDE_SIGN_TEXTURES,
  LONG_THREAD,
  MUG_PLACES,
  PALETTE,
  RING_CLOSE_TEXTURES,
  SIZES,
  STITCH_SIZE,
} from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_POSITIONS,
  controlLabelKeys,
  DUO_KEYS,
  makeTouchTarget,
  onCodePress,
  onKeyPress,
  sideOfPointer,
  trackHeldCodes,
} from '../controls.js';
import { addChips, addSign, happen, hasSign } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS, PLAYER_NAME_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { addPerson } from '../person.js';
import { aloneInside, createRoundState, dropRunUps, isFinale, isHeldByWall, isTap, isWithinWalls, leaderOf, moveOnFoot, roundEndReason, roundResult, stepRound, tenthsOf } from '../rules.js';
import { TUNING } from '../tuning.js';

// 蓄力更久的一方赢下相撞时，两个人的图形停在原地这么久。只停画面，规则与它的时钟照常前进
const CLASH_STILL_SECONDS = 0.15;
const HUD_DEPTH = 10;
// 时钟与合上的圆环在两个人的图形下面
const CLOCK_DEPTH = 2;
const PERSON_DEPTH = 3;
const MARK_DEPTH = 6;
// src/feel.js 的文字与图形使用的 depth
const EFFECT_DEPTH = 9;
// 一个人在里面、一个人在外面，两个中心隔着墙且近于 INSIDE_COVER_DISTANCE 时，两张图几乎重合。
// 这时屋里人的身体、脸和自己的标记提到对手的全部图形上面，头旁背着对手的一侧挂一座小房子，不盖住任何一张脸
const INSIDE_COVER_DISTANCE = 44;
const INSIDE_DEPTH = MARK_DEPTH + 0.5;
const INSIDE_SIGN_OFFSET = { x: 84, y: -24 };
// 每一次扔人，两个杯子跳起一针，过这么久落回
const MUG_LIFT_PIXELS = 6;
const MUG_LIFT_MILLISECONDS = 150;
// 每个玩家那一组 HUD 的左边缘（world 像素）：标记、温暖的时间与 "leads"。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [22, 742];
const LEADS_OFFSET_X = 250;
// 身上的时钟在脚的下面，头的上面留给片刻显示的文字。
// 玩家走到 LOWEST_CLOCK_PLAYER_Y 以下，或者对手紧挨着站在他的下面的时候，时钟移到头的上面：教学与对手的图形都露在外面
const CLOCK_OFFSET_Y = 74;
const LOWEST_CLOCK_PLAYER_Y = 500;
const HIGHEST_CLOCK_ABOVE_PLAYER_Y = 230;
const CLOCK_COVER = { x: 80, top: 20, bottom: 130 };
const CLOCK_ROLES = ['gainOne', 'gainTwo'];
// 最后十秒的 "×2" 在一局的时钟的左边
const FINALE_SIGN_PLACE = { x: 500, y: 32 };
const FINALE_FIRE_SCALE = 1.35;
const FIRE_FLICKER_SECONDS = 0.2;
// 保护圈的两张图轮换的间隔
const SHIELD_TEXTURES = ['shield', 'shield-turned'];
const SHIELD_FRAME_SECONDS = 0.15;

// 没有结果的冲撞的原因（rules.js 的 missReason）、画面上说明它的文字，以及它在 src/events.js 里的名称
const MISS_TEXT_KEYS = { down: 'missDown', safe: 'missSafe', small: 'missSmall', wall: 'missWall', nobody: 'missNobody' };
const MISS_EVENTS = { down: 'miss', safe: 'missSafe', small: 'miss', wall: 'missWall', nobody: 'missNobody' };
// 两个冲撞的玩家相撞之后，推开与扔出去是 src/events.js 里的这两件事
const CLASH_EVENTS = { push: 'clashPush', throw: 'clashThrow' };
// 两个人都在火旁边的时候，两个停住的时钟之间至少留出这么多 world 像素
const PAUSED_CLOCKS_GAP = { x: 124, y: 46 };

// 长线是一条向下垂的曲线，终点在玩家脚下
const THREAD_SAG = 60;
const THREAD_FOOT_OFFSET_Y = 24;
const THREAD_POINTS = 24;

// ties 的每一项是 { from, body }：从洞边 from 到玩家 body 的一条线。isTight 时线拉直。返回每条线的终点
export function drawThreads(graphics, ties, isTight) {
  graphics.clear();
  return ties.map(({ from, body }) => {
    const start = new Phaser.Math.Vector2(from.x, from.y);
    const end = new Phaser.Math.Vector2(body.x, body.y + THREAD_FOOT_OFFSET_Y);
    const control = start.clone().lerp(end, 0.5).add({ x: 0, y: isTight ? 0 : THREAD_SAG });
    graphics.lineStyle(LONG_THREAD.width, PALETTE.wall);
    new Phaser.Curves.QuadraticBezier(start, control, end).draw(graphics, THREAD_POINTS);
    return { x: end.x, y: end.y };
  });
}

// 站住的玩家四周的圆环，每过四分之一的站住的时间多合上四分之一。剩下的时间比较短的时候，它从中间的一步开始
function ringOf({ stateSecondsLeft }) {
  const stepSeconds = TUNING.dash.standSeconds / RING_CLOSE_TEXTURES.length;
  const stepsLeft = Math.min(RING_CLOSE_TEXTURES.length, Math.max(1, Math.ceil(stateSecondsLeft / stepSeconds)));
  return RING_CLOSE_TEXTURES[RING_CLOSE_TEXTURES.length - stepsLeft];
}

// 两个人都想独自待在火旁边：按住动作键蓄力，松开就冲撞，把对方扔出墙外。规则都在 src/rules.js 里，
// 这个 scene 读取输入，每一步执行一次规则，把新的状态画出来，并且用 happen 说明发生了什么（声音与画面写在 src/events.js 里）
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式，见 controls.js 的 controlLabelKeys
  create(data) {
    const { width } = TUNING.view;
    this.inputs = data.inputs;

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建。
    // 规则函数返回新的 round，scene 每次都把 this.state 换成新的 round
    this.state = createRoundState(data.mode, TUNING);
    this.reducedMotion = prefersReducedMotion();
    this.stillSecondsLeft = 0;
    this.updateGround = addGround(this, 'play');
    // 音量的那一行与目标在场地上的图形之前创建，图形从它们的上面经过。目标在整局里都写在时钟的下面
    addVolumeKeys(this);
    this.goalText = addText(this, width / 2, 70, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText).setOrigin(0.5, 0).setAlign('center');

    addRoom(this);
    this.showRug = addRug(this);
    this.mugs = addMugs(this);
    this.mugDrop = null;
    this.fire = addFire(this);
    this.holes = [];
    // looseEnds 是每个洞边松开的线。threadStarts[index] 是玩家 index 身上长线的起点，他回到屋里之后是 null；
    // threadEnds 是此刻画出的长线的终点
    this.looseEnds = [];
    this.longThread = addLongThread(this);
    this.threadStarts = this.state.players.map(() => null);
    this.threadEnds = [];
    this.openingFrames = this.state.openings.map((opening) => addOpeningFrame(this, opening));

    this.people = this.state.players.map((player, index) => addPerson(this, index, PERSON_DEPTH));
    const addMark = (texture) => this.add.image(0, 0, texture).setDepth(MARK_DEPTH).setVisible(false);
    this.shields = this.state.players.map(() => addMark('shield'));
    // refusalMarks[index] 在玩家 index 的一次按下没有作用时显示片刻
    this.refusalMarks = this.state.players.map(() => addMark('refused'));
    // standRings[index] 在玩家 index 站住的时间里逐步合上，合上的那一刻动作键重新有作用
    this.standRings = this.state.players.map(() => addMark(RING_CLOSE_TEXTURES[0]).setDepth(CLOCK_DEPTH));
    // clocks[index] 在玩家 index 独自在里面的时候显示他的温暖的时间，颜色属于这个玩家
    this.clocks = this.state.players.map((player, index) => addText(this, 0, 0, '', 32, CLOCK_ROLES[index]).setOrigin(0.5).setDepth(CLOCK_DEPTH).setVisible(false));
    // pausedClocks[index] 在两个人都在里面或者都在外面的时候代替它：灰色，前面是暂停的符号，没有人的时间在走
    this.pausedClocks = this.state.players.map(() => addText(this, 0, 0, '', SIZES.smallestText, 'other').setOrigin(0.5).setDepth(CLOCK_DEPTH).setVisible(false));
    this.insideSign = addMark(INSIDE_SIGN_TEXTURES[0]).setDepth(INSIDE_DEPTH);
    this.chips = addChips(this);
    // gapSigns[index] 是玩家 index 走着撞墙时停在他上面的文字，没有时是 null
    this.gapSigns = this.state.players.map(() => null);

    this.createHud(width);
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.showRound();
    const playerTexts = this.playerHuds.flatMap(({ warmText, leadsText }, index) => [
      [warmText, index],
      [leadsText, index],
      [this.lessons.texts[index], index],
    ]);
    addSeams(this, { players: playerTexts, skip: [...this.clocks, ...this.pausedClocks, this.finaleText] });
  }

  createHud(width) {
    this.timeText = addText(this, width / 2, 8, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.finaleText = addText(this, FINALE_SIGN_PLACE.x, FINALE_SIGN_PLACE.y, '', 32, 'gain').setOrigin(0.5).setDepth(HUD_DEPTH).setVisible(false);
    this.playerHuds = HUD_LEFT_X.map((left, index) => {
      const mark = addPlayerMark(this, left + 18, 32, index).setDepth(HUD_DEPTH);
      const warmText = addText(this, left + 46, 8, '', SIZES.smallestText).setDepth(HUD_DEPTH);
      const leadsText = addText(this, left + LEADS_OFFSET_X, 8, t('leads'), SIZES.smallestText, 'gain').setDepth(HUD_DEPTH);
      return { mark, warmText, leadsText };
    });

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  // 每个玩家用 DUO_KEYS 里自己的一组键、自己那一侧的手指，或者自己的 gamepad
  createInput() {
    this.heldCodes = trackHeldCodes(this);
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    // heldActs[index] 是正按着玩家 index 的动作的全部来源：一个键的 code、'pad' 或者一个 pointer
    this.heldActs = this.state.players.map(() => new Set());
    // hasPressed[index] 表示上一步之后玩家 index 按下过动作；tapDirections[index] 是这次按下的点按指出的方向
    this.hasPressed = this.state.players.map(() => false);
    this.tapDirections = this.state.players.map(() => null);

    DUO_KEYS.forEach((keys, index) => keys.acts.forEach((code) => onCodePress(this, code, () => this.pressAct(index, code))));
    // 从标题或结算画面一直按到这一局的动作键，在这里的第一个 keydown 就是重复事件，它也开始蓄力。
    // unseenActCodes 是这一局还没有收到过 keydown 的动作键；暂停与失去焦点清空它，继续之后只有重新按下才起作用
    const unseenActCodes = new Set(DUO_KEYS.flatMap((keys) => keys.acts));
    this.input.keyboard.on('keydown', ({ code, repeat }) => {
      if (unseenActCodes.delete(code) && repeat) this.pressAct(DUO_KEYS.findIndex((keys) => keys.acts.includes(code)), code);
    });
    this.input.keyboard.on('keyup', ({ code }) => {
      for (const index of this.heldActs.keys()) this.releaseAct(index, code);
    });
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）。0 号 gamepad 属于玩家 1，1 号属于玩家 2
    const isActButton = (pad, button) => button.index === 0 && pad.index < this.state.players.length;
    this.input.gamepad.on('down', (pad, button) => isActButton(pad, button) && this.pressAct(pad.index, 'pad'));
    this.input.gamepad.on('up', (pad, button) => isActButton(pad, button) && this.releaseAct(pad.index, 'pad'));

    // 暂停期间与窗口失去焦点之后，这个 scene 收不到松开的事件，所以两个玩家的手指与动作键在那一刻全部松开，
    // 蓄力也放下，没有冲撞。继续之后，重新按下的手指与键才起作用
    const releaseAll = () => {
      unseenActCodes.clear();
      this.steerPointers.fill(null);
      for (const sources of this.heldActs) sources.clear();
      this.hasPressed.fill(false);
      this.tapDirections.fill(null);
      this.state = dropRunUps(this.state);
    };
    this.events.on(Phaser.Scenes.Events.PAUSE, releaseAll);
    this.game.events.on(Phaser.Core.Events.BLUR, releaseAll);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.PAUSE, releaseAll);
      this.game.events.off(Phaser.Core.Events.BLUR, releaseAll);
    });
  }

  // 玩家 index 按下动作，source 是按着它的键、gamepad 或手指
  pressAct(index, source) {
    this.heldActs[index].add(source);
    this.hasPressed[index] = true;
  }

  releaseAct(index, source) {
    this.heldActs[index].delete(source);
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的另一个 pointer 就是动作键
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    if (this.steerPointers[index] === null) this.steerPointers[index] = pointer;
    else this.pressAct(index, pointer);
  }

  // 转向的 pointer 如果只是一次 tap，就是按下并立即松开动作键，冲撞朝向 tap 的位置
  onPointerUp(pointer) {
    for (const index of this.heldActs.keys()) this.releaseAct(index, pointer);
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (!isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) return;
    const { x, y } = this.state.players[index];
    this.tapDirections[index] = { x: pointer.worldX - x, y: pointer.worldY - y };
    this.hasPressed[index] = true;
  }

  // 玩家 index 的键盘、gamepad 摇杆与转向 pointer 合成的方向
  readSteering(index) {
    const keys = DUO_KEYS[index];
    const held = (code) => (this.heldCodes.has(code) ? 1 : 0);
    const steering = new Phaser.Math.Vector2(held(keys.right) - held(keys.left), held(keys.down) - held(keys.up));
    const pad = this.input.gamepad.getPad(index);
    if (pad && pad.leftStick.length() > TUNING.input.stickDeadZone) steering.add(pad.leftStick);
    const pointer = this.steerPointers[index];
    if (pointer !== null) {
      const { x, y } = this.state.players[index];
      const toPointer = new Phaser.Math.Vector2(pointer.worldX - x, pointer.worldY - y);
      if (toPointer.length() > TUNING.input.steerDeadZone) steering.add(toPointer.normalize());
    }
    return steering;
  }

  // 规则的一步使用的 input，说明见 rules.js 的 stepRound。读取之后，按下的记录清空
  takeInputs() {
    const inputs = this.state.players.map((player, index) => {
      const { x, y } = this.tapDirections[index] ?? this.readSteering(index);
      return { x, y, isHeld: this.heldActs[index].size > 0, isPressed: this.hasPressed[index] };
    });
    this.hasPressed.fill(false);
    this.tapDirections.fill(null);
    return inputs;
  }

  // delta 是 0 的时候只重新画出此刻的画面
  update(time, delta) {
    if (this.state.finished || delta === 0) return;
    const { round, events } = stepRound(this.state, this.takeInputs(), delta / 1000, TUNING);
    this.state = round;
    // 这一步不重画两个人，他们保留相撞前一步的样子：冲撞的姿势与红脸
    const isLongerClash = events.some(({ id, winner, isFullClash }) => id === 'clash' && isFullClash && winner !== null);
    this.stillSecondsLeft = isLongerClash ? CLASH_STILL_SECONDS : Math.max(0, this.stillSecondsLeft - delta / 1000);
    this.showRound();
    for (const event of events) this.report(event);
    this.raiseWords();
    const reason = roundEndReason(this.state);
    if (reason !== null) this.finish(reason);
  }

  // 片刻显示的文字与 burst、图章的 depth 相同，后出现的图形会盖住文字，所以每一步把文字移到它们上面
  raiseWords() {
    const words = this.children.list.filter((object) => object.type === 'Text' && object.depth === EFFECT_DEPTH);
    for (const text of words) this.children.bringToTop(text);
  }

  // 把 this.state 画出来
  showRound() {
    const { players, secondsLeft } = this.state;
    const leader = leaderOf(players, TUNING);
    const alone = aloneInside(players, TUNING);
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    // 减少动态效果时保护圈不轮换
    const shieldTexture = SHIELD_TEXTURES[this.reducedMotion ? 0 : Math.floor(this.state.elapsedSeconds / SHIELD_FRAME_SECONDS) % 2];
    players.forEach((player, index) => {
      const { x, y } = player;
      // 浮点数相减的余数小于半步时算作已经停够
      if (this.stillSecondsLeft < 0.001) this.people[index].show(player, { elapsedSeconds: this.state.elapsedSeconds, reducedMotion: this.reducedMotion });
      this.shields[index].setPosition(x, y).setTexture(shieldTexture).setVisible(player.safeSecondsLeft > 0);
      this.refusalMarks[index].setPosition(x, y);
      this.standRings[index].setPosition(x, y).setTexture(ringOf(player)).setVisible(player.state === 'standing');
      const warmSeconds = tenthsOf(player.warmSeconds);
      const clockY = this.clockY(index);
      this.clocks[index].setPosition(x, clockY).setText(warmSeconds).setVisible(alone === index);
      this.pausedClocks[index].setPosition(x + this.pausedClockShift(index), clockY).setText(t('clockPaused', { seconds: warmSeconds })).setVisible(alone === -1);
      const { warmText, leadsText } = this.playerHuds[index];
      warmText.setText(t('playerWarm', { name: t(PLAYER_NAME_KEYS[index]), seconds: warmSeconds }));
      leadsText.setVisible(leader === index);
      this.lessons.follow(index, player);
      this.followGapSign(index, player);
    });
    this.showInsideOnTop(alone);
    this.showRug(alone);
    this.showThreads();
    // 火焰每隔 FIRE_FLICKER_SECONDS 左右翻转一次；减少动态效果时不动
    const isMirrored = !this.reducedMotion && Math.floor(this.state.elapsedSeconds / FIRE_FLICKER_SECONDS) % 2 === 1;
    this.fire.setFlipX(isMirrored).setScale(isFinale(this.state, TUNING) ? FINALE_FIRE_SCALE : 1);
    this.updateGround({ players: players.map(({ x, y }) => ({ x, y })), secondsLeft, reducedMotion: this.reducedMotion });
  }

  // alone 是 aloneInside 的结果。是否隔着墙由 moveOnFoot 回答：从屋里人走直线到对手会不会被墙挡住
  showInsideOnTop(alone) {
    const { players, openings } = this.state;
    const isCovered = (index) => {
      if (index !== alone) return false;
      const { [index]: player, [1 - index]: rival } = players;
      const [dx, dy] = [rival.x - player.x, rival.y - player.y];
      return Math.hypot(dx, dy) < INSIDE_COVER_DISTANCE && moveOnFoot(player, dx, dy, openings, TUNING).isStopped;
    };
    this.insideSign.setVisible(false);
    players.forEach((player, index) => {
      const covered = isCovered(index);
      const { body, face } = this.people[index];
      const marks = [this.shields[index], this.refusalMarks[index]];
      for (const part of [body, face]) part.setDepth(covered ? INSIDE_DEPTH : PERSON_DEPTH);
      for (const mark of marks) mark.setDepth(covered ? INSIDE_DEPTH : MARK_DEPTH);
      if (!covered) return;
      const side = player.x >= players[1 - index].x ? 1 : -1;
      const [x, y] = [body.x + side * INSIDE_SIGN_OFFSET.x, body.y + INSIDE_SIGN_OFFSET.y];
      const snap = (value) => (STITCH_SIZE === undefined ? value : Math.round(value / STITCH_SIZE) * STITCH_SIZE);
      this.insideSign.setTexture(INSIDE_SIGN_TEXTURES[index]).setPosition(snap(x), snap(y)).setVisible(true);
    });
  }

  // 走着撞墙的整段时间里文字停在玩家上面。同一个玩家有片刻显示的文字时让给它，两段文字不重叠
  followGapSign(index, player) {
    const isShown = isHeldByWall(player, TUNING) && !hasSign(this, index);
    if (isShown === (this.gapSigns[index] !== null)) return;
    if (!isShown) {
      this.gapSigns[index].destroy();
      this.gapSigns[index] = null;
      return;
    }
    this.gapSigns[index] = addSign(this, { words: t('missWall'), bounds: this.people[index].body.getBounds() }, 'loss').text;
  }

  // 长线从玩家最新的洞连到他身上，他回到屋里时收起。一局结束时线拉直
  showThreads() {
    const ties = [];
    this.state.players.forEach((player, index) => {
      if (player.state !== 'flying' && isWithinWalls(player, TUNING)) this.threadStarts[index] = null;
      if (this.threadStarts[index] !== null) ties.push({ from: this.threadStarts[index], body: player });
    });
    this.threadEnds = drawThreads(this.longThread, ties, this.state.finished);
  }

  // 玩家 index 的时钟的纵坐标
  clockY(index) {
    const { [index]: player, [1 - index]: rival } = this.state.players;
    const depth = rival.y - player.y;
    const isRivalBelow = Math.abs(rival.x - player.x) < CLOCK_COVER.x && depth > CLOCK_COVER.top && depth < CLOCK_COVER.bottom;
    const isAbove = player.y > LOWEST_CLOCK_PLAYER_Y || (isRivalBelow && player.y > HIGHEST_CLOCK_ABOVE_PLAYER_Y);
    return player.y + (isAbove ? -CLOCK_OFFSET_Y : CLOCK_OFFSET_Y);
  }

  // 两个停住的时钟靠得很近时向两边让开。返回玩家 index 的时钟水平移动的距离
  pausedClockShift(index) {
    const { [index]: player, [1 - index]: rival } = this.state.players;
    if (Math.abs(this.clockY(index) - this.clockY(1 - index)) >= PAUSED_CLOCKS_GAP.y) return 0;
    const isLeft = player.x === rival.x ? index === 0 : player.x < rival.x;
    const missing = Math.max(0, PAUSED_CLOCKS_GAP.x - Math.abs(player.x - rival.x));
    return isLeft ? -missing / 2 : missing / 2;
  }

  // 规则在这一步里返回的一件事：它的声音与画面。洞留在墙上，直到一局结束
  report(event) {
    const { id, player, x, y, reason, inClash } = event;
    if (id === 'finale') {
      happen(this, 'finale', { notice: this.finaleText, words: t('signFinale', { factor: TUNING.finale.factor }) });
      return;
    }
    if (id === 'clash') {
      this.reportClash(event);
      return;
    }
    if (id === 'hole') {
      this.holes.push(addHole(this, x, y, player));
      this.openingFrames.push(addOpeningFrame(this, event));
      const rim = holeRimOf(x, y, player);
      if (rim !== undefined) {
        this.looseEnds.push(addLooseEnd(this, rim, this.looseEnds.length, this.reducedMotion));
        this.threadStarts[player] = rim;
      }
      happen(this, 'hole', { x, y, player });
      return;
    }
    if (id === 'throw') this.liftMugs();
    const words = {
      full:() => t('signFull'),
      lastBreath: () => t('signLastBreath'),
      breathless: () => t('signBreathless'),
      throw: () => t('signThrow'),
      push: () => t('missSmall'),
      miss: () => t(MISS_TEXT_KEYS[reason]),
      holdInSnow: () => t('signPress'),
    };
    const place = this.state.players[player];
    const clashId = inClash ? CLASH_EVENTS[id] : id;
    const eventId = id === 'miss' ? MISS_EVENTS[reason] : clashId;
    happen(this, eventId, {
      x: place.x,
      y: place.y,
      player,
      // 冲撞穿过了刚刚站起来的对手，雪出现在对手身上
      stampPlace: this.state.players[1 - player],
      openings: this.openingFrames,
      bounds: this.people[player].body.getBounds(),
      mark: this.refusalMarks[player],
      clock: this.clocks[player],
      words: words[id]?.(),
    });
  }

  // 计时用 scene 的 clock。上一次还没有落下时重新计时。减少动态效果时杯子不动
  liftMugs() {
    if (this.reducedMotion) return;
    const setLift = (lift) => this.mugs.forEach((mug, index) => mug.setY(MUG_PLACES[index].y - lift));
    this.mugDrop?.remove();
    setLift(MUG_LIFT_PIXELS);
    this.mugDrop = this.time.delayedCall(MUG_LIFT_MILLISECONDS, () => setLift(0));
  }

  // 两份蓄力互相比较的结果，winner、isFullClash 与 holds 见 rules.js 的 decideHits
  reportClash({ winner, isFullClash, holds }) {
    const [one, two] = this.state.players;
    const middle = { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2 };
    const boundsOf = (index) => this.people[index].body.getBounds();
    // 没有人赢的时候文字写在两个人的上面，有人赢的时候写在输的玩家上面
    const bounds = winner === null ? Phaser.Geom.Rectangle.Union(boundsOf(0), boundsOf(1)) : boundsOf(1 - winner);
    if (!isFullClash) {
      happen(this, 'clashSmall', { ...middle, bounds, words: t('missSmall') });
      return;
    }
    if (winner === null) {
      happen(this, 'clashSame', { ...middle, bounds, words: t('signSame') });
      return;
    }
    const loser = 1 - winner;
    const isLoserBelow = this.state.players[loser].y > this.state.players[winner].y;
    const secondsOf = (index) => holds[index].toFixed(2);
    const [longer, shorter] = [secondsOf(winner), secondsOf(loser)];
    happen(this, 'clash', {
      ...middle,
      stampPlace: this.people[winner].face,
      role: CLOCK_ROLES[winner],
      // 两段文字在两个人的两边，互不遮挡
      signs: [
        {
          words: t('signHolds', { longer, shorter }),
          // 每个数字是它主人的颜色，中间的字是平常的颜色
          role: 'gain',
          parts: [
            { words: longer, role: CLOCK_ROLES[winner] },
            { words: shorter, role: CLOCK_ROLES[loser] },
          ],
          bounds,
          player: loser,
          isBelow: isLoserBelow,
        },
        { words: t('signLonger'), bounds: boundsOf(winner), player: winner, isBelow: !isLoserBelow },
      ],
    });
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // 一局结束。reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    this.showThreads();
    // holes 是墙上留下的洞，结算画面用它画出缩小一半的屋子
    const holes = this.holes.map(({ x, y, texture }) => ({ x, y, texture: texture.key }));
    happen(this, 'over', { data: { ...roundResult(this.state, reason, TUNING), inputs: this.inputs, holes } });
  }
}
