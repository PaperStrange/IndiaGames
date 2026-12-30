// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'chip', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一天开始，从标题画面或者从账本
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 凿一下：一块砖松动，墙向那一侧去
  chip: { sound: 'chip', effects: { burst: { count: 10 }, pop: { milliseconds: 160 } } },
  // 现在凿或者打没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 锤子正在落下
  swing: { sound: 'swing', effects: { pop: { milliseconds: 200 } } },
  // 墙落在自己的脚下；八块都凿松的时候是 fullEight
  down: { sound: 'collapse', effects: { burst: { count: 26 }, words: { role: 'gain', size: 64 }, shake: { milliseconds: 180, strength: 0.006 } } },
  fullEight: { sound: 'fullEight', effects: { burst: { count: 60 }, words: { role: 'gain', size: 64 }, shake: { milliseconds: 260, strength: 0.01 } } },
  // 墙倒向屋顶，然后砸坏它
  tip: { sound: 'tip', effects: { notice: { milliseconds: 1400 } } },
  roof: { sound: 'roof', effects: { flash: { milliseconds: 320 }, burst: { count: 40 }, words: { role: 'loss', size: 52 }, shake: { milliseconds: 420, strength: 0.018 } } },
  // 第八块砖后面的纪念物
  keepsake: { sound: 'keepsake', effects: { notice: { milliseconds: 2600 } } },
  // 走到下一面墙；第七天的最后一面是 Tobit 自己的房子
  arrive: { sound: 'arrive', effects: { pop: { milliseconds: 140 } } },
  tobitWall: { sound: 'keepsake', effects: { notice: { milliseconds: 4000 } } },
  // 一天结束。停顿一下，让玩家看到最后一刻，然后显示账本
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
