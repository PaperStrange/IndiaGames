// Plain：深色背景上的几何图形。写法的说明在 src/look.js，两个玩家的外形在 figures.js。
import { drawFigure, FIGURE_SIZE } from './figures.js';

const nothing = () => {};

// normal 平时；cooling 是动作键还没有作用的时候，里面是背景的颜色，只留下描边；swing 是尾巴摆动的时候，身体变亮
const createPlayer = (index, ink, paleInk) => ({
  normal: (context, inks) => drawFigure(context, inks, index, { rings: [['night', 10], [ink, 4]], body: ink, eye: 'night' }),
  cooling: (context, inks) => drawFigure(context, inks, index, { rings: [['night', 10], [ink, 5]], body: 'night', eye: ink }),
  swing: (context, inks) => drawFigure(context, inks, index, { rings: [['night', 10], [ink, 5]], body: paleInk, eye: 'night' }),
});

export const plain = {
  id: 'plain',

  inks: {
    night: '#0d0f14',
    slate: '#262b3a',
    grey: '#9aa0b4',
    cream: '#f4f1de',
    yellow: '#ffd166',
    paleYellow: '#fff3b0',
    green: '#8ac926',
    paleGreen: '#e3f9b8',
    violet: '#a78bdb',
    orange: '#f4a259',
    red: '#ef476f',
    white: '#ffffff',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    edge: 'night',
    lightEdge: 'night',
    shadow: 'violet',
    warn: 'white',
    rock: 'orange',
    crater: 'grey',
    shell: 'cream',
    swing: 'cream',
    lead: 'yellow',
    spark: 'paleYellow',
    control: 'cream',
    flash: 'cream',
  },

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'grey' },
    gain: { ink: 'yellow', plate: 'night' },
    loss: { ink: 'red', plate: 'night' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
  },

  figure: { width: FIGURE_SIZE, height: FIGURE_SIZE, centre: { x: FIGURE_SIZE / 2, y: FIGURE_SIZE / 2 } },

  players: [createPlayer(0, 'yellow', 'paleYellow'), createPlayer(1, 'green', 'paleGreen')],

  // 背景只有 ground 的颜色；暂停画面盖住正在进行的一局
  grounds: {
    title: nothing,
    play: () => nothing,
    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.88);
    },
    over: nothing,
  },
};
