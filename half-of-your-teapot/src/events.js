// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'gather', details)（见 src/feel.js）。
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
  // 玩家得到一滴蜜，文字是他现在有几滴
  gather: { sound: 'gather', effects: { burst: { count: 8 }, words: { role: 'gain' } } },
  // 危险的信号：第三滴蜜之后盖子响着的时间里（TUNING.rattleSeconds），每 0.15 秒发生一次。茶壶四周的尖刺一直显示到盖子停下
  rattle: { sound: 'rattle', effects: { sign: {} } },
  // 盖子停下，茶壶发光，三滴蜜都起作用
  glow: { sound: 'glow', effects: { sign: {}, burst: { count: 12 } } },
  bump: { sound: 'bump', effects: { burst: { count: 8 } } },
  // 一局刚刚开始时，或者两次 bump 之间的 0.8 秒里按下动作键，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // bump 什么也没有撞到，文字是剩下的蜜滴
  miss: { sound: 'miss', effects: { words: { role: 'loss' } } },
  // 撞到了对手，没有碎片过来：对手只是被撞开
  shove: { sound: 'shove', effects: { burst: { count: 8 } } },
  // 一块或者两块碎片过来
  chip: { sound: 'chip', effects: { burst: { count: 12 }, words: { role: 'gain' }, flight: { milliseconds: 300 } } },
  // 三滴蜜的 bump：最多八块碎片一起过来
  crash: {
    sound: 'crash',
    effects: { burst: { count: 24 }, words: { role: 'gain' }, flight: { milliseconds: 450 }, shake: { milliseconds: 220, strength: 0.012 } },
  },
  // 对手身上的碎片离开，与 chip 或 crash 同时发生
  lose: { sound: 'lose', effects: { words: { role: 'loss' } } },
  // 领先的玩家改变，或者两个玩家打平
  lead: { sound: 'lead', effects: { fillChoice: {} } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
