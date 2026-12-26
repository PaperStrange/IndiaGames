import { addLine, BUMP_TEXTURES, PLAYER_FIGURE, PLAYER_LOOKS } from './art.js';
import { canAct, isOwnBumpOut } from './rules.js';
import { TUNING } from './tuning.js';

// 绳子上的画面：绳子、两只猫、它们的标记与全部 bump。标题画面与一局使用同一个 stage。
const SIGN_GAP = 34;
// 猫的图形比绳子高出这么多 world 像素，所以它看起来站在绳子上
const FOOT_GAP = 3;

// 在空中的高度，从 0 到 1 再回到 0，是一条抛物线
function hopShare({ place, airSecondsLeft }) {
  if (place !== 'air') return 0;
  const share = airSecondsLeft / TUNING.hop.seconds;
  return 4 * share * (1 - share);
}

const xOf = (position) => TUNING.stage.lineLeft + position;

// lineY 是绳子的高度。返回：
//   figures[index]  玩家 index 的 { sprite, mark, busySign, shield, canAct }，都是 Phaser 的 image：
//                   mark 在按键没有作用时显示片刻；busySign 表示自己的 bump 还在绳子上；shield 表示保护。
//                   canAct 表示动作键现在有作用，没有作用时 sprite 只留下描边
//   pegs            两个夹子
//   bumpImages[index]  玩家 index 送出的 bump，不在绳子上的时候看不见
//   show(round)     换成 round 这一刻的样子，round 的形状见 src/rules.js
export function createStage(scene, lineY) {
  const pegs = addLine(scene, lineY);
  // 每个玩家最多有一个 bump 在绳子上，bumpImages[index] 属于玩家 index。它们在猫之前创建，所以画在猫的下面
  const bumpImages = BUMP_TEXTURES.map((texture) => scene.add.image(0, 0, texture).setOrigin(0.5, 1).setVisible(false));
  const figures = PLAYER_LOOKS.map((looks) => {
    const shield = scene.add.image(0, 0, 'shield').setVisible(false);
    const sprite = scene.add.image(0, 0, looks.normal);
    const busySign = scene.add.image(0, 0, 'bump-out').setVisible(false);
    const mark = scene.add.image(0, 0, 'refused').setVisible(false);
    return { sprite, mark, busySign, shield, canAct: false };
  });
  const halfHeight = PLAYER_FIGURE.height / 2;

  const showFigure = (round, index) => {
    const player = round.players[index];
    const figure = figures[index];
    const isHanging = player.place === 'hang';
    // 站着的猫在绳子的上面，挂着的猫倒过来在绳子的下面
    const side = isHanging ? 1 : -1;
    const x = xOf(player.position);
    const y = lineY + side * (halfHeight + FOOT_GAP) - hopShare(player) * TUNING.stage.hopHeight;
    figure.canAct = canAct(round, index, TUNING);
    const looks = PLAYER_LOOKS[index];
    const texture = player.place === 'air' ? looks.hop : figure.canAct ? looks.normal : looks.cooling;
    figure.sprite.setPosition(x, y).setFlipY(isHanging).setTexture(texture);
    figure.mark.setPosition(x, y);
    figure.shield.setPosition(x, y).setVisible(player.safeSecondsLeft > 0);
    figure.busySign.setPosition(x, y + side * (halfHeight + SIGN_GAP)).setVisible(isOwnBumpOut(round, index));
  };

  const showBump = (image, bump) => {
    image.setVisible(bump !== undefined);
    if (bump !== undefined) image.setPosition(xOf(bump.position), lineY + FOOT_GAP).setFlipX(bump.direction === -1);
  };

  return {
    figures,
    pegs,
    bumpImages,
    show(round) {
      figures.forEach((figure, index) => showFigure(round, index));
      bumpImages.forEach((image, index) => showBump(image, round.bumps.find(({ owner }) => owner === index)));
    },
  };
}
