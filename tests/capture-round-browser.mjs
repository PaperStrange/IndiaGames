// 检查 scripts/capture-play.mjs 的 round 命令：录下完整的一局，再用 ffprobe 与 ffmpeg 读取写出的 MP4。
// 用法: node tests/capture-round-browser.mjs <game-folder> <build-folder> <output-folder> [player-module]
//   build-folder 是 npm run build 写出的 dist/；output-folder 还不存在
// 通过说明录像包含标题、一局与结果，有画面也有声音，同一刻的画面与声音在录像里也同时出现。这一局好不好看、声音好不好听由 owner 判断。
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/capture-play.mjs', import.meta.url));
const [gameFolder, buildFolder, outputFolder] = process.argv.slice(2, 5).map((path) => resolve(path));
const playerOption = process.argv[5] ? ['--player', process.argv[5]] : [];
const roundPath = join(outputFolder, 'round.mp4');

// 画面里动的东西越少，不同的画面也越少：Same Potato 约 20 张，starter 约 24 张
const LEAST_PICTURES_PER_SECOND = 15;
// 白色的画面与音在录像里相隔的最长时间：3 张画面，每张 1/30 秒
const LARGEST_GAP_SECONDS = 0.1;
const LEAST_WHITE_SECONDS = 0.2;
// signalstats 的平均亮度最高 235（白色）
const WHITE_BRIGHTNESS = 225;
// 录像的第一秒是静止的标题画面，平均亮度的变化不超过这个数值
const LARGEST_TITLE_CHANGE = 20;

// 在 build 的页面里运行：标题画面先是黑色，1.6 秒之后一下子接近白色，并且每 0.7 秒发出一个短音，一局开始时停止。
// 它自己的变化与声音都和 script 的 mark 相似，录像仍然要让画面与声音同步
function showLightTitle() {
  const DARK_MILLISECONDS = 1600;
  const SOUND_EVERY_MILLISECONDS = 700;
  const SOUND_SECONDS = 0.1;
  const light = document.createElement('div');
  light.style.cssText = 'position:fixed;inset:0;background:#000;z-index:1000;pointer-events:none';
  const context = new AudioContext();
  const playSound = () => {
    // 还没有运行的 AudioContext 会把所有的音留到开始运行的那一刻
    if (context.state !== 'running') {
      context.resume();
      return;
    }
    const tone = new OscillatorNode(context, { frequency: 700 });
    tone.connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + SOUND_SECONDS);
  };
  const soundTimer = setInterval(playSound, SOUND_EVERY_MILLISECONDS);
  const sceneTimer = setInterval(() => {
    const scenes = window.game?.scene;
    if (scenes?.isActive('title') && !light.isConnected) {
      document.body.append(light);
      setTimeout(() => { light.style.background = '#fffaf0'; }, DARK_MILLISECONDS);
    }
    if (!scenes?.isActive('play')) return;
    light.remove();
    clearInterval(sceneTimer);
    clearInterval(soundTimer);
  }, 20);
}

// 在 build 的页面里运行。script 每创建一个 MediaStreamAudioSourceNode，这里同时创建一个没有变量引用的 twin。
// 标题画面出现之后创建许多马上不再使用的 element，直到浏览器的 garbage collection 清除了所有的 twin，FinalizationRegistry 报告每一次清除。
// 这要发生在录音的 AudioContext 开始运行之前，否则这个 build 没有检查到任何事，页面因此报告错误，script 停止
function collectGarbageOnTitle() {
  const ELEMENTS_PER_STEP = 20_000;
  const STEP_MILLISECONDS = 5;
  let twinCount = 0;
  let collectedCount = 0;
  const registry = new FinalizationRegistry(() => { collectedCount += 1; });
  const createSource = AudioContext.prototype.createMediaStreamSource;
  AudioContext.prototype.createMediaStreamSource = function createSourceAndTwin(stream) {
    registry.register(createSource.call(this, stream), 'twin');
    twinCount += 1;
    return createSource.call(this, stream);
  };
  const timer = setInterval(() => {
    if (twinCount > 0 && collectedCount === twinCount) {
      clearInterval(timer);
      return;
    }
    if (window.roundSound.context.state === 'running') {
      clearInterval(timer);
      throw new Error('no garbage collection ran before the sound recording');
    }
    if (!window.game?.scene.isActive('title')) return;
    for (let count = 0; count < ELEMENTS_PER_STEP; count += 1) document.createElement('div').append('text');
  }, STEP_MILLISECONDS);
}

const passed = (label) => console.log(`ok   ${label}`);
const run = (build, path, ...parameters) => spawnSync('node', [SCRIPT, 'round', gameFolder, build, path, ...parameters], { encoding: 'utf8' });
// 复制 build，并让它的页面另外运行 pageFunction
function copyBuildWith(pageFunction, name) {
  const folder = join(outputFolder, name);
  cpSync(buildFolder, folder, { recursive: true });
  appendFileSync(join(folder, 'index.html'), `<script>(${pageFunction})()</script>\n`);
  return folder;
}
const SECONDS_LABEL = 'Seconds in the recording: ';
const readRoundSeconds = (stdout) => JSON.parse(stdout.trim().split('\n').at(-1).slice(SECONDS_LABEL.length));
// ffmpeg 的 filter 把量出的数值写到 stderr
function measure(path, ...parameters) {
  const { status, stderr } = spawnSync('ffmpeg', ['-hide_banner', '-i', path, ...parameters, '-f', 'null', '-'], { encoding: 'utf8' });
  assert.equal(status, 0, stderr);
  return stderr;
}
// 一局里最响的一刻，单位是 dB
function checkRoundSound(path, { round_start: start, result }) {
  const [, loudest] = measure(path, '-ss', String(start), '-t', String(result - start), '-af', 'volumedetect').match(/max_volume: (-?[\d.]+) dB/);
  assert.ok(Number(loudest) > -20 && Number(loudest) <= 0, `the loudest moment of the round is ${loudest} dB`);
  return loudest;
}

mkdirSync(outputFolder);
const recorded = run(buildFolder, roundPath, ...playerOption);
assert.equal(recorded.status, 0, recorded.stderr);
const seconds = readRoundSeconds(recorded.stdout);

const { streams, format } = JSON.parse(
  execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', roundPath], { encoding: 'utf8' }),
);
const video = streams.find(({ codec_type: type }) => type === 'video');
const audio = streams.find(({ codec_type: type }) => type === 'audio');
assert.equal(streams.length, 2, 'one video stream and one audio stream');
assert.deepEqual(
  { codec: video.codec_name, pixels: video.pix_fmt, width: video.width, height: video.height, sound: audio.codec_name },
  { codec: 'h264', pixels: 'yuv420p', width: 1280, height: 720, sound: 'aac' },
);
const duration = Number(format.duration);
assert.ok(duration > seconds.result + 5, `the recording lasts ${duration} s and shows the result from second ${seconds.result}`);
passed(`the recording is ${duration.toFixed(1)} s of h264 at 1280 x 720 with aac sound, ${format.size} bytes`);
passed(`it holds the title, a round from second ${seconds.round_start} to ${seconds.result}, and the result screen`);

passed(`the round has sound, ${checkRoundSound(roundPath, seconds)} dB at its loudest moment`);

const collectedPath = join(outputFolder, 'collected.mp4');
const collected = run(copyBuildWith(collectGarbageOnTitle, 'garbage-collection-build'), collectedPath, ...playerOption);
assert.equal(collected.status, 0, collected.stderr);
const collectedLoudest = checkRoundSound(collectedPath, readRoundSeconds(collected.stdout));
passed(`a round has sound after a garbage collection on the title screen, ${collectedLoudest} dB at its loudest moment`);

// mpdecimate 去掉与前一张相同的画面，剩下的张数说明画面有多流畅
const roundSeconds = seconds.result - seconds.round_start;
const pictureCount = measure(roundPath, '-ss', String(seconds.round_start), '-t', String(roundSeconds), '-vf', 'mpdecimate', '-fps_mode', 'vfr', '-an')
  .match(/frame=\s*\d+/g).at(-1).match(/\d+/)[0];
const picturesPerSecond = Number(pictureCount) / roundSeconds;
assert.ok(picturesPerSecond >= LEAST_PICTURES_PER_SECOND, `${picturesPerSecond.toFixed(1)} different pictures each second`);
passed(`${picturesPerSecond.toFixed(1)} different pictures each second of the round`);

// 画面与声音是否同步，在标题画面从黑色变成接近白色并且有声音的 build 上检查：它与 script 的 mark 最相似
const marksPath = join(outputFolder, 'marks.mp4');
const marked = run(copyBuildWith(showLightTitle, 'light-title-build'), marksPath, '--player', fileURLToPath(new URL('./flash-and-tone-player.mjs', import.meta.url)));
assert.equal(marked.status, 0, marked.stderr);
// ffprobe 把 ffmpeg 的 filter 在每一帧量出的数值写成 JSON
const readMeasures = (source, key) =>
  JSON.parse(execFileSync(
    'ffprobe',
    ['-v', 'error', '-f', 'lavfi', '-i', source, '-show_entries', `frame=pts_time:frame_tags=${key}`, '-of', 'json'],
    { cwd: outputFolder, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
  )).frames
    .filter(({ tags }) => tags?.[key] !== undefined)
    .map((frame) => ({ time: Number(frame.pts_time), value: Number(frame.tags[key]) }));
const titleValues = readMeasures('movie=round.mp4,trim=duration=1,signalstats', 'lavfi.signalstats.YAVG').map(({ value }) => value);
const titleChange = Math.max(...titleValues) - Math.min(...titleValues);
assert.ok(titleChange <= LARGEST_TITLE_CHANGE, `the first second holds the title alone: its brightness changes by ${titleChange.toFixed(1)}`);
passed('the recording begins with the title, after the mark of the script');
const brightness = readMeasures('movie=marks.mp4,signalstats', 'lavfi.signalstats.YAVG');
assert.ok(brightness[0].value >= WHITE_BRIGHTNESS, `the light title has the brightness ${brightness[0].value}`);
const changes = brightness.filter(({ value }, index) => index > 0 && value >= WHITE_BRIGHTNESS !== brightness[index - 1].value >= WHITE_BRIGHTNESS);
// 游戏自己的白色闪光比 LEAST_WHITE_SECONDS 短，flash-and-tone-player.mjs 的白色画面持续 0.3 秒
const whiteTimes = changes
  .filter(({ time, value }, index) => value >= WHITE_BRIGHTNESS && changes[index + 1]?.time - time >= LEAST_WHITE_SECONDS)
  .map(({ time }) => time);
const toneTimes = readMeasures('amovie=marks.mp4,silencedetect=noise=-40dB:duration=0.5', 'lavfi.silence_end').map(({ value }) => value);
assert.ok(whiteTimes.length >= 5, `the recording shows ${whiteTimes.length} white pictures`);
const gaps = whiteTimes.map((whiteTime) => toneTimes.map((toneTime) => toneTime - whiteTime).toSorted((first, second) => Math.abs(first) - Math.abs(second))[0]);
assert.ok(gaps.every((gap) => Math.abs(gap) <= LARGEST_GAP_SECONDS), `each tone comes with its white picture: ${gaps.map((gap) => gap.toFixed(3)).join(', ')}`);
passed(`sound and picture are in step behind a title that turns light and has sound, ${gaps.length} tones come ${Math.min(...gaps).toFixed(3)} to ${Math.max(...gaps).toFixed(3)} s after their white picture`);

const bytesBefore = readFileSync(roundPath);
const again = run(buildFolder, roundPath);
assert.notEqual(again.status, 0);
assert.match(again.stderr, /exists/);
assert.ok(bytesBefore.equals(readFileSync(roundPath)));
passed('an existing recording stays as it is');
