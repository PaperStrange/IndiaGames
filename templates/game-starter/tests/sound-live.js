// 在运行着的 AudioContext 里触发游戏的声音，由 sound-browser.mjs 通过 Vite 的开发服务器加载。
// 声音设备的时钟在 JavaScript 运行的时候也往前走：游戏读出时间之后，时钟可能在声音开始之前走过它。
// 这里真的等到时钟走过，再触发声音；Tone.js 不接受的开始时间会成为页面的错误。
import * as Tone from 'tone';
import { createInstruments, SOUNDS, startMusic } from '../src/sounds.js';

// 时钟每一次走过声音设备的一段，然后停下将近 10 毫秒。停下 REST_MILLISECONDS 之后触发的两个声音通常在同一时刻开始
const REST_MILLISECONDS = 1;
const LONGEST_WAIT_MILLISECONDS = 30000;
// 一个声音重复到相遇的最长时间。一个处理器同时运行另外五个检查的时候，测到的最长时间是 26 秒
const LONGEST_REPEAT_MILLISECONDS = 120000;
// 两对声音之间的间隔，按声音设备的时钟计算：处理器忙碌的时候，这个时钟比真实的时间慢。dash 的噪声在间隔里结束。
// 噪声还在响的时候，Tone.js 接受同一时刻的第二次开始，这样的一对声音什么也证明不了。
// 许多声音同时响的时候，声音设备来不及计算，时钟就不再停下，PolySynth 也没有空闲的声部
const PAIR_GAP_SECONDS = 0.3;

export const soundNames = Object.keys(SOUNDS);

// 浏览器把 Playwright 的 evaluate 算作手势，所以 AudioContext 在这里开始运行。游戏等待真实的输入，它自己的音乐不会响起
export const startClock = () => Tone.start();

// 等到时钟走过一段并且停下，返回它走之前的时间 before 与此刻的时间 now
function waitForClockStep() {
  const waitsFrom = performance.now();
  const before = Tone.immediate();
  let seconds = before;
  let changedAt = waitsFrom;
  while (seconds === before || performance.now() - changedAt < REST_MILLISECONDS) {
    if (performance.now() - waitsFrom > LONGEST_WAIT_MILLISECONDS) throw new Error(`the audio clock stands at ${seconds} seconds`);
    if (Tone.immediate() === seconds) continue;
    seconds = Tone.immediate();
    changedAt = performance.now();
  }
  return { before, now: seconds };
}

// schedule 把 resume 交给 Tone.js，声音设备的时钟走到它的时间就调用它。
// 时钟停住的时候没有人调用 resume，所以真实的时间过了 LONGEST_WAIT_MILLISECONDS 就抛出错误
const waitForAudioTime = (schedule) =>
  new Promise((resolve, reject) => {
    const limit = setTimeout(() => reject(new Error(`the audio clock stands at ${Tone.immediate()} seconds`)), LONGEST_WAIT_MILLISECONDS);
    schedule(() => {
      clearTimeout(limit);
      resolve();
    });
  });

// 把 sounds 的每个声音连续触发两次：第一次用时钟走过之前读出的时间，第二次用此刻的时间。
// 时钟在两次触发的过程中停在 now，两次触发才在同一时刻相遇；每个声音重复到相遇 meetingCount 次为止。
// sounds 的每一项是 { name, details }
export async function triggerAcrossClock(sounds, meetingCount) {
  const instruments = createInstruments();
  for (const { name, details } of sounds) {
    const startsFrom = performance.now();
    let meetings = 0;
    while (meetings < meetingCount) {
      if (performance.now() - startsFrom > LONGEST_REPEAT_MILLISECONDS) throw new Error(`two starts of "${name}" met ${meetings} times at one moment`);
      const { before, now } = waitForClockStep();
      SOUNDS[name](instruments, before, details);
      SOUNDS[name](instruments, now, details);
      if (Tone.immediate() === now) meetings += 1;
      await waitForAudioTime((resume) => Tone.getContext().setTimeout(resume, PAIR_GAP_SECONDS));
    }
  }
}

// 播放音乐，让页面停顿 stallCount 次，每次停顿之前与之后音乐都前进一拍。
// 停顿之后，Tone.js 一次补上停顿里的全部音符，它们在同一时刻开始。停顿比一个音符长，所以停顿之前的音符已经结束；
// 音符比两个音符之间的间隔长，所以补上的最后几个音符都没有结束。这时 Tone.js 只接受其中的第一个
export async function stallMusic({ ringSeconds, stallMilliseconds, stallCount }) {
  const instruments = createInstruments();
  instruments.bass.envelope.release = ringSeconds;
  instruments.hat.envelope.decay = ringSeconds;
  startMusic(instruments);
  const playBeat = () => waitForAudioTime((resume) => Tone.getTransport().scheduleOnce(resume, '+4n'));
  await playBeat();
  for (let stall = 0; stall < stallCount; stall += 1) {
    const stallsUntil = performance.now() + stallMilliseconds;
    while (performance.now() < stallsUntil);
    await playBeat();
  }
}
