// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'pull', details)（见 src/feel.js）。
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
  // 标题画面上选择玩家人数
  choose: { sound: 'choose', effects: { fillChoice: {} } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 玩家拉动拉杆，两辆车交换方向
  pull: { sound: 'pull', effects: { burst: { count: 12 } } },
  // 玩家按下动作键，车顶没有鸭子，方向不变
  quack: { sound: 'quack', effects: { mark: { milliseconds: 700 } } },
  // 一局刚刚开始时或者拉动之后的休息里按下动作键，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 玩家拿走岛上的鸭子
  duck: { sound: 'pickup', effects: { burst: { count: 8 }, words: { role: 'gain' } } },
  // 玩家的车落水，另一个玩家得一分
  splash: {
    sound: 'splash',
    effects: { burst: { count: 24 }, words: { role: 'gain' }, shake: { milliseconds: 160, strength: 0.006 }, flash: { milliseconds: 90 } },
  },
  // 落水的车回到岛的中心
  back: { sound: 'back', effects: { burst: { count: 8 } } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
