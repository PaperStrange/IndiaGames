// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'smash', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里

export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 标题画面上选择一个人玩还是两个人玩
  choose: { sound: 'volume', effects: { fillChoice: {} } },
  // 回到标题画面
  leave: { sound: 'volume', effects: { openScene: { key: 'title', delayMilliseconds: 0 } } },
  // 时钟没有走的时候（一局的名称、胜负已定之后、结算画面），一个玩家按下自己的键，他的图形跳一下
  hop: { sound: 'putBack', effects: { hop: { height: 18, milliseconds: 90 } } },
  // 暂停的时候，一个玩家按下一局里的键，写着怎样继续的一行亮一下
  remind: { sound: 'ready', effects: { light: { from: 'main', to: 'chosen', milliseconds: 300 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { pop: { from: 1.15, milliseconds: 160 } } },
  // 名字的时间过去，时钟开始走
  go: { sound: 'go', effects: { words: { role: 'gain', size: 72, milliseconds: 600, travel: 48 } } },
  // 最后几秒开始，从现在起碎一件算几件
  rush: { sound: 'go', effects: { notice: { milliseconds: 1800 } } },
  // 猫的爪子开始推一件瓷器
  push: { sound: 'push', effects: { nudge: { pixels: 5, milliseconds: 60 } } },
  // 手边没有可以推或者可以扶的瓷器，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 一件瓷器在架子的边缘摇晃
  rock: { sound: 'rock', effects: { pop: { from: 0.4, milliseconds: 160 } } },
  // 一件瓷器离开架子，向地面掉落
  fall: { sound: 'fall', effects: { nudge: { pixels: 8, milliseconds: 70 } } },
  // 瓷器在地上碎掉
  smash: {
    sound: 'smash',
    effects: { burst: { count: 20 }, words: { role: 'gain', size: 34, milliseconds: 650, travel: 40 }, shake: { milliseconds: 170, strength: 0.012 } },
  },
  // 托盘接住了掉落的瓷器
  catch: { sound: 'catch', effects: { burst: { count: 8 }, words: { role: 'loss', size: 44, milliseconds: 650, travel: 48 } } },
  // 管家把摇晃的瓷器放回原处
  putBack: { sound: 'putBack', effects: { words: { role: 'loss', size: 34, milliseconds: 550, travel: 48 } } },
  // 瓷器掉在垫子上，没有碎
  cushion: { sound: 'refuse', effects: { words: { role: 'loss', size: 34, milliseconds: 550, travel: 40 } } },
  // 一局结束。停顿一下，让玩家看到最后一刻与谁赢了，然后显示结算画面
  over: { sound: 'over', effects: { notice: { milliseconds: 1200 }, openScene: { key: 'over', delayMilliseconds: 1100 } } },
};
