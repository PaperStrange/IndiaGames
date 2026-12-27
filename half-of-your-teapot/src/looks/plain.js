// 深色背景上的两个茶壶，没有布景。写法的说明在 src/look.js，茶壶的图形在 pot.js。
import { createPot, POT_FIGURE } from './pot.js';

const nothing = () => {};

const roles = {
  ground: 'night',
  edge: 'night',
  honey: 'yellow',
  pieceOne: 'coral',
  pieceTwo: 'blue',
  seam: 'yellow',
  hollow: 'night',
  rattle: 'white',
  glow: 'yellow',
  spark: 'paleYellow',
  control: 'cream',
};

export const plain = {
  id: 'plain',

  inks: {
    night: '#0d0f14',
    slate: '#262b3a',
    grey: '#9aa0b4',
    cream: '#f4f1de',
    white: '#ffffff',
    yellow: '#ffd166',
    paleYellow: '#fff3b0',
    coral: '#f25f5c',
    blue: '#6fb7ff',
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

  figure: POT_FIGURE,

  players: [createPot(0, roles), createPot(1, roles)],

  // 背景只有 ground 的颜色；暂停画面盖住正在进行的一局
  grounds: {
    title: nothing,
    play: () => nothing,
    pause(scene, inks) {
      const { width, height } = scene.scale;
      // 文字没有底板，蜜滴与茶壶可以正好在它们的下面。这个浓度下，白色的图形上面的 grey 文字对比度也在 4.5 以上
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.8);
    },
    over: nothing,
  },
};
