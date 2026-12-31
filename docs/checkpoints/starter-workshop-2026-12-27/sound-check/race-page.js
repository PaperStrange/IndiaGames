// race.mjs 的页面部分：在任意的时刻触发成对的噪声，时钟自己决定它在哪里往前走
import * as Tone from 'tone';
import { createInstruments, SOUNDS } from '../src/sounds.js';

let instruments;

// 每一对使用同一个乐器，两对之间等时钟走过 0.03 到 0.05 秒，所以每一对都从停下的噪声开始
export function race(pairCount) {
  instruments ??= createInstruments();
  let errorCount = 0;
  for (let pair = 0; pair < pairCount; pair += 1) {
    const nextAt = Tone.immediate() + 0.13 + Math.random() * 0.02;
    while (Tone.immediate() < nextAt);
    const spin = performance.now() + Math.random() * 12;
    while (performance.now() < spin);
    try {
      for (let count = 0; count < 4; count += 1) SOUNDS.dash(instruments, Tone.immediate(), { player: pair % 2 });
    } catch (error) {
      if (!error.message.startsWith('Start time must be strictly greater')) throw error;
      errorCount += 1;
    }
  }
  return errorCount;
}
