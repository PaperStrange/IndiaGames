import * as Phaser from 'phaser';
import { addGround, addText, fitWidth, SIZES } from '../art.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onTap } from '../controls.js';
import { DAYS } from '../days.js';
import { happen } from '../feel.js';
import { drawKeepsake, drawNewHouse } from '../figures.js';
import { t } from '../i18n.js';
import { isWeekOver, nextDay } from '../ledger.js';
import { prefersReducedMotion } from '../motion.js';
import { TUNING } from '../tuning.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;

// 账本的一页：左边七天各有一行，右边是新房子。COLUMNS 是每一列的 x
const COLUMNS = { day: 40, walls: 440, roofs: 544, bricks: 660, found: 782 };
const HEADER_Y = 146;
const FIRST_LINE_Y = 200;
const LINE_HEIGHT = 60;
const WIDEST_DAY = 350;
const FUTURE_ALPHA = 0.5;
const HOUSE = { x: 1040, y: 560, width: 230, height: 262 };
// 房子画满的时候至少是这么多砖，所以一个星期里它一层一层长高
const LEAST_FULL_HOUSE = 240;

// 结算画面是账本的一页。result 由 play scene 传入：账本最后一行的内容，再加上 mode 与 inputs。
// 整本账在 registry 里，形状见 ledger.js
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;
    this.reducedMotion = prefersReducedMotion();
    const ledger = this.registry.get('ledger');
    const isLastPage = isWeekOver(ledger);
    const isWholeWeek = isLastPage && result.reason === 'crewPaid';

    addGround(this, 'over');
    const titleKey = isWholeWeek ? 'weekDone' : result.reason;
    const title = addText(this, 520, 66, t(titleKey, { wage: TUNING.crewWage }), 54, result.reason === 'crewPaid' ? 'title' : 'loss').setOrigin(0.5);
    fitWidth(title, 54, 960);
    this.addPage(ledger, isLastPage);
    this.addHouse(ledger, isWholeWeek);

    // 停留时间里，继续的提示还没有出现，它的位置上是一排圆点
    this.againText = addText(this, width / 2, height - 40, t(isLastPage ? 'nextWeek' : 'nextDay'), 34, 'gain').setOrigin(0.5).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    if (__SESSION_BUILD__) addText(this, width - 16, height - 8, t('saveLog'), SIZES.smallestText, 'quiet').setOrigin(1, 1);

    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
    // 账本停留 resultHoldSeconds 之后，新的一次按下才继续
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  // 过去的每一天有它的墙、屋顶与砖；还没有到的每一天只有名称。
  // 每一天的纪念物在最后一列：找到的是黑色的图形，没有找到的只有轮廓
  addPage({ lines, keepsakes }, isLastPage) {
    const addCell = (x, y, content, role = 'quiet') => addText(this, x, y, content, SIZES.smallestText, role).setOrigin(0.5).setPadding(8, 2);
    addCell(COLUMNS.day + 50, HEADER_Y, t('ledgerDay'));
    addCell(COLUMNS.walls, HEADER_Y, t('ledgerWalls'));
    addCell(COLUMNS.roofs, HEADER_Y, t('ledgerRoofs'));
    addCell(COLUMNS.bricks, HEADER_Y, t('ledgerBricks'));
    addCell(COLUMNS.found, HEADER_Y, t('ledgerFound'));
    this.keepsakeFigures = DAYS.map(({ id, keepsake }, index) => {
      const y = FIRST_LINE_Y + index * LINE_HEIGHT;
      const line = lines[index];
      // 下一天的名称像可以点按的文字一样亮，玩家看得见明天是什么
      const isNext = index === lines.length && !isLastPage;
      const name = addText(this, COLUMNS.day, y, `${index + 1}  ${t(`day-${id}`)}`, SIZES.smallestText, line !== undefined ? 'main' : isNext ? 'gain' : 'quiet');
      fitWidth(name.setOrigin(0, 0.5).setPadding(10, 4), SIZES.smallestText, WIDEST_DAY);
      if (line !== undefined) {
        addCell(COLUMNS.walls, y, String(line.wallCount));
        addCell(COLUMNS.roofs, y, String(line.roofCount), line.roofCount > 0 ? 'loss' : 'quiet');
        addCell(COLUMNS.bricks, y, `${line.added < 0 ? '−' : '+'}${Math.abs(line.added)}`, 'gain');
      }
      const figure = this.add.graphics({ x: COLUMNS.found, y });
      drawKeepsake(figure, { id: keepsake, x: 0, y: 0, scale: 0.8, isFound: keepsakes.includes(keepsake) });
      return figure;
    });
  }

  addHouse({ lines, bricks, bestHouse }, isWholeWeek) {
    this.newHouse = this.add.graphics({ x: HOUSE.x, y: HOUSE.y });
    const layers = [TUNING.startBricks, ...lines.map((line) => line.bricks)];
    drawNewHouse(this.newHouse, { layers, full: Math.max(LEAST_FULL_HOUSE, bestHouse ?? 0, ...layers), width: HOUSE.width, height: HOUSE.height, hasRoof: isWholeWeek });
    fitWidth(addText(this, HOUSE.x, HOUSE.y + 34, t('newHouse', { bricks }), 32).setOrigin(0.5), 32, 420);
    if (bestHouse !== null) addText(this, HOUSE.x, 184, t('bestHouse', { bricks: bestHouse }), SIZES.smallestText, 'gain').setOrigin(0.5);
  }

  // 圆点在停留时间里一个接一个亮起；玩家要求减少动态效果时，它们保持静止
  update() {
    if (this.reducedMotion) return;
    const litCount = 1 + Math.floor(this.holdTimer.getProgress() * WAIT_DOT_COUNT);
    this.waitDots.forEach((dot, index) => dot.setTexture(index < litCount ? 'wait-dot-lit' : 'wait-dot'));
  }

  // 从这一刻起，新的一次按下打开下一天，提示同时出现。停留时间里已经按住的键与手指不起作用。
  // 下一天沿用这一天的 mode 与玩家的输入方式
  acceptRestart() {
    for (const dot of this.waitDots) dot.setVisible(false);
    this.againText.setVisible(true);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }

    let starting = false;
    const nextRound = () => {
      if (starting) return;
      starting = true;
      const { mode, inputs } = this.result;
      this.registry.set('ledger', nextDay(TUNING, this.registry.get('ledger')));
      happen(this, 'start', { data: { mode, inputs } });
    };
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    onTap(this, nextRound);
    this.input.gamepad.on('down', nextRound);
  }
}
