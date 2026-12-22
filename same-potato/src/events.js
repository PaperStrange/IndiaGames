// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'burst', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
// 看不见的上限不属于任何一件事的 details：potato 爆开之前，画面与声音只跟随价格。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
const TRADE_EFFECTS = {
  slap: { milliseconds: 70, reach: 36 },
  coins: { milliseconds: 350, most: 10, coinsEach: 20 },
  amounts: { milliseconds: 1000 },
  swell: { milliseconds: 160 },
};

export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 一局开始，从标题画面或者从结算画面
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 标题画面上，两个玩家中的一个按下了开始，另一个还没有按
  ready: { sound: 'ready', effects: { fillChoice: {} } },
  // 新的 potato 出现在一只手里
  appear: { sound: 'appear', effects: { changeFigure: { texture: 'potato' }, swell: { milliseconds: 200 }, hideLoss: {} } },
  // 价格涨到新的一级。player 是拿着 potato 的玩家
  step: { sound: 'squeak', effects: { swell: { milliseconds: 140 } } },
  // 玩家把手里的 potato 卖给对方
  sell: { sound: 'sell', effects: TRADE_EFFECTS },
  // 玩家从对方手里买走 potato
  grab: { sound: 'grab', effects: TRADE_EFFECTS },
  // 一局刚开始，potato 正在飞，或者已经爆开的时候按键，这次按键没有作用
  refused: { sound: 'refuse', effects: { slap: { milliseconds: 70, reach: 14 }, mark: { milliseconds: 300 } } },
  // potato 在一个玩家手里爆开。他为它付出的 coin 写在旁边，直到下一个 potato 出现
  burst: {
    sound: 'burst',
    effects: {
      changeFigure: { texture: 'potato-burst' },
      showLoss: {},
      shreds: { count: 36 },
      shake: { milliseconds: 220, strength: 0.012 },
      flash: { milliseconds: 100 },
    },
  },
  // 时间用完，或者一个玩家没有 coin 了。停顿一下，让玩家看到最后一刻，然后显示结算画面
  bell: { sound: 'bell', effects: { openScene: { key: 'over', delayMilliseconds: 1200 } } },
  broke: { sound: 'broke', effects: { openScene: { key: 'over', delayMilliseconds: 1200 } } },
};
