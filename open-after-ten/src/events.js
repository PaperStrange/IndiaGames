// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'cut', details)（见 src/feel.js）。
// 加入一件新的事：在这里写一行。单元测试检查每一行都有声音，也都有画面。
//
//   sound    src/sounds.js 里 SOUNDS 的名称
//   effects  { 名称: 数值 }，名称是 src/feel.js 里 EFFECTS 的一项，数值决定它的强弱与长短。
//            减少动态效果时每种 effect 的样子也写在 feel.js 里
export const EVENTS = {
  // 任何画面上改变音量
  volume: { sound: 'volume', effects: { notice: { milliseconds: 1500 } } },
  // 换一个 look
  look: { sound: 'choose', effects: { pop: { milliseconds: 120 } } },
  // 一夜开始，从标题画面或者从账本
  start: { sound: 'start', effects: { openScene: { key: 'play', delayMilliseconds: 0 } } },
  // 早上：换招牌或者选工具，然后开门，买下选中的工具
  choose: { sound: 'choose', effects: { pop: { milliseconds: 120 } } },
  open: { sound: 'start', effects: { pop: { milliseconds: 200 } } },
  buy: { sound: 'sale', effects: { pop: { milliseconds: 260 } } },
  // 刀转到另一个人或者架子前面
  turn: { sound: 'turn', effects: { swing: { milliseconds: 120 } } },
  // 一个邻居走到柜台前面
  arrive: { sound: 'arrive', effects: { comeIn: { milliseconds: 220 } } },
  // 有故事的客人走到柜台前面，说一句话，等玩家回答
  visit: { sound: 'visit', effects: { comeIn: { milliseconds: 220 }, notice: { milliseconds: 20000 } } },
  answer: { sound: 'choose', effects: { notice: { milliseconds: 2500 } } },
  // 每天来的人的一句话，与故事结束时留下东西的那句话
  greeting: { sound: 'choose', effects: { notice: { milliseconds: 2500 } } },
  farewell: { sound: 'visit', effects: { notice: { milliseconds: 4000 } } },
  // clean cut：刀在光经过的时候落下。Wenna 的手一起切的时候使用 handCut
  cut: { sound: 'cut', effects: { chop: { milliseconds: 60 }, rays: { milliseconds: 420 }, shards: { count: 16 }, fruitHalves: { milliseconds: 420, holdMilliseconds: 160 }, partHalves: { milliseconds: 160 }, hop: {} } },
  handCut: { sound: 'cut', effects: { chop: { milliseconds: 60 }, rays: { milliseconds: 420 }, shards: { count: 28 }, fruitHalves: { milliseconds: 420, holdMilliseconds: 160 }, partHalves: { milliseconds: 160 }, hop: {} } },
  // dull cut：刀在别的时候落下，然后卡住，与 tuning.js 的 stuckSeconds 一样久
  dull: { sound: 'dull', effects: { stick: { milliseconds: 600 }, cracks: { milliseconds: 600 }, flinch: {}, notice: { milliseconds: 600 } } },
  // 切 sealed 的第一刀付出进货的钱
  stockPaid: { sound: 'choose', effects: { notice: { milliseconds: 1000 } } },
  // 现在按刀没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 现成的果子放上架子：玩家切好的，或者机器做好的；从架子与箱子里递出去
  shelved: { sound: 'shelve', effects: { pop: { milliseconds: 160 } } },
  made: { sound: 'made', effects: { pop: { milliseconds: 260 } } },
  handed: { sound: 'shelve', effects: { chop: { milliseconds: 60 } } },
  // 邻居得到果子，付钱离开，身上的光重新亮满
  sale: {
    sound: 'sale',
    effects: {
      leaveLit: { lightMilliseconds: 700, inkMilliseconds: 160 },
      coins: { milliseconds: 700, count: 8 },
      openWindow: { delayMilliseconds: 480, milliseconds: 700 },
      words: { role: 'gain', size: 40 },
    },
  },
  // 一个邻居身上的光熄灭，这个人离开
  lightOut: { sound: 'lightOut', effects: { leaveDark: { milliseconds: 900 }, words: { role: 'loss', size: 30 }, shake: { milliseconds: 160, strength: 0.005 } } },
  // 这个人的光已经不到一半，所以少付钱
  latePay: { sound: 'choose', effects: { notice: { milliseconds: 1400 } } },
  // 电表只差一个点；点全亮了，探照灯被叫来，这一行一直显示到它扫过柜台；Osric 的铃先响；它看见 wild，或者什么也没有看见
  checkNear: { sound: 'choose', effects: { notice: { milliseconds: 2500 } } },
  check: { sound: 'check', effects: { jumpDots: { milliseconds: 160, spacingMilliseconds: 60, height: 8 }, closeWindows: { milliseconds: 400 }, notice: { milliseconds: 7000 } } },
  bell: { sound: 'bell', effects: { notice: { milliseconds: 3500 } } },
  caught: {
    sound: 'caught',
    effects: {
      sweep: { milliseconds: 1000 },
      takeFruit: { reachMilliseconds: 350, milliseconds: 650, toY: 280 },
      shakeCoins: { milliseconds: 700 },
      notice: { milliseconds: 2500 },
      shake: { milliseconds: 260, strength: 0.008 },
    },
  },
  checkPasses: { sound: 'checkPasses', effects: { sweep: { milliseconds: 1000 }, notice: { milliseconds: 1500 } } },
  // 一夜结束。停顿一下，让玩家看到最后一刻，然后显示账本
  over: { sound: 'over', effects: { changeStreet: { milliseconds: 700 }, openScene: { key: 'over', delayMilliseconds: 700 } } },
};
