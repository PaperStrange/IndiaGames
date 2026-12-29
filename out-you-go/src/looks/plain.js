// 朴素的 look：夜里的雪地与一块暖色的地板。写法的说明在 src/look.js。
// 两个玩家的轮廓不同（高而瘦、矮而宽），识别角色不依赖颜色。颜色是他们的名字：玩家 1 绿色，玩家 2 黄色。
import { createPeople, PERSON_FIGURE } from './people.js';

const nothing = () => {};

export const plain = {
  id: 'plain',

  inks: {
    night: '#0f1626',
    slate: '#262b3a',
    brown: '#43291a',
    grey: '#9aa0b4',
    paleGrey: '#c6cbdb',
    snow: '#dfe9f5',
    cream: '#f4f1de',
    yellow: '#ffd166',
    green: '#8ac926',
    blue: '#7bdff2',
    orange: '#ff9f43',
    red: '#ef3340',
    paleRed: '#ff8a80',
    black: '#000000',
  },

  roles: {
    ground: 'night',
    edge: 'night',
    floor: 'brown',
    wall: 'grey',
    light: 'yellow',
    fire: 'orange',
    fireHeart: 'cream',
    face: 'cream',
    faceHot: 'red',
    faceInk: 'black',
    chip: 'snow',
    control: 'cream',
  },

  texts: {
    title: { ink: 'yellow' },
    main: { ink: 'cream' },
    quiet: { ink: 'paleGrey' },
    gain: { ink: 'yellow', plate: 'night' },
    loss: { ink: 'paleRed', plate: 'night' },
    chosen: { ink: 'night', plate: 'yellow' },
    other: { ink: 'cream', plate: 'slate' },
    gainOne: { ink: 'green', plate: 'night' },
    gainTwo: { ink: 'yellow', plate: 'night' },
  },

  fontFamily: "system-ui, 'Hiragino Sans', 'Noto Sans JP', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif",

  figure: PERSON_FIGURE,

  players: createPeople([
    { skin: 'green', pants: 'cream', snow: 'snow', outline: 'black' },
    { skin: 'yellow', pants: 'cream', snow: 'snow', outline: 'black' },
  ]),

  // 背景只有 ground 的颜色；暂停画面盖住正在进行的一局
  grounds: {
    title: nothing,
    play: () => nothing,
    pause(scene, inks) {
      const { width, height } = scene.scale;
      scene.add.rectangle(width / 2, height / 2, width, height, inks.black, 0.6);
    },
    over: nothing,
  },
};
