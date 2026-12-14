import * as Phaser from 'phaser';
import { PALETTE, TEXT_COLORS, textStyle } from '../art.js';
import { t } from '../i18n.js';
import {
  chooseLender,
  comboMultiplier,
  isTap,
  pickupScore,
  playerAcceleration,
  playerMaxSpeed,
  shadeSpawnDelay,
  shadeSpeed,
} from '../rules.js';
import { playSound, toggleMuted } from '../sounds.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// loan 圆环、interest 记号与飘起的文字的摆放尺寸，单位是 world 像素；角度单位是度，-90 是正上方
const LOAN_RING_RADIUS = TUNING.player.radius + 12;
const LOAN_RING_START_DEGREES = -90;
const MARK_SPACING = 14;
const MARK_LIFT = TUNING.shade.radius + 12;
const FLOATING_TEXT_RISE = 48;

// 收集 mote，躲开 shade，坚持到时间结束。
// player 唯一的动作是向最近的 shade 借速度；loan 到期后，那个 shade 带着 interest 追得更快。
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
      loans: 0,
      loanSecondsLeft: 0,
      safeSecondsLeft: 0,
      spawnSecondsLeft: TUNING.shade.firstSpawnSeconds,
      moved: false,
      finished: false,
    };
    // 正在出借速度的 shade；没有 loan 时是 null
    this.lender = null;
    this.steerPointer = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // tether 连接 lender 与 player，圆环显示 loan 的剩余时间；两者只在 loan 期间显示
    this.tether = this.add.line(0, 0, 0, 0, 0, 0, PALETTE.tether).setOrigin(0).setLineWidth(3).setVisible(false);
    this.loanRing = this.add
      .arc(0, 0, LOAN_RING_RADIUS, LOAN_RING_START_DEGREES, LOAN_RING_START_DEGREES + 360)
      .setStrokeStyle(5, PALETTE.loanTimer)
      .setClosePath(false)
      .setVisible(false);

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
    this.comboText = this.add.text(24, 58, '', textStyle(24, TEXT_COLORS.accent)).setDepth(HUD_DEPTH);
    this.timeText = this.add.text(width / 2, 12, '', textStyle(30)).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    this.hearts = [];
    for (let index = 0; index < TUNING.player.lives; index += 1) {
      this.hearts.push(this.add.image(width - 120 - index * 38, 36, 'heart').setDepth(HUD_DEPTH));
    }
    this.hintText = this.add
      .text(width / 2, height - 24, t('hintMove'), textStyle(26, TEXT_COLORS.dim))
      .setOrigin(0.5, 1)
      .setDepth(HUD_DEPTH);

    // 触屏设备没有 P 键，用这个按钮暂停
    const pauseButton = this.add
      .text(width - 24, 8, 'II', textStyle(36))
      .setOrigin(1, 0)
      .setDepth(HUD_DEPTH)
      .setInteractive({ useHandCursor: true });
    pauseButton.on('pointerup', () => this.pauseRound());
  }

  createInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');
    // 一次性的动作用 keydown 事件触发；event.repeat 为 true 表示按住不放产生的重复事件
    this.input.keyboard.on('keydown-SPACE', (event) => {
      if (!event.repeat) this.borrow();
    });
    this.input.keyboard.on('keydown-P', (event) => {
      if (!event.repeat) this.pauseRound();
    });
    this.input.keyboard.on('keydown-M', (event) => {
      if (!event.repeat) toggleMuted();
    });
    this.input.on('pointerdown', (pointer, currentlyOver) => this.onPointerDown(pointer, currentlyOver));
    this.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    // gamepad 的 0 号按钮是 A（Xbox）或 ×（PlayStation）
    this.input.gamepad.on('down', (pad, button) => {
      if (button.index === 0) this.borrow();
    });
  }

  // 第一个按下的 pointer 负责转向；它按住期间，其他 pointer 按下就是 borrow
  onPointerDown(pointer, currentlyOver) {
    if (currentlyOver.length > 0) return;
    if (this.steerPointer && this.steerPointer.isDown && pointer !== this.steerPointer) {
      this.borrow();
      return;
    }
    this.steerPointer = pointer;
  }

  // 转向的 pointer 如果只是一次 tap，这次 tap 就是 borrow
  onPointerUp(pointer) {
    if (pointer !== this.steerPointer) return;
    this.steerPointer = null;
    if (isTap(pointer.getDuration(), pointer.getDistance(), TUNING)) this.borrow();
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
    state.safeSecondsLeft = Math.max(0, state.safeSecondsLeft - seconds);
    if (this.lender) {
      state.loanSecondsLeft = Math.max(0, state.loanSecondsLeft - seconds);
      if (state.loanSecondsLeft === 0) this.repay();
    }

    const move = this.readMove();
    if (move.lengthSq() > 0 && !state.moved) {
      state.moved = true;
      this.hintText.setText(t('hintBorrow'));
    }
    const acceleration = playerAcceleration(this.lender !== null, TUNING);
    this.player.setAcceleration(move.x * acceleration, move.y * acceleration);

    state.spawnSecondsLeft -= seconds;
    if (state.spawnSecondsLeft <= 0) {
      this.spawnShade();
      state.spawnSecondsLeft = shadeSpawnDelay(state.elapsedSeconds, TUNING);
    }
    for (const shade of this.shades.getChildren()) {
      if (shade !== this.lender) {
        this.physics.moveToObject(shade, this.player, shadeSpeed(shade.getData('loansGiven'), TUNING));
      }
      this.placeInterestMarks(shade);
    }

    if (state.combo > 0) {
      state.comboSecondsLeft -= seconds;
      if (state.comboSecondsLeft <= 0) state.combo = 0;
    }

    this.player.setAlpha(state.safeSecondsLeft > 0 ? 0.5 : 1);
    this.refreshLoanDisplay();
    this.refreshHud();
    if (state.secondsLeft === 0) this.finishRound('timeUp');
  }

  // 同一时间只有一笔 loan。loan 还没到期，或者场上没有 shade 时，请求被拒绝，局面不变。
  borrow() {
    const state = this.state;
    if (state.finished) return;
    if (this.lender) {
      this.refuseLoan('refusedOnLoan');
      return;
    }
    const lender = chooseLender(this.player, this.shades.getChildren());
    if (!lender) {
      this.refuseLoan('refusedNoShade');
      return;
    }

    this.lender = lender;
    state.loans += 1;
    state.loanSecondsLeft = TUNING.loan.seconds;
    this.hintText.setVisible(false);
    lender.setTexture('shade-lending').setVelocity(0, 0);
    this.player.body.setMaxSpeed(playerMaxSpeed(true, TUNING));
    this.tether.setVisible(true);
    this.loanRing.setVisible(true);
    this.refreshLoanDisplay();
    playSound('borrow');
    this.sparks.explode(12, this.player.x, this.player.y);
  }

  refuseLoan(reasonKey) {
    playSound('refuse');
    this.showFloatingText(this.player.x, this.player.y - LOAN_RING_RADIUS, t(reasonKey), TEXT_COLORS.dim);
  }

  // loan 到期：player 的速度复原，lender 多收一份 interest，带着新的记号继续追
  repay() {
    const lender = this.lender;
    this.lender = null;
    lender.incData('loansGiven');
    lender.setTexture('shade');
    lender.getData('marks').push(this.add.image(lender.x, lender.y, 'interest-mark'));
    this.player.body.setMaxSpeed(playerMaxSpeed(false, TUNING));
    this.tether.setVisible(false);
    this.loanRing.setVisible(false);
    playSound('repay');
    this.sparks.explode(10, lender.x, lender.y);
    const speed = shadeSpeed(lender.getData('loansGiven'), TUNING);
    this.showFloatingText(lender.x, lender.y - MARK_LIFT, t('lenderSpeed', { speed }), TEXT_COLORS.danger);
    if (!this.reducedMotion) this.cameras.main.shake(100, 0.004);
  }

  // physics 在 scene 的 update 之前已经推进了这一帧，body.center 是这一帧要显示的位置
  refreshLoanDisplay() {
    if (!this.lender) return;
    const playerCenter = this.player.body.center;
    const lenderCenter = this.lender.body.center;
    this.tether.setTo(lenderCenter.x, lenderCenter.y, playerCenter.x, playerCenter.y);
    this.loanRing.setPosition(playerCenter.x, playerCenter.y);
    const fractionLeft = this.state.loanSecondsLeft / TUNING.loan.seconds;
    this.loanRing.setEndAngle(LOAN_RING_START_DEGREES + 360 * fractionLeft);
  }

  // interest 记号排成一行，浮在 shade 的头顶；shade 贴着 world 上边缘时，记号留在 view 以内
  placeInterestMarks(shade) {
    const marks = shade.getData('marks');
    const center = shade.body.center;
    const firstX = center.x - ((marks.length - 1) * MARK_SPACING) / 2;
    marks.forEach((mark, index) => {
      mark.setPosition(firstX + index * MARK_SPACING, Math.max(center.y - MARK_LIFT, mark.height / 2));
    });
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
    // loansGiven 是这个 shade 借出过的 loan 次数；marks 是它头顶的 interest 记号，每次 loan 一个
    shade.setData({ loansGiven: 0, marks: [] });
  }

  collectMote(mote) {
    const state = this.state;
    state.combo += 1;
    state.comboSecondsLeft = TUNING.combo.windowSeconds;
    state.collected += 1;
    const gained = pickupScore(state.combo, this.lender !== null, TUNING);
    state.score += gained;
    playSound('pickup', state.combo);
    this.sparks.explode(8, mote.x, mote.y);
    this.showFloatingText(mote.x, mote.y, `+${gained}`);
    mote.destroy();
    this.spawnMote();
  }

  // 正在出借速度的 shade 伤不到 player。夺走一条 life 的 shade 带着它的速度与记号留在场上，
  // safeSeconds 是 player 逃开或者再借一次速度的时间。
  touchShade(shade) {
    const state = this.state;
    if (shade === this.lender || state.safeSecondsLeft > 0) return;

    state.lives -= 1;
    state.combo = 0;
    state.safeSecondsLeft = TUNING.player.safeSeconds;
    this.hearts[state.lives].setVisible(false);
    playSound('hurt');
    this.sparks.explode(14, shade.x, shade.y);
    if (!this.reducedMotion) {
      this.cameras.main.shake(200, 0.01);
      this.cameras.main.flash(120, 239, 71, 111);
    }
    if (state.lives === 0) this.finishRound('caught');
  }

  // 文字从 (x, y) 向上飘走。起点收在 view 以内，贴着边缘出现的文字也能完整显示。
  showFloatingText(x, y, content, color = TEXT_COLORS.accent) {
    const floating = this.add.text(x, y, content, textStyle(24, color)).setOrigin(0.5).setDepth(HUD_DEPTH);
    floating.setPosition(
      Phaser.Math.Clamp(x, floating.width / 2, TUNING.view.width - floating.width / 2),
      Math.max(y, FLOATING_TEXT_RISE + floating.height / 2),
    );
    this.tweens.add({
      targets: floating,
      y: floating.y - FLOATING_TEXT_RISE,
      alpha: 0,
      duration: 600,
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
    const result = { reason, score: state.score, collected: state.collected, loans: state.loans };
    this.time.delayedCall(700, () => this.scene.start('over', result));
  }
}
