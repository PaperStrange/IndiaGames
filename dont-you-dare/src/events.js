// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'eat', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里

// 刚刚开始被追的那个动物上面的字变大片刻，写着「现在轮到你跑！」
const NOW_YOU_RUN = { size: 38, milliseconds: 900 };

export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 标题画面上选择一个人玩还是两个人玩
  choose: { sound: 'volume', effects: { fillChoice: {} } },
  // 回到标题画面
  leave: { sound: 'volume', effects: { openScene: { key: 'title', delayMilliseconds: 0 } } },
  // 结算画面的停留时间里，输的玩家按下自己的 pounce 键，他的动物跳一下
  hop: { sound: 'eat', effects: { hop: { height: 16, milliseconds: 90 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 名字的时间过去，时钟开始走
  go: { sound: 'go', effects: { announce: NOW_YOU_RUN } },
  // 玩家扑出去
  pounce: { sound: 'pounce', effects: { burst: { count: 10 } } },
  // 名字的时间里、有人刚刚被抓到时或冷却中按下 pounce，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 有人踩到 pad 之后，追与跑反过来了
  turn: { sound: 'turn', effects: { burst: { count: 12 }, announce: NOW_YOU_RUN } },
  // 有人踩到 pad 之后，两个玩家是同样的动物，谁也不追谁
  calm: { sound: 'calm', effects: { burst: { count: 6 } } },
  // 玩家吃到一块 cheese
  eat: { sound: 'eat', effects: { burst: { count: 6 }, words: { role: 'gain', size: 28, milliseconds: 600 } } },
  // 追的玩家抓到了另一个玩家
  catch: {
    sound: 'catch',
    effects: { burst: { count: 24 }, words: { role: 'gain', size: 56, milliseconds: 500 }, shake: { milliseconds: 160, strength: 0.01 } },
  },
  // 两个玩家回到自己的一侧，被抓的玩家现在是追的一方
  home: { sound: 'home', effects: { announce: NOW_YOU_RUN } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
