// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'rip', details)（见 src/feel.js）。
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
  // 玩家撕开一个洞。洞自己、洞四周的线与中央的标记由 src/lawn.js 一直画到它闭合
  rip: { sound: 'rip', effects: { burst: { count: 10 } } },
  // 两次撕洞之间的 1.2 秒里按下动作键，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 撕开的洞在对方的脚下，对方被扔出去
  toss: { sound: 'toss', effects: { burst: { count: 20 }, words: { role: 'loss' }, shake: { milliseconds: 180, strength: 0.01 } } },
  // 一个洞闭合，格子换了主人：这些格子明亮片刻，文字是赢得的格子的数量
  grow: { sound: 'grow', effects: { freshen: {}, words: { role: 'gain' } } },
  // 一个洞闭合，没有格子换主人
  calm: { sound: 'calm', effects: { stamp: { milliseconds: 500 } } },
  // 领先的玩家改变，或者两个玩家打平
  lead: { sound: 'lead', effects: { fillChoice: {} } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 1200 } } },
};
