import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText } from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_POSITIONS,
  controlLabelKeys,
  DUO_KEYS,
  makeTouchTarget,
  onCodePress,
  onKeyPress,
  readWalk,
  sideOfPointer,
  trackHeldCodes,
} from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { PLAYER_NAME_KEYS } from '../locales.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, createRoundState, isTap, roundEndReason, roundResult } from '../rules.js';
import { createStage } from '../stage.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的左边缘（world 像素）。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [24, 836];
// 积累的时间与一步的时间相差这么少的时候算作一整步，抵消许多次加减的误差
const SMALLEST_SECONDS = 1e-6;

// 一局：跳起，落地送出一个 bump，跳过每一个跑过来的 bump。规则在 rules.js，绳子上的画面在 stage.js。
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
    this.state = createRoundState(data.mode, TUNING);
    // 画面经过了、规则还没有前进的时间
    this.waitingSeconds = 0;
    // presses[index] 表示玩家 index 按下了动作键，规则的下一步读取它
    this.presses = this.state.players.map(() => false);
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    // 音量的那一行在场地上的图形之前创建，图形从它的上面经过
    addVolumeKeys(this);

    this.stage = createStage(this, TUNING.stage.lineY);
    this.sparks = addSparks(this);
    this.createHud();
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.show();
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, 12, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // scoreTexts[index] 写着玩家 index 的名字与得分，他的标记在左边
    this.scoreTexts = HUD_LEFT_X.map((left, index) => {
      addPlayerMark(this, left + 20, 36, index).setDepth(HUD_DEPTH);
      return addText(this, left + 52, 12, '', 30).setDepth(HUD_DEPTH);
    });

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  createInput() {
    this.heldCodes = trackHeldCodes(this);
    DUO_KEYS.forEach(({ hop }, index) => onCodePress(this, hop, () => this.press(index)));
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
      if (button.index === 0 && pad.index < this.state.players.length) this.press(pad.index);
    });
  }

  // 玩家 index 按下了动作键一次。这次按下有没有作用由规则决定
  press(index) {
    this.presses[index] = true;
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是动作键
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) this.press(index);
    else this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就是动作键的一次按下
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) this.press(index);
  }

  // 把玩家 index 的键盘、gamepad 摇杆、转向 pointer 合成走动的方向，从 -1 到 1。手指在猫的哪一侧，猫就向哪一侧走
  readMove(index) {
    const steerPointer = this.steerPointers[index];
    let move = readWalk(this, this.heldCodes, index);
    if (steerPointer && steerPointer.isDown) {
      const toPointer = steerPointer.worldX - this.stage.figures[index].sprite.x;
      if (Math.abs(toPointer) > TUNING.input.steerDeadZone) move += Math.sign(toPointer);
    }
    return Phaser.Math.Clamp(move, -1, 1);
  }

  // 规则每次前进固定的一步，画面每秒有多少帧都得到同样的一局
  update(time, delta) {
    if (this.state.finished) return;
    this.waitingSeconds += delta / 1000;
    while (this.waitingSeconds >= TUNING.stepSeconds - SMALLEST_SECONDS) {
      this.waitingSeconds -= TUNING.stepSeconds;
      this.advance();
      const reason = roundEndReason(this.state);
      if (reason !== null) {
        this.finish(reason);
        return;
      }
    }
  }

  advance() {
    const inputs = this.presses.map((pressed, index) => ({ x: this.readMove(index), pressed }));
    this.presses.fill(false);
    const { round, events } = advanceRound(this.state, inputs, TUNING);
    this.state = round;
    this.show();
    for (const event of events) this.tell(event);
    round.players.forEach(({ walkedDistance }, index) => {
      if (walkedDistance >= TUNING.lesson.walkDistance) this.lessons.learn(index, 'walk');
    });
  }

  // 规则报告的一件事变成声音与画面
  tell(event) {
    const { type, player } = event;
    const { lineLeft, lineY } = TUNING.stage;
    // 玩家 index 的猫所在的绳子上的一点
    const footOf = (index) => ({ x: lineLeft + this.state.players[index].position, y: lineY, player: index });
    switch (type) {
      case 'hop':
        happen(this, 'hop', footOf(player));
        break;
      case 'refused': {
        const { mark } = this.stage.figures[player];
        happen(this, 'refused', { x: mark.x, y: mark.y, player, mark });
        break;
      }
      case 'swing':
        happen(this, 'swing', footOf(player));
        break;
      case 'landing':
        happen(this, event.isSent ? 'send' : 'touchdown', footOf(player));
        if (event.isSent) this.lessons.learn(player, 'send');
        break;
      case 'climb':
        happen(this, 'climb', footOf(player));
        break;
      case 'turn':
        happen(this, 'turn', { x: lineLeft + event.position, y: lineY, player: event.owner });
        break;
      case 'clear':
        this.lessons.learn(player, 'clear');
        break;
      case 'toss': {
        const { owner, scorer, gained } = event;
        const details = { ...footOf(player), words: `+${gained}`, figure: this.stage.figures[scorer].sprite };
        happen(this, owner === player ? 'echo' : 'toss', details);
        break;
      }
      default:
        throw new Error(`Unknown event "${type}"`);
    }
  }

  // 图形、背景与 HUD 换成这一刻的 round
  show() {
    const { state, stage } = this;
    stage.show(state);
    this.updateGround({
      players: stage.figures.map(({ sprite: { x, y } }) => ({ x, y, isIn: true })),
      things: stage.bumpImages.filter(({ visible }) => visible).map(({ x, y }) => ({ x, y })),
      secondsLeft: state.secondsLeft,
      reducedMotion: this.reducedMotion,
    });
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    this.scoreTexts.forEach((text, index) => text.setText(t('playerScore', { name: t(PLAYER_NAME_KEYS[index]), score: state.players[index].score })));
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    happen(this, 'over', { data: { ...roundResult(this.state, reason), inputs: this.inputs } });
  }
}
