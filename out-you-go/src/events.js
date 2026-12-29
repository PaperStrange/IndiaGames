// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'throw', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
//
// 一局里面发生的事由 src/rules.js 的 stepRound 返回，使用同样的 id。
export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 按下动作键，蓄力开始，脸从这一刻起变红
  runUp: { sound: 'runUp', effects: { burst: { count: 4 } } },
  // 蓄力满了，脸是红色的
  full: { sound: 'full', effects: { words: { role: 'gain' } } },
  // 红着脸按得太久，喘不过气
  breathless: { sound: 'breathless', effects: { words: { role: 'loss' } } },
  // 松开得早，冲撞很短；松开的时候脸是红色的，冲撞很长
  dash: { sound: 'dash', effects: { burst: { count: 6 } } },
  bigDash: { sound: 'bigDash', effects: { burst: { count: 12 } } },
  // 冲撞结束，没有撞到对手，文字写出原因
  miss: { sound: 'miss', effects: { words: { role: 'loss' } } },
  // 两个冲撞的玩家相撞
  clash: { sound: 'clash', effects: { burst: { count: 14 } } },
  // 短的冲撞推开对手，长的冲撞把对手扔出去
  push: { sound: 'push', effects: { burst: { count: 8 } } },
  throw: { sound: 'throw', effects: { words: { role: 'gain' }, shake: { milliseconds: 160, strength: 0.008 } } },
  // 被扔出去的身体在墙上留下一个洞
  hole: { sound: 'hole', effects: { burst: { count: 20 } } },
  // 头朝下插进雪里，一次一次地挖，然后站起来
  land: { sound: 'land', effects: { burst: { count: 12 } } },
  dig: { sound: 'dig', effects: { burst: { count: 5 } } },
  standUp: { sound: 'standUp', effects: { burst: { count: 8 } } },
  // 冲撞、站住或者飞行的时候按下动作键，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 独自在火旁边又过了一秒
  warm: { sound: 'warm', effects: { tick: { milliseconds: 150 } } },
  // 最后十秒开始，每一秒算作两秒
  finale: { sound: 'finale', effects: { notice: { milliseconds: 10000 } } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
