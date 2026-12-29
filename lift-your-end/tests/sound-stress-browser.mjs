// 在运行中的 AudioContext 里，音乐播放的同时密集地请求每一个声音。
// 通过说明：Tone.js 没有抛出错误，PolySynth 没有丢掉音。声音好不好听需要人来听。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

// 更多的调用会超过这台没有声卡的机器能实时计算的量：context 的时钟落后，音堆积起来
const CALL_COUNT = 600;
const LARGEST_GAP_MILLISECONDS = 50;
// 这么多的调用与前一个调用在同一时刻
const SAME_MOMENT_SHARE = 0.5;
const BUSY_EVERY_CALLS = 30;

const server = await createServer({ server: { host: '127.0.0.1', port: 8211 }, logLevel: 'warn' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error' || /polyphony|dropped/i.test(message.text())) problems.push(`console: ${message.text()}`);
  });
  await page.goto(`${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await page.waitForFunction(() => window.game?.isRunning);
  // 浏览器要有一次手势才让声音开始
  await page.keyboard.press('Shift');

  const played = await page.evaluate(
    async ({ callCount, largestGap, sameShare, busyEvery }) => {
      const { createInstruments, playSound, SOUNDS, startAudio } = await import('/src/sounds.js');
      const Tone = await import('/tests/tone-context.js');
      await startAudio();
      const names = Object.keys(SOUNDS);
      const pick = (list) => list[Math.floor(Math.random() * list.length)];
      const someDetails = () => ({
        player: pick([0, 1]),
        strength: pick([1, 2, 3]),
        together: pick([true, false]),
        late: pick([true, false]),
        cause: pick(['worker', 'low', 'tall', 'slide']),
        count: pick([1, 2, 3]),
      });
      const busyInstruments = createInstruments();
      for (let call = 0; call < callCount; call += 1) {
        if (Math.random() >= sameShare) await new Promise((resolve) => setTimeout(resolve, Math.random() * largestGap));
        // 前几次按顺序走一遍，每个声音都一定出现
        playSound(names[call] ?? pick(names), someDetails());
        // 忙碌的机器：取得开始时间之后主线程停住 50 到 200 毫秒，乐器收到的时间已经过去
        if (call % busyEvery === 0) {
          const seconds = Tone.immediateSeconds();
          const busyUntil = performance.now() + 50 + Math.random() * 150;
          while (performance.now() < busyUntil);
          for (const name of ['smash', 'smash', 'lift', 'lift', 'passedUnder', 'passedUnder']) SOUNDS[name](busyInstruments, seconds, someDetails());
        }
      }
      return { names: names.length, state: Tone.contextState(), musicState: Tone.transportState(), seconds: performance.now() / 1000 };
    },
    { callCount: CALL_COUNT, largestGap: LARGEST_GAP_MILLISECONDS, sameShare: SAME_MOMENT_SHARE, busyEvery: BUSY_EVERY_CALLS },
  );
  // 排在后面的 grain 与音乐也要播放到
  await page.waitForTimeout(1500);

  assert.deepEqual([...new Set(problems)], []);
  assert.equal(played.state, 'running', 'the AudioContext runs');
  assert.equal(played.musicState, 'started', 'the music plays');
  console.log(`ok   ${CALL_COUNT} calls of ${played.names} sounds over the music in ${played.seconds.toFixed(0)} s: no error and no dropped note`);
} finally {
  await browser.close();
  await server.close();
}
