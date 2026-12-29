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
  // 再按下去就喘不过气，文字说明要松开
  lastBreath: { sound: 'lastBreath', effects: { words: { role: 'loss' } } },
  // 红着脸按得太久，喘不过气
  breathless: { sound: 'breathless', effects: { words: { role: 'loss' } } },
  // 松开得早，冲撞很短；松开的时候脸是红色的，冲撞很长
  dash: { sound: 'dash', effects: { burst: { count: 6 } } },
  bigDash: { sound: 'bigDash', effects: { burst: { count: 12 } } },
  // 冲撞结束，没有撞到对手，文字写出原因。miss 是蓄力没有满，或者对手还在雪里
  miss: { sound: 'miss', effects: { words: { role: 'loss' } } },
  // 墙挡住了蓄满的冲撞：全部开口闪烁两次。blocked 是走着的时候墙挡住了路，它的文字在走着撞墙的整段时间里停在图形上面，
  // 由 play scene 按照玩家的状态显示
  missWall: { sound: 'missWall', effects: { words: { role: 'loss' }, blink: { milliseconds: 1000 }, shake: { milliseconds: 100, strength: 0.004 } } },
  blocked: { sound: 'blocked', effects: { blink: { milliseconds: 1000 } } },
  // 对手刚刚站起来，冲撞穿过了他：他身上有一团雪
  missSafe: { sound: 'missSafe', effects: { words: { role: 'loss' }, stamp: { textures: ['puff'], milliseconds: 400, rise: 12 } } },
  missNobody: { sound: 'missNobody', effects: { words: { role: 'loss' } } },
  // 两张红脸相撞，蓄力更久的一方赢：圆环围住他的脸，输的玩家上面写着两份蓄力的时间
  clash: { sound: 'clash', effects: { burst: { count: 14 }, stamp: { textures: ['ring'], milliseconds: 500 }, words: { role: 'gain', milliseconds: 1200 } } },
  // 两份蓄力一样长，两个人都飞出去
  clashSame: { sound: 'clashSame', effects: { stamp: { textures: ['star'], milliseconds: 500 }, words: { role: 'gain' } } },
  // 相撞的两个人里至少有一个没有蓄满，文字说明要按得更久
  clashSmall: { sound: 'clashSmall', effects: { burst: { count: 14 }, words: { role: 'loss' } } },
  // 短的冲撞推开对手，文字说明要按得更久；长的冲撞把对手扔出去。
  // 相撞的时候，文字已经由 clash 写出，所以接着发生的是 clashPush 与 clashThrow
  push: { sound: 'push', effects: { burst: { count: 8 }, words: { role: 'loss' } } },
  throw: { sound: 'throw', effects: { words: { role: 'gain' }, shake: { milliseconds: 160, strength: 0.008 } } },
  clashPush: { sound: 'push', effects: { burst: { count: 8 } } },
  clashThrow: { sound: 'throw', effects: { burst: { count: 8 }, shake: { milliseconds: 160, strength: 0.008 } } },
  // 被扔出去的身体在墙上留下一个洞
  hole: { sound: 'hole', effects: { burst: { count: 20 } } },
  // 头朝下插进雪里，两条腿一直在踢，一次一次地挖，然后站起来。按住动作键不放的时候，文字说明要一下一下地按
  land: { sound: 'land', effects: { burst: { count: 12 } } },
  kick: { sound: 'kick', effects: { burst: { count: 3 } } },
  holdInSnow: { sound: 'refuse', effects: { words: { role: 'loss' } } },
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
