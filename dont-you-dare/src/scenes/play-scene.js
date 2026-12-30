import * as Phaser from 'phaser';
import {
  addFigure,
  addGround,
  addPortrait,
  addShadow,
  addShelf,
  addText,
  CAT_TEXTURES,
  CHINA_TEXTURES,
  fitWidth,
  MARK_TEXTURES,
  poseArm,
  posePaw,
  ROLE_TEXTS,
  setTextRole,
  SIZES,
} from '../art.js';
import { createSeatComputer } from '../bots.js';
import {
  addMuteControl,
  addVolumeKeys,
  CONTROL_POSITIONS,
  KEY_LABEL_KEYS,
  makeTouchTarget,
  MODE_KEYS,
  onCodePress,
  onKeyPress,
  trackHeldCodes,
} from '../controls.js';
import { addSparks, happen } from '../feel.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { isComputer, PLAYER_ROLES, ROLE_GOAL_KEYS, ROLE_NAME_KEYS, roleOf, shortNameOf } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { breakValue, createRoundState, kindOf, roundResult, slotX, step } from '../rules.js';
import { roundNameOf, ROUNDS, TUNING } from '../tuning.js';
import { tuningOfRound } from './round-tuning.js';

// 画面里的高度（world 像素）。猫站在瓷器的后面，管家站在架子前面的地上。
// EDGE_Y 在架子的白边之外，所以摇晃的瓷器伸出边缘
const BACK_Y = 314;
const EDGE_Y = 356;
const SHELF = { left: 60, right: 1220, top: 298, bottom: 354 };
const TRAY_Y = 582;
const FLOOR_Y = 604;
const FEET_Y = 624;
const CAT_TAG_Y = 128;
// 管家的字在托盘的下面：头的上方留给惊叹号、手套与接住时的文字
const BUTLER_TAG_Y = 622;
const WARNING_Y = 400;
const MARKS_Y = 104;
const MARK_SPACING = 46;
// 名称在瓷器的上方，说明在架子的下面，两个目标在管家的两侧
const ROUND_NAME_Y = 164;
const ROUND_LINE_Y = 384;
const GOALS_Y = 480;
const GOAL_OFFSET_X = 352;
const GOAL_WIDTH = 520;
// 爪子与手套在瓷器底部的上方这么远；肩膀的高度从猫与管家的脚算起
const PAW_LIFT = 34;
const GLOVE_LIFT = 10;
const CAT_SHOULDER_HEIGHT = 62;
const BUTLER_SHOULDER = { x: 28, height: 124 };
// 接住的瓷器站在托盘的一侧，管家的脸露在外面
const CAUGHT_OFFSET_X = 46;
// 时钟的左边是管家，一排杯子的左边是猫：每一个目标的旁边是它属于的角色
const CLOCK_PORTRAIT = { offsetX: 124, y: 41, height: 62 };
const MARKS_PORTRAIT = { offsetX: 54, y: 82, height: 52 };

const DEPTHS = { cushion: 0.5, cat: 1, shelf: 2, china: 3, paw: 4, arm: 4.5, butler: 5, tray: 6, falling: 7, hud: 10 };
// 每个玩家的角色牌的左边缘。玩家 2 的一组结束在静音控件的左边
const HUD_X = [24, 866];
// 一排杯子的右边，碎一件算几件
const RUSH_SIGN_OFFSET_X = 60;
const RUSH_NOTICE_Y = 172;
const RUSH_NOTICE_WIDTH = 1000;
const ROCKING_DEGREES = 15;
const ROCKING_SWINGS_PER_SECOND = 2.6;
const FALLING_DEGREES = 62;
// 新的瓷器出现之前的这么多秒里，它从小变大
const ARRIVING_SECONDS = 0.3;
// 猫与管家的距离超过它的时候，猫的眼睛转向管家那一侧
const GAZE_DISTANCE = 70;

const isLoose = ({ state }) => state === 'rocking' || state === 'falling';
const mix = (from, to, share) => from + (to - from) * share;

// 一局。规则在 rules.js 里计算，这里读取按键、画出 this.state，并且用 happen 说明发生了什么。
// 每一件事的声音与画面写在 src/events.js 里。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：
  //   mode         MODE_PLAYER_COUNTS 里的 id
  //   inputs       每个人使用的输入方式，session log 读取它
  //   roundNumber  这是第几局，从 1 开始
  //   catIndex     这一局做猫的玩家编号，另一个玩家是管家
  create(data) {
    this.round = data;
    this.roundName = roundNameOf(data.roundNumber);
    this.tuning = tuningOfRound(data.roundNumber);
    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。每一步都换成 step 返回的新的 round
    this.state = createRoundState(this.tuning, Phaser.Math.RND.integer());
    this.roles = [0, 1].map((index) => roleOf(data.catIndex, index));
    // pressed[index] 表示玩家 index 在上一步之后按下了动作键
    this.pressed = [false, false];
    // 这一局里开始摇晃过几次
    this.rockCount = 0;
    this.reducedMotion = prefersReducedMotion();

    this.updateGround = addGround(this, 'play');
    addVolumeKeys(this);
    this.createRoom();
    this.createChina();
    this.createPeople();
    this.sparks = addSparks(this).setDepth(DEPTHS.falling);
    this.createHud();
    this.createIntro();
    this.lessons = addLessons(this, KEY_LABEL_KEYS[data.mode], this.roles);
    this.createInput();
    this.drawRound();
  }

  createRoom() {
    this.shelf = addShelf(this, SHELF).setDepth(DEPTHS.shelf);
    this.cushions = this.tuning.cushionSlots.map((slot) => addFigure(this, 'cushion', 'cushion', slotX(slot, this.tuning), FLOOR_Y).setDepth(DEPTHS.cushion));
  }

  createChina() {
    this.chinaImages = this.state.china.map((piece, slot) => addFigure(this, 'china', CHINA_TEXTURES[kindOf(slot)].steady, slotX(slot, this.tuning), BACK_Y));
    // 摇晃的瓷器下面的惊叹号，两个玩家都要看到它
    this.warnings = this.state.china.map((piece, slot) =>
      addText(this, slotX(slot, this.tuning), WARNING_Y, '!', 40, 'gain').setOrigin(0.5).setDepth(DEPTHS.china).setVisible(false),
    );
    // 掉落的瓷器落到地上的位置
    this.shadows = this.state.china.map((piece, slot) => addShadow(this, slotX(slot, this.tuning), FLOOR_Y + 8).setVisible(false));
    // 接住以后站在托盘的哪一侧：1 是右边，-1 是左边，掉落的时候决定
    this.traySides = this.state.china.map(() => 1);
    // 每碎一件，地上多一堆碎片
    this.shards = [];
  }

  // people[role] 是 { figure, tag }，tag 写着这个角色现在由谁操作
  createPeople() {
    const { cat, butler } = this.state;
    const figures = {
      cat: addFigure(this, 'cat', CAT_TEXTURES.right, cat.x, BACK_Y).setDepth(DEPTHS.cat),
      butler: addFigure(this, 'butler', 'butler', butler.x, FEET_Y).setDepth(DEPTHS.butler),
    };
    this.paw = addFigure(this, 'paw', 'paw', cat.x, BACK_Y).setDepth(DEPTHS.paw).setVisible(false);
    this.tray = addFigure(this, 'tray', 'tray', butler.x, TRAY_Y).setDepth(DEPTHS.tray);
    this.arm = addFigure(this, 'arm', 'arm', butler.x, EDGE_Y).setDepth(DEPTHS.arm).setVisible(false);
    this.people = Object.fromEntries(
      PLAYER_ROLES.map((role) => {
        const index = this.roles.indexOf(role);
        const tagY = role === 'cat' ? CAT_TAG_Y : BUTLER_TAG_Y;
        const tag = addText(this, figures[role].x, tagY, shortNameOf(t, this.round.mode, index), SIZES.smallestText, ROLE_TEXTS[role])
          .setOrigin(0.5)
          .setDepth(DEPTHS.hud);
        // refusal 在这个角色的按下没有作用时显示片刻
        const refusal = this.add.image(0, 0, 'refused').setDepth(DEPTHS.hud).setVisible(false);
        return [role, { index, figure: figures[role], tag, refusal }];
      }),
    );
  }

  createHud() {
    const { width } = TUNING.view;
    this.timeText = addText(this, width / 2, 8, '', 40).setOrigin(0.5, 0).setDepth(DEPTHS.hud);
    this.nameTexts = this.roles.map((role, index) =>
      addText(this, HUD_X[index], 14, `${shortNameOf(t, this.round.mode, index)}  ${t(ROLE_NAME_KEYS[role])}`, 34, ROLE_TEXTS[role]).setDepth(DEPTHS.hud),
    );
    // 上方的一排小杯子：猫每打碎一件，最左边的一只完整的杯子碎掉。全部碎掉的时候猫赢
    const { goalBroken } = this.tuning;
    this.marks = Array.from({ length: goalBroken }, (unused, index) =>
      addFigure(this, 'mark', MARK_TEXTURES.whole, width / 2 + (index - (goalBroken - 1) / 2) * MARK_SPACING, MARKS_Y).setDepth(DEPTHS.hud),
    );
    addPortrait(this, width / 2 - CLOCK_PORTRAIT.offsetX, CLOCK_PORTRAIT.y, 'butler', CLOCK_PORTRAIT.height).setDepth(DEPTHS.hud);
    addPortrait(this, this.marks[0].x - MARKS_PORTRAIT.offsetX, MARKS_PORTRAIT.y, 'cat', MARKS_PORTRAIT.height).setDepth(DEPTHS.hud);
    // 最后几秒里碎一件算几件。开始的时候说一遍，标记留到一局结束
    const { seconds, breakValue: value } = this.tuning.rush;
    this.rushSign = addText(this, this.marks.at(-1).x + RUSH_SIGN_OFFSET_X, MARKS_Y, `×${value}`, 32, 'gain').setOrigin(0.5).setDepth(DEPTHS.hud).setVisible(false);
    this.rushNotice = addText(this, width / 2, RUSH_NOTICE_Y, t('rush', { seconds, value }), 34, 'gain').setOrigin(0.5).setDepth(DEPTHS.hud).setVisible(false);
    fitWidth(this.rushNotice, 34, RUSH_NOTICE_WIDTH);
    // 点按这个控件也能暂停
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(DEPTHS.hud));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(DEPTHS.hud);
  }

  // 时钟开始之前：这一局的名称，这一局有什么不同，以及每个玩家怎样才算赢
  createIntro() {
    const { width } = TUNING.view;
    const { nameKey, lineKey } = ROUNDS[this.roundName];
    const goals = this.roles.map((role, index) => {
      const words = `${shortNameOf(t, this.round.mode, index)}  ${t(ROLE_GOAL_KEYS[role], { count: this.tuning.goalBroken })}`;
      const text = addText(this, width / 2 + (index === 0 ? -1 : 1) * GOAL_OFFSET_X, GOALS_Y, words, 38, ROLE_TEXTS[role]).setOrigin(0.5);
      return fitWidth(text, 38, GOAL_WIDTH);
    });
    const name = addText(this, width / 2, ROUND_NAME_Y, t(nameKey), 60, 'title').setOrigin(0.5);
    const line = lineKey === null ? [] : [addText(this, width / 2, ROUND_LINE_Y, t(lineKey), 34).setOrigin(0.5)];
    this.introTexts = [name, ...line, ...goals].map((text) => text.setDepth(DEPTHS.hud));
  }

  // 每个玩家用 MODE_KEYS 里自己的键，computers[index] 操作没有人的 seat
  createInput() {
    this.heldCodes = trackHeldCodes(this);
    MODE_KEYS[this.round.mode].forEach((sets, index) => {
      for (const { dash } of sets) {
        onCodePress(this, dash, () => {
          this.pressed[index] = true;
        });
      }
    });
    this.computers = this.roles.map((role, index) =>
      isComputer(this.round.mode, index) ? createSeatComputer(role, this.tuning, Phaser.Math.RND.integer()) : null,
    );
    onKeyPress(this, 'P', () => this.pauseRound());
    // 键盘离开游戏的时候一局暂停，时钟因此等玩家回来
    const pauseOnBlur = () => {
      if (this.scene.isActive()) this.pauseRound();
    };
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur));
  }

  readInput(index) {
    if (this.computers[index] !== null) return this.computers[index](this.state);
    const sets = MODE_KEYS[this.round.mode][index];
    const held = (key) => sets.some((keys) => this.heldCodes.has(keys[key]));
    // 按下之后在同一步里就放开的键也算按住了一步
    return { x: Number(held('right')) - Number(held('left')), y: 0, act: held('dash') || this.pressed[index] };
  }

  update(time, delta) {
    // delta 是 0 的一步只重新画出同样的画面，按下的键留给下一步
    if (this.state.winner !== null || delta === 0) return;
    const inputs = Object.fromEntries(PLAYER_ROLES.map((role) => [role, this.readInput(this.people[role].index)]));
    const { round, events } = step(this.state, inputs, delta / 1000, this.tuning);
    this.state = round;
    this.drawRound();
    for (const event of events) this.show(event);
    if (round.introSecondsLeft === 0) this.showRefusals();
    this.pressed.fill(false);
    if (round.winner !== null) this.finish();
  }

  // 按下动作键的那一步里，手边没有可以推或者可以扶的瓷器
  showRefusals() {
    for (const role of PLAYER_ROLES) {
      const { index, figure, refusal } = this.people[role];
      if (!this.pressed[index] || this.state[role].slot !== null) continue;
      happen(this, 'refused', { player: index, x: figure.x, y: figure.getBounds().centerY, mark: refusal });
    }
  }

  drawRound() {
    const { cat, butler, china, broken, introSecondsLeft, secondsLeft, winner } = this.state;
    const gaze = Math.abs(butler.x - cat.x) < GAZE_DISTANCE ? 'ahead' : butler.x < cat.x ? 'left' : 'right';
    const { cat: catPerson, butler: butlerPerson } = this.people;
    if (catPerson.figure.texture.key !== CAT_TEXTURES[gaze]) catPerson.figure.setTexture(CAT_TEXTURES[gaze]);
    catPerson.figure.setX(cat.x);
    butlerPerson.figure.setX(butler.x);
    catPerson.tag.setX(cat.x);
    butlerPerson.tag.setX(butler.x);

    china.forEach((piece, slot) => this.drawChina(piece, slot));
    this.paw.setVisible(cat.slot !== null);
    if (cat.slot !== null) {
      const tip = { x: slotX(cat.slot, this.tuning), y: this.chinaImages[cat.slot].y - PAW_LIFT };
      posePaw(this.paw, tip, { x: cat.x, y: BACK_Y - CAT_SHOULDER_HEIGHT });
    }

    const isPuttingBack = butler.slot !== null;
    this.tray.setX(butler.x).setVisible(!isPuttingBack);
    this.arm.setVisible(isPuttingBack);
    if (isPuttingBack) {
      const glove = { x: slotX(butler.slot, this.tuning), y: this.chinaImages[butler.slot].y - GLOVE_LIFT };
      const side = glove.x < butler.x ? -1 : 1;
      poseArm(this.arm, glove, { x: butler.x + side * BUTLER_SHOULDER.x, y: FEET_Y - BUTLER_SHOULDER.height }, side);
    }

    this.marks.forEach((mark, index) => {
      const texture = index < broken ? MARK_TEXTURES.broken : MARK_TEXTURES.whole;
      if (mark.texture.key !== texture) mark.setTexture(texture);
    });
    for (const text of this.introTexts) text.setVisible(introSecondsLeft > 0);
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));
    this.updateGround({ brokenShare: broken / this.tuning.goalBroken, isDecided: winner !== null });
  }

  // 站着的在架子的后半边；被推的滑向边缘；摇晃的在边缘左右倾斜；掉落的越来越快；接住的在托盘或者垫子上
  drawChina(piece, slot) {
    const image = this.chinaImages[slot];
    const { state, pushSeconds, putBackSeconds, secondsLeft } = piece;
    const { push, fallingSeconds, rockingSeconds } = this.tuning;
    const x = slotX(slot, this.tuning);
    // 新的瓷器在自己的位置上长大；玩家要求减少动态效果时，它直接出现
    const isArriving = !this.reducedMotion && state === 'empty' && secondsLeft < ARRIVING_SECONDS;
    const textures = CHINA_TEXTURES[kindOf(slot)];
    const texture = isLoose(piece) ? textures.loose : textures.steady;
    if (image.texture.key !== texture) image.setTexture(texture);
    image.setVisible(state !== 'empty' || isArriving).setScale(isArriving ? 1 - secondsLeft / ARRIVING_SECONDS : 1);
    // 管家的手套扶住它的时候，惊叹号消失
    this.warnings[slot].setVisible(state === 'rocking' && this.state.butler.slot !== slot);
    this.shadows[slot].setVisible(state === 'falling').setScale(1.4 - secondsLeft / fallingSeconds);

    let place = { x, y: BACK_Y, angle: 0, depth: DEPTHS.china };
    if (state === 'pushed') place.y = mix(BACK_Y, EDGE_Y, pushSeconds / push.rockSeconds);
    if (state === 'rocking') {
      const swing = this.reducedMotion ? 1 : Math.sin((rockingSeconds - secondsLeft) * ROCKING_SWINGS_PER_SECOND * Math.PI * 2);
      const lift = putBackSeconds / this.tuning.putBackSeconds;
      place = { ...place, y: mix(EDGE_Y, BACK_Y, lift), angle: swing * ROCKING_DEGREES * (1 - lift) };
    }
    if (state === 'falling') {
      const share = 1 - secondsLeft / fallingSeconds;
      place = { x, y: mix(EDGE_Y, FLOOR_Y, share * share), angle: (slot % 2 === 0 ? 1 : -1) * FALLING_DEGREES * share, depth: DEPTHS.falling };
      this.traySides[slot] = x < this.state.butler.x ? -1 : 1;
    }
    if (state === 'caught') {
      const isOnCushion = piece.holder === 'cushion';
      place = { x: isOnCushion ? x : this.state.butler.x + this.traySides[slot] * CAUGHT_OFFSET_X, y: isOnCushion ? FLOOR_Y - 10 : TRAY_Y, angle: 0, depth: DEPTHS.falling };
    }
    image.setPosition(place.x, place.y).setAngle(place.angle).setDepth(place.depth);
  }

  // 把规则报告的一件事交给 happen，details 是这件事的声音与画面需要的内容。事件的说明见 rules.js 的 step
  show({ id, slot }) {
    const { cat, butler } = this.people;
    if (id === 'go') {
      happen(this, 'go', { words: t('go'), figure: butler.figure });
      return;
    }
    if (id === 'rush') {
      setTextRole(this.timeText, 'gain');
      this.rushSign.setVisible(true);
      happen(this, 'rush', { notice: this.rushNotice, words: this.rushNotice.text });
      return;
    }
    const x = slotX(slot, this.tuning);
    const kind = kindOf(slot);
    const strength = Math.min(3, 1 + Math.floor((3 * this.state.broken) / this.tuning.goalBroken));
    const ofCat = { role: 'cat', player: cat.index, kind, strength, x, y: EDGE_Y, shelf: this.shelf, sign: this.warnings[slot] };
    const ofButler = { ...ofCat, role: 'butler', player: butler.index, y: TRAY_Y, figure: butler.figure };
    if (id === 'push') happen(this, 'push', ofCat);
    if (id === 'rock') {
      happen(this, 'rock', ofCat);
      // 第一次摇晃表示学会了按住，第二次摇晃之前说明放开之后会怎样
      this.learn('cat', this.rockCount === 0 ? 'push' : 'rock');
      this.rockCount += 1;
    }
    if (id === 'fall') happen(this, 'fall', ofCat);
    if (id === 'break') {
      const shards = addFigure(this, 'shards', CHINA_TEXTURES[kind].shards, x + this.shardShift(), FLOOR_Y + 6);
      this.shards.push(shards);
      const value = breakValue(this.state, this.tuning);
      happen(this, 'smash', { ...ofCat, y: FLOOR_Y, words: value === 1 ? t('smash') : `${t('smash')} ×${value}`, figure: shards });
    }
    if (id === 'catch') {
      happen(this, 'catch', { ...ofButler, words: t('caught') });
      this.learn('butler', 'catch');
    }
    if (id === 'putBack') {
      happen(this, 'putBack', { ...ofButler, words: t('putBack') });
      this.learn('butler', 'putBack');
    }
    if (id === 'cushion') happen(this, 'cushion', { ...ofCat, words: t('softLanding'), figure: this.chinaImages[slot] });
  }

  // 同一个位置下面的几堆碎片左右错开
  shardShift() {
    return ((this.shards.length * 37) % 50) - 25;
  }

  // 电脑没有教学
  learn(role, id) {
    const { index } = this.people[role];
    if (this.computers[index] === null) this.lessons.learn(index, id);
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.round.mode, catIndex: this.round.catIndex, goalBroken: this.tuning.goalBroken });
  }

  // 胜负已定，结算画面随后出现。round 是标题画面或结算画面交给这一局的数据，结算画面用它开始下一局
  finish() {
    happen(this, 'over', { data: { ...roundResult(this.state, this.round.catIndex), goalBroken: this.tuning.goalBroken, ...this.round } });
  }
}
