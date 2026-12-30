// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'lift', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
// 从 lift 到 newPane 的 id 与 rules.js 的 step 返回的 event.type 相同
export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 从结算画面回到标题画面
  backToTitle: { sound: 'choose', effects: { openScene: { key: 'title', delayMilliseconds: 0 } } },
  // 标题画面上，玩家 2 换成电脑或者换回第二个人
  changePartner: { sound: 'choose', effects: { openScene: { key: 'title', delayMilliseconds: 0 } } },
  // 打开或关闭 SECOND_VERSION 的一项，或者在标题画面上重新开始计数
  choose: { sound: 'choose', effects: { fillChoice: {} } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 一端举起。同时举起的那一次（together）在两端都有画面
  lift: { sound: 'lift', effects: { burst: { count: 6 } } },
  // 一辆车从玻璃下面开过
  passedUnder: { sound: 'passedUnder', effects: { burst: { count: 10 } } },
  // 一端高一端低，玻璃快要滑落。标记在低的一端
  creak: { sound: 'creak', effects: { mark: { milliseconds: 300 } } },
  // 举着的手臂快要没有力气，文字在这个人的上面。声音与玻璃滑落之前的警告相同
  tiring: { sound: 'creak', effects: { words: { role: 'loss', milliseconds: 1200 } } },
  // 手臂用完了力气
  tired: { sound: 'tired', effects: { mark: { milliseconds: 600 }, words: { role: 'loss', milliseconds: 1200 } } },
  smash: {
    sound: 'smash',
    effects: {
      signal: { kind: 'smash', milliseconds: 500 },
      words: { role: 'loss', milliseconds: 1600 },
      burst: { count: 24 },
      shake: { milliseconds: 180, strength: 0.008 },
    },
  },
  delivered: {
    sound: 'delivered',
    effects: { signal: { kind: 'delivered', milliseconds: 500 }, words: { role: 'gain', milliseconds: 1000 }, burst: { count: 16 } },
  },
  newPane: { sound: 'newPane', effects: { burst: { count: 6 } } },
  // 第一局开头车道关着的时候，一个人拉动了搭档，文字在被拉的人的上面
  pulled: { sound: 'ready', effects: { words: { role: 'gain', milliseconds: 900 } } },
  // 关着的车道打开，车要来了
  laneOpens: { sound: 'start', effects: { words: { role: 'chosen', milliseconds: 1500 } } },
  // 一局结束。停顿一下，让两个人看到最后一刻，然后显示结算画面
  roundWon: { sound: 'roundWon', effects: { openScene: { key: 'over', delayMilliseconds: 1000 } } },
  roundLost: { sound: 'roundLost', effects: { openScene: { key: 'over', delayMilliseconds: 1000 } } },
};
