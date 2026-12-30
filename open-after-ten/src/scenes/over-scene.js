import * as Phaser from 'phaser';
import { addGameName, addGround, addNeighbourFigure, addText, fitWidth, SIZES, toolTexture, wantTexture } from '../art.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onTap } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { footlightPhaseAt, nightWindows } from '../looks/street.js';
import { breathGrowth, createClock, POOL_BREATH_SECONDS, prefersReducedMotion, PULSE, winkWindows } from '../motion.js';
import { NAMED_NEIGHBOURS } from '../neighbours.js';
import { ENDING_COUNT, storyById } from '../stories.js';
import { TUNING } from '../tuning.js';
import { isWeekOver, nextNight } from '../week.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;

// 账本的一页：每一夜一行。COLUMNS 是每一列的 x
const COLUMNS = { night: 270, sign: 370, spent: 500, income: 670, rent: 830, coins: 980 };
const HEADER_Y = 172;
const FIRST_LINE_Y = 217;
const LINE_HEIGHT = 40;
// 七行之后的三行：故事，最好的一个星期与结局，下个星期的房租
const STORY_Y = 508;
const BEST_Y = 563;
const HIGHER_RENT_Y = 617;
const WIDEST_LINE = 1200;
// 明天还会回来的人的位置，柜台的上边缘是 y 644
const GUEST = { x: 1130, y: 564 };

// 结算画面是账本的一页，最上面是游戏的名称。result 由 play scene 传入：账本最后一行的内容，再加上 mode 与 inputs。
// 整本账在 registry 里，形状见 week.js
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;
    this.reducedMotion = prefersReducedMotion();
    this.clock = createClock(this);
    const ledger = this.registry.get('ledger');
    const isLastPage = isWeekOver(ledger);

    this.guest = null;
    this.showGround = addGround(this, 'over');
    this.refreshGround();
    const addLine = (y, content, size, role) => fitWidth(addText(this, width / 2, y, content, size, role).setOrigin(0.5), size, WIDEST_LINE);
    addGameName(this, width / 2, 34, 34);
    const titleKey = result.reason === 'rentPaid' && isLastPage ? 'weekDone' : result.reason;
    addLine(104, t(titleKey, { number: result.nightNumber }), 50, 'title');
    this.addPage(ledger.lines);
    this.addStoryLine(ledger);
    this.addFooter(ledger, isLastPage, addLine);

    // 停留时间里，继续的提示还没有出现，它的位置上是一排圆点
    this.againText = addText(this, width / 2, height - 48, t(isLastPage ? 'againWeek' : 'again'), 32).setOrigin(0.5).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );

    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
    // 账本停留 resultHoldSeconds 之后，新的一次按下才继续
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  addPage(lines) {
    const addCell = (x, y, content, role) => addText(this, x, y, content, SIZES.smallestText, role).setOrigin(0.5);
    addCell(COLUMNS.night, HEADER_Y, t('ledgerNight'), 'quiet');
    addCell(COLUMNS.spent, HEADER_Y, t('ledgerSpent'), 'quiet');
    addCell(COLUMNS.income, HEADER_Y, t('ledgerIncome'), 'quiet');
    addCell(COLUMNS.rent, HEADER_Y, t('ledgerRent'), 'quiet');
    addCell(COLUMNS.coins, HEADER_Y, t('ledgerCoins'), 'quiet');
    // 每一行只有数字，字形不需要上下的余量
    const addNumber = (x, y, content) => addCell(x, y, content).setPadding(0, 1);
    lines.forEach(({ nightNumber, sign, spent, income, rent, coins, reason }, index) => {
      const y = FIRST_LINE_Y + index * LINE_HEIGHT;
      addNumber(COLUMNS.night, y, String(nightNumber));
      this.add.image(COLUMNS.sign, y, wantTexture(sign)).setScale(0.5);
      addNumber(COLUMNS.spent, y, spent === 0 ? '0' : `−${spent}`);
      addNumber(COLUMNS.income, y, `${income < 0 ? '−' : '+'}${Math.abs(income)}`);
      addNumber(COLUMNS.rent, y, reason === 'rentPaid' ? `−${rent}` : String(rent));
      addNumber(COLUMNS.coins, y, String(coins));
    });
  }

  // 一行故事：今晚的结局；没有结局的时候，写出明天还会回来的人，这个人站在柜台后面，看着账本
  addStoryLine({ week, lines }) {
    const { told } = lines.at(-1);
    const shown = told.find(({ beat }) => beat === 'end') ?? told[0];
    if (shown === undefined) return;
    const { person, ledger, nameKey } = storyById(shown.story);
    const key = shown.beat === 'end' ? ledger[week.stories[shown.story].turn] : 'storyReturn';
    fitWidth(addText(this, TUNING.view.width / 2, STORY_Y, t(key, { name: t(nameKey) }), 30).setOrigin(0.5), 30, WIDEST_LINE);
    if (key !== 'storyReturn') return;
    const { part } = NAMED_NEIGHBOURS[person];
    this.guest = addNeighbourFigure(this, GUEST.x, GUEST.y, { person, part }).setLight({ way: 'sealed', litCount: TUNING.light.blocks, mood: 'waiting' });
  }

  // 店里的工具；星期结束的时候是这场游玩里最好的一个星期与看见过的结局
  addFooter({ week, bestCoins, endings }, isLastPage, addLine) {
    if (!isLastPage) {
      week.tools.forEach((toolId, index) => this.add.image(1130 + index * 84, 240, toolTexture(toolId)));
      return;
    }
    const words = [
      ...(bestCoins === null ? [] : [t('bestWeek', { coins: bestCoins })]),
      t('endingsFound', { done: endings.length, all: ENDING_COUNT }),
    ];
    addLine(BEST_Y, words.join('   '), 32);
    const isRentRising = this.result.reason === 'rentPaid' && week.coins >= TUNING.higherRent.fromCoins;
    if (isRentRising) addLine(HIGHER_RENT_Y, t('rentHigher'), SIZES.smallestText, 'quiet');
  }

  // 街道的窗户与一夜结束时相同，它们、木头上的光与前沿的灯在动；玩家要求减少动态效果时，它们停着
  refreshGround() {
    const { servedWays, lostCount, reason } = this.result;
    const seconds = this.reducedMotion ? 0 : this.clock.seconds;
    const inks = nightWindows({ servedWays, lostCount, ending: reason });
    this.showGround({
      windowInks: this.reducedMotion ? inks : winkWindows(inks, seconds),
      poolGrowth: breathGrowth(seconds, POOL_BREATH_SECONDS),
      footlightPhase: footlightPhaseAt(seconds),
    });
  }

  // 圆点在停留时间里一个接一个亮起；玩家要求减少动态效果时，它们保持静止
  update(time, delta) {
    this.clock.advance(delta);
    this.refreshGround();
    this.guest?.setRest({ seconds: this.clock.seconds, gaze: 'left', isStill: this.reducedMotion });
    if (this.reducedMotion) return;
    const litCount = 1 + Math.floor(this.holdTimer.getProgress() * WAIT_DOT_COUNT);
    this.waitDots.forEach((dot, index) => dot.setTexture(index < litCount ? 'wait-dot-lit' : 'wait-dot'));
  }

  // 从这一刻起，新的一次按下打开下一夜，提示同时出现。停留时间里已经按住的键与手指不起作用。
  // 下一夜沿用这一夜的 mode 与玩家的输入方式
  acceptRestart() {
    for (const dot of this.waitDots) dot.setVisible(false);
    this.againText.setVisible(true);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, ...PULSE });
    }

    let starting = false;
    const nextRound = () => {
      if (starting) return;
      starting = true;
      const { mode, inputs } = this.result;
      this.registry.set('ledger', nextNight(TUNING, this.registry.get('ledger'), () => Phaser.Math.RND.frac()));
      happen(this, 'start', { data: { mode, inputs } });
    };
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    onTap(this, nextRound);
    this.input.gamepad.on('down', nextRound);
  }
}
