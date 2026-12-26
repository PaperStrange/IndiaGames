import { HAT_LOOKS, HEAD_STAGE_COUNT, headTexture, PLAYER_FIGURE } from './art.js';
import { canBreathe, isFull, purpleShare } from './rules.js';
import { TUNING } from './tuning.js';

// 一个玩家在场地上的图形，由几个 image 组成：身体、身体上的 germ、头、鼻子、帽子与保护的圆环。
// 它只读取一局的状态，每一帧用 show 换成这一刻的样子。标题画面与 play scene 使用同一个图形。

// 两个图形的 depth 从 2 到 4：在喷嚏的云（art.js 的 CLOUD_DEPTH）上面，HUD 的下面
const FIGURE_DEPTH = 2;

// 各部分离规则里的中心有多远，单位是 world 像素。HEAD_RADIUS 是头平时的半径，头变大的时候脖子留在原处
const BODY_Y = 20;
const NECK_Y = 4;
const HEAD_RADIUS = 24;
// 头的大小：开始吸气时与吸满时相对于平时的倍数
const BREATH_START_SCALE = 1.05;
const FULL_SCALE = 1.75;
// 帽子戴得比头顶低一点
const HAT_OVERLAP = 6;
// germ 在身体上从中心向外排列，第 n 个离中心 GERM_SPACING × √n
// 第 16 个起露出身体的边缘
const GERM_SPACING = 6.2;
const GERM_TURN = 2.4;
const LYING_ANGLE = Math.PI / 2;
// 保护的圆环每秒明暗 SHIELD_BLINKS 次
const SHIELD_BLINKS = 2.5;
const SHIELD_DIM_ALPHA = 0.55;

const headScale = ({ breathSeconds }) => {
  if (breathSeconds === null) return 1;
  const share = Math.min(1, breathSeconds / TUNING.breath.fullSeconds);
  return BREATH_START_SCALE + (FULL_SCALE - BREATH_START_SCALE) * share;
};

// 脸开始变紫之后分成相等的几步，第一步在开始变紫的那一刻。加上的小数是浮点计算的误差
const headStage = (breathSeconds) => {
  const share = purpleShare(breathSeconds, TUNING);
  const stepCount = HEAD_STAGE_COUNT - 1;
  return share === 0 ? 0 : Math.min(stepCount, Math.floor(share * stepCount + 1e-6) + 1);
};

// 第 position 个 germ 离身体中心的偏移
const germOffset = (position) => {
  const distance = GERM_SPACING * Math.sqrt(position + 0.5);
  return { x: Math.cos(position * GERM_TURN) * distance, y: BODY_Y + Math.sin(position * GERM_TURN) * distance };
};

// 结算画面上静止的图形：粉色的脸、平时的帽子与 germs 个 germ，大小是一局里的 RESULT_SCALE 倍。
// 玩家 1 朝右，玩家 2 朝左。pose 是 'winner'、'loser' 或 'draw'，只有 'loser' 躺下，头朝画面的外侧
const RESULT_SCALE = 1.6;
export function addResultFigure(scene, index, { x, y, germs, pose }) {
  const facing = index === 0 ? 0 : Math.PI;
  const headY = NECK_Y - HEAD_RADIUS;
  const noseDistance = HEAD_RADIUS - 6;
  const { width, height, centre } = PLAYER_FIGURE;
  const parts = [
    scene.add.image(0, BODY_Y, 'body'),
    ...Array.from({ length: germs }, (unused, position) => {
      const offset = germOffset(position);
      return scene.add.image(offset.x, offset.y, 'germ');
    }),
    scene.add.image(0, headY, headTexture(0)),
    scene.add.image(Math.cos(facing) * noseDistance, headY, 'nose').setOrigin(0, 0.5).setRotation(facing),
    scene.add.image(0, headY - HEAD_RADIUS + HAT_OVERLAP, HAT_LOOKS[index].normal).setOrigin(centre.x / width, centre.y / height),
  ];
  const lyingAngle = index === 0 ? -LYING_ANGLE : LYING_ANGLE;
  return scene.add
    .container(x, y, parts)
    .setScale(RESULT_SCALE)
    .setRotation(pose === 'loser' ? lyingAngle : 0);
}

export function createFigure(scene, index) {
  // 一个图形的各部分按 order 从下到上排列，玩家 2 的整个图形画在玩家 1 的上面
  const addPart = (texture, order) => scene.add.image(0, 0, texture).setDepth(FIGURE_DEPTH + index + order / 10);
  const body = addPart('body', 0);
  const germs = [];
  const head = addPart(headTexture(0), 2);
  const nose = addPart('nose', 3).setOrigin(0, 0.5);
  const { width, height, centre } = PLAYER_FIGURE;
  const hat = addPart(HAT_LOOKS[index].normal, 4).setOrigin(centre.x / width, centre.y / height);
  const shield = addPart('shield', 5).setVisible(false);
  // 动作键还没有作用时按下它，这个标记显示片刻
  const mark = addPart('refused', 6).setVisible(false);
  // jolt 这个 effect 改变 joltScale，见 src/feel.js
  const headMotion = { joltScale: 1 };

  const setTexture = (image, texture) => {
    if (image.texture.key !== texture) image.setTexture(texture);
  };

  // germ 的数量改变时，增加或者拿走 image
  const showGerms = (count) => {
    while (germs.length < count) germs.push(addPart('germ', 1));
    while (germs.length > count) germs.pop().destroy();
  };

  const show = (round, reducedMotion) => {
    const player = round.players[index];
    const { x, y, facing, breathSeconds, tumbleSecondsLeft, safeSecondsLeft } = player;
    const isTumbling = tumbleSecondsLeft > 0;
    const tumbleShare = 1 - tumbleSecondsLeft / TUNING.hit.tumbleSeconds;
    const turn = isTumbling ? (reducedMotion ? LYING_ANGLE : tumbleShare * Math.PI * 2) : 0;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    // 把一个部分放到离中心 (offsetX, offsetY) 的地方，整个图形绕着中心转过 turn
    const place = (image, offsetX, offsetY, rotation = turn) =>
      image.setPosition(x + offsetX * cos - offsetY * sin, y + offsetX * sin + offsetY * cos).setRotation(rotation);

    const full = isFull(player, TUNING);
    const scale = headScale(player) * headMotion.joltScale;
    const headY = NECK_Y - HEAD_RADIUS * scale;
    setTexture(head, full ? 'head-full' : headTexture(headStage(breathSeconds)));
    place(head, 0, headY).setScale(scale);
    // 鼻子指向喷嚏的方向；翻倒的时候方向也不改变
    const noseDistance = HEAD_RADIUS * scale - 6;
    const headX = x - headY * sin;
    nose.setPosition(headX + Math.cos(facing) * noseDistance, y + headY * cos + Math.sin(facing) * noseDistance).setRotation(facing);

    const hats = HAT_LOOKS[index];
    const isKeyIdle = breathSeconds === null && !canBreathe(round, index);
    setTexture(hat, full ? hats.full : isKeyIdle ? hats.cooling : hats.normal);
    place(hat, 0, headY - HEAD_RADIUS * scale + HAT_OVERLAP);

    place(body, 0, BODY_Y);
    showGerms(player.germs);
    germs.forEach((germ, position) => {
      const offset = germOffset(position);
      place(germ, offset.x, offset.y);
    });

    const isBright = reducedMotion || Math.floor(safeSecondsLeft * SHIELD_BLINKS * 2) % 2 === 0;
    shield.setPosition(x, y).setVisible(safeSecondsLeft > 0).setAlpha(isBright ? 1 : SHIELD_DIM_ALPHA);
    mark.setPosition(x, y);
  };

  // parts() 返回除了帽子与标记以外的图形。全部 germ 的样子相同，所以只列出一个
  return { hat, mark, headMotion, show, parts: () => [body, head, nose, shield, ...germs.slice(0, 1)] };
}
