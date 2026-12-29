// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'cut', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 一个邻居走到柜台前面
  arrive: { sound: 'arrive', effects: { comeIn: { milliseconds: 180 } } },
  // clean cut：刀在光经过的时候落下
  cut: { sound: 'cut', effects: { chop: { milliseconds: 60 }, burst: { count: 14 } } },
  // dull cut：刀在别的时候落下，然后卡住
  dull: { sound: 'dull', effects: { chop: { milliseconds: 60 } } },
  // 现在按刀没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 邻居得到果子，付钱离开，身上的光重新亮满
  sale: { sound: 'sale', effects: { leaveLit: { milliseconds: 420 }, words: { role: 'gain' } } },
  // 一个邻居身上的光熄灭，这个人离开
  lightOut: { sound: 'lightOut', effects: { leaveDark: { milliseconds: 900 }, words: { role: 'loss' }, shake: { milliseconds: 160, strength: 0.005 } } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
