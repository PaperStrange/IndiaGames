// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'full', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
// 头慢慢变大、变紫，保护的圆环与翻倒的样子每一帧都跟随一局的状态，它们写在 src/figure.js 里
export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 标题画面上选择玩家人数
  choose: { sound: 'choose', effects: { fillChoice: {} } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 玩家开始吸气
  breath: { sound: 'breath', effects: { burst: { count: 4 } } },
  // 动作键还没有作用的时候按下它：一局刚刚开始，或者刚刚打过喷嚏
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 这口气满了
  full: { sound: 'full', effects: { burst: { count: 16 }, jolt: { milliseconds: 160, scale: 1.35 } } },
  // 没有吸满就打出的喷嚏
  early: { sound: 'early', effects: { cloud: { milliseconds: 250 } } },
  // 吸满之后打出的喷嚏
  sneeze: { sound: 'sneeze', effects: { cloud: { milliseconds: 450 }, shake: { milliseconds: 160, strength: 0.008 } } },
  // 喷嚏打中了对手：对手得到 germ
  hit: { sound: 'hit', effects: { burst: { count: 12 }, words: { role: 'loss' }, germs: { milliseconds: 300 }, flash: { milliseconds: 90 } } },
  // 打中对手的玩家送出了 germ
  gave: { sound: 'gave', effects: { words: { role: 'gain' } } },
  // 每个玩家多长出一个 germ，每个玩家一次
  grow: { sound: 'grow', effects: { words: { role: 'loss' } } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
