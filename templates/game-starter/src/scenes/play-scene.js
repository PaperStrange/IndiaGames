import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, PLAYER_FIGURE, PLAYER_LOOKS, SIZES } from '../art.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_POSITIONS,
  controlLabelKeys,
  DUO_KEYS,
  listenToPads,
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
import {
  advanceRound,
  canDash,
  chasedPlayerIndex,
  comboMultiplier,
  createRoundState,
  endingProgress,
  isDashRefused,
  isDecisive,
  isIn,
  isTap,
  pickupMote,
  roundEndReason,
  roundPhase,
  roundResult,
  settleLead,
  shadeSpeed,
  startDash,
  touchShade,
} from '../rules.js';
import { setMusicEnding } from '../sounds.js';
import { bySize } from '../text-size.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家出现的位置，以 world 宽度的比例给出；按 mode 的玩家人数选择
const START_X_FRACTIONS = { 1: [0.5], 2: [0.3, 0.7] };
const OUT_HUD_ALPHA = 0.35;
// 失去一条生命之后的一段时间里玩家无敌，他的图形变淡
const SAFE_ALPHA = 0.7;
// HUD 的两种版面（见 src/text-size.js），单位是 world 像素。duoLeftX 是两个玩家时每个玩家那一组的左边缘，
// 玩家 2 的一组结束在静音控件的左边；其余的 x 从这一组的左边缘算起。goal 是写着怎样才算赢的一行，
// 它在画面的中央，large 里它比时钟宽，所以在两个玩家的那几行的下面。
// isShort 为 true 时，两个玩家的分数只写数字，玩家的标记说明它属于谁，combo 只写倍数
const HUD_LAYOUTS = {
  usual: {
    textSize: 30,
    duoLeftX: [24, 836],
    mark: { x: 20, y: 36, height: SIZES.playerMark },
    duoScoreX: 52,
    heartsY: 84,
    combo: { x: 4, soloY: 70, duoY: 104, size: SIZES.smallestText.usual },
    goal: { y: 66, size: SIZES.smallestText.usual },
    isShort: false,
  },
  large: {
    textSize: 60,
    duoLeftX: [24, 836],
    mark: { x: 28, y: 54, height: 56 },
    duoScoreX: 68,
    heartsY: 140,
    combo: { x: 140, soloY: 102, duoY: 102, size: 56 },
    goal: { y: 168, size: 56 },
    isShort: true,
  },
};

// 碰撞用的圆在图形的中央，图形四周的描边不参加碰撞
const centreCircle = (image, radius) => image.body.setCircle(radius, image.width / 2 - radius, image.height / 2 - radius);

// 样例游戏：收集 mote，用 dash 撞碎 shade，坚持到时间结束。
// 换成新游戏时，替换这个文件里的规则；输入、HUD、结算的写法可以沿用。
// 每一件事的声音与画面写在 src/events.js 里，这里用 happen 说明发生了什么。
// src/scenes/demo-scene.js 用同样的规则与画面在标题画面的后面演示，它改写 createRound、createRandom 等几个 method。
export class PlayScene extends Phaser.Scene {
  constructor(key = 'play') {
    super(key);
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式，见 controls.js 的 controlLabelKeys
  create(data) {
    const { width, height } = TUNING.view;
    this.inputs = data.inputs;
    // 场地上全部的随机位置来自 this.random
    this.random = this.createRandom();

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建。
    // 规则函数返回新的 round，scene 每次都把 this.state 换成新的 round
    this.state = this.createRound(data.mode);
    const playerCount = this.state.players.length;
    this.facings = this.state.players.map(() => new Phaser.Math.Vector2(1, 0));
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');
    // 音量的那一行与目标在场地上的图形之前创建，图形从它们的上面经过
    addVolumeKeys(this);
    this.createGoal(data.mode);

    // sprite 的 x 与 y 是碰撞用的圆的圆心，图形可以比这个圆大
    const { width: figureWidth, height: figureHeight, centre } = PLAYER_FIGURE;
    const radius = TUNING.player.radius;
    this.playerSprites = START_X_FRACTIONS[playerCount].map((fraction, index) => {
      const sprite = this.physics.add.image(width * fraction, height / 2, PLAYER_LOOKS[index].normal);
      sprite.setOrigin(centre.x / figureWidth, centre.y / figureHeight);
      sprite.body.setCircle(radius, centre.x - radius, centre.y - radius);
      sprite.body.setMaxSpeed(TUNING.player.maxSpeed);
      sprite.setCollideWorldBounds(true).setDamping(true).setDrag(TUNING.player.damping);
      return sprite;
    });

    this.motes = this.physics.add.group();
    this.shades = this.physics.add.group();
    for (let index = 0; index < TUNING.mote.count; index += 1) this.spawnMote();
    this.playerSprites.forEach((sprite, index) => {
      this.physics.add.overlap(sprite, this.motes, (player, mote) => this.collectMote(index, mote));
      this.physics.add.overlap(sprite, this.shades, (player, shade) => this.touchShade(index, shade));
    });

    this.sparks = addSparks(this);

    // refusalMarks[index] 在玩家 index 的 dash 被拒绝时显示片刻
    this.refusalMarks = this.playerSprites.map((sprite) => this.add.image(sprite.x, sprite.y, 'refused').setVisible(false));

    this.createHud();
    this.lessons = this.createLessons();
    this.createInput();
    // 离开这一局的每一条路都让音乐回到平时的样子
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => setMusicEnding(null));
  }

  createRound(mode) {
    return createRoundState(mode, TUNING);
  }

  // URL 开关 ?seed 决定这个随机序列
  createRandom() {
    return Phaser.Math.RND;
  }

  createLessons() {
    return addLessons(this, controlLabelKeys(this.inputs));
  }

  // 怎样才算赢，在整局里都写在时钟的下面
  createGoal(mode) {
    const { y, size } = bySize(HUD_LAYOUTS).goal;
    addText(this, TUNING.view.width / 2, y, t(MODE_GOAL_KEYS[mode]), size).setOrigin(0.5, 0);
  }

  createHud() {
    this.hudLayout = bySize(HUD_LAYOUTS);
    const { textSize, duoLeftX } = this.hudLayout;
    this.timeText = addText(this, TUNING.view.width / 2, 12, '', textSize).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // playerHuds[index] 是玩家 index 的分数、combo 与生命值图标
    this.playerHuds =
      this.state.players.length === 1 ? [this.createSoloHud()] : duoLeftX.map((left, index) => this.createDuoHud(index, left));

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  // 一个玩家：分数与 combo 在左上角，生命值排列在静音控件的左边
  createSoloHud() {
    const { textSize, combo } = this.hudLayout;
    const scoreText = addText(this, 24, 12, '', textSize).setDepth(HUD_DEPTH);
    const comboText = addText(this, 24, combo.soloY, '', combo.size, 'gain').setDepth(HUD_DEPTH);
    const firstHeartX = CONTROL_POSITIONS.mute.x - SIZES.touchTarget / 2 - 32;
    const hearts = [];
    for (let index = 0; index < TUNING.player.lives; index += 1) {
      hearts.push(this.add.image(firstHeartX - index * 38, 36, 'heart').setDepth(HUD_DEPTH));
    }
    return { scoreText, comboText, hearts, parts: [scoreText, comboText] };
  }

  // 两个玩家：每个玩家的标记、分数、生命值与 combo 在自己那一侧，left 是这一组的左边缘
  createDuoHud(index, left) {
    const { textSize, mark: markLayout, duoScoreX, heartsY, combo } = this.hudLayout;
    const mark = addPlayerMark(this, left + markLayout.x, markLayout.y, index, markLayout.height).setDepth(HUD_DEPTH);
    const scoreText = addText(this, left + duoScoreX, 12, '', textSize).setDepth(HUD_DEPTH);
    const hearts = [];
    for (let life = 0; life < TUNING.player.lives; life += 1) {
      hearts.push(this.add.image(left + 20 + life * 38, heartsY, 'heart').setDepth(HUD_DEPTH));
    }
    const comboText = addText(this, left + combo.x, combo.duoY, '', combo.size, 'gain').setDepth(HUD_DEPTH);
    return { scoreText, comboText, hearts, parts: [mark, scoreText, comboText] };
  }

  // 一个玩家时方向键与 W A S D 都操作这个玩家；两个玩家时每个玩家用 DUO_KEYS 里自己的一组键
  createInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
    if (this.state.players.length === 1) {
      onKeyPress(this, 'SPACE', () => this.dash(0));
    } else {
      this.heldCodes = trackHeldCodes(this);
      DUO_KEYS.forEach((keys, index) => onCodePress(this, keys.dash, () => this.dash(index)));
    }
    onKeyPress(this, 'P', () => this.pauseRound());
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // 暂停期间这个 scene 收不到 pointerup，所以每个玩家的转向手指在它停下的那一刻松开。pauseRound 之后的下一步才是那一刻，
    // 在这之前按下的手指也包括在内。Phaser 用同一个 pointer 对象表示先后按下的手指；继续之后，重新按下的手指才转向
    const releaseFingers = () => this.steerPointers.fill(null);
    this.events.on(Phaser.Scenes.Events.PAUSE, releaseFingers);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.PAUSE, releaseFingers));
    listenToPads(this, {
      act: (pad) => {
        // 两个玩家时 0 号 gamepad 属于玩家 1，1 号属于玩家 2
        const index = this.state.players.length === 1 ? 0 : pad;
        if (index < this.state.players.length) this.dash(index);
      },
      pause: () => this.pauseRound(),
    });
  }

  // 此刻的场地，形状见 src/bots.js 的 field
  describeField() {
    const position = ({ x, y }) => ({ x, y });
    return {
      players: this.playerSprites.map((sprite, index) => ({
        ...position(sprite),
        isIn: isIn(this.state.players[index]),
        canAct: canDash(this.state, index),
      })),
      motes: this.motes.getChildren().map(position),
      shades: this.shades.getChildren().map(position),
    };
  }

  // 一个玩家时整个画面属于这个玩家；两个玩家时，在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是 dash
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = this.state.players.length === 1 ? 0 : sideOfPointer(pointer);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown && pointer !== steerPointer) {
      this.dash(index);
      return;
    }
    this.steerPointers[index] = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就朝向 tap 的位置 dash
  onPointerUp(pointer) {
    const index = this.steerPointers.indexOf(pointer);
    if (index === -1) return;
    this.steerPointers[index] = null;
    if (!isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) return;
    const sprite = this.playerSprites[index];
    const toPointer = new Phaser.Math.Vector2(pointer.worldX - sprite.x, pointer.worldY - sprite.y);
    this.dash(index, toPointer.lengthSq() > 0 ? toPointer.normalize() : this.facings[index]);
  }

  // 把玩家 index 的键盘、gamepad 摇杆、转向 pointer 合成一个长度不超过 1 的移动向量
  readMove(index) {
    const move = this.state.players.length === 1 ? this.readSoloKeys() : this.readDuoKeys(index);
    const pad = this.input.gamepad.getPad(index);
    if (pad && pad.leftStick.length() > TUNING.input.stickDeadZone) move.add(pad.leftStick);
    const steerPointer = this.steerPointers[index];
    if (steerPointer && steerPointer.isDown) {
      const sprite = this.playerSprites[index];
      const toPointer = new Phaser.Math.Vector2(steerPointer.worldX - sprite.x, steerPointer.worldY - sprite.y);
      if (toPointer.length() > TUNING.input.steerDeadZone) move.add(toPointer.normalize());
    }
    return move.limit(1);
  }

  readSoloKeys() {
    const { cursors, keys } = this;
    return new Phaser.Math.Vector2(
      (cursors.right.isDown || keys.D.isDown ? 1 : 0) - (cursors.left.isDown || keys.A.isDown ? 1 : 0),
      (cursors.down.isDown || keys.S.isDown ? 1 : 0) - (cursors.up.isDown || keys.W.isDown ? 1 : 0),
    );
  }

  readDuoKeys(index) {
    const keys = DUO_KEYS[index];
    const held = (code) => (this.heldCodes.has(code) ? 1 : 0);
    return new Phaser.Math.Vector2(held(keys.right) - held(keys.left), held(keys.down) - held(keys.up));
  }

  update(time, delta) {
    if (this.state.finished) return;

    // physics 在 update 之前算出这一步的碰撞，所以这一步的得分已经在 this.state 里
    this.decideLead();
    const before = this.state;
    const step = advanceRound(before, delta / 1000, TUNING);
    this.state = step.round;

    this.playerSprites.forEach((sprite, index) => {
      if (!sprite.active) return;
      const move = this.readMove(index);
      if (move.lengthSq() > 0) this.facings[index].copy(move).normalize();
      if (before.players[index].dashSecondsLeft > 0) {
        if (this.state.players[index].dashSecondsLeft === 0) this.endDash(index);
      } else {
        sprite.setAcceleration(move.x * TUNING.player.acceleration, move.y * TUNING.player.acceleration);
        this.showDashReadiness(index);
      }
      this.refusalMarks[index].setPosition(sprite.x, sprite.y);
      sprite.setAlpha(this.state.players[index].safeSecondsLeft > 0 ? SAFE_ALPHA : 1);
    });

    const speed = shadeSpeed(this.state.elapsedSeconds, TUNING);
    for (const shade of this.shades.getChildren()) {
      const chased = chasedPlayerIndex(shade, this.playerSprites, this.state.players);
      if (chased !== -1) this.physics.moveToObject(shade, this.playerSprites[chased], speed);
    }
    if (step.spawnShade) this.spawnShade();

    this.updateGround({
      phase: roundPhase(this.state, TUNING),
      players: this.playerSprites.map(({ x, y }, index) => ({ x, y, isIn: isIn(this.state.players[index]) })),
      things: [...this.motes.getChildren(), ...this.shades.getChildren()].map(({ x, y }) => ({ x, y })),
      secondsLeft: this.state.secondsLeft,
      reducedMotion: this.reducedMotion,
    });
    if (!this.isSilent) setMusicEnding(endingProgress(this.state, TUNING));
    this.refreshHud();
    this.finishIfOver();
  }

  // dash 期间玩家无敌，碰到的 shade 会被撞碎。direction 省略时沿玩家最后移动的方向
  dash(index, direction = this.facings[index]) {
    const next = startDash(this.state, index, TUNING);
    const sprite = this.playerSprites[index];
    if (next === null) {
      if (isDashRefused(this.state, index)) happen(this, 'refused', { x: sprite.x, y: sprite.y, player: index, mark: this.refusalMarks[index] });
      return;
    }
    this.state = next;
    sprite.body.setMaxSpeed(TUNING.dash.speed);
    sprite.setAcceleration(0, 0);
    sprite.setVelocity(direction.x * TUNING.dash.speed, direction.y * TUNING.dash.speed);
    // dash 状态要看得出来：玩家放大；玩家要求减少动态效果时，换成同样尺寸的 dash texture
    if (this.reducedMotion) sprite.setTexture(PLAYER_LOOKS[index].dash);
    else sprite.setScale(1.25);
    happen(this, 'dash', { x: sprite.x, y: sprite.y, player: index });
  }

  endDash(index) {
    const sprite = this.playerSprites[index];
    sprite.body.setMaxSpeed(TUNING.player.maxSpeed);
    sprite.setScale(1);
    this.showDashReadiness(index);
  }

  // dash 还不能用的玩家只留下描边（一局刚刚开始时与冷却中），能够 dash 时是平时的样子
  showDashReadiness(index) {
    const sprite = this.playerSprites[index];
    const looks = PLAYER_LOOKS[index];
    const look = canDash(this.state, index) ? looks.normal : looks.cooling;
    if (sprite.texture.key !== look) sprite.setTexture(look);
  }

  spawnMote() {
    const { width, height } = TUNING.view;
    const margin = TUNING.mote.edgeMargin;
    const mote = this.motes.create(this.random.between(margin, width - margin), this.random.between(margin, height - margin), 'mote');
    centreCircle(mote, TUNING.mote.radius);
  }

  // shade 从 world 的四条边之一出现
  spawnShade() {
    const { width, height } = TUNING.view;
    const radius = TUNING.shade.radius;
    const side = this.random.between(0, 3);
    const x = side === 0 ? radius : side === 1 ? width - radius : this.random.between(radius, width - radius);
    const y = side === 2 ? radius : side === 3 ? height - radius : this.random.between(radius, height - radius);
    const shade = this.shades.create(x, y, 'shade');
    centreCircle(shade, radius);
  }

  collectMote(index, mote) {
    if (this.state.finished) return;
    const { round, gained } = pickupMote(this.state, index, TUNING);
    this.state = round;
    const figure = this.playerSprites[index];
    happen(this, 'pickup', { x: mote.x, y: mote.y, words: `+${gained}`, figure, player: index, combo: round.players[index].combo });
    this.lessons.learn(index, 'gather');
    mote.destroy();
    this.spawnMote();
  }

  touchShade(index, shade) {
    const { round, outcome, gained } = touchShade(this.state, index, TUNING);
    if (outcome === 'none') return;
    this.state = round;
    const sprite = this.playerSprites[index];
    if (outcome === 'smash') {
      happen(this, 'smash', { x: shade.x, y: shade.y, words: `+${gained}`, figure: sprite, player: index });
      this.lessons.learn(index, 'smash');
      shade.destroy();
      return;
    }

    happen(this, outcome === 'out' ? 'out' : 'hurt', { x: sprite.x, y: sprite.y, words: '-1', figure: sprite, player: index });
    shade.destroy();
    // 出局的玩家离开场地：sprite 隐藏，physics body 停用，overlap 不再发生
    if (outcome === 'out') {
      this.steerPointers[index] = null;
      this.refusalMarks[index].setVisible(false);
      this.lessons.end(index);
      sprite.disableBody(true, true);
    }
    // 最后一个玩家出局时这一局同时结束，update 不再刷新 HUD，所以失去生命的这一刻在这里刷新
    this.refreshHud();
    this.finishIfOver();
  }

  // 每一步的得分全部算完之后执行一次。它们决定胜负时，有自己的声音与最强的画面
  decideLead() {
    const before = this.state;
    this.state = settleLead(before);
    if (!isDecisive(before, this.state, TUNING)) return;
    const index = this.state.lastLeader;
    const { x, y } = this.playerSprites[index];
    happen(this, 'overtake', { x, y, player: index });
  }

  refreshHud() {
    const state = this.state;
    const solo = state.players.length === 1;
    const { isShort } = this.hudLayout;
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    state.players.forEach((player, index) => {
      const hud = this.playerHuds[index];
      hud.hearts.forEach((heart, life) => heart.setVisible(life < player.lives));
      const multiplier = comboMultiplier(player.combo, TUNING);
      const duoLabel = isShort ? String(player.score) : t('playerScore', { number: index + 1, score: player.score });
      hud.scoreText.setText(solo ? t('score', { score: player.score }) : duoLabel);
      const comboLabel = isShort ? `×${multiplier}` : t('combo', { multiplier });
      hud.comboText.setText(multiplier > 1 ? comboLabel : '').setVisible(multiplier > 1);
      // 出局的玩家那一侧变暗
      for (const part of hud.parts) part.setAlpha(isIn(player) ? 1 : OUT_HUD_ALPHA);
    });
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // 时间用完或者全部玩家出局时结束这一局
  finishIfOver() {
    const reason = roundEndReason(this.state);
    if (this.state.finished || reason === null) return;
    this.finish(reason);
  }

  // reason 是 roundEndReason 返回的原因，也是结算画面的标题在 locales.js 里的 key
  finish(reason) {
    // 最后一个玩家出局的那一步里也可以有得分
    this.decideLead();
    this.state = { ...this.state, finished: true };
    this.physics.pause();
    const result = roundResult(this.state, reason);
    // 最后的撞击在领先的玩家身上；没有这样的玩家，或者他已经离开场地时，在场地的中央
    const leader = this.playerSprites[result.leader];
    const { x, y } = leader?.visible ? leader : { x: TUNING.view.width / 2, y: TUNING.view.height / 2 };
    happen(this, 'over', { x, y, data: { ...result, inputs: this.inputs } });
  }
}
