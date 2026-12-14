import * as Phaser from 'phaser';
import { SIZES, TEXT_COLORS, textStyle } from '../art.js';
import { addMuteControl, CONTROL_POSITIONS, makeTouchTarget } from '../controls.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { comboMultiplier, isTap, pickupScore, shadeSpawnDelay, shadeSpeed, smashScore } from '../rules.js';
import { playSound } from '../sounds.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每种事件的粒子数量；数量越多，代替粒子的静止图形越大
const BURST_COUNTS = { pickup: 8, dash: 12, smash: 16 };
const STILL_BURST_MILLISECONDS = 350;
const FLOATING_TEXT_MILLISECONDS = 600;
const FLOATING_TEXT_RISE = 48;

// 样例游戏：收集 mote，用 dash 撞碎 shade，坚持到时间结束。
// 换成新游戏时，替换这个文件里的规则；输入、HUD、结算的写法可以沿用。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  create() {
    const { width, height } = TUNING.view;

    // 一局的全部可变状态。scene 每次 start 都会重新执行 create，状态随之重建。
    this.state = {
      score: 0,
      combo: 0,
      comboSecondsLeft: 0,
      lives: TUNING.player.lives,
      secondsLeft: TUNING.roundSeconds,
      elapsedSeconds: 0,
      collected: 0,
      smashed: 0,
      dashes: 0,
      dashSecondsLeft: 0,
      dashCooldownSecondsLeft: 0,
      safeSecondsLeft: 0,
      spawnSecondsLeft: TUNING.shade.firstSpawnSeconds,
      moved: false,
      finished: false,
    };
    this.facing = new Phaser.Math.Vector2(1, 0);
    this.steerPointer = null;
    this.reducedMotion = prefersReducedMotion();

    this.player = this.physics.add.image(width / 2, height / 2, 'player');
    this.player.body.setCircle(TUNING.player.radius);
    this.player.body.setMaxSpeed(TUNING.player.maxSpeed);
    this.player.setCollideWorldBounds(true).setDamping(true).setDrag(TUNING.player.damping);

    this.motes = this.physics.add.group();
    this.shades = this.physics.add.group();
    for (let index = 0; index < TUNING.mote.count; index += 1) this.spawnMote();
    this.physics.add.overlap(this.player, this.motes, (player, mote) => this.collectMote(mote));
    this.physics.add.overlap(this.player, this.shades, (player, shade) => this.touchShade(shade));

    this.sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 80, max: 360 },
      lifespan: 350,
      scale: { start: 1, end: 0 },
      emitting: false,
    });

    this.createHud(width, height);
    this.createInput();
  }

  createHud(width, height) {
    this.scoreText = this.add.text(24, 12, '', textStyle(30)).setDepth(HUD_DEPTH);
    this.comboText = this.add.text(24, 58, '', textStyle(SIZES.smallestText, TEXT_COLORS.accent)).setDepth(HUD_DEPTH);
    this.timeText = this.add.text(width / 2, 12, '', textStyle(30)).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // 生命值排在静音控件的左边
    const firstHeartX = CONTROL_POSITIONS.mute.x - SIZES.touchTarget / 2 - 32;
    this.hearts = [];
    for (let index = 0; index < TUNING.player.lives; index += 1) {
      this.hearts.push(this.add.image(firstHeartX - index * 38, 36, 'heart').setDepth(HUD_DEPTH));
    }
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

  createInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
    // 一次性的动作用 keydown 事件触发；event.repeat 为 true 表示按住不放产生的重复事件
    this.input.keyboard.on('keydown-SPACE', (event) => {
      if (!event.repeat) this.dash(this.facing);
    });
    this.input.keyboard.on('keydown-P', (event) => {
      if (!event.repeat) this.pauseRound();
    });
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）
    this.input.gamepad.on('down', (pad, button) => {
      if (button.index === 0) this.dash(this.facing);
    });
  }

  // 第一个按下的 pointer 负责转向；它按住期间，其他 pointer 按下就是 dash
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    if (this.steerPointer && this.steerPointer.isDown && pointer !== this.steerPointer) {
      this.dash(this.facing);
      return;
    }
    this.steerPointer = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，就朝 tap 的位置 dash
  onPointerUp(pointer) {
    if (pointer !== this.steerPointer) return;
    this.steerPointer = null;
    if (!isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) return;
    const toPointer = new Phaser.Math.Vector2(pointer.worldX - this.player.x, pointer.worldY - this.player.y);
    this.dash(toPointer.lengthSq() > 0 ? toPointer.normalize() : this.facing);
  }

  // 把键盘、gamepad 摇杆、转向 pointer 合成一个长度不超过 1 的移动向量
  readMove() {
    const { cursors, keys } = this;
    const move = new Phaser.Math.Vector2(
      (cursors.right.isDown || keys.D.isDown ? 1 : 0) - (cursors.left.isDown || keys.A.isDown ? 1 : 0),
      (cursors.down.isDown || keys.S.isDown ? 1 : 0) - (cursors.up.isDown || keys.W.isDown ? 1 : 0),
    );
    const pad = this.input.gamepad.getPad(0);
    if (pad && pad.leftStick.length() > TUNING.input.stickDeadZone) move.add(pad.leftStick);
    if (this.steerPointer && this.steerPointer.isDown) {
      const toPointer = new Phaser.Math.Vector2(
        this.steerPointer.worldX - this.player.x,
        this.steerPointer.worldY - this.player.y,
      );
      if (toPointer.length() > TUNING.input.steerDeadZone) move.add(toPointer.normalize());
    }
    return move.limit(1);
  }

  update(time, delta) {
    const state = this.state;
    if (state.finished) return;

    const seconds = delta / 1000;
    state.elapsedSeconds += seconds;
    state.secondsLeft = Math.max(0, state.secondsLeft - seconds);
    state.dashCooldownSecondsLeft = Math.max(0, state.dashCooldownSecondsLeft - seconds);
    state.safeSecondsLeft = Math.max(0, state.safeSecondsLeft - seconds);

    const move = this.readMove();
    if (move.lengthSq() > 0) {
      this.facing.copy(move).normalize();
      if (!state.moved) {
        state.moved = true;
        this.hintText.setText(t('hintDash'));
      }
    }
    if (state.dashSecondsLeft > 0) {
      state.dashSecondsLeft -= seconds;
      if (state.dashSecondsLeft <= 0) this.endDash();
    } else {
      this.player.setAcceleration(move.x * TUNING.player.acceleration, move.y * TUNING.player.acceleration);
    }

    const speed = shadeSpeed(state.elapsedSeconds, TUNING);
    for (const shade of this.shades.getChildren()) this.physics.moveToObject(shade, this.player, speed);

    state.spawnSecondsLeft -= seconds;
    if (state.spawnSecondsLeft <= 0) {
      this.spawnShade();
      state.spawnSecondsLeft = shadeSpawnDelay(state.elapsedSeconds, TUNING);
    }

    if (state.combo > 0) {
      state.comboSecondsLeft -= seconds;
      if (state.comboSecondsLeft <= 0) state.combo = 0;
    }

    this.player.setAlpha(state.safeSecondsLeft > 0 ? 0.5 : 1);
    this.refreshHud();
    if (state.secondsLeft === 0) this.finishRound('timeUp');
  }

  // dash 期间 player 无敌，碰到的 shade 会被撞碎
  dash(direction) {
    const state = this.state;
    if (state.finished || state.dashCooldownSecondsLeft > 0) return;
    state.dashSecondsLeft = TUNING.dash.seconds;
    state.dashCooldownSecondsLeft = TUNING.dash.cooldownSeconds;
    state.dashes += 1;
    this.hintText.setVisible(false);
    this.player.body.setMaxSpeed(TUNING.dash.speed);
    this.player.setAcceleration(0, 0);
    this.player.setVelocity(direction.x * TUNING.dash.speed, direction.y * TUNING.dash.speed);
    // dash 状态要看得出来：player 放大；玩家要求减少动态效果时，换成同样尺寸的 'player-dash' texture
    if (this.reducedMotion) this.player.setTexture('player-dash');
    else this.player.setScale(1.25);
    playSound('dash');
    this.burst(this.player.x, this.player.y, BURST_COUNTS.dash);
  }

  endDash() {
    this.player.body.setMaxSpeed(TUNING.player.maxSpeed);
    this.player.setScale(1).setTexture('player');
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

  collectMote(mote) {
    const state = this.state;
    state.combo += 1;
    state.comboSecondsLeft = TUNING.combo.windowSeconds;
    state.collected += 1;
    const gained = pickupScore(state.combo, TUNING);
    state.score += gained;
    playSound('pickup', state.combo);
    this.burst(mote.x, mote.y, BURST_COUNTS.pickup);
    this.showFloatingText(mote.x, mote.y, `+${gained}`);
    mote.destroy();
    this.spawnMote();
  }

  touchShade(shade) {
    const state = this.state;
    if (state.dashSecondsLeft > 0) {
      state.smashed += 1;
      const gained = smashScore(state.combo, TUNING);
      state.score += gained;
      playSound('smash');
      this.burst(shade.x, shade.y, BURST_COUNTS.smash);
      this.showFloatingText(shade.x, shade.y, `+${gained}`);
      if (!this.reducedMotion) this.cameras.main.shake(120, 0.006);
      shade.destroy();
      return;
    }
    if (state.safeSecondsLeft > 0) return;

    state.lives -= 1;
    state.combo = 0;
    state.safeSecondsLeft = TUNING.player.safeSeconds;
    this.hearts[state.lives].setVisible(false);
    playSound('hurt');
    if (!this.reducedMotion) {
      this.cameras.main.shake(200, 0.01);
      this.cameras.main.flash(120, 239, 71, 111);
    }
    shade.destroy();
    if (state.lives === 0) this.finishRound('caught');
  }

  // 得分数字从事件的位置向上飘并淡出；玩家要求减少动态效果时，它静止地显示在上方，到时间后消失
  showFloatingText(x, y, content) {
    const style = textStyle(SIZES.smallestText, TEXT_COLORS.accent);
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
    const multiplier = comboMultiplier(state.combo, TUNING);
    this.scoreText.setText(t('score', { score: state.score }));
    this.timeText.setText(t('time', { seconds: Math.ceil(state.secondsLeft) }));
    this.comboText.setText(multiplier > 1 ? t('combo', { multiplier }) : '');
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause');
  }

  finishRound(reason) {
    const state = this.state;
    state.finished = true;
    this.physics.pause();
    playSound('over');
    const result = { reason, score: state.score, collected: state.collected, smashed: state.smashed };
    this.time.delayedCall(700, () => this.scene.start('over', result));
  }
}
