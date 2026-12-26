import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, addWalls } from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_POSITIONS,
  controlLabelKeys,
  DUO_KEYS,
  makeTouchTarget,
  onCodePress,
  onCodeRelease,
  onKeyPress,
  readDirectionKeys,
  readStick,
  sideOfPointer,
  trackHeldCodes,
  trackSneezeHolds,
} from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { createFigure } from '../figure.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { PLAYER_NAME_KEYS } from '../locales.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, createRoundState, isTap, purpleShare, roundEndReason, roundResult } from '../rules.js';
import { quietMusic, stopBreaths } from '../sounds.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的左边缘（world 像素）。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [24, 760];

// 一局：按住动作键吸气，放开打喷嚏，把 germ 喷到对手身上。规则在 rules.js，图形在 figure.js。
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
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    addWalls(this);
    // 音量的那一行在场地上的图形之前创建，图形从它的上面经过
    addVolumeKeys(this);

    this.figures = this.state.players.map((player, index) => createFigure(this, index));
    this.sparks = addSparks(this);
    this.createHud();
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.show();

    // 暂停、页面失去焦点与离开这个 scene 的时候，正在吸的气已经中断：吸气的声音停下，音乐恢复原来的大小
    const endBreathSounds = () => {
      stopBreaths();
      quietMusic(false);
    };
    this.game.events.on(Phaser.Core.Events.BLUR, endBreathSounds);
    this.events.on(Phaser.Scenes.Events.PAUSE, endBreathSounds);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, endBreathSounds);
      this.events.off(Phaser.Scenes.Events.PAUSE, endBreathSounds);
      endBreathSounds();
    });
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, 12, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // germTexts[index] 写着玩家 index 的名字与 germ 的数量，他的标记在左边
    this.germTexts = HUD_LEFT_X.map((left, index) => {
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
    this.sneezeHolds = trackSneezeHolds(this, this.state.players.length);
    DUO_KEYS.forEach(({ sneeze }, index) => {
      onCodePress(this, sneeze, () => this.sneezeHolds.press(index, sneeze));
      onCodeRelease(this, sneeze, () => this.sneezeHolds.release(index, sneeze));
    });
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // 暂停期间这个 scene 收不到 pointerup，所以每个玩家的转向手指在它停下的那一刻松开。pauseRound 之后的下一步才是那一刻，
    // 在这之前按下的手指也包括在内。Phaser 用同一个 pointer 对象表示先后按下的手指；继续之后，重新按下的手指才转向
    const releaseFingers = () => this.steerPointers.fill(null);
    this.events.on(Phaser.Scenes.Events.PAUSE, releaseFingers);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.PAUSE, releaseFingers));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）。0 号 gamepad 属于玩家 1，1 号属于玩家 2
    const isSneezeButton = (pad, button) => button.index === 0 && pad.index < this.state.players.length;
    this.input.gamepad.on('down', (pad, button) => {
      if (isSneezeButton(pad, button)) this.sneezeHolds.press(pad.index, 'pad');
    });
    this.input.gamepad.on('up', (pad, button) => {
      if (isSneezeButton(pad, button)) this.sneezeHolds.release(pad.index, 'pad');
    });
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的第二个 pointer 就是动作键：按住吸气，抬起打喷嚏
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) this.sneezeHolds.press(index, pointer);
    else this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就是动作键的一次快速点按：一个没有吸气的小喷嚏
  onPointerUp(pointer) {
    this.state.players.forEach((player, index) => this.sneezeHolds.release(index, pointer));
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (!isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) return;
    this.sneezeHolds.press(index, pointer);
    this.sneezeHolds.release(index, pointer);
  }

  // 把玩家 index 的键盘、gamepad 摇杆、转向 pointer 合成一个移动的方向
  readMove(index) {
    const move = readDirectionKeys(this.heldCodes, index).add(readStick(this, index));
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown) {
      const { x, y } = this.state.players[index];
      const toPointer = new Phaser.Math.Vector2(steerPointer.worldX - x, steerPointer.worldY - y);
      if (toPointer.length() > TUNING.input.steerDeadZone) move.add(toPointer.normalize());
    }
    return move;
  }

  update(time, delta) {
    if (this.state.finished) return;

    const inputs = this.state.players.map((player, index) => {
      const { x, y } = this.readMove(index);
      const sneeze = this.sneezeHolds.takeInput(index);
      // 按过喷嚏键的玩家不再需要 walk 这一项，走得不够远也换成下一项
      if (sneeze.pressed) this.lessons.learn(index, 'walk');
      return { x, y, ...sneeze };
    });
    const before = this.state;
    const { round, events } = advanceRound(before, inputs, delta / 1000, TUNING);
    this.state = round;
    this.show();
    for (const event of events) this.tell(event, before);

    round.players.forEach(({ walkedDistance }, index) => {
      if (walkedDistance >= TUNING.lesson.walkDistance) this.lessons.learn(index, 'walk');
    });
    // 有一张脸正在变紫的时候音乐变小，听得见吸气与喷嚏
    quietMusic(round.players.some(({ breathSeconds }) => purpleShare(breathSeconds, TUNING) > 0));

    const reason = roundEndReason(round);
    if (reason !== null) this.finish(reason);
  }

  // 玩家 index 的整个图形此刻的边界：帽子、头（吸满气时包括星形）、身体，以及看得见的保护的圆环
  figureBounds(index) {
    const { hat, parts } = this.figures[index];
    const bounds = hat.getBounds();
    for (const part of parts()) if (part.visible) Phaser.Geom.Rectangle.Union(bounds, part.getBounds(), bounds);
    return bounds;
  }

  // 规则报告的一件事变成声音与画面。before 是这一步之前的 round，喷嚏打中的位置从里面读取
  tell(event, before) {
    const { type, player } = event;
    const placeOf = (index) => ({ x: this.state.players[index].x, y: this.state.players[index].y, player: index });
    switch (type) {
      case 'breath':
        happen(this, 'breath', placeOf(player));
        break;
      case 'refused':
        happen(this, 'refused', { ...placeOf(player), mark: this.figures[player].mark });
        break;
      case 'full':
        happen(this, 'full', { ...placeOf(player), head: this.figures[player].headMotion });
        this.lessons.learn(player, 'hold');
        break;
      case 'sneeze':
        happen(this, event.full ? 'sneeze' : 'early', event);
        break;
      case 'hit': {
        const { target, moved, full } = event;
        const sneezerPlace = before.players[player];
        happen(this, 'hit', {
          ...placeOf(target),
          words: `+${moved}`,
          bounds: this.figureBounds(target),
          figure: this.figures[target].hat,
          from: { x: sneezerPlace.x, y: sneezerPlace.y },
          count: moved,
        });
        if (moved > 0) happen(this, 'gave', { ...placeOf(player), words: `-${moved}`, bounds: this.figureBounds(player) });
        if (full) this.lessons.learn(player, 'blow');
        break;
      }
      case 'grow':
        this.figures.forEach((figure, index) => happen(this, 'grow', { ...placeOf(index), words: '+1', bounds: this.figureBounds(index) }));
        break;
      default:
        throw new Error(`Unknown event "${type}"`);
    }
  }

  // 图形、背景与 HUD 换成这一刻的 round
  show() {
    const { state, reducedMotion } = this;
    for (const figure of this.figures) figure.show(state, reducedMotion);
    this.updateGround({
      players: state.players.map(({ x, y }) => ({ x, y, isIn: true })),
      things: [],
      secondsLeft: state.secondsLeft,
      reducedMotion,
    });
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    this.germTexts.forEach((text, index) => text.setText(t('playerGerms', { name: t(PLAYER_NAME_KEYS[index]), germs: state.players[index].germs })));
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    quietMusic(false);
    happen(this, 'over', { data: { ...roundResult(this.state, reason), inputs: this.inputs } });
  }
}
