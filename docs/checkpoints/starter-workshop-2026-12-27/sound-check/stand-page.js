// 在页面里运行 sound-live.js 的一个检查，stopMilliseconds 之后让声音设备的时钟停下，返回检查怎样结束
import * as Tone from 'tone';
import { soundNames, stallMusic, startClock, triggerAcrossClock } from '/tests/sound-live.js';

const sounds = soundNames.flatMap((name) => [0, 1].map((player) => ({ name, details: { player, combo: 1 } })));
const checks = {
  sounds: () => triggerAcrossClock(sounds, 2),
  music: () => stallMusic({ ringSeconds: 0.5, stallMilliseconds: 800, stallCount: 8 }),
};

export async function runUntilStopped(name, stopMilliseconds) {
  await startClock();
  const startsAt = performance.now();
  setTimeout(() => Tone.getContext().rawContext.suspend(), stopMilliseconds);
  const message = await checks[name]().then(() => 'passes', (error) => error.message);
  return `${message}, after ${((performance.now() - startsAt) / 1000).toFixed(1)} s, the clock is ${Tone.getContext().state}`;
}
