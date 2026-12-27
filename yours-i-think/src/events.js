// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'swing', details)（见 src/feel.js）。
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
  // 一局刚刚开始时、停顿时或滑动时按下动作键，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 尾巴开始摆动
  swing: { sound: 'swing', effects: { burst: { count: 6 } } },
  // 没有影子的玩家打中对手，把他推开
  shove: { sound: 'shove', effects: { burst: { count: 10 } } },
  // 有影子的玩家打中对手，影子跳到对手身上
  pass: { sound: 'pass', effects: { burst: { count: 18 }, shake: { milliseconds: 90, strength: 0.005 } } },
  // 被打中的玩家马上还手
  answer: { sound: 'answer', effects: { burst: { count: 14 }, shake: { milliseconds: 60, strength: 0.003 } } },
  // 尾巴摆完了，没有打中
  miss: { sound: 'miss', effects: { burst: { count: 4 } } },
  // 石头很快就要落下，影子变成白色
  warn: { sound: 'warn', effects: { burst: { count: 8 } } },
  rock: { sound: 'rock', effects: { burst: { count: 24 }, shake: { milliseconds: 200, strength: 0.01 } } },
  // 第十二块，也是最大的一块石头
  lastRock: {
    sound: 'lastRock',
    effects: { burst: { count: 40 }, shake: { milliseconds: 400, strength: 0.018 }, flash: { milliseconds: 160 } },
  },
  // 一个玩家少了几个蛋，数字显示在他那一侧的 HUD 里
  crack: { sound: 'crack', effects: { notice: { milliseconds: 1000 } } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 900 } } },
};
