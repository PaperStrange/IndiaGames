// 这个游戏平时的 look：深色背景上的简单图形。写法的说明在 src/look.js。
import { CAR_FIGURE, createCar } from './car.js';

const nothing = () => {};

export const plain = {
  id: 'plain',

  inks: {
    night: '#0d0f14',
    slate: '#262b3a',
    grey: '#9aa0b4',
    cream: '#f4f1de',
    yellow: '#ffd166',
    paleYellow: '#fff3b0',
    sea: '#10283f',
    sand: '#3d3a33',
    shore: '#8d8468',
    red: '#ff6b6b',
    blue: '#6cb4ff',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    edge: 'night',
    island: 'sand',
    shore: 'shore',
    playerOne: 'red',
    playerTwo: 'blue',
    duck: 'yellow',
    sign: 'cream',
    spark: 'paleYellow',
    control: 'cream',
    flash: 'cream',
  },

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    gain: { ink: 'yellow', plate: 'night' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: CAR_FIGURE,

  players: [createCar(0, { paint: 'red', dark: 'night', lamp: 'cream' }), createCar(1, { paint: 'blue', dark: 'night', lamp: 'cream' })],

  // 标题与结算画面的背景只有 ground 的颜色；一局进行的时候岛的四周是水；暂停画面盖住正在进行的一局
  grounds: {
    title: nothing,
    play(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.sea);
      return nothing;
    },
    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.6);
    },
    over: nothing,
  },
};
