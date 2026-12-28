import * as Phaser from 'phaser';
import { addGameName, addGround, addPlayerMark, addText, SIZES } from '../art.js';
import { MODE_GOAL_KEYS, MODE_LABEL_KEYS } from '../modes.js';
import { addMuteControl, addTitleControl, addVolumeKeys, listenToPads, LOWEST_ROW_BOTTOM, onKeyPress, onTap } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { bySize } from '../text-size.js';
import { TUNING } from '../tuning.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;
// 玩家的标记与他的成绩之间的距离，是标记高度的倍数
const MARK_GAP = 0.78;

// 两种版面（见 src/text-size.js），外层是文字的尺寸，里层是一局的玩家人数。
// 每一行文字的 y 是它的中心占画面高度的比例，size 是字号（world 像素）；值是 null 的一行没有。
// players 是每个玩家的成绩：places[index] 是玩家 index 的成绩的中心，x 与 y 是画面宽度与高度的比例；
// isShort 为 true 时只写得分，两个玩家的标记说明它属于谁。goal 写着怎样才算赢，again 是开始下一局的提示。
// large 没有这个提示，因为只有 T 键离开它的结算画面；它的名称与标题画面上一样大，观众写下名称的时候看着这个画面
const LAYOUTS = {
  usual: {
    1: {
      name: { y: 0.065, size: 40 },
      reason: { y: 0.3, size: 76 },
      mode: { y: 0.42, size: SIZES.smallestText.usual },
      players: { places: [{ x: 0.5, y: 0.5 }], size: 34, isShort: false },
      goal: { y: 0.59, size: SIZES.smallestText.usual },
      again: { y: 0.7, size: 32 },
    },
    2: {
      name: { y: 0.06, size: 40 },
      reason: { y: 0.19, size: 76 },
      mode: { y: 0.31, size: SIZES.smallestText.usual },
      players: { places: [{ x: 0.52, y: 0.415 }, { x: 0.52, y: 0.505 }], size: 30, isShort: false },
      total: { y: 0.6, size: 30 },
      verdict: { y: 0.69, size: 36 },
      goal: { y: 0.77, size: SIZES.smallestText.usual },
      again: { y: 0.86, size: 32 },
    },
  },
  large: {
    1: {
      name: { y: 0.16, size: 150 },
      reason: { y: 0.39, size: 72 },
      mode: null,
      players: { places: [{ x: 0.5, y: 0.61 }], size: 120, isShort: true },
      goal: { y: 0.79, size: 56 },
      again: null,
    },
    2: {
      name: { y: 0.15, size: 150 },
      reason: { y: 0.37, size: 56 },
      mode: null,
      players: { places: [{ x: 0.32, y: 0.54 }, { x: 0.72, y: 0.54 }], size: 88, isShort: true },
      total: null,
      verdict: { y: 0.725, size: 88 },
      goal: { y: 0.875, size: 56 },
      again: null,
    },
  },
};

// 结算画面，最上面是游戏的名称。result 由 play scene 传入，形状见 rules.js 的 roundResult，再加上每个玩家的输入方式 inputs：
// { reason, mode, players: [{ score, collected, smashed }], total, leader, inputs }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;
    const solo = result.players.length === 1;
    const { name, reason, mode, players, total, verdict, goal, again } = bySize(LAYOUTS)[result.players.length];

    addGround(this, 'over');
    const addLine = ({ x = 0.5, y }, content, size, role) => addText(this, width * x, height * y, content, size, role).setOrigin(0.5);
    addGameName(this, width / 2, height * name.y, name.size);
    addLine(reason, t(result.reason), reason.size, result.reason === 'caught' ? 'loss' : 'title');
    if (mode !== null) addLine(mode, t(MODE_LABEL_KEYS[result.mode]), mode.size, 'quiet');

    result.players.forEach((player, index) => {
      const place = players.places[index];
      if (solo) {
        addLine(place, players.isShort ? t('score', player) : t('result', player), players.size);
        return;
      }
      // 每个玩家的标记在他的成绩的左边
      const words = players.isShort ? String(player.score) : t('resultPlayer', { number: index + 1, ...player });
      const text = addLine(place, words, players.size);
      const markHeight = Math.max(SIZES.playerMark, players.size);
      addPlayerMark(this, text.getLeftCenter().x - markHeight * MARK_GAP, text.y, index, markHeight);
    });
    if (!solo) {
      if (total !== null) addLine(total, t('resultTotal', { total: result.total }), total.size);
      addLine(verdict, result.leader === null ? t('resultTie') : t('resultLeader', { number: result.leader + 1 }), verdict.size, 'gain');
    }
    // 成绩的下面写着怎样才算赢，平局的时候也是这样
    addLine(goal, t(MODE_GOAL_KEYS[result.mode]), goal.size);
    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点
    this.againText = again === null ? null : addLine(again, t('again'), again.size).setVisible(false);
    this.waitDots = Array.from({ length: again === null ? 0 : WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    this.reducedMotion = prefersReducedMotion();

    this.muteControl = addMuteControl(this);
    addVolumeKeys(this);
    // 结算画面停留 resultHoldSeconds 之后才接受按键
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptPresses());
  }

  // 圆点在停留时间里一个接一个亮起；玩家要求减少动态效果时，它们保持静止
  update() {
    if (this.reducedMotion) return;
    const litCount = 1 + Math.floor(this.holdTimer.getProgress() * WAIT_DOT_COUNT);
    this.waitDots.forEach((dot, index) => dot.setTexture(index < litCount ? 'wait-dot-lit' : 'wait-dot'));
  }

  // 从这一刻起，T 键回到标题画面；有开始下一局的提示时，新的一次按下开始下一局。停留时间里已经按住的键与手指不起作用。
  // 下一局沿用这一局的 mode 与每个玩家的输入方式；标题画面收到的 data 是 {}，它从默认的 mode 开始
  acceptPresses() {
    let leaving = false;
    const leaveOnce = (eventId, data) => {
      if (leaving) return;
      leaving = true;
      happen(this, eventId, { data });
    };
    const { mode, inputs } = this.result;
    const nextRound = () => leaveOnce('start', { mode, inputs });
    const toTitle = () => leaveOnce('leave', {});
    this.titleControl = addTitleControl(this, LOWEST_ROW_BOTTOM, toTitle);
    listenToPads(this, { again: nextRound, leave: toTitle });
    if (this.againText === null) return;

    for (const dot of this.waitDots) dot.setVisible(false);
    this.againText.setVisible(true);
    // 与标题画面的开始提示相同：玩家要求减少动态效果时，这行文字保持静止
    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.againText, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    }
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    onTap(this, nextRound);
  }
}
