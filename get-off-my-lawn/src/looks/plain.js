// 深色背景上的一块红蓝两色的草坪，没有布景。写法的说明在 src/look.js，园丁的图形在 gardener.js，草坪的格子在 lawn-cells.js。
import { createGardener, GARDENER_FIGURE } from './gardener.js';
import { createCellPainter, drawLeafOrFlower } from './lawn-cells.js';

const nothing = () => {};

const roles = {
  ground: 'night',
  figure: 'cream',
  playerOne: 'coral',
  playerTwo: 'sky',
  lawnOne: 'red',
  lawnTwo: 'blue',
  bladeOne: 'rose',
  bladeTwo: 'azure',
  hole: 'night',
  spark: 'paleYellow',
  control: 'cream',
};

export const plain = {
  id: 'plain',

  // red 与 blue 是草坪，它们对 cream 与 night 的对比度都在 3 以上
  inks: {
    night: '#0d0f14',
    slate: '#262b3a',
    grey: '#9aa0b4',
    cream: '#f4f1de',
    yellow: '#ffd166',
    paleYellow: '#fff3b0',
    red: '#bb3540',
    rose: '#d4606a',
    coral: '#ff8f86',
    blue: '#2d6ec4',
    azure: '#5590dc',
    sky: '#8cc8ff',
    black: '#000000',
  },

  roles,

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    gain: { ink: 'yellow', plate: 'night' },
    loss: { ink: 'coral', plate: 'night' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: GARDENER_FIGURE,

  players: [createGardener(0, roles), createGardener(1, roles)],

  drawCell: createCellPainter(roles, drawLeafOrFlower),

  // 背景只有 ground 的颜色；暂停画面盖住正在进行的一局
  grounds: {
    title: nothing,
    play: () => nothing,
    pause(scene, inks) {
      const { width, height } = scene.scale;
      // 文字没有底板，园丁可以正好在它们的下面。这个浓度下，cream 的图形上面的 grey 文字对比度也在 4.5 以上
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.8);
    },
    over: nothing,
  },
};
