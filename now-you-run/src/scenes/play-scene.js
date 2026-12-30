import * as Phaser from 'phaser';
import { createComputer, PLANS } from '../bots.js';
import { addGround, addPlayerMark, addText, PAD_TEXTURES, PALETTE, PLAYER_FIGURE, PLAYER_LOOKS, setTextRole, SIZES } from '../art.js';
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
import { placeDrops } from '../runner-drops.js';
import { t } from '../i18n.js';
import { addLessons } from '../lessons.js';
import { isComputer, MODE_GOAL_KEYS, shortNameOf } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { canPounce, createRoundState, hunterIndex, roundResult, step, turningAnimal } from '../rules.js';
import { STEPS_PER_SECOND } from '../steps.js';
import { roundNameOf, ROUNDS, tuneRound, TUNING } from '../tuning.js';

// 一个人玩的时候电脑的计划：它自己去踩图案，也自己去追，所以两种情况玩家都会遇到
const COMPUTER_PLAN = 'turnAndHunt';

const HUD_DEPTH = 10;
// 场地上的图形从后到前的次序。没有星形的 pad 的深度是 plainPad，所以它们不遮住追的玩家的星形。
// pad 的深度在一局里会改变，深度相同的对象的次序因此不可靠：亮着的 pad 的星形、圆与动物各有自己的深度
const FIELD_DEPTHS = { plainPad: 0, hunterStar: 1, litStar: 2, litPad: 3, litFigure: 4, cheese: 5, players: 6, runnerDrops: 7, refusals: 7 };
// 动物上面的字画在动物与 pad 的上面，得分的下面
const SIGN_DEPTH = 8;
// 每个玩家那一组 HUD 的左边缘（world 像素）。玩家 2 的一组结束在静音控件的左边
const HUD_LEFT_X = [24, 830];
const GOAL_Y = 108;
// 名字在场地的中央，它的下面是三种动物的一行图，或者这一局的说明
const ROUND_NAME_Y = 308;
const ROUND_LINE_Y = 412;
const CIRCLE_ROW_SCALE = 0.9;
// 动物的中心与它上面的字的中心之间的距离，字在星形的外面。动物的位置高于 SIGN_BELOW_Y 时，字换到它的下面，HUD 因此始终看得见
const SIGN_DISTANCE = 124;
const SIGN_BELOW_Y = 300;
const STAR_PULSE_MILLISECONDS = 420;
// 追的玩家换了人的时候，星形从 STAR_POP_SCALE 倍缩小到原来的大小
const STAR_POP_SCALE = 1.3;
const STAR_POP_MILLISECONDS = 160;
// pad 上的动物相对于玩家的动物的大小
const PAD_FIGURE_SCALE = 0.66;
// 场地上的 cheese 是能吃它的玩家的颜色：CHEESE_TEXTURES[能吃的玩家编号]，两个玩家都能吃的时候是 'cheese-both'
const CHEESE_TEXTURES = ['cheese-one', 'cheese-two'];
// 时钟下面的比分条：左边是玩家 1 的黑色，右边是玩家 2 的白色，分界线向落后的一侧移动，每领先一分移动 stepX
const SCORE_BAR = { left: 490, right: 790, top: 80, bottom: 104, stepX: 10, farthestX: 130 };
const SCORE_BAR_EDGE = 6;
const LEAD_CROWN_SCALE = 0.5;
// 王冠在分数靠近时钟的一侧。它的中心与玩家 1 的分数的右边缘之间的距离，以及领先的是玩家 2 时它的横坐标
const LEAD_CROWN_GAP = 24;
const LEAD_CROWN_TWO_X = 812;

// 追的、跑的、谁也不追谁的动物上面写的字：文字的 role 与 locales.js 里的 key
const SIGNS = {
  hunts: { role: 'gain', textKey: 'signHunts' },
  runs: { role: 'loss', textKey: 'signRuns' },
  calm: { role: 'other', textKey: 'signCalm' },
};
const SIGN_GAP = 8;
// 中心在 x 的字完整地留在画面里时的位置
const clampSignX = (text, x) => Math.min(TUNING.view.width - text.width / 2, Math.max(text.width / 2, x));
const signOf = (hunter, index) => (hunter === null ? 'calm' : hunter === index ? 'hunts' : 'runs');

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
  //   firstHunter  先追的玩家编号，null 表示由随机决定
  create(data) {
    const { width } = TUNING.view;
    this.round = data;
    this.roundName = roundNameOf(data.roundNumber);
    // ?change=<名称> 换上 tuning.js 的 SECOND_VERSIONS 里的一项
    this.tuning = tuneRound(this.roundName, new URLSearchParams(window.location.search).get('change'));
    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。每一步都换成 step 返回的新的 round
    this.state = createRoundState(data.mode, this.tuning, Phaser.Math.RND.integer(), data.firstHunter);
    // pressed[index] 表示玩家 index 在上一步之后按下了 pounce
    this.pressed = this.state.players.map(() => false);
    this.reducedMotion = prefersReducedMotion();

    this.updateGround = addGround(this, 'play');
    // 音量的那一行与目标在场地上的图形之前创建，图形从它们的上面经过。目标在整局里都写在时钟的下面
    addVolumeKeys(this);
    addText(this, width / 2, GOAL_Y, t(MODE_GOAL_KEYS[data.mode]), SIZES.smallestText).setOrigin(0.5, 0);

    this.createField();
    this.sparks = addSparks(this);
    this.createPlayers();
    this.createHud();
    this.lessons = addLessons(this, KEY_LABEL_KEYS[data.mode]);
    this.createInput();
    this.drawRound();
  }

  createField() {
    // 追的玩家身后的星形，它的长齿指着被追的玩家；被追的玩家头上飞出的汗珠，在离开追的玩家的一侧
    this.hunterStar = this.add.image(0, 0, 'star-hunter').setDepth(FIELD_DEPTHS.hunterStar);
    this.runnerDrops = this.add.image(0, 0, 'runner-drops').setDepth(FIELD_DEPTHS.runnerDrops);
    this.drawnHunter = null;

    const { x, y } = this.tuning.pads[0];
    // star 在能让追赶反过来的 pad 的后面。有人在追的时候 image 是没有动物的圆，它上面的 figure 是被追的玩家踩上去之后的样子
    this.pads = this.tuning.pads.map((pad) => ({
      animal: pad.animal,
      star: this.add.image(pad.x, pad.y, 'star-pad').setDepth(FIELD_DEPTHS.litStar),
      image: this.add.image(pad.x, pad.y, PAD_TEXTURES[pad.animal]),
      figure: this.add.image(pad.x, pad.y, PLAYER_LOOKS[0][pad.animal].normal).setScale(PAD_FIGURE_SCALE).setDepth(FIELD_DEPTHS.litFigure),
    }));
    // 星形慢慢地变大再变小；玩家要求减少动态效果时，它保持静止
    if (!this.reducedMotion) {
      const stars = this.pads.map(({ star }) => star);
      this.tweens.add({ targets: stars, scale: { from: 1, to: 1.12 }, duration: STAR_PULSE_MILLISECONDS, yoyo: true, repeat: -1 });
    }
    this.cheeseImages = this.state.cheeses.map(() => this.add.image(x, y, 'cheese-both').setDepth(FIELD_DEPTHS.cheese));
    const { nameKey, lineKey } = ROUNDS[this.roundName];
    const { width } = TUNING.view;
    // 没有自己的说明的一局用一行图说明谁抓谁
    this.introObjects = [
      addText(this, width / 2, ROUND_NAME_Y, t(nameKey), 44, 'title').setOrigin(0.5),
      lineKey === null
        ? this.add.image(width / 2, ROUND_LINE_Y, 'circle-row').setScale(CIRCLE_ROW_SCALE)
        : addText(this, width / 2, ROUND_LINE_Y, t(lineKey), 30).setOrigin(0.5),
    ].map((object) => object.setDepth(HUD_DEPTH));
  }

  createPlayers() {
    const { width, height, centre } = PLAYER_FIGURE;
    this.playerSprites = this.state.players.map(({ x, y, animal }, index) =>
      this.add.image(x, y, PLAYER_LOOKS[index][animal].normal).setOrigin(centre.x / width, centre.y / height).setDepth(FIELD_DEPTHS.players),
    );
    this.signTexts = this.state.players.map(({ x, y }) => addText(this, x, y, '', SIZES.smallestText, 'other').setOrigin(0.5).setDepth(SIGN_DEPTH));
    // refusalMarks[index] 在玩家 index 的 pounce 被拒绝时显示片刻
    this.refusalMarks = this.playerSprites.map((sprite) => this.add.image(sprite.x, sprite.y, 'refused').setDepth(FIELD_DEPTHS.refusals).setVisible(false));
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, 12, '', 40).setOrigin(0.5, 0).setDepth(HUD_DEPTH);
    // Graphics 没有 getBounds，所以比分条带着自己的范围：黑边在四周，刻度在下面
    const { left, right, top, bottom } = SCORE_BAR;
    const bounds = { left: left - SCORE_BAR_EDGE, top: top - SCORE_BAR_EDGE, width: right - left + SCORE_BAR_EDGE * 2, height: bottom - top + SCORE_BAR_EDGE * 2 };
    this.scoreBar = this.add.graphics().setDepth(HUD_DEPTH).setData('bounds', bounds);
    this.drawnLead = null;
    this.scoreMarks = HUD_LEFT_X.map((left, index) => addPlayerMark(this, left + 20, 44, index).setDepth(HUD_DEPTH));
    this.scoreTexts = HUD_LEFT_X.map((left) => addText(this, left + 52, 14, '', 40).setDepth(HUD_DEPTH));
    // 领先的玩家的分数旁边有结算画面上的王冠，平局时没有
    this.leadCrown = this.add.image(0, 44, 'crown').setScale(LEAD_CROWN_SCALE).setDepth(HUD_DEPTH);
    // 点按这个控件也能暂停
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(addText(this, x, y, 'II', 36).setOrigin(0.5).setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setDepth(HUD_DEPTH);
  }

  // 每个玩家用 MODE_KEYS 里自己的键，computers[index] 操作没有人的 seat
  createInput() {
    this.heldCodes = trackHeldCodes(this);
    MODE_KEYS[this.round.mode].forEach((sets, index) => {
      for (const { dash } of sets) onCodePress(this, dash, () => this.pounce(index));
    });
    this.computers = this.state.players.map((player, index) =>
      isComputer(this.round.mode, index) ? createComputer(PLANS[COMPUTER_PLAN], index, STEPS_PER_SECOND) : null,
    );
    onKeyPress(this, 'P', () => this.pauseRound());
    // 键盘离开游戏的时候一局暂停，时钟因此等玩家回来
    const pauseOnBlur = () => {
      if (this.scene.isActive()) this.pauseRound();
    };
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur));
  }

  // 玩家 index 按下 pounce，它在下一步里发生
  pounce(index) {
    this.pressed[index] = true;
  }

  readInput(index) {
    if (this.computers[index] !== null) return this.computers[index].decide(this.state);
    const sets = MODE_KEYS[this.round.mode][index];
    const held = (direction) => (sets.some((keys) => this.heldCodes.has(keys[direction])) ? 1 : 0);
    return { x: held('right') - held('left'), y: held('down') - held('up'), act: this.pressed[index] };
  }

  update(time, delta) {
    // delta 是 0 的一步只重新画出同样的画面，按下的键留给下一步
    if (this.state.endReason !== null || delta === 0) return;
    const inputs = this.state.players.map((player, index) => this.readInput(index));
    this.pressed.fill(false);
    const { round, events } = step(this.state, inputs, delta / 1000, this.tuning);
    this.state = round;
    this.drawRound();
    for (const event of events) this.show(event);
  }

  drawRound() {
    const { players, cheeses, introSecondsLeft, pauseSecondsLeft, secondsLeft } = this.state;
    const hunter = hunterIndex(this.state);
    const { homeSeconds } = this.tuning.catch;

    players.forEach((player, index) => {
      const sprite = this.playerSprites[index].setPosition(player.x, player.y);
      const looks = PLAYER_LOOKS[index][player.animal];
      const isPouncing = player.pounceSecondsLeft > 0;
      // pounce 要看得出来：动物放大；玩家要求减少动态效果时，换成同样尺寸的 dash texture。
      // 只有冷却中的动物留下描边：名字的时间里与有人被抓到时，两个动物是平时的样子
      const isCooling = !canPounce(this.state, index) && player.restSecondsLeft > 0;
      const look = isPouncing ? (this.reducedMotion ? looks.dash : looks.normal) : isCooling ? looks.cooling : looks.normal;
      if (sprite.texture.key !== look) sprite.setTexture(look);
      sprite.setScale(isPouncing && !this.reducedMotion ? 1.25 : 1);
      this.refusalMarks[index].setPosition(player.x, player.y);
      this.drawSign(index, signOf(hunter, index));
      this.scoreTexts[index].setText(t('playerScore', { name: shortNameOf(t, this.round.mode, index), score: player.score }));
      // 分数旁边的标记与场地上的动物相同
      if (this.scoreMarks[index].texture.key !== looks.normal) this.scoreMarks[index].setTexture(looks.normal);
    });
    this.separateSigns();
    this.lessons.follow(hunter, players.map(({ animal }) => animal));

    this.drawHunt(hunter);
    this.drawLead(players[0].score - players[1].score);
    const cheeseTexture = hunter === null ? 'cheese-both' : CHEESE_TEXTURES[1 - hunter];
    this.cheeseImages.forEach((image, index) => {
      const { x, y, restSecondsLeft } = cheeses[index];
      image.setTexture(cheeseTexture).setPosition(x, y).setVisible(restSecondsLeft === 0);
    });
    for (const object of this.introObjects) object.setVisible(introSecondsLeft > 0);
    this.timeText.setText(t('time', { seconds: Math.ceil(secondsLeft) }));

    this.updateGround({
      players: players.map(({ x, y }) => ({ x, y })),
      hunter,
      isDecided: pauseSecondsLeft > homeSeconds,
      secondsLeft,
      reducedMotion: this.reducedMotion,
    });
  }

  // 谁追谁：追的玩家身后的星形、被追的玩家的汗珠，以及能让追赶反过来的 pad
  drawHunt(hunter) {
    const { players } = this.state;
    const isHunt = hunter !== null;
    this.hunterStar.setVisible(isHunt);
    this.runnerDrops.setVisible(isHunt);
    if (isHunt) {
      const [from, to] = [players[hunter], players[1 - hunter]];
      const direction = Math.atan2(to.y - from.y, to.x - from.x);
      this.hunterStar.setPosition(from.x, from.y).setRotation(direction);
      const drops = placeDrops(to, direction);
      this.runnerDrops.setPosition(drops.x, drops.y).setRotation(direction);
      if (hunter !== this.drawnHunter && !this.reducedMotion) {
        this.tweens.killTweensOf(this.hunterStar);
        this.tweens.add({ targets: this.hunterStar, scale: { from: STAR_POP_SCALE, to: 1 }, duration: STAR_POP_MILLISECONDS });
      }
    }
    this.drawnHunter = hunter;

    const turning = turningAnimal(this.state);
    for (const { animal, star, image, figure } of this.pads) {
      const isLit = animal === turning;
      star.setVisible(isLit);
      const isForRunner = isLit && isHunt;
      image.setTexture(isForRunner ? 'pad-empty' : PAD_TEXTURES[animal]).setDepth(isLit ? FIELD_DEPTHS.litPad : FIELD_DEPTHS.plainPad);
      figure.setVisible(isForRunner);
      if (isForRunner) figure.setTexture(PLAYER_LOOKS[1 - hunter][animal].normal);
    }
  }

  // lead 是玩家 1 比玩家 2 多的分数。领先的人不变的时候玩家 1 的分数的宽度也会变，所以王冠每一步都跟着它
  drawLead(lead) {
    this.leadCrown.setVisible(lead !== 0).setX(lead > 0 ? this.scoreTexts[0].getBounds().right + LEAD_CROWN_GAP : LEAD_CROWN_TWO_X);
    if (lead === this.drawnLead) return;
    this.drawnLead = lead;
    const { left, right, top, bottom, stepX, farthestX } = SCORE_BAR;
    const middleX = (left + right) / 2;
    const borderX = middleX + Math.max(-farthestX, Math.min(farthestX, lead * stepX));
    const { playerOne, playerTwo } = PALETTE;
    this.scoreBar.clear();
    const fill = (color, fromX, toX, growth) =>
      this.scoreBar.fillStyle(color).fillRect(fromX - growth, top - growth, toX - fromX + growth * 2, bottom - top + growth * 2);
    fill(playerOne, left, right, SCORE_BAR_EDGE);
    fill(playerTwo, left, right, 2);
    fill(playerOne, left, borderX, 0);
    fill(playerTwo, borderX, right, 0);
    // 中间的刻度，看得出分界线离开了多远
    this.scoreBar.fillStyle(playerTwo).fillRect(middleX - 4, bottom - 8, 8, 14);
    this.scoreBar.fillStyle(playerOne).fillRect(middleX - 2, bottom - 6, 4, 12);
  }

  drawSign(index, sign) {
    const text = this.signTexts[index];
    const { x, y } = this.state.players[index];
    if (text.getData('sign') !== sign) this.writeSign(text, sign);
    text.setPosition(clampSignX(text, x), y < SIGN_BELOW_Y ? y + SIGN_DISTANCE : y - SIGN_DISTANCE);
  }

  // 平时的字与大小。正在显示的 "Now YOU run!" 到此为止
  writeSign(text, sign) {
    const { role, textKey } = SIGNS[sign];
    text.getData('announcement')?.remove();
    text.setData('sign', sign).setText(t(textKey)).setFontSize(SIZES.smallestText);
    setTextRole(text, role);
  }

  // 两个动物靠近的时候，两边的字向左右让开，直到它们不再重叠
  separateSigns() {
    const [left, right] = this.signTexts.toSorted((one, two) => one.x - two.x);
    const spareY = Math.abs(left.y - right.y) - (left.height + right.height) / 2;
    const overlapX = left.x + left.width / 2 + SIGN_GAP - (right.x - right.width / 2);
    if (spareY >= 0 || overlapX <= 0) return;
    left.setX(clampSignX(left, left.x - overlapX / 2));
    right.setX(clampSignX(right, left.x + (left.width + right.width) / 2 + SIGN_GAP));
    left.setX(right.x - (left.width + right.width) / 2 - SIGN_GAP);
  }

  // 把规则报告的一件事交给 happen，details 是这件事的声音与画面需要的内容。事件的说明见 rules.js 的 step
  show(event) {
    const { id, player, x, y } = event;
    const figure = this.playerSprites[player];
    const { animal } = this.state.players[player];
    const hunter = hunterIndex(this.state);
    const runnerSign = this.signTexts[1 - (hunter ?? 0)];
    const nowYouRun = { words: t('nowYouRun'), sign: runnerSign, onEnd: () => this.writeSign(runnerSign, 'runs') };
    const gained = { words: `+${event.gained}`, figure };
    if (id === 'go') happen(this, 'go', nowYouRun);
    if (id === 'pounce') {
      happen(this, 'pounce', { x, y, player, animal });
      this.learn(player, 'pounce');
    }
    if (id === 'refused') happen(this, 'refused', { x, y, player, mark: this.refusalMarks[player] });
    if (id === 'turn') {
      if (hunter === null) happen(this, 'calm', { x, y, player });
      else happen(this, 'turn', { x, y, player, ...nowYouRun });
      if (hunter === player) this.learn(player, 'turn');
    }
    if (id === 'eat') happen(this, 'eat', { x, y, player, ...gained });
    if (id === 'catch') {
      happen(this, 'catch', { x, y, player, ...gained });
      this.learn(player, 'catch');
    }
    if (id === 'home') happen(this, 'home', { player, ...nowYouRun });
    if (id === 'over') this.finish();
  }

  // 电脑没有教学
  learn(player, id) {
    if (this.computers[player] === null) this.lessons.learn(player, id);
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // 时钟走完，结算画面随后出现。round 是标题画面或结算画面交给这一局的数据，结算画面用它开始下一局
  finish() {
    happen(this, 'over', { data: { ...roundResult(this.state), ...this.round } });
  }
}
