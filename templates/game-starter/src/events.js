// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'pickup', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称，或者 src/assets/ 里一段录音的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
//
// impact 有三种强度，见 feel.js 的 IMPACTS。最强的 decisive 只属于决定胜负的动作与一局的结束
const LOST_LIFE_EFFECTS = { impact: { strength: 'strong' }, words: { role: 'loss' }, flash: { milliseconds: 120 } };

export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 玩家从结算画面或者暂停画面回到标题画面
  leave: { sound: 'choose', effects: { openScene: { key: 'title', delayMilliseconds: 0 } } },
  // 标题画面上选择玩家人数
  choose: { sound: 'choose', effects: { fillChoice: {} } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 玩家得到一个 mote
  pickup: { sound: 'pickup', effects: { burst: { count: 8 }, words: { role: 'gain' } } },
  dash: { sound: 'dash', effects: { burst: { count: 12 } } },
  // 一局刚刚开始时或冷却中按下 dash，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 玩家用 dash 撞碎一个 shade
  smash: { sound: 'smash', effects: { impact: { strength: 'light' }, words: { role: 'gain' } } },
  // 决定胜负的动作（rules.js 的 isDecisive），发生在让它成立的那一次得分之后
  overtake: { sound: 'overtake', effects: { impact: { strength: 'decisive' } } },
  // 玩家失去一条生命
  hurt: { sound: 'hurt', effects: LOST_LIFE_EFFECTS },
  // 玩家失去最后一条生命，离开场地
  out: { sound: 'hurt', effects: LOST_LIFE_EFFECTS },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { impact: { strength: 'decisive' }, openScene: { key: 'over', delayMilliseconds: 700 } } },
};
