import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, PLAYER_FIGURE, PLAYER_LOOKS, SIZES } from '../art.js';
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
import { addLawn, keepOnLawn } from '../lawn.js';
import { addLessons, lessonNow } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, canRip, createRoundState, holeCentre, isRipping, isTap, isTumbling, lawnShares, leaderOf, roundResult, secondsLeft } from '../rules.js';
import { TUNING } from '../tuning.js';

// 从下到上：草坪、洞的标记（lawn.js 的 SIGN_DEPTH）、片刻的文字（feel.js 的 WORDS_DEPTH）、玩家、玩家身上的标记、粒子、HUD
const PLAYER_DEPTH = 2;
const MARK_DEPTH = 3;
const SPARK_DEPTH = 4;
const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的左边缘（world 像素）。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [24, 822];
const RIP_SCALE = 1.15;
// 被扔出去的玩家的图形用这么多步飞到新的位置
const FLIGHT_STEPS = 10;
// "+8" 出现在洞的中心上方这么远的地方
const GAIN_DISTANCE = 24;

// 两个园丁在一块草坪上撕洞，洞闭合成它的边缘的颜色。规则全部在 rules.js 里，
// 这个 scene 读取输入，每一步调用一次 advanceRound，再把新的 round 与发生的事画出来。
// 每一件事的声音与画面写在 src/events.js 里，这里用 happen 说明发生了什么。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式，见 controls.js 的 controlLabelKeys
  create(data) {
    this.inputs = data.inputs;

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建
    this.state = createRoundState(data.mode, TUNING);
    const { players } = this.state;
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = players.map(() => null);
    // presses[index] 是上一步之后玩家 index 按下的一次动作键：{ aim }，没有按下时是 null
    this.presses = players.map(() => null);
    // flights[index] 是玩家 index 最近一次被扔出去：{ dx, dy, atStep }，dx 与 dy 从新的位置指向原来的位置
    this.flights = players.map(() => null);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    this.lawn = addLawn(this, this.state);
    // 音量的那一行与目标在场地上的图形之前创建，图形从它们的上面经过。目标在整局里都写在时钟的下面
    addVolumeKeys(this);
    addText(this, TUNING.view.width / 2, 66, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText).setOrigin(0.5, 0);

    // aimMarks[index] 在玩家 index 现在撕洞时洞的中心，动作键还不能用的时候隐藏
    this.aimMarks = players.map(() => this.add.image(0, 0, 'aim').setDepth(PLAYER_DEPTH));
    const { width: figureWidth, height: figureHeight, centre } = PLAYER_FIGURE;
    this.playerSprites = players.map(({ x, y }, index) =>
      this.add.image(x, y, PLAYER_LOOKS[index].normal).setOrigin(centre.x / figureWidth, centre.y / figureHeight).setDepth(PLAYER_DEPTH),
    );
    this.sparks = addSparks(this).setDepth(SPARK_DEPTH);
    // refusalMarks[index] 在玩家 index 按下动作键没有作用时显示片刻
    this.refusalMarks = players.map(({ x, y }) => this.add.image(x, y, 'refused').setDepth(MARK_DEPTH).setVisible(false));

    this.createHud();
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.showRound();
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, 12, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // shareTexts[index] 是玩家 index 占草坪的百分比，领先的玩家有自己的底板与一颗星
    this.shareTexts = HUD_LEFT_X.map((left, index) => {
      addPlayerMark(this, left + 20, 40, index).setDepth(HUD_DEPTH);
      return addText(this, left + 48, 14, '', 30, 'other').setDepth(HUD_DEPTH);
    });

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  // 每个玩家用 DUO_KEYS 里自己的一组键
  createInput() {
    this.heldCodes = trackHeldCodes(this);
    DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.rip, () => this.rip(index)));
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // 暂停期间这个 scene 收不到 pointerup，所以每个玩家的转向手指在它停下的那一刻松开。pauseRound 之后的下一步才是那一刻，
    // 在这之前按下的手指也包括在内。Phaser 用同一个 pointer 对象表示先后按下的手指；继续之后，重新按下的手指才转向
    const releaseFingers = () => this.steerPointers.fill(null);
    this.events.on(Phaser.Scenes.Events.PAUSE, releaseFingers);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.PAUSE, releaseFingers));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）。0 号 gamepad 属于玩家 1，1 号属于玩家 2
    this.input.gamepad.on('down', (pad, button) => {
      if (button.index === 0 && pad.index < this.state.players.length) this.rip(pad.index);
    });
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是撕洞
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) {
      this.rip(index);
      return;
    }
    this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就朝向 tap 的位置撕洞
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (!isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) return;
    const { x, y } = this.state.players[index];
    const toPointer = new Phaser.Math.Vector2(pointer.worldX - x, pointer.worldY - y);
    if (toPointer.lengthSq() === 0) this.rip(index);
    else this.rip(index, { x: toPointer.x / toPointer.length(), y: toPointer.y / toPointer.length() });
  }

  // 玩家 index 按下了动作键，下一次 update 把它交给规则。aim 省略时沿园丁朝着的方向
  rip(index, aim) {
    this.presses[index] = { aim };
  }

  // 把玩家 index 的键盘、gamepad 摇杆、转向 pointer 合成一个长度不超过 1 的移动向量
  readMove(index) {
    const keys = DUO_KEYS[index];
    const held = (code) => (this.heldCodes.has(code) ? 1 : 0);
    const move = new Phaser.Math.Vector2(held(keys.right) - held(keys.left), held(keys.down) - held(keys.up));
    const pad = this.input.gamepad.getPad(index);
    if (pad && pad.leftStick.length() > TUNING.input.stickDeadZone) move.add(pad.leftStick);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown) {
      const { x, y } = this.state.players[index];
      const toPointer = new Phaser.Math.Vector2(steerPointer.worldX - x, steerPointer.worldY - y);
      if (toPointer.length() > TUNING.input.steerDeadZone) move.add(toPointer.normalize());
    }
    return move.limit(1);
  }

  // main.js 每一步给出的 deltaMilliseconds 是 STEP_MILLISECONDS；只重新画出画面、时间不前进的时候是 0
  update(time, deltaMilliseconds) {
    if (this.state.finished || deltaMilliseconds === 0) return;
    const orders = this.presses.map((press, index) => {
      const { x, y } = this.readMove(index);
      return { x, y, press: press !== null, aim: press?.aim };
    });
    this.presses.fill(null);
    const { round, happenings } = advanceRound(this.state, orders, TUNING);
    this.state = round;
    for (const { id, player, from } of happenings) {
      if (id !== 'toss' || this.reducedMotion) continue;
      const { x, y } = round.players[player];
      this.flights[player] = { dx: from.x - x, dy: from.y - y, atStep: round.stepCount };
    }
    this.showRound();
    for (const happening of happenings) this.showHappening(happening);
    if (round.finished) this.finish('timeUp');
  }

  // 把 this.state 画出来：草坪、园丁、教学与 HUD
  showRound() {
    const { players, stepCount } = this.state;
    this.lawn.show(this.state);
    players.forEach((player, index) => {
      this.showPlayer(player, index);
      this.lessons.show(index, lessonNow(this.state, index));
    });

    const roundSecondsLeft = secondsLeft(this.state, TUNING);
    this.updateGround({ secondsLeft: roundSecondsLeft, reducedMotion: this.reducedMotion });
    this.timeText.setText(t('time', { seconds: Math.ceil(roundSecondsLeft) }));
    const leader = leaderOf(this.state);
    const shares = lawnShares(this.state);
    this.shareTexts.forEach((text, index) => {
      const label = t('playerShare', { number: index + 1, share: shares[index] });
      text.setText(index === leader ? `${label} ★` : label);
    });
    this.flights = this.flights.map((flight) => (flight !== null && stepCount - flight.atStep < FLIGHT_STEPS ? flight : null));
  }

  showPlayer(player, index) {
    const { x, y } = player;
    const flight = this.flights[index];
    // 飞行的开始很快，结束很慢
    const flightLeft = flight === null ? 0 : (1 - (this.state.stepCount - flight.atStep) / FLIGHT_STEPS) ** 2;
    const sprite = this.playerSprites[index];
    sprite.setPosition(x + (flight?.dx ?? 0) * flightLeft, y + (flight?.dy ?? 0) * flightLeft);
    this.refusalMarks[index].setPosition(x, y);
    const isReady = canRip(this.state, index);
    const aim = keepOnLawn(holeCentre(player, TUNING));
    this.aimMarks[index].setPosition(aim.x, aim.y).setVisible(isReady);

    const ripping = isRipping(this.state, index, TUNING);
    const looks = PLAYER_LOOKS[index];
    if (isTumbling(this.state, index)) sprite.setTexture(looks.tumbling);
    else if (ripping) sprite.setTexture(looks.acting);
    else sprite.setTexture(isReady ? looks.normal : looks.cooling);
    sprite.setScale(ripping && !this.reducedMotion ? RIP_SCALE : 1);
  }

  // happening 是 advanceRound 返回的一件事
  showHappening({ id, player, by, hole, leader, changedCells }) {
    if (id === 'lead') {
      happen(this, 'lead', { buttons: this.shareTexts, chosen: String(leader) });
      return;
    }
    if (id === 'refused') {
      const { x, y } = this.state.players[player];
      happen(this, 'refused', { x, y, player, mark: this.refusalMarks[player] });
      return;
    }
    if (id === 'toss') {
      // 声音属于扔出对方的玩家
      const sprite = this.playerSprites[player];
      happen(this, 'toss', { x: sprite.x, y: sprite.y, player: by, box: sprite.getBounds(), words: t('tossed') });
      return;
    }
    const { x, y } = keepOnLawn(hole);
    if (id === 'rip') happen(this, 'rip', { x, y, player });
    if (id === 'calm') happen(this, 'calm', { x, y, player });
    if (id === 'grow') {
      const box = { centerX: x, top: y - GAIN_DISTANCE, bottom: y + GAIN_DISTANCE };
      happen(this, 'grow', { player, lawn: this.lawn, changedCells, box, words: `+${changedCells.length}` });
    }
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // reason 是一局结束的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    happen(this, 'over', { data: { ...roundResult(this.state, reason), inputs: this.inputs } });
  }
}
