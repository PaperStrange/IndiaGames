import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, drawPlayer, PALETTE, PLAYER_FIGURE, PLAYER_LOOKS, SIZES } from '../art.js';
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
import { addLessons } from '../lessons.js';
import { MODE_GOAL_KEYS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, canBump, createRoundState, isBumping, isRattling, isReady, isTap, leaderOf, pieceCount, roundResult, secondsLeft } from '../rules.js';
import { STEPS_PER_SECOND } from '../steps.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家那一组 HUD 的左边缘（world 像素）。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [24, 822];
const LARGEST_SEED = 1000000;
// 盖子响着的时候，每这么多步响一下，盖子同时换到另一边
const STEPS_PER_RATTLE = 9;
const BUMP_SCALE = 1.15;

// 两个茶壶在一张桌子上：取三滴蜜，等盖子停下，撞到对手，对手的碎片就过来。规则全部在 rules.js 里，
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
    this.state = createRoundState(data.mode, Phaser.Math.RND.between(1, LARGEST_SEED), TUNING);
    const { players } = this.state;
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = players.map(() => null);
    // presses[index] 是上一步之后玩家 index 按下的一次 bump：{ aim }，没有按下时是 null
    this.presses = players.map(() => null);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    const { left, right, top, bottom } = TUNING.field;
    this.add.graphics().lineStyle(4, PALETTE.control, 0.4).strokeRect(left, top, right - left, bottom - top);
    // 音量的那一行与目标在场地上的图形之前创建，图形从它们的上面经过。目标在整局里都写在时钟的下面
    addVolumeKeys(this);
    addText(this, TUNING.view.width / 2, 66, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText).setOrigin(0.5, 0);

    this.honeySprites = this.state.honey.map(({ x, y }) => this.add.image(x, y, 'honey'));
    // 茶壶四周的尖刺与圆环，盖子响着的时候与发光的时候显示
    this.rattleSigns = players.map(({ x, y }) => this.add.image(x, y, 'rattle').setVisible(false));
    this.glowSigns = players.map(({ x, y }) => this.add.image(x, y, 'glow').setVisible(false));
    // sprite 的 x 与 y 是茶壶身体的中心
    const { width: figureWidth, height: figureHeight, centre } = PLAYER_FIGURE;
    this.playerSprites = players.map(({ x, y }, index) =>
      this.add.image(x, y, PLAYER_LOOKS[index].normal).setOrigin(centre.x / figureWidth, centre.y / figureHeight),
    );
    // drawnAppearances[index] 是 texture 现在画着的样子，样子改变时才重新画
    this.drawnAppearances = players.map(() => null);
    this.sparks = addSparks(this);
    // refusalMarks[index] 在玩家 index 的 bump 被拒绝时显示片刻
    this.refusalMarks = players.map(({ x, y }) => this.add.image(x, y, 'refused').setVisible(false));

    this.createHud();
    this.lessons = addLessons(this, controlLabelKeys(this.inputs));
    this.createInput();
    this.showRound();
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, 12, '', 30).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // pieceTexts[index] 是玩家 index 的碎片数量，领先的玩家有自己的底板与一颗星
    this.pieceTexts = HUD_LEFT_X.map((left, index) => {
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
    DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.bump, () => this.bump(index)));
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
      if (button.index === 0 && pad.index < this.state.players.length) this.bump(pad.index);
    });
  }

  // 在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是 bump
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) {
      this.bump(index);
      return;
    }
    this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就朝向 tap 的位置 bump
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (!isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) return;
    const { x, y } = this.state.players[index];
    const toPointer = new Phaser.Math.Vector2(pointer.worldX - x, pointer.worldY - y);
    if (toPointer.lengthSq() === 0) this.bump(index);
    else this.bump(index, { x: toPointer.x / toPointer.length(), y: toPointer.y / toPointer.length() });
  }

  // 玩家 index 按下了 bump，下一次 update 把它交给规则。aim 省略时沿茶壶朝着的方向
  bump(index, aim) {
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
    this.showRound();
    for (const happening of happenings) this.showHappening(happening);
    this.showRattles();
    if (round.finished) this.finish('timeUp');
  }

  // 把 this.state 画出来：茶壶、蜜滴、背景与 HUD
  showRound() {
    const { players, honey } = this.state;
    players.forEach((player, index) => {
      const { x, y } = player;
      const sprite = this.playerSprites[index].setPosition(x, y);
      this.drawAppearance(index);
      this.refusalMarks[index].setPosition(x, y);
      this.rattleSigns[index].setPosition(x, y);
      this.glowSigns[index].setPosition(x, y);
      if (!isRattling(player)) this.rattleSigns[index].setVisible(false);
      if (!isReady(player, TUNING)) this.glowSigns[index].setVisible(false);

      // 正在 bump 的茶壶放大；玩家要求减少动态效果时，换成轮廓更宽的 texture。bump 还不能用的茶壶，把手与壶嘴只留下描边
      const looks = PLAYER_LOOKS[index];
      sprite.setScale(isBumping(player) && !this.reducedMotion ? BUMP_SCALE : 1);
      if (isBumping(player) && this.reducedMotion) sprite.setTexture(looks.dash);
      else sprite.setTexture(canBump(this.state, index, TUNING) || isBumping(player) ? looks.normal : looks.cooling);
    });
    this.honeySprites.forEach((sprite, id) => sprite.setPosition(honey[id].x, honey[id].y).setVisible(honey[id].waitSeconds === 0));

    const roundSecondsLeft = secondsLeft(this.state, TUNING);
    this.updateGround({
      players: players.map(({ x, y }) => ({ x, y })),
      things: honey.filter(({ waitSeconds }) => waitSeconds === 0).map(({ x, y }) => ({ x, y })),
      secondsLeft: roundSecondsLeft,
      reducedMotion: this.reducedMotion,
    });
    this.timeText.setText(t('time', { seconds: Math.ceil(roundSecondsLeft) }));
    const leader = leaderOf(this.state);
    this.pieceTexts.forEach((text, index) => {
      const label = t('playerPieces', { number: index + 1, pieces: pieceCount(players[index]) });
      text.setText(index === leader ? `${label} ★` : label);
    });
  }

  // 盖子已经响了几步。rules.js 在开始响的那一步里就减去第一步
  rattledSteps({ rattleSecondsLeft }) {
    return Math.round((TUNING.rattleSeconds - rattleSecondsLeft) * STEPS_PER_SECOND);
  }

  // 盖子响着的时候左右翘起，发光的时候升起；玩家要求减少动态效果时，响着的盖子停在翘起的位置
  lidOf(player) {
    if (isReady(player, TUNING)) return 'open';
    if (!isRattling(player)) return 'closed';
    const isRight = Math.floor(this.rattledSteps(player) / STEPS_PER_RATTLE) % 2 === 1;
    return isRight && !this.reducedMotion ? 'right' : 'left';
  }

  drawAppearance(index) {
    const player = this.state.players[index];
    const { slots, drops } = player;
    const appearance = { slots, drops, lid: this.lidOf(player) };
    const written = JSON.stringify(appearance);
    if (written === this.drawnAppearances[index]) return;
    this.drawnAppearances[index] = written;
    drawPlayer(this, index, appearance);
  }

  showRattles() {
    this.state.players.forEach((player, index) => {
      if (!isRattling(player) || (this.rattledSteps(player) - 1) % STEPS_PER_RATTLE !== 0) return;
      happen(this, 'rattle', { player: index, progress: 1 - player.rattleSecondsLeft / TUNING.rattleSeconds, sign: this.rattleSigns[index] });
    });
  }

  // happening 是 advanceRound 返回的一件事，player 是它属于的玩家
  showHappening({ id, player, ...happening }) {
    if (id === 'lead') {
      happen(this, 'lead', { buttons: this.pieceTexts, chosen: String(happening.leader) });
      return;
    }
    const figure = this.playerSprites[player];
    const { x, y } = figure;
    const { fullDrops } = TUNING.honey;
    const dropWords = t('honeyCount', { drops: happening.drops, full: fullDrops });
    if (id === 'bump') happen(this, 'bump', { x, y, player });
    if (id === 'refused') happen(this, 'refused', { x, y, player, mark: this.refusalMarks[player] });
    if (id === 'miss') happen(this, 'miss', { player, figure, words: dropWords });
    if (id === 'glow') happen(this, 'glow', { x, y, player, sign: this.glowSigns[player] });
    if (id === 'gather') {
      happen(this, 'gather', { x: happening.x, y: happening.y, player, figure, words: dropWords, drops: happening.drops });
      if (happening.drops === fullDrops) this.lessons.learn(player, 'gather');
    }
    if (id === 'hit') this.showHit(player, figure, happening);
  }

  // 玩家 player 撞到了 other，origins 的每一项是一块过来的碎片原来的主人，from 是 other 被撞到的位置
  showHit(player, figure, { other, drops, origins, from }) {
    const isBig = drops === TUNING.honey.fullDrops;
    if (isBig) this.lessons.learn(player, 'bump');
    const details = { ...from, player, figure, from, origins, words: `+${origins.length}` };
    if (origins.length === 0) {
      happen(this, 'shove', details);
      return;
    }
    happen(this, isBig ? 'crash' : 'chip', details);
    happen(this, 'lose', { player: other, figure: this.playerSprites[other], words: `-${origins.length}` });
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
