import * as Phaser from 'phaser';
import { addGround, addPlayerMark, addText, KEY_TEXTURES, PALETTE, PLAYER_LOOKS } from '../art.js';
import { addMuteControl, addVolumeKeys, CONTROL_POSITIONS, makeTouchTarget, onCodePress, onKeyPress, onPadPress, PLAYER_CODES, sideOfPointer } from '../controls.js';
import { addShreds, happen } from '../feel.js';
import { prefersReducedMotion } from '../motion.js';
import { advanceRound, createRoundState, potatoRadius, pressKey, priceHeat, priceStep, roundResult, writtenPrice } from '../rules.js';
import { TUNING } from '../tuning.js';

const HUD_DEPTH = 10;
// 每个玩家的手在自己那一侧的边上，potato 贴着拿着它的手。GRIP_REACH 是手的中心到 potato 边缘的距离
const HAND_X = [100, TUNING.view.width - 100];
const HAND_Y = 370;
const GRIP_REACH = 54;
const KEY_HINT_Y = 510;
// 价格的字号，用在图形最大的时候；图形缩小时它按同样的比例缩小
const PRICE_TEXT_SIZE = 144;
// 每个玩家的钱包：标记的位置，数字在它的右边。玩家 2 的钱包结束在静音控件的左边
const PURSE_X = [44, 880];
const PURSE_Y = 48;
// 成交的金额写在钱包朝向时钟的那一侧：玩家 1 的从 x 开始，玩家 2 的在 x 结束
const AMOUNT_PLACES = [{ x: 214, originX: 0 }, { x: 846, originX: 1 }];
const AMOUNT_TEXT_SIZE = 40;
const LOSS_TEXT_SIZE = 64;
// 这些数字在飞过的 coin 与碎片上面
const ANSWER_DEPTH = HUD_DEPTH + 1;

// 一局：potato 在两只手之间来回，价格自己上涨，超过看不见的上限时爆开。
// 规则在 src/rules.js，每一件事的声音与画面写在 src/events.js，这里用 happen 说明发生了什么。
export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play');
  }

  // data 来自标题画面或结算画面：mode 是 MODE_PLAYER_COUNTS 里的 id，
  // inputs[index] 是玩家 index 按下开始时使用的输入方式：'keys'、'touch' 或 'pad'
  create(data) {
    this.inputs = data.inputs;
    // 上限与最初拿着 potato 的玩家来自 Phaser 的随机序列，?seed= 让它们重现
    this.random = () => Phaser.Math.RND.frac();

    // 一局的全部可变状态，形状见 rules.js 的 createRoundState。scene 每次 start 都会重新执行 create，状态随之重建。
    // 规则函数返回新的 round，scene 每次都把 this.state 换成新的 round
    this.state = createRoundState(data.mode, TUNING, this.random);
    this.reducedMotion = prefersReducedMotion();
    this.updateGround = addGround(this, 'play');

    this.potatoFigure = this.add.image(0, HAND_Y, 'potato').setScale(this.potatoScale());
    this.priceText = addText(this, 0, HAND_Y, '', PRICE_TEXT_SIZE, 'price').setOrigin(0.5);
    this.shreds = addShreds(this);
    // potato 爆开之后，拿着它的玩家失去的 coin 写在它旁边
    this.lossCoin = this.add.image(0, HAND_Y, 'coin-lost').setDepth(ANSWER_DEPTH).setVisible(false);
    this.lossText = addText(this, 0, HAND_Y, '', LOSS_TEXT_SIZE, 'hud').setOrigin(0, 0.5).setDepth(ANSWER_DEPTH).setVisible(false);

    this.hands = HAND_X.map((x, index) => this.add.image(x, HAND_Y, PLAYER_LOOKS[index].open).setData('homeX', x));
    // refusalMarks[index] 在玩家 index 的按键没有作用时显示片刻
    this.refusalMarks = HAND_X.map((x) => this.add.image(x, HAND_Y, 'refused').setDepth(HUD_DEPTH).setVisible(false));
    this.createKeyHints();
    this.createHud();
    this.createInput();
    this.refresh();
  }

  // 每只手下面画出它的键，玩家按过 hintPresses 次之后消失。玩家要求减少动态效果时，它保持静止
  createKeyHints() {
    this.keyHints = this.inputs.map((input, index) => this.add.image(HAND_X[index], KEY_HINT_Y, KEY_TEXTURES[input][index]));
    if (this.reducedMotion) return;
    this.tweens.add({ targets: this.keyHints, y: KEY_HINT_Y + 12, duration: 350, yoyo: true, repeat: -1 });
  }

  createHud() {
    this.timeText = addText(this, TUNING.view.width / 2, PURSE_Y, '', 48, 'hud').setOrigin(0.5).setDepth(HUD_DEPTH);
    this.purseTexts = PURSE_X.map((x, index) => {
      addPlayerMark(this, x, PURSE_Y, index).setDepth(HUD_DEPTH);
      return addText(this, x + 32, PURSE_Y, '', 48, 'hud').setOrigin(0, 0.5).setDepth(HUD_DEPTH);
    });

    this.amountTexts = AMOUNT_PLACES.map(({ x, originX }) =>
      addText(this, x, PURSE_Y, '', AMOUNT_TEXT_SIZE, 'hud').setOrigin(originX, 0.5).setDepth(ANSWER_DEPTH).setVisible(false),
    );

    // 触屏设备没有 P 键与 M 键，用这两个控件暂停与静音
    const { x, y } = CONTROL_POSITIONS.pause;
    this.pauseControl = makeTouchTarget(this.add.image(x, y, 'pause').setDepth(HUD_DEPTH));
    this.pauseControl.on('pointerup', () => this.pauseRound());
    this.muteControl = addMuteControl(this).setTint(PALETTE.playControl).setDepth(HUD_DEPTH);
    addVolumeKeys(this, 'hud');
  }

  // 每个玩家一个键，或者屏幕上自己的那一半。手指按下的那一刻就算按键，停留多久都只算一次
  createInput() {
    PLAYER_CODES.forEach((code, index) => onCodePress(this, code, () => this.press(index)));
    onKeyPress(this, 'P', () => this.pauseRound());
    // currentlyOver 里有对象，表示按下的位置在暂停控件或静音控件上，它只操作那个控件
    this.input.on('pointerdown', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.press(sideOfPointer(pointer));
    });
    this.pressPad = onPadPress(this, (index) => this.press(index));
  }

  potatoScale() {
    return potatoRadius(this.state.potato.price, TUNING) / TUNING.size.largestRadius;
  }

  // 发生在 potato 身上的事的 details。player 是这件事属于的玩家
  potatoDetails(player) {
    const { x, y } = this.potatoFigure;
    return { x, y, player, figure: this.potatoFigure, scale: this.potatoScale(), step: priceStep(this.state.potato.price, TUNING) };
  }

  update(time, delta) {
    const { round, happenings } = advanceRound(this.state, delta / 1000, TUNING, this.random);
    this.state = round;
    for (const id of happenings) {
      if (id === 'bell') this.finish('bell');
      else {
        // 新的 potato 从看不见的大小开始变大
        if (id === 'appear') this.potatoFigure.setScale(0);
        happen(this, id, { ...this.potatoDetails(round.potato.holder), loss: this.lossDetails() });
      }
    }
    this.refresh();
  }

  // potato 在 holder 手里时，它朝向画面中间的边缘，以及 holder 为它付出的 coin
  lossDetails() {
    const { holder, holderPaid, price } = this.state.potato;
    const toward = holder === 0 ? 1 : -1;
    const x = HAND_X[holder] + toward * (GRIP_REACH + potatoRadius(price, TUNING) * 2);
    return { coin: this.lossCoin, words: this.lossText, paid: holderPaid, x, toward };
  }

  // 玩家 index 按下了自己的键：卖出手里的 potato，或者买下对方手里的
  press(index) {
    const { round, outcome, paid } = pressKey(this.state, index, TUNING);
    if (outcome === 'none') return;
    this.state = round;
    const hand = { hand: this.hands[index], toward: index === 0 ? 1 : -1 };
    if (outcome === 'refused') {
      happen(this, 'refused', { ...hand, player: index, mark: this.refusalMarks[index] });
    } else {
      const buyer = round.potato.holder;
      const purses = { from: this.purseTexts[buyer].getCenter(), to: this.purseTexts[1 - buyer].getCenter() };
      const amounts = { giver: this.amountTexts[buyer], receiver: this.amountTexts[1 - buyer] };
      happen(this, outcome, { ...this.potatoDetails(index), ...hand, ...purses, ...amounts, paid });
      if (round.endReason !== null) this.finish(round.endReason);
    }
    this.refresh();
  }

  // 画面跟随 this.state：底色、potato 的位置与价格、两只手、画出的按键、钱包与时钟
  refresh() {
    const { players, potato, secondsLeft } = this.state;
    this.updateGround({ heat: priceHeat(potato.price, TUNING), secondsLeft, reducedMotion: this.reducedMotion });

    const reach = GRIP_REACH + TUNING.size.largestRadius * this.potatoFigure.scale;
    const besideHand = [HAND_X[0] + reach, HAND_X[1] - reach];
    const flown = 1 - potato.flightSecondsLeft / TUNING.potato.flightSeconds;
    const x = Phaser.Math.Linear(besideHand[1 - potato.holder], besideHand[potato.holder], flown);
    this.potatoFigure.setX(x);
    this.priceText.setX(x).setScale(this.potatoFigure.scale).setText(String(writtenPrice(potato.price)));

    const isHeld = !potato.isBurst && potato.flightSecondsLeft === 0;
    players.forEach((player, index) => {
      const looks = PLAYER_LOOKS[index];
      const restingLook = isHeld && potato.holder === index ? looks.holding : looks.open;
      this.hands[index].setTexture(player.pressSecondsLeft > 0 ? looks.pressing : restingLook);
      this.keyHints[index].setVisible(player.presses < TUNING.press.hintPresses);
      this.purseTexts[index].setText(String(player.coins));
    });
    this.timeText.setText(String(Math.ceil(secondsLeft)));
  }

  pauseRound() {
    this.scene.pause();
    this.scene.launch('pause', { mode: this.state.mode });
  }

  // reason 是 'bell' 或 'broke'，同名的事件显示这一局的结束，然后换到结算画面
  finish(reason) {
    happen(this, reason, { data: { ...roundResult(this.state), inputs: this.inputs } });
  }
}
