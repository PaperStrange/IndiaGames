import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, addYards, KEY_PICTURES, PLAYER_FIGURE, PLAYER_LOOKS, SIZES } from '../art.js';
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
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons, LESSONS } from '../lessons.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, createRoundState, isTap, isWarning, keyEffect, pressKey, roundResult } from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的左边缘（world 像素）
const HUD_LEFT_X = [24, 836];
const NOTICE_Y = 62;
const LUNGE_SCALE = 1.2;
// 小图画与玩家图形之间的距离。上方放不下（会进入天空）的时候，小图画在图形的下面
const PICTURE_GAP = 26;
const HIGHEST_PICTURE_Y = 126;
// 手里的袜子排在图形的外侧，从上到下
const CARRIED_SCALE = 0.6;
const CARRIED_SPACING = 20;
// 黎明时两个院子同时计数，每个院子里一只接一只，全部计数在这么多毫秒以内
const COUNT_GAP_MILLISECONDS = 90;
const LONGEST_COUNT_MILLISECONDS = 1300;

// 不需要文字的 event，直接交给 happen
const PLAIN_EVENTS = ['receive', 'hang', 'snatch', 'lunge'];
const LESSON_IDS =LESSONS.map(({ id }) => id);

// 一局。规则都在 rules.js 里，这个 scene 读取输入，把 this.state 换成规则返回的新 round，再照着它画出场地。
// 每一件事的声音与画面写在 src/events.js 里，这里用 happen 说明发生了什么。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式，见 controls.js 的 controlLabelKeys
  create(data) {
    this.inputs = data.inputs;
    // 一局的全部可变状态，形状见 rules.js。scene 每次 start 都会重新执行 create，状态随之重建
    this.state = createRoundState(data.mode, TUNING);
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    this.updateYards = addYards(this);

    this.cart = this.add.image(TUNING.cart.x, TUNING.cart.y, 'cart');
    // sockImages 是一个 Map，从挂着的袜子的 id 到它的 image
    this.sockImages = new Map();
    this.sockLayer = this.add.layer();
    const { width, height, centre } = PLAYER_FIGURE;
    this.playerSprites = this.state.players.map((player, index) =>
      this.add.image(player.x, player.y, PLAYER_LOOKS[index].day).setOrigin(centre.x / width, centre.y / height),
    );
    this.carriedSocks = this.state.players.map(() =>
      Array.from({ length: TUNING.armsHold }, () => this.add.image(0, 0, 'sock').setScale(CARRIED_SCALE).setVisible(false)),
    );
    this.keyPictures = this.state.players.map(() => this.add.image(0, 0, KEY_PICTURES.lunge));
    this.sparks = addSparks(this);

    this.createHud();
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.drawRound();
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, 4, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.phaseNotice = addText(this, TUNING.view.width / 2, NOTICE_Y, '', SIZES.smallestText).setOrigin(0.5, 0).setDepth(HUD_DEPTH).setVisible(false);
    // shownScores[index] 是画面上的得分：黎明时袜子一只接一只计数，它跟着增加
    this.shownScores = this.state.players.map(() => 0);
    this.scoreTexts = HUD_LEFT_X.map((left, index) => {
      addPlayerMark(this, left + 20, 36, index).setDepth(HUD_DEPTH);
      return addText(this, left + 52, 12, '', 34).setDepth(HUD_DEPTH);
    });

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
    addVolumeKeys(this);
  }

  createInput() {
    this.heldCodes = trackHeldCodes(this);
    DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.act, () => this.act(index)));
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）。0 号 gamepad 属于玩家 1，1 号属于玩家 2
    this.input.gamepad.on('down', (pad, button) => {
      if (button.index === 0 && pad.index < this.state.players.length) this.act(pad.index);
    });
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是动作
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) {
      this.act(index);
      return;
    }
    this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就是一次动作，lunge 时朝向 tap 的位置
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (!isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) return;
    this.act(index, this.towardPointer(index, pointer));
  }

  // 从玩家指向 pointer 的向量，长度不超过 1；两者离得很近时长度是 0
  towardPointer(index, pointer) {
    const { x, y } = this.state.players[index];
    const toPointer = new Phaser.Math.Vector2(pointer.worldX - x, pointer.worldY - y);
    return toPointer.length() > TUNING.input.steerDeadZone ? toPointer.normalize() : toPointer.reset();
  }

  // 把玩家 index 的键盘、gamepad 摇杆、转向 pointer 合成一个长度不超过 1 的移动向量
  readMove(index) {
    const keys = DUO_KEYS[index];
    const held = (code) => (this.heldCodes.has(code) ? 1 : 0);
    const move = new Phaser.Math.Vector2(held(keys.right) - held(keys.left), held(keys.down) - held(keys.up));
    const pad = this.input.gamepad.getPad(index);
    if (pad && pad.leftStick.length() > TUNING.input.stickDeadZone) move.add(pad.leftStick);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown) move.add(this.towardPointer(index, steerPointer));
    const { x, y } = move.limit(1);
    return { x, y };
  }

  // 玩家 index 按下动作键。steering 是这一刻转向的向量，长度是 0 时 lunge 沿玩家最后行走的方向
  act(index, steering = this.readMove(index)) {
    if (this.state.finished) return;
    const length = Math.hypot(steering.x, steering.y);
    const direction = length === 0 ? undefined : { x: steering.x / length, y: steering.y / length };
    const { round, event } = pressKey(this.state, index, TUNING, direction);
    this.state = round;
    this.show(event);
    this.drawRound();
  }

  update(time, delta) {
    if (this.state.finished) return;
    const moves = this.state.players.map((player, index) => this.readMove(index));
    const { round, events } = advanceRound(this.state, delta / 1000, moves, TUNING);
    this.state = round;
    const counts = events.filter(({ type }) => type === 'count');
    for (const event of events) if (event.type !== 'count') this.show(event);
    for (const index of round.players.keys()) this.showCount(counts.filter(({ player }) => player === index));
    this.drawRound();
    if (round.finished) happen(this, 'over', { data: { ...roundResult(round), inputs: this.inputs } });
  }

  // 规则里发生的一件事，换成声音、画面与教学
  show(event) {
    const { type, player } = event;
    if (type === 'dusk') happen(this, 'dusk', { notice: this.phaseNotice, words: t('night') });
    else if (type === 'dawn') happen(this, 'dawn', { notice: this.phaseNotice, words: t('morning') });
    else if (type === 'catch') happen(this, 'catch', { ...event, words: t('caught') });
    else if (PLAIN_EVENTS.includes(type)) happen(this, type, event);
    else throw new Error(`Unknown event "${type}"`);
    if (type === 'dusk' || type === 'dawn') this.lessons.changePhase(type === 'dawn');
    if (LESSON_IDS.includes(type)) this.lessons.learn(player, type);
  }

  // 一个院子里的袜子一只接一只计数，两个玩家在这段时间里可以继续行动
  showCount(counts) {
    const gapMilliseconds = Math.min(COUNT_GAP_MILLISECONDS, LONGEST_COUNT_MILLISECONDS / counts.length);
    counts.forEach((event, position) => {
      this.time.delayedCall(position * gapMilliseconds, () => {
        this.shownScores[event.player] += event.points;
        happen(this, 'count', { ...event, words: `+${event.points}` });
        this.drawScores();
      });
    });
  }

  drawRound() {
    const { players, isDay, cartSocks, yards, secondsLeft } = this.state;
    players.forEach((player, index) => this.drawPlayer(player, index));
    this.cart.setVisible(isDay && cartSocks > 0);
    this.drawSocks(yards.flat());

    const things = [...yards.flat(), ...(this.cart.visible ? [this.cart] : [])].map(({ x, y }) => ({ x, y }));
    this.updateYards({ isDay, isWarning: isWarning(this.state, TUNING) });
    this.updateGround({ players: players.map(({ x, y }) => ({ x, y })), things, isDay, secondsLeft, reducedMotion: this.reducedMotion });
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    this.drawScores();
  }

  drawScores() {
    this.scoreTexts.forEach((text, index) => text.setText(t('playerScore', { number: index + 1, score: this.shownScores[index] })));
  }

  drawPlayer({ x, y, socks, lungeSecondsLeft }, index) {
    const sprite = this.playerSprites[index];
    const isLunging = lungeSecondsLeft > 0;
    sprite.setPosition(x, y).setTexture(PLAYER_LOOKS[index][this.state.isDay ? 'day' : 'night']);
    // 减少动态效果时大小不变，lunge 事件自己的静止图形说明发生了什么
    sprite.setScale(isLunging && !this.reducedMotion ? LUNGE_SCALE : 1);

    const { width, height, centre } = PLAYER_FIGURE;
    const above = y - centre.y - PICTURE_GAP;
    const pictureY = above >= HIGHEST_PICTURE_Y ? above : y + height - centre.y + PICTURE_GAP;
    this.keyPictures[index].setPosition(x, pictureY).setTexture(KEY_PICTURES[keyEffect(this.state, index, TUNING)]);

    const side = index === 0 ? -1 : 1;
    this.carriedSocks[index].forEach((image, position) => {
      image.setPosition(x + side * (width / 2 + 4), y + (position - 1) * CARRIED_SPACING).setVisible(position < socks);
    });
  }

  // 每只挂着的袜子一个 image；离开院子的袜子，它的 image 随之消失
  drawSocks(socks) {
    const hanging = new Set(socks.map(({ id }) => id));
    for (const [id, image] of this.sockImages) {
      if (hanging.has(id)) continue;
      image.destroy();
      this.sockImages.delete(id);
    }
    for (const { id, x, y } of socks) {
      if (this.sockImages.has(id)) continue;
      const image = this.add.image(x, y, 'sock');
      this.sockLayer.add(image);
      this.sockImages.set(id, image);
    }
  }

  // 暂停期间 play scene 收不到 pointerup，所以在这里放开转向的手指；继续之后，玩家重新按下才转向
  pauseRound() {
    this.steerPointers.fill(null);
    this.scene.pause();
    this.scene.launch('pause');
  }
}
