// 游戏里发生的每一件事，以及它的声音与画面。scene 只说明发生了什么：happen(this, 'whistle', details)（见 src/feel.js）。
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
  // 相机的灯亮了，照片很快就要拍
  lamp: { sound: 'lamp', effects: { burst: { count: 6 } } },
  // 全部的鸟都相信的哨声
  whistle: { sound: 'whistle', effects: { burst: { count: 12 }, words: { role: 'gain' } } },
  // 一部分鸟或者全部的鸟不相信的哨声
  doubtedWhistle: { sound: 'doubtedWhistle', effects: { burst: { count: 6 }, words: { role: 'loss' } } },
  // 一局刚刚开始时或哨子停顿时按下动作键，这次按下没有作用
  refused: { sound: 'refuse', effects: { mark: { milliseconds: 300 } } },
  // 玩家把面包放进口袋
  bread: { sound: 'bread', effects: { burst: { count: 8 } } },
  // 拍了一张照片，一个玩家得到它
  photo: {
    sound: 'photo',
    effects: { mark: { milliseconds: 700 }, words: { role: 'gain' }, flash: { milliseconds: 160 }, shake: { milliseconds: 120, strength: 0.004 } },
  },
  // 拍了一张照片，没有人得到它
  emptyPhoto: { sound: 'emptyPhoto', effects: { mark: { milliseconds: 700 }, flash: { milliseconds: 160 } } },
  // 一局结束。停顿一下，让玩家看到最后一刻，然后显示结算画面
  over: { sound: 'over', effects: { openScene: { key: 'over', delayMilliseconds: 700 } } },
};
