import * as Phaser from 'phaser';
import { addButton, addGameName, addGround, addText, fitWidth, showChoice, SIZES } from '../art.js';
import { addMuteControl, addSecondVersionKeys, addVolumeKeys, keepPageStill, makeTouchTarget, onKeyPress, readInputs, sideOfPointer } from '../controls.js';
import { happen } from '../feel.js';
import { currentLocale, switchToNextLocale, t } from '../i18n.js';
import { CONTROL_LABEL_KEYS } from '../keys.js';
import { LOCALE_NAMES } from '../locales.js';
import { DEFAULT_MODE, MODE_CONTROLS_KEYS, MODE_PLAYER_COUNTS } from '../modes.js';
import { prefersReducedMotion } from '../motion.js';
import { createPracticePartner } from '../partner.js';
import { createPractice, stepPractice } from '../practice.js';
import { createSittings } from '../sitting.js';
import { STEPS_PER_SECOND } from '../steps.js';
import { ROUND_ORDER, TUNING, tuningForRound } from '../tuning.js';
import { STREET_DEPTHS, StreetView } from './street-view.js';

// 每个玩家的一列文字的中心，在试搬的场地（PRACTICE_CHANGES）的两侧
const COLUMN_X = [165, 1115];
const COLUMN_WIDTH = 316;
// 说明停在右上角控件的左边，每种语言的字号都不小于 28
const TAGLINE_WIDTH = 840;
// 这一版的新内容。SECOND_VERSION 有一项打开的时候，它的位置写着打开的各项
const NEW_LINE = { y: 266, widest: 780 };
// 一列文字的下面、画面最下面一行的上面
const BELOW_COLUMN_Y = 602;
const SEAT_SIZE = 30;
const PARTNER_CHOICE = { signOffset: -106, textOffset: 42, textWidth: 230 };

// 标题画面。中间的两个人立刻跟着各自的键走动、举起；两个人都按下自己的举起键（或者点按自己那一侧）之后一局开始。
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  // data 是换语言、换搭档或者离开标题画面之前的状态。seats[index] 是玩家 index 的准备情况，
  // partner 是 'person' 或 'computer'：玩家 2 由谁担任，电脑从一开始就准备好了
  create(data) {
    const { width, height } = TUNING.view;
    this.starting = false;
    this.seatTaken = false;
    this.partner = data.partner ?? 'person';
    const isComputer = this.partner === 'computer';
    this.seats =
      data.seats ??
      Array.from({ length: MODE_PLAYER_COUNTS[DEFAULT_MODE] }, (unused, index) => (index === 1 && isComputer ? { ready: true, input: 'computer' } : { ready: false, input: 'keys' }));

    addGround(this, 'title');
    // 名称没有底板，它的 padding 会伸到画面的上边缘外面
    addGameName(this, width / 2, 40, 64, 'title').setPadding(0);
    // 新来的人读到的第一句：两个人是一队，送到几块玻璃就赢
    const { targetPanes, roundSeconds } = tuningForRound(ROUND_ORDER[0], []);
    const taglineWords = t('tagline', { panes: targetPanes, seconds: roundSeconds });
    fitWidth(addText(this, width / 2, 128, taglineWords, 32, 'chosen').setOrigin(0.5).setAlign('center'), 32, TAGLINE_WIDTH);
    this.newText = fitWidth(addText(this, width / 2, NEW_LINE.y, t(isComputer ? 'newWithComputer' : 'newInVersion'), SIZES.smallestText, 'quiet').setOrigin(0.5), SIZES.smallestText, NEW_LINE.widest);
    const startText = addText(this, width / 2, 211, t(isComputer ? 'startWithComputer' : 'startDuo'), SIZES.smallestText).setOrigin(0.5);
    // 这行文字用闪烁来提示玩家可以开始；玩家要求减少动态效果时，它保持静止
    if (!prefersReducedMotion()) this.tweens.add({ targets: startText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    // seatButtons[index] 显示玩家 index 要按的键，按下之后显示他已经准备好
    this.seatButtons = COLUMN_X.map((x) => addButton(this, x, 350, '', SEAT_SIZE).setOrigin(0.5));
    this.showSeats();
    MODE_CONTROLS_KEYS[DEFAULT_MODE].forEach((key, index) => {
      // 电脑坐着的位置写着第二个人怎样坐下
      const words = index === 1 && isComputer ? t('seatTake', { key: t(CONTROL_LABEL_KEYS[1].lift) }) : t(key);
      addText(this, COLUMN_X[index], 480, words, SIZES.smallestText).setOrigin(0.5).setAlign('center');
    });
    addText(this, width / 2, height - 24, t(__SESSION_BUILD__ ? 'controlsSession' : 'controlsShared'), SIZES.smallestText, 'quiet').setOrigin(0.5, 1);
    addText(this, width - 24, height - 24, `v${__GAME_VERSION__}`, SIZES.smallestText, 'quiet').setOrigin(1, 1);

    const languageLabel = t('language', { name: LOCALE_NAMES[currentLocale()] });
    this.languageText = makeTouchTarget(addText(this, 24, height - 24, languageLabel, SIZES.smallestText, 'other').setOrigin(0, 1));
    this.languageText.on('pointerup', () => this.changeLanguage());
    this.muteControl = addMuteControl(this);
    // 在街上的图形的上面，试搬的人在这个 scene 里也有 depth
    addVolumeKeys(this, STREET_DEPTHS.notice);
    this.readSecondVersion = addSecondVersionKeys(this, width / 2, NEW_LINE.y, data.secondVersion ?? []);

    this.addCount();
    this.addPartnerChoice(isComputer);

    this.practice = createPractice();
    this.street = new StreetView(this, this.practice, { hasStreet: false, hudHeight: 0 });
    this.decidePartner = isComputer ? createPracticePartner() : null;

    keepPageStill(this);
    onKeyPress(this, 'L', () => this.changeLanguage());
    onKeyPress(this, 'C', () => this.changePartner());
    onKeyPress(this, 'N', () => this.startNewSitting());
    onKeyPress(this, 'SPACE', () => this.pressStart(0, 'keys'));
    onKeyPress(this, 'ENTER', () => this.pressStart(1, 'keys'));
    // currentlyOver 里有对象，表示这次点按的位置在一个控件上，它只操作那个控件。与电脑一起玩时整个画面都属于玩家 1
    this.input.on('pointerup', (pointer, currentlyOver) => {
      if (currentlyOver.length === 0) this.pressStart(isComputer ? 0 : sideOfPointer(pointer), pointer.wasTouch ? 'touch' : 'keys');
    });
  }

  update() {
    this.newText.setVisible(this.readSecondVersion().length === 0);
    const inputs = readInputs();
    if (this.decidePartner !== null) inputs[1] = this.decidePartner(inputs[0]);
    this.practice = stepPractice(this.practice, inputs, 1 / STEPS_PER_SECOND);
    this.street.update(this.practice, 1 / STEPS_PER_SECOND, inputs);
    if (this.starting) return;
    // 重新显示之前按下的键仍然有效：新的画面收到同一个 seats
    if (this.seats.every(({ ready }) => ready)) this.startRound();
    else if (this.seatTaken) {
      this.seatTaken = false;
      happen(this, 'changePartner', { data: { seats: this.seats, partner: this.partner, secondVersion: this.readSecondVersion() } });
    }
  }

  showSeats() {
    this.seatButtons.forEach((button, index) => {
      const { ready, input } = this.seats[index];
      if (input === 'computer') button.setText(t('partnerComputer'));
      else button.setText(ready ? t('seatReady') : t('seatPress', { key: t(CONTROL_LABEL_KEYS[index].lift) }));
      fitWidth(button, SEAT_SIZE, COLUMN_WIDTH);
      showChoice(button, ready);
    });
  }

  // 玩家 2 那一列的下面：C 键，或者点按图标与它旁边的文字，让电脑担任玩家 2，再一次换回第二个人
  addPartnerChoice(isComputer) {
    const words = t(isComputer ? 'partnerPerson' : 'partnerKey', { key: 'C' });
    const text = addText(this, COLUMN_X[1] + PARTNER_CHOICE.textOffset, BELOW_COLUMN_Y, words, SIZES.smallestText, 'other').setOrigin(0.5).setAlign('center');
    this.partnerText = makeTouchTarget(fitWidth(text, SIZES.smallestText, PARTNER_CHOICE.textWidth));
    this.partnerSign = makeTouchTarget(this.add.image(COLUMN_X[1] + PARTNER_CHOICE.signOffset, BELOW_COLUMN_Y, 'partner-sign'));
    for (const control of [this.partnerText, this.partnerSign]) control.on('pointerup', () => this.changePartner());
  }

  changePartner() {
    if (this.starting) return;
    this.starting = true;
    happen(this, 'changePartner', { data: { partner: this.partner === 'person' ? 'computer' : 'person', secondVersion: this.readSecondVersion() } });
  }

  // 已经玩过的局数，以及让它从零开始的键；还没有玩过一局时不显示
  addCount() {
    const { roundNumber, streetWins, pairWins } = this.registry.get('sittings')[this.partner];
    const words = [t('sittingCount', { street: streetWins, pair: pairWins }), t('newSitting')].join('\n');
    const text = addText(this, COLUMN_X[0], BELOW_COLUMN_Y, words, SIZES.smallestText, 'other').setAlign('center');
    this.countText = makeTouchTarget(fitWidth(text, SIZES.smallestText, COLUMN_WIDTH).setOrigin(0.5)).setVisible(roundNumber > 0);
    this.countText.on('pointerup', () => this.startNewSitting());
  }

  // 新的一次坐下来：计数、教学与街的次序都从头开始
  startNewSitting() {
    if (!this.countText.visible) return;
    this.registry.set('sittings', createSittings());
    this.countText.setVisible(false);
    happen(this, 'choose', { buttons: {}, chosen: 'newSitting' });
  }

  async changeLanguage() {
    await switchToNextLocale();
    this.scene.restart({ seats: this.seats, partner: this.partner, secondVersion: this.readSecondVersion() });
  }

  // 玩家 index 按下了开始。两个玩家都按下之后，update 在同一步里开始一局。
  // 玩家 2 由电脑担任的时候，第二个人按下 Enter 就代替电脑坐下；玩家 1 还没有按下时，update 用新的搭档重新显示标题画面
  pressStart(index, input) {
    if (this.starting) return;
    const takesSeat = this.seats[index].input === 'computer';
    if (this.seats[index].ready && !takesSeat) return;
    this.seats[index] = { ready: true, input };
    if (takesSeat) {
      this.partner = 'person';
      this.seatTaken = true;
    }
    this.showSeats();
    if (this.seatTaken || this.seats.every(({ ready }) => ready)) return;
    happen(this, 'ready', { player: index, buttons: this.seatButtons, chosen: String(index) });
  }

  startRound() {
    this.starting = true;
    happen(this, 'start', {
      data: {
        mode: DEFAULT_MODE,
        inputs: this.seats.map(({ input }) => input),
        partner: this.partner,
        sitting: this.registry.get('sittings')[this.partner],
        seed: this.registry.get('nextSeed'),
        secondVersion: this.readSecondVersion(),
      },
    });
  }
}
