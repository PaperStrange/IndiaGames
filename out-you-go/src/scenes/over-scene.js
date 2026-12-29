import * as Phaser from 'phaser';
import { addBorder, addGameName, addGround, addPlayerMark, addRoomPicture, addSeams, addText, HAS_ROOM_PICTURE, SIZES } from '../art.js';
import { drawThreads } from './play-scene.js';
import { MODE_GOAL_KEYS, MODE_LABEL_KEYS, PLAYER_NAME_KEYS } from '../modes.js';
import { addMuteControl, addVolumeKeys, onKeyPress, onTap, VOLUME_AREA } from '../controls.js';
import { happen } from '../feel.js';
import { t } from '../i18n.js';
import { prefersReducedMotion } from '../motion.js';
import { tenthsOf } from '../rules.js';
import { TUNING } from '../tuning.js';

const WAIT_DOT_COUNT = 3;
const WAIT_DOT_SPACING = 44;
// 每一行的纵坐标（world 像素）与大字的字号，mode 与 holes 是 { x, y }。
// room 的版式在两个玩家的行之间留出缩小一半的屋子，mode 与洞数写在屋子两边
const PLAIN_ROWS = {
  name: 43,
  reason: 137,
  reasonSize: 72,
  mode: { x: 640, y: 216 },
  players: [277, 342],
  holes: { x: 640, y: 400 },
  verdict: 461,
  verdictSize: 44,
  goal: 547,
  again: 634,
};
const ROOM_ROWS = {
  name: 43,
  reason: 126,
  reasonSize: 64,
  mode: { x: 280, y: 322 },
  players: [206, 474],
  room: 322,
  holes: { x: 1000, y: 322 },
  verdict: 532,
  verdictSize: 40,
  goal: 604,
  again: 672,
};
const ROWS = HAS_ROOM_PICTURE ? ROOM_ROWS : PLAIN_ROWS;
const WINNER_ROLES = ['gainOne', 'gainTwo'];

// 结算画面，最上面是游戏的名称。result 由 play scene 传入，形状见 rules.js 的 roundResult，再加上每个玩家的输入方式 inputs
// 与墙上的洞 holes：{ reason, mode, players: [{ warmSeconds, throws }], newHoles, leader, inputs, holes: [{ x, y, texture }] }
export class OverScene extends Phaser.Scene {
  constructor() {
    super('over');
  }

  create(result) {
    const { width, height } = TUNING.view;
    this.result = result;

    addGround(this, 'over');
    if (HAS_ROOM_PICTURE) {
      const { room, ties } = addRoomPicture(this, width / 2, ROWS.room, result);
      const thread = this.make.graphics({}, false);
      drawThreads(thread, ties, true);
      room.add(thread);
    }
    const addLine = (y, content, size, role) => addText(this, width / 2, y, content, size, role).setOrigin(0.5).setAlign('center');
    const name = addGameName(this, width / 2, ROWS.name, 40);
    addLine(ROWS.reason, t(result.reason), ROWS.reasonSize, 'title');
    addLine(ROWS.mode.y, t(MODE_LABEL_KEYS[result.mode]), SIZES.smallestText, 'quiet').setX(ROWS.mode.x);
    // 每个玩家一行成绩，玩家的标记在这一行的左边
    const playerTexts = result.players.map(({ warmSeconds, throws }, index) => {
      const lineText = addLine(ROWS.players[index], t('resultPlayer', { name: t(PLAYER_NAME_KEYS[index]), seconds: tenthsOf(warmSeconds), throws }), 34);
      lineText.setX(width / 2 + 24);
      addPlayerMark(this, lineText.getLeftCenter().x - 28, lineText.y, index);
      return [lineText, index];
    });
    // 洞属于两个人，所以是一个数字
    addLine(ROWS.holes.y, t('resultHoles', { count: result.newHoles }), SIZES.smallestText, 'quiet').setX(ROWS.holes.x);
    const verdict = result.leader === null ? t('resultTie') : t('resultLeader', { name: t(PLAYER_NAME_KEYS[result.leader]) });
    // 有屋子的版式里判定的底板是赢家的颜色，平局用正文的样子
    const roomRole = result.leader === null ? 'main' : WINNER_ROLES[result.leader];
    const verdictText = addLine(ROWS.verdict, verdict, ROWS.verdictSize, HAS_ROOM_PICTURE ? roomRole : 'gain');
    if (result.leader !== null) playerTexts.push([verdictText, result.leader]);
    // 成绩的下面写着怎样才算赢，平局的时候也是这样
    addLine(ROWS.goal, t(MODE_GOAL_KEYS[result.mode]), SIZES.smallestText);
    // 停留时间里，开始下一局的提示还没有出现，它的位置上是一排圆点
    this.againText = addLine(ROWS.again, t('again'), 32).setVisible(false);
    this.waitDots = Array.from({ length: WAIT_DOT_COUNT }, (unused, index) =>
      this.add.image(width / 2 + (index - (WAIT_DOT_COUNT - 1) / 2) * WAIT_DOT_SPACING, this.againText.y, 'wait-dot'),
    );
    this.reducedMotion = prefersReducedMotion();

    this.muteControl = addMuteControl(this);
    addBorder(this, [VOLUME_AREA]);
    addVolumeKeys(this);
    addSeams(this, { name, players: playerTexts });
    // 结算画面停留 resultHoldSeconds 之后，新的一次按下才开始下一局
    this.holdTimer = this.time.delayedCall(TUNING.input.resultHoldSeconds * 1000, () => this.acceptRestart());
  }

  // 圆点在停留时间里一个接一个亮起；玩家要求减少动态效果时，它们保持静止
  update() {
    if (this.reducedMotion) return;
    const litCount = 1 + Math.floor(this.holdTimer.getProgress() * WAIT_DOT_COUNT);
    this.waitDots.forEach((dot, index) => dot.setTexture(index < litCount ? 'wait-dot-lit' : 'wait-dot'));
  }

  // 从这一刻起，新的一次按下开始下一局，提示同时出现。停留时间里已经按住的键与手指不起作用。
  // 下一局沿用这一局的 mode 与每个玩家的输入方式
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
      happen(this, 'start', { data: { mode, inputs } });
    };
    onKeyPress(this, 'SPACE', nextRound);
    onKeyPress(this, 'ENTER', nextRound);
    onTap(this, nextRound);
    this.input.gamepad.on('down', nextRound);
  }
}
