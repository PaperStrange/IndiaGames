import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, SIZES } from '../art.js';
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
import { createField, toWorld } from '../field.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { PLAYER_NAME_KEYS } from '../locales.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, createRoundState, isInWater, isTap, roundEndReason, roundResult, STEP_SECONDS } from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的左边缘（world 像素）。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [24, 836];
// 转过这么多弧度之后，玩家学会了转向
const STEERED_RADIANS = 1.2;

const random = () => Phaser.Math.RND.frac();

// 一局的画面：把输入交给 rules.js，把得到的 round 交给 field.js 画出来。
// 每一件事的声音与画面写在 src/events.js 里，这里用 happen 说明发生了什么。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式，见 controls.js 的 controlLabelKeys
  create(data) {
    this.inputs = data.inputs;

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建。
    // 规则函数返回新的 round，scene 每次都把 this.state 换成新的 round
    this.state = createRoundState(data.mode, random, TUNING);
    // 规则按 STEP_SECONDS 前进，unplayedSeconds 是还没有交给规则的时间
    this.unplayedSeconds = 0;
    // pressed[index] 表示玩家 index 按下了动作键，下一步规则收到它
    this.pressed = this.state.players.map(() => false);
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    // 音量的那一行在场地上的图形之前创建，图形从它的上面经过
    addVolumeKeys(this);

    this.field = createField(this);
    this.sparks = addSparks(this);
    this.createHud();
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.showState();
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, 12, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // 每个玩家的标记、名称与分数在自己那一侧
    this.scoreTexts = HUD_LEFT_X.map((left, index) => {
      const mark = addPlayerMark(this, left, 36, index).setOrigin(0, 0.5).setDepth(HUD_DEPTH);
      return addText(this, mark.getRightCenter().x + 12, 12, '', 30).setDepth(HUD_DEPTH);
    });

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  createInput() {
    this.heldCodes = trackHeldCodes(this);
    DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.act, () => this.pull(index)));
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
      if (button.index === 0 && pad.index < this.state.players.length) this.pull(pad.index);
    });
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是拉动拉杆
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) {
      this.pull(index);
      return;
    }
    this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就拉动拉杆
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) this.pull(index);
  }

  // 玩家 index 按下了动作键。规则在下一步决定它的结果
  pull(index) {
    this.pressed[index] = true;
  }

  // 玩家 index 的转向，-1（左）到 1（右）：键盘、gamepad 摇杆，以及手指在自己那一半画面的左边还是右边
  readSteer(index) {
    const keys = DUO_KEYS[index];
    const held = (code) => (this.heldCodes.has(code) ? 1 : 0);
    let steer = held(keys.right) - held(keys.left);
    const pad = this.input.gamepad.getPad(index);
    if (pad && Math.abs(pad.leftStick.x) > TUNING.input.stickDeadZone) steer += pad.leftStick.x;
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown) {
      const fromCentre = steerPointer.worldX - TUNING.view.width * (0.25 + index * 0.5);
      if (Math.abs(fromCentre) > TUNING.input.steerDeadZone) steer += Math.sign(fromCentre);
    }
    return Math.min(1, Math.max(-1, steer));
  }

  update(time, delta) {
    if (this.state.finished) return;
    this.unplayedSeconds += delta / 1000;
    // 剩下不到一步的千分之一也算作一步，所以浮点误差不会让一帧没有前进
    while (this.unplayedSeconds > STEP_SECONDS * 0.999 && !this.state.finished) {
      this.unplayedSeconds -= STEP_SECONDS;
      this.playStep();
    }
    this.showState();
  }

  playStep() {
    const inputs = this.pressed.map((pressed, index) => ({ steer: this.readSteer(index), pressed }));
    this.pressed.fill(false);
    const { round, happenings } = advanceRound(this.state, inputs, random, TUNING);
    this.state = round;
    this.field.show(round);
    for (const happening of happenings) this.showHappening(happening);
    round.players.forEach(({ turnedRadians }, index) => {
      if (turnedRadians >= STEERED_RADIANS) this.lessons.learn(index, 'steer');
    });
    const reason = roundEndReason(round);
    if (reason !== null) this.finish(reason);
  }

  // happening 是 advanceRound 返回的一件事
  showHappening({ id, player, ...place }) {
    const car = this.field.cars[player];
    const { x, y } = car;
    switch (id) {
      case 'pull':
        happen(this, 'pull', { x: TUNING.island.x, y: TUNING.island.y, player });
        this.lessons.learn(player, 'pull');
        break;
      case 'quack': {
        const mark = this.field.noDuckMarks[player];
        happen(this, 'quack', { x: mark.x, y: mark.y, player, mark });
        break;
      }
      case 'refused':
        happen(this, 'refused', { x, y, player, mark: this.field.refusedMarks[player] });
        break;
      case 'duck': {
        const words = t('duckGained', { count: this.state.players[player].ducks, limit: TUNING.duck.roofLimit });
        happen(this, 'duck', { ...toWorld(place), player, words, figure: car });
        break;
      }
      case 'splash':
        // 分数属于另一个玩家，所以 "+1" 出现在他的车旁边
        happen(this, 'splash', { x, y, player, words: '+1', figure: this.field.cars[1 - player] });
        break;
      case 'back':
        happen(this, 'back', { x, y, player });
        break;
      default:
        throw new Error(`Unknown happening "${id}"`);
    }
  }

  showState() {
    const { players, secondsLeft } = this.state;
    this.field.show(this.state);
    this.updateGround({
      players: players.map((player) => ({ ...toWorld(player), isIn: !isInWater(player) })),
      secondsLeft,
      reducedMotion: this.reducedMotion,
    });
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    players.forEach(({ points }, index) => this.scoreTexts[index].setText(t('playerScore', { name: t(PLAYER_NAME_KEYS[index]), points })));
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // 结束这一局。reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    happen(this, 'over', { data: { ...roundResult(this.state, reason), inputs: this.inputs } });
  }
}
