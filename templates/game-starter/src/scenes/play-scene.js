import * as Phaser from 'phaser';
import { PLAYER_LOOKS, SIZES, TEXT_COLORS, textStyle } from '../art.js';
import {
  addMuteControl,
  CONTROL_POSITIONS,
  DUO_KEYS,
  makeTouchTarget,
  onCodePress,
  onKeyPress,
  trackHeldCodes,
} from '../controls.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import {
  advanceRound,
  chasedPlayerIndex,
  comboMultiplier,
  createRoundState,
  isDashRefused,
  isIn,
  isTap,
  pickupMote,
  roundEndReason,
  roundResult,
  shadeSpeed,
  startDash,
  touchShade,
} from '../rules.js';
import { playSound } from '../sounds.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家出现的位置，以 world 宽度的比例给出；按 mode 的玩家人数选择
const START_X_FRACTIONS = { 1: [0.5], 2: [0.3, 0.7] };
// 两个玩家时，每个玩家那一组 HUD 的左边缘（world 像素）。玩家 2 的一组结束在静音控件的左边
const DUO_HUD_LEFT_X = [24, 836];
const OUT_HUD_ALPHA = 0.35;
// 每种事件的粒子数量；数量越多，代替粒子的静止图形越大
const BURST_COUNTS = { pickup: 8, dash: 12, smash: 16, hurt: 12 };
const STILL_BURST_MILLISECONDS = 350;
const REFUSAL_MILLISECONDS = 300;
const FLOATING_TEXT_MILLISECONDS = 600;
const FLOATING_TEXT_RISE = 48;

// 样例游戏：收集 mote，用 dash 撞碎 shade，坚持到时间结束。
// 换成新游戏时，替换这个文件里的规则；输入、HUD、结算的写法可以沿用。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data.mode 来自标题画面、结算画面或暂停之前的这一局：MODE_PLAYER_COUNTS 里的 id
  create(data) {
    const { width, height } = TUNING.view;

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建。
    // 规则函数返回新的 round，scene 每次都把 this.state 换成新的 round
    this.state = createRoundState(data.mode, TUNING);
    const playerCount = this.state.players.length;
    this.facings = this.state.players.map(() => new Phaser.Math.Vector2(1, 0));
    // steerPointers[index] 是正在为玩家 index 转向的 pointer
    this.steerPointers = this.state.players.map(() => null);
    this.reducedMotion = prefersReducedMotion();

    this.playerSprites = START_X_FRACTIONS[playerCount].map((fraction, index) => {
      const sprite = this.physics.add.image(width * fraction, height / 2, PLAYER_LOOKS[index].normal);
      sprite.body.setCircle(TUNING.player.radius);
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

    this.sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 80, max: 360 },
      lifespan: 350,
      scale: { start: 1, end: 0 },
      emitting: false,
    });

    // refusalMarks[index] 在玩家 index 的 dash 被拒绝时显示片刻，refusalTimers[index] 到时间后把它隐藏
    this.refusalMarks = this.playerSprites.map((sprite) => this.add.image(sprite.x, sprite.y, 'refused').setVisible(false));
    this.refusalTimers = this.playerSprites.map(() => null);

    this.createHud(width, height);
    this.createInput();
  }

  createHud(width, height) {
    this.timeText = this.add.text(width / 2, 12, '', textStyle(30)).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // playerHuds[index] 是玩家 index 的分数、combo 与生命值；hearts[index] 是同一组生命值图标
    this.playerHuds =
      this.state.players.length === 1
        ? [this.createSoloHud()]
        : DUO_HUD_LEFT_X.map((left, index) => this.createDuoHud(index, left));
    this.hearts = this.playerHuds.map((hud) => hud.hearts);
    this.hintText = this.add
      .text(width / 2, height - 24, t('hintMove'), textStyle(SIZES.smallestText, TEXT_COLORS.dim))
      .setOrigin(0.5, 1)
      .setDepth(HUD_DEPTH);

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(this.add.text(x, y, 'II', textStyle(36)).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  // 一个玩家：分数与 combo 在左上角，生命值排列在静音控件的左边
  createSoloHud() {
    const scoreText = this.add.text(24, 12, '', textStyle(30)).setDepth(HUD_DEPTH);
    const comboText = this.add.text(24, 58, '', textStyle(SIZES.smallestText, TEXT_COLORS.accent)).setDepth(HUD_DEPTH);
    const firstHeartX = CONTROL_POSITIONS.mute.x - SIZES.touchTarget / 2 - 32;
    const hearts = [];
    for (let index = 0; index < TUNING.player.lives; index += 1) {
      hearts.push(this.add.image(firstHeartX - index * 38, 36, 'heart').setDepth(HUD_DEPTH));
    }
    return { scoreText, comboText, hearts, parts: [scoreText, comboText] };
  }

  // 两个玩家：每个玩家的标记、分数、生命值与 combo 在自己那一侧，left 是这一组的左边缘
  createDuoHud(index, left) {
    const mark = this.add.image(left + 20, 36, PLAYER_LOOKS[index].normal).setDepth(HUD_DEPTH);
    const scoreText = this.add.text(left + 52, 12, '', textStyle(30)).setDepth(HUD_DEPTH);
    const hearts = [];
    for (let life = 0; life < TUNING.player.lives; life += 1) {
      hearts.push(this.add.image(left + 20 + life * 38, 84, 'heart').setDepth(HUD_DEPTH));
    }
    const comboText = this.add.text(left + 4, 104, '', textStyle(SIZES.smallestText, TEXT_COLORS.accent)).setDepth(HUD_DEPTH);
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
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）
    this.input.gamepad.on('down', (pad, button) => {
      // 两个玩家时 0 号 gamepad 属于玩家 1，1 号属于玩家 2
      const index = this.state.players.length === 1 ? 0 : pad.index;
      if (button.index === 0 && index < this.state.players.length) this.dash(index);
    });
  }

  // 一个玩家时整个画面属于这个玩家；两个玩家时，在画面左半边按下的 pointer 属于玩家 1，右半边的属于玩家 2。
  // 每个玩家第一个按下的 pointer 负责转向；它按住期间，同一个玩家的其他 pointer 按下就是 dash
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    const index = this.state.players.length === 1 || pointer.worldX < TUNING.view.width / 2 ? 0 : 1;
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

    const before = this.state;
    const step = advanceRound(before, delta / 1000, TUNING);
    this.state = step.round;

    this.playerSprites.forEach((sprite, index) => {
      if (!sprite.active) return;
      const move = this.readMove(index);
      if (move.lengthSq() > 0) {
        this.facings[index].copy(move).normalize();
        if (!this.state.moved) {
          this.state = { ...this.state, moved: true };
          this.hintText.setText(t('hintDash'));
        }
      }
      if (before.players[index].dashSecondsLeft > 0) {
        if (this.state.players[index].dashSecondsLeft === 0) this.endDash(index);
      } else {
        sprite.setAcceleration(move.x * TUNING.player.acceleration, move.y * TUNING.player.acceleration);
        this.showDashReadiness(index);
      }
      this.refusalMarks[index].setPosition(sprite.x, sprite.y);
      sprite.setAlpha(this.state.players[index].safeSecondsLeft > 0 ? 0.5 : 1);
    });

    const speed = shadeSpeed(this.state.elapsedSeconds, TUNING);
    for (const shade of this.shades.getChildren()) {
      const chased = chasedPlayerIndex(shade, this.playerSprites, this.state.players);
      if (chased !== -1) this.physics.moveToObject(shade, this.playerSprites[chased], speed);
    }
    if (step.spawnShade) this.spawnShade();

    this.refreshHud();
    this.finishIfOver();
  }

  // dash 期间玩家无敌，碰到的 shade 会被撞碎。direction 省略时沿玩家最后移动的方向
  dash(index, direction = this.facings[index]) {
    const next = startDash(this.state, index, TUNING);
    if (next === null) {
      if (isDashRefused(this.state, index)) this.refuseDash(index);
      return;
    }
    this.state = next;
    const sprite = this.playerSprites[index];
    this.hintText.setVisible(false);
    sprite.body.setMaxSpeed(TUNING.dash.speed);
    sprite.setAcceleration(0, 0);
    sprite.setVelocity(direction.x * TUNING.dash.speed, direction.y * TUNING.dash.speed);
    // dash 状态要看得出来：玩家放大；玩家要求减少动态效果时，换成同样尺寸的 dash texture
    if (this.reducedMotion) sprite.setTexture(PLAYER_LOOKS[index].dash);
    else sprite.setScale(1.25);
    playSound('dash', index);
    this.burst(sprite.x, sprite.y, BURST_COUNTS.dash);
  }

  endDash(index) {
    const sprite = this.playerSprites[index];
    sprite.body.setMaxSpeed(TUNING.player.maxSpeed);
    sprite.setScale(1);
    this.showDashReadiness(index);
  }

  // 冷却中的玩家只留下描边，可以再次 dash 时恢复平时的样子
  showDashReadiness(index) {
    const sprite = this.playerSprites[index];
    const looks = PLAYER_LOOKS[index];
    const look = this.state.players[index].dashCooldownSecondsLeft > 0 ? looks.cooling : looks.normal;
    if (sprite.texture.key !== look) sprite.setTexture(look);
  }

  // 冷却中按下 dash：一个短促的声音，玩家身上显示片刻的 'refused' 标记。
  // 标记出现时从大变小；玩家要求减少动态效果时，它保持原来的大小
  refuseDash(index) {
    playSound('refuse');
    const mark = this.refusalMarks[index];
    mark.setPosition(this.playerSprites[index].x, this.playerSprites[index].y).setVisible(true);
    this.refusalTimers[index]?.remove();
    this.refusalTimers[index] = this.time.delayedCall(REFUSAL_MILLISECONDS, () => mark.setVisible(false));
    if (this.reducedMotion) return;
    this.tweens.killTweensOf(mark);
    this.tweens.add({ targets: mark, scale: { from: 1.4, to: 1 }, duration: 120 });
  }

  // 在事件发生的位置放出粒子；玩家要求减少动态效果时，换成一个在原地停留片刻的静止图形
  burst(x, y, count) {
    if (this.reducedMotion) {
      const stillBurst = this.add.image(x, y, 'burst').setScale(count / BURST_COUNTS.pickup);
      this.time.delayedCall(STILL_BURST_MILLISECONDS, () => stillBurst.destroy());
      return;
    }
    this.sparks.explode(count, x, y);
  }

  spawnMote() {
    const { width, height } = TUNING.view;
    const margin = TUNING.mote.edgeMargin;
    const mote = this.motes.create(
      Phaser.Math.RND.between(margin, width - margin),
      Phaser.Math.RND.between(margin, height - margin),
      'mote',
    );
    mote.body.setCircle(TUNING.mote.radius);
  }

  // shade 从 world 的四条边之一出现
  spawnShade() {
    const { width, height } = TUNING.view;
    const radius = TUNING.shade.radius;
    const side = Phaser.Math.RND.between(0, 3);
    const x = side === 0 ? radius : side === 1 ? width - radius : Phaser.Math.RND.between(radius, width - radius);
    const y = side === 2 ? radius : side === 3 ? height - radius : Phaser.Math.RND.between(radius, height - radius);
    const shade = this.shades.create(x, y, 'shade');
    shade.body.setCircle(radius);
  }

  collectMote(index, mote) {
    if (this.state.finished) return;
    const { round, gained } = pickupMote(this.state, index, TUNING);
    this.state = round;
    playSound('pickup', round.players[index].combo);
    this.burst(mote.x, mote.y, BURST_COUNTS.pickup);
    this.showFloatingText(mote.x, mote.y, `+${gained}`);
    mote.destroy();
    this.spawnMote();
  }

  touchShade(index, shade) {
    const { round, outcome, gained } = touchShade(this.state, index, TUNING);
    if (outcome === 'none') return;
    this.state = round;
    if (outcome === 'smash') {
      playSound('smash');
      this.burst(shade.x, shade.y, BURST_COUNTS.smash);
      this.showFloatingText(shade.x, shade.y, `+${gained}`);
      if (!this.reducedMotion) this.cameras.main.shake(120, 0.006);
      shade.destroy();
      return;
    }

    const sprite = this.playerSprites[index];
    this.hearts[index][round.players[index].lives].setVisible(false);
    playSound('hurt');
    this.burst(sprite.x, sprite.y, BURST_COUNTS.hurt);
    this.showFloatingText(sprite.x, sprite.y, '-1', TEXT_COLORS.danger);
    if (!this.reducedMotion) {
      this.cameras.main.shake(200, 0.01);
      this.cameras.main.flash(120, 239, 71, 111);
    }
    shade.destroy();
    // 出局的玩家离开场地：sprite 隐藏，physics body 停用，overlap 不再发生。
    // 他的 HUD 从这一刻起变暗；最后一个玩家出局时这一局同时结束，update 不再刷新 HUD，所以在这里刷新
    if (outcome === 'out') {
      this.steerPointers[index] = null;
      this.refusalMarks[index].setVisible(false);
      sprite.disableBody(true, true);
      this.refreshHud();
    }
    this.finishIfOver();
  }

  // 得分与失去生命的数字从事件的位置向上移动并逐渐淡出；玩家要求减少动态效果时，它静止地显示在上方，到时间后消失
  showFloatingText(x, y, content, color = TEXT_COLORS.accent) {
    const style = textStyle(SIZES.smallestText, color);
    const floating = this.add.text(x, y, content, style).setOrigin(0.5).setDepth(HUD_DEPTH);
    const risenY = y - FLOATING_TEXT_RISE;
    if (this.reducedMotion) {
      // 事件靠近 world 上边缘时，数字仍然完整地留在画面里
      floating.setY(Math.max(risenY, floating.height / 2));
      this.time.delayedCall(FLOATING_TEXT_MILLISECONDS, () => floating.destroy());
      return;
    }
    this.tweens.add({
      targets: floating,
      y: risenY,
      alpha: 0,
      duration: FLOATING_TEXT_MILLISECONDS,
      onComplete: () => floating.destroy(),
    });
  }

  refreshHud() {
    const state = this.state;
    const solo = state.players.length === 1;
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    state.players.forEach((player, index) => {
      const hud = this.playerHuds[index];
      const multiplier = comboMultiplier(player.combo, TUNING);
      const scoreLabel = solo ? t('score', { score: player.score }) : t('playerScore', { number: index + 1, score: player.score });
      hud.scoreText.setText(scoreLabel);
      hud.comboText.setText(multiplier > 1 ? t('combo', { multiplier }) : '');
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
    this.state = { ...this.state, finished: true };
    this.physics.pause();
    playSound('over');
    const result = roundResult(this.state, reason);
    this.time.delayedCall(700, () => this.scene.start('over', result));
  }
}
