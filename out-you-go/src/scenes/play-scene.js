import * as Phaser from 'phaser';
import { addFire, addGround, addHole, addPlayerMark, addRoom, addText, SIZES } from '../art.js';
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
import { addChips, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { addPerson } from '../person.js';
import { aloneInside, createRoundState, dropRunUps, isFinale, isTap, leaderOf, roundEndReason, roundResult, stepRound, tenthsOf } from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
const PERSON_DEPTH = 3;
const CLOCK_DEPTH = 5;
const MARK_DEPTH = 6;
// 每个玩家那一组 HUD 的左边缘（world 像素）：标记、温暖的时间与 "leads"。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [22, 742];
const LEADS_OFFSET_X = 218;
// 身上的时钟在脚的下面，头的上面留给片刻显示的文字
const CLOCK_OFFSET_Y = 74;
// 最后十秒的 "×2" 在一局的时钟的左边
const FINALE_SIGN_PLACE = { x: 500, y: 32 };
const FINALE_FIRE_SCALE = 1.35;

// 没有结果的冲撞的原因（rules.js 的 missReason）与画面上说明它的文字
const MISS_TEXT_KEYS = { down: 'missDown', safe: 'missSafe', small: 'missSmall', wall: 'missWall', nobody: 'missNobody' };
// 两个冲撞的玩家相撞之后，推开与扔出去是 src/events.js 里的这两件事
const CLASH_EVENTS = { push: 'clashPush', throw: 'clashThrow' };
// 两个人都在火旁边的时候，两个停住的时钟之间至少留出这么多 world 像素
const PAUSED_CLOCKS_GAP = { x: 124, y: 46 };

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
    this.updateGround = addGround(this, 'play');
    // 音量的那一行与目标在场地上的图形之前创建，图形从它们的上面经过。目标在整局里都写在时钟的下面
    addVolumeKeys(this);
    addText(this, width / 2, 70, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText).setOrigin(0.5, 0).setAlign('center');

    addRoom(this);
    this.fire = addFire(this);
    this.holes = [];

    this.people = this.state.players.map((player, index) => addPerson(this, index, PERSON_DEPTH));
    const addMark = (texture) => this.add.image(0, 0, texture).setDepth(MARK_DEPTH).setVisible(false);
    this.shields = this.state.players.map(() => addMark('shield'));
    // refusalMarks[index] 在玩家 index 的一次按下没有作用时显示片刻
    this.refusalMarks = this.state.players.map(() => addMark('refused'));
    // clocks[index] 在玩家 index 独自在火旁边的时候显示他的温暖的时间
    this.clocks = this.state.players.map(() => addText(this, 0, 0, '', 32, 'gain').setOrigin(0.5).setDepth(CLOCK_DEPTH).setVisible(false));
    // pausedClocks[index] 在两个人都在里面或者都在外面的时候代替它：灰色，前面是暂停的符号，没有人的时间在走
    this.pausedClocks = this.state.players.map(() => addText(this, 0, 0, '', SIZES.smallestText, 'other').setOrigin(0.5).setDepth(CLOCK_DEPTH).setVisible(false));
    this.chips = addChips(this);

    this.createHud(width);
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.showRound();
  }

  createHud(width) {
    this.timeText = addText(this, width / 2, 8, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.finaleText = addText(this, FINALE_SIGN_PLACE.x, FINALE_SIGN_PLACE.y, '', 32, 'gain').setOrigin(0.5).setDepth(HUD_DEPTH).setVisible(false);
    this.playerHuds = HUD_LEFT_X.map((left, index) => {
      const mark = addPlayerMark(this, left + 18, 32, index).setDepth(HUD_DEPTH);
      const warmText = addText(this, left + 46, 8, '', 32).setDepth(HUD_DEPTH);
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

    DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.act, () => this.pressAct(index, keys.act)));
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
    this.showRound();
    for (const event of events) this.report(event);
    const reason = roundEndReason(this.state);
    if (reason !== null) this.finish(reason);
  }

  // 把 this.state 画出来
  showRound() {
    const { players, secondsLeft } = this.state;
    const leader = leaderOf(players, TUNING);
    const alone = aloneInside(players, TUNING);
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    players.forEach((player, index) => {
      const { x, y } = player;
      this.people[index].show(player, Math.min(1, player.runUpSeconds / TUNING.runUp.fullSeconds));
      this.shields[index].setPosition(x, y).setVisible(player.safeSecondsLeft > 0);
      this.refusalMarks[index].setPosition(x, y);
      const warmSeconds = tenthsOf(player.warmSeconds);
      this.clocks[index].setPosition(x, y + CLOCK_OFFSET_Y).setText(warmSeconds).setVisible(alone === index);
      this.pausedClocks[index].setPosition(x + this.pausedClockShift(index), y + CLOCK_OFFSET_Y).setText(t('clockPaused', { seconds: warmSeconds })).setVisible(alone === -1);
      const { warmText, leadsText } = this.playerHuds[index];
      warmText.setText(t('playerWarm', { number: index + 1, seconds: warmSeconds }));
      leadsText.setVisible(leader === index);
      this.lessons.follow(index, player);
    });
    this.fire.setScale(isFinale(this.state, TUNING) ? FINALE_FIRE_SCALE : 1);
    this.updateGround({ players: players.map(({ x, y }) => ({ x, y })), secondsLeft, reducedMotion: this.reducedMotion });
  }

  // 两个玩家靠得很近时，两个停住的时钟向两边让开。返回玩家 index 的时钟水平移动的距离
  pausedClockShift(index) {
    const { [index]: player, [1 - index]: rival } = this.state.players;
    if (Math.abs(player.y - rival.y) >= PAUSED_CLOCKS_GAP.y) return 0;
    const isLeft = player.x === rival.x ? index === 0 : player.x < rival.x;
    const missing = Math.max(0, PAUSED_CLOCKS_GAP.x - Math.abs(player.x - rival.x));
    return isLeft ? -missing / 2 : missing / 2;
  }

  // 规则在这一步里返回的一件事：它的声音与画面。洞留在墙上，直到一局结束
  report({ id, player, x, y, reason, inClash, winner, isFullClash }) {
    if (id === 'finale') {
      happen(this, 'finale', { notice: this.finaleText, words: t('signFinale', { factor: TUNING.finale.factor }) });
      return;
    }
    if (id === 'clash') {
      const [one, two] = this.state.players;
      // 文字写在输的玩家上面；没有人赢的时候写在两个人的上面
      const bounds =
        winner === null
          ? Phaser.Geom.Rectangle.Union(this.people[0].body.getBounds(), this.people[1].body.getBounds())
          : this.people[1 - winner].body.getBounds();
      const equalWords = winner === null ? t('signSame') : t('signRedder');
      happen(this, 'clash', { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2, bounds, words: isFullClash ? equalWords : t('missSmall') });
      return;
    }
    if (id === 'hole') {
      this.holes.push(addHole(this, x, y, player));
      happen(this, 'hole', { x, y, player });
      return;
    }
    const words = {
      full: () => t('signFull'),
      breathless: () => t('signBreathless'),
      throw: () => t('signThrow'),
      push: () => t('missSmall'),
      miss: () => t(MISS_TEXT_KEYS[reason]),
      holdInSnow: () => t('signPress'),
    };
    const place = this.state.players[player];
    happen(this, inClash ? CLASH_EVENTS[id] : id, {
      x: place.x,
      y: place.y,
      player,
      bounds: this.people[player].body.getBounds(),
      mark: this.refusalMarks[player],
      clock: this.clocks[player],
      words: words[id]?.(),
    });
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // 一局结束。reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    this.state = { ...this.state, finished: true };
    happen(this, 'over', { data: { ...roundResult(this.state, reason, TUNING), inputs: this.inputs } });
  }
}
