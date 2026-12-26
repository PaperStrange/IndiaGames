// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'hop', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
const TOSS_EFFECTS = {
  burst: { count: 16 },
  words: { role: 'gain' },
  shake: { milliseconds: 160, strength: 0.008 },
  flash: { milliseconds: 80 },
};

export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 标题画面上选择玩家人数
  choose: { sound: 'choose', effects: { fillChoice: {} } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  hop: { sound: 'hop', effects: { burst: { count: 6 } } },
  // 按下动作键，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 落地送出一个 bump
  send: { sound: 'send', effects: { burst: { count: 10 }, shake: { milliseconds: 80, strength: 0.003 } } },
  // 落地，自己的 bump 还在绳子上，所以不送出新的
  touchdown: { sound: 'touchdown', effects: { burst: { count: 4 } } },
  // 挂着的猫翻身回到绳子上，它的落地是另一件事
  swing: { sound: 'swing', effects: { burst: { count: 6 } } },
  // 挂着的猫自己爬上来
  climb: { sound: 'climb', effects: { burst: { count: 4 } } },
  // 一个 bump 在柱子上折返
  turn: { sound: 'turn', effects: { burst: { count: 8 } } },
  // 一只猫被对手的 bump 抛下绳子
  toss: { sound: 'toss', effects: TOSS_EFFECTS },
  // 一只猫被自己的 bump 抛下绳子
  echo: { sound: 'echo', effects: TOSS_EFFECTS },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
