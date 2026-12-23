// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'hang', details)（见 src/feel.js）。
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
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 玩家在推车旁边得到一只袜子
  receive: { sound: 'receive', effects: { burst: { count: 4 } } },
  hang: { sound: 'hang', effects: { burst: { count: 8 } } },
  // 玩家从对手的院子里拿走一只袜子
  snatch: { sound: 'snatch', effects: { burst: { count: 12 } } },
  // 玩家抓住了自己院子里的小偷
  catch: {
    sound: 'catch',
    effects: { burst: { count: 16 }, words: { role: 'gain' }, shake: { milliseconds: 120, strength: 0.006 } },
  },
  lunge: { sound: 'lunge', effects: { burst: { count: 5 } } },
  // 白天结束，栅栏打开
  dusk: { sound: 'dusk', effects: { notice: { milliseconds: 1500 }, flash: { milliseconds: 200 } } },
  // 夜晚结束，两个玩家回家
  dawn: { sound: 'dawn', effects: { notice: { milliseconds: 1500 } } },
  // 黎明时一只挂着的袜子得分
  count: { sound: 'count', effects: { words: { role: 'gain' } } },
  // 一局结束。停顿一下，让玩家看到最后一个黎明的计数，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 1800 } } },
};
