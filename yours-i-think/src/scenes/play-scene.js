import * as Phaser from 'phaser';
import {
  addGround,
  addPlayerMark,
  addText,
  CLOCK_END_SCALE,
  FLAT_TEXTURES,
  LAST_ROCK_SCALE,
  PLAYER_FIGURE,
  PLAYER_LOOKS,
  SIZES,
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
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons, learnedLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { canSlap, createRoundState, isLastRock, isTap, leaderOf, roundEndReason, roundResult, secondsToRock, stepRound } from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的位置（world 像素）：标记的中心、蛋的数量的左边缘、王冠的中心，以及少了几个蛋的数字的左边缘。
// 数字与王冠在两组靠近画面中央的一侧，玩家 2 的一组结束在静音控件的左边
const HUDS = [
  { markX: 40, textX: 66, leadX: 296, lossX: 320 },
  { markX: 850, textX: 876, leadX: 808, lossX: 728 },
];
const HUD_CENTRE_Y = 33;
const GOAL_CENTRE_Y = 94;

// 石头悬在目标那一行的下面，这是它的上边缘。落下的时候它画在玩家的上面
const HANGING_ROCK_TOP = 132;
const FALLING_ROCK_DEPTH = 1;

// 头上的图形离玩家的中心多高；压扁的图形与坑在脚下多低
const HEAD_OFFSET = 44;
const FEET_OFFSET = 36;
const SLIDE_TILT_DEGREES = 22;

// 两个玩家互相追逐，影子下面的玩家用尾巴把它拍给对手。规则在 rules.js，这里读取操作、画出 round，
// 并用 happen 说明发生了什么，每一件事的声音与画面写在 src/events.js 里。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式，见 controls.js 的 controlLabelKeys
  create(data) {
    const { width } = TUNING.view;
    this.inputs = data.inputs;

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建
    this.state = createRoundState(data.mode, () => Phaser.Math.RND.frac(), TUNING);
    // pendingActs[index] 表示玩家 index 在两步之间按下了动作键，下一步使用它
    this.pendingActs = this.state.players.map(() => false);
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    this.reducedMotion = prefersReducedMotion();

    this.updateGround = addGround(this, 'play');
    // 创建的次序就是从下到上的次序：音量的那一行、地上的坑与影子、目标与教学、其余的图形。目标在整局里都写在时钟的下面
    addVolumeKeys(this);
    this.createGroundMarks();
    addText(this, width / 2, GOAL_CENTRE_Y, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText, 'other').setOrigin(0.5);
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createField();
    this.createHud(width);
    this.createInput();
    this.draw();
  }

  addHidden(texture) {
    return this.add.image(0, 0, texture).setVisible(false);
  }

  // 平铺在地上的坑、影子与它的时钟
  createGroundMarks() {
    this.craters = Array.from({ length: TUNING.rock.count }, () => this.addHidden('crater'));
    this.shadow = this.addHidden('shadow');
    this.shadowClock = this.addHidden('shadow-clock');
  }

  // 按从下到上的顺序创建场地上其余的图形
  createField() {
    const { players } = this.state;
    this.rock = this.addHidden('rock');
    this.rockText = addText(this, 0, 0, '', SIZES.smallestText, 'loss').setOrigin(0.5).setVisible(false);
    this.flats = players.map((player, index) => this.addHidden(FLAT_TEXTURES[index]));
    const { width, height, centre } = PLAYER_FIGURE;
    this.playerSprites = players.map(({ x, y }, index) =>
      this.add
        .image(x, y, PLAYER_LOOKS[index].normal)
        .setOrigin(centre.x / width, centre.y / height)
        .setFlipX(index === 1),
    );
    this.shells = players.map(() => this.addHidden('shell'));
    this.slowMarks = players.map(() => this.addHidden('slow'));
    this.swings = players.map(() => this.addHidden('swing'));
    // refusalMarks[index] 在玩家 index 的按下没有作用时显示片刻
    this.refusalMarks = players.map(({ x, y }) => this.add.image(x, y, 'refused').setVisible(false));
    this.sparks = addSparks(this);
    // flatUntilSeconds[index] 之前，玩家 index 被压扁的样子留在地上
    this.flatUntilSeconds = players.map(() => -Infinity);
  }

  createHud(width) {
    this.timeText = addText(this, width / 2, HUD_CENTRE_Y, '', 30).setOrigin(0.5).setDepth(HUD_DEPTH);
    const huds = HUDS.map(({ markX, textX, leadX, lossX }, index) => {
      addPlayerMark(this, markX, HUD_CENTRE_Y, index).setDepth(HUD_DEPTH);
      return {
        eggText: addText(this, textX, HUD_CENTRE_Y, '', 30).setOrigin(0, 0.5).setDepth(HUD_DEPTH),
        leadMark: this.add.image(leadX, HUD_CENTRE_Y, 'lead').setDepth(HUD_DEPTH).setVisible(false),
        lossText: addText(this, lossX, HUD_CENTRE_Y, '', SIZES.smallestText, 'loss').setOrigin(0, 0.5).setDepth(HUD_DEPTH).setVisible(false),
      };
    });
    this.eggTexts = huds.map(({ eggText }) => eggText);
    this.leadMarks = huds.map(({ leadMark }) => leadMark);
    this.lossTexts = huds.map(({ lossText }) => lossText);

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  createInput() {
    this.heldCodes = trackHeldCodes(this);
    DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.slap, () => this.slap(index)));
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
      if (button.index === 0 && pad.index < this.state.players.length) this.slap(pad.index);
    });
  }

  // 玩家 index 按下了动作键，规则在下一步决定它有没有作用
  slap(index) {
    this.pendingActs[index] = true;
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是动作
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) {
      this.slap(index);
      return;
    }
    this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就是动作
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) this.slap(index);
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

  update(time, delta) {
    if (this.state.finished) return;

    const inputs = this.pendingActs.map((act, index) => {
      const { x, y } = this.readMove(index);
      return { x, y, act };
    });
    this.pendingActs.fill(false);
    const { round, happenings } = stepRound(this.state, delta / 1000, inputs, TUNING);
    this.state = round;
    inputs.forEach(({ x }, index) => {
      if (x !== 0 && round.players[index].slideSecondsLeft === 0) this.playerSprites[index].setFlipX(x < 0);
    });
    this.draw();
    for (const happening of happenings) this.show(happening);
    this.learnLessons();

    const reason = roundEndReason(round);
    if (reason !== null) this.finish(reason);
  }

  // 规则里发生的一件事，说明见 rules.js 的 stepRound
  show({ id, player, x, y, loss, hits }) {
    switch (id) {
      case 'swing':
      case 'shove':
      case 'pass':
      case 'answer':
      case 'miss':
      case 'warn':
        happen(this, id, { x, y, player });
        break;
      case 'refused':
        happen(this, id, { x, y, player, mark: this.refusalMarks[player] });
        break;
      case 'rock':
      case 'lastRock':
        happen(this, id, { x, y, player });
        hits.forEach((isHit, index) => {
          if (isHit) this.flatten(index);
        });
        break;
      case 'crack':
        happen(this, id, { player, notice: this.lossTexts[player], words: `-${loss}` });
        break;
      default:
        throw new Error(`Unknown happening "${id}"`);
    }
  }

  // 被砸到的玩家的样子留在脚下，下一个在同一个位置上头顶蛋壳
  flatten(index) {
    const { x, y } = this.state.players[index];
    this.flats[index].setPosition(x, y + FEET_OFFSET).setFlipX(this.playerSprites[index].flipX).setVisible(true);
    this.flatUntilSeconds[index] = this.state.elapsedSeconds + TUNING.show.flatSeconds;
  }

  learnLessons() {
    this.state.players.forEach((player, index) => {
      for (const id of learnedLessons(player, this.state.elapsedSeconds, TUNING)) this.lessons.learn(index, id);
    });
  }

  // 按 this.state 画出这一刻
  draw() {
    this.state.players.forEach((player, index) => this.drawPlayer(player, index));
    this.drawShadow();
    this.state.craters.forEach(({ x, y, isLast }, index) => {
      this.craters[index].setPosition(x, y + FEET_OFFSET).setScale(isLast ? LAST_ROCK_SCALE : 1).setVisible(true);
    });
    this.drawHud();
    this.updateGround({
      players: this.state.players.map(({ x, y }) => ({ x, y, isIn: true })),
      things: this.listThings().map(({ x, y, displayWidth }) => ({ x, y, halfSize: displayWidth / 2 })),
      secondsLeft: this.state.secondsLeft,
      reducedMotion: this.reducedMotion,
    });
  }

  drawPlayer(player, index) {
    const { elapsedSeconds } = this.state;
    const { x, y, slideSecondsLeft, slideWay, slowSecondsLeft, swungAtSeconds, hatchedAtSeconds } = player;
    const looks = PLAYER_LOOKS[index];
    const swingShare = (elapsedSeconds - swungAtSeconds) / TUNING.slap.swingSeconds;
    const isSwinging = swingShare < 1;
    const sprite = this.playerSprites[index];
    sprite.setPosition(x, y).setAngle(slideSecondsLeft > 0 ? SLIDE_TILT_DEGREES * (slideWay.x < 0 ? -1 : 1) : 0);
    if (isSwinging) sprite.setTexture(looks.swing);
    else sprite.setTexture(canSlap(this.state, index) ? looks.normal : looks.cooling);
    // 打中的那一步摆动已经结束，画面仍然让尾巴转完一圈
    this.swings[index].setPosition(x, y).setAngle(swingShare * 360).setVisible(isSwinging);
    this.shells[index].setPosition(x, y - HEAD_OFFSET).setVisible(elapsedSeconds - hatchedAtSeconds < TUNING.show.shellSeconds);
    this.slowMarks[index].setPosition(x, y - HEAD_OFFSET).setVisible(slowSecondsLeft > 0);
    this.refusalMarks[index].setPosition(x, y);
    this.flats[index].setVisible(elapsedSeconds < this.flatUntilSeconds[index]);
  }

  // 影子跟着它下面的玩家，时钟的圆在 6 秒里缩小到玩家身上；石头悬在这个玩家的上方，在最后一刻落下
  drawShadow() {
    const { shadowOwner, isRockWarned, rockIndex } = this.state;
    const hasShadow = shadowOwner !== null;
    for (const object of [this.shadow, this.shadowClock, this.rock, this.rockText]) object.setVisible(hasShadow);
    if (!hasShadow) return;

    const secondsLeft = secondsToRock(this.state, TUNING);
    const { x, y } = this.state.players[shadowOwner];
    const suffix = isRockWarned ? '-warn' : '';
    const share = secondsLeft / TUNING.rock.gapSeconds;
    this.shadow.setTexture(`shadow${suffix}`).setPosition(x, y);
    this.shadowClock.setTexture(`shadow-clock${suffix}`).setPosition(x, y).setScale(CLOCK_END_SCALE + (1 - CLOCK_END_SCALE) * share);
    const isLast = isLastRock(rockIndex, TUNING);
    const scale = isLast ? LAST_ROCK_SCALE : 1;
    // 从 0 到 1，石头从悬着的位置落到玩家身上
    const fallShare = Math.max(0, 1 - secondsLeft / TUNING.show.rockFallSeconds);
    this.rock.setTexture(`rock${suffix}`).setScale(scale);
    this.rockText.setText(`-${isLast ? TUNING.rock.lastEggs : TUNING.rock.eggs}`).setScale(scale);
    const halfSize = this.rock.displayWidth / 2;
    const hangingY = HANGING_ROCK_TOP + halfSize;
    const rockX = Phaser.Math.Clamp(x, halfSize, TUNING.view.width - halfSize);
    for (const object of [this.rock, this.rockText]) {
      object.setPosition(rockX, hangingY + (y - hangingY) * fallShare).setDepth(fallShare > 0 ? FALLING_ROCK_DEPTH : 0);
    }
  }

  drawHud() {
    const { players, secondsLeft } = this.state;
    const leader = leaderOf(this.state);
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    players.forEach(({ eggs }, index) => {
      this.eggTexts[index].setText(t('eggCount', { number: index + 1, eggs }));
      this.leadMarks[index].setVisible(leader === index);
    });
  }

  // 场地上看得见的图形，玩家与画在他们身上的标记不在里面
  listThings() {
    const things = [...this.craters, this.shadow, this.shadowClock, ...this.flats, ...this.shells, ...this.slowMarks, ...this.swings, this.rock];
    return things.filter(({ visible }) => visible);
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
