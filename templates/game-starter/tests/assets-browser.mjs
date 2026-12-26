// 把一张图画与一段录音放进这个游戏的一份 copy 的 src/assets/，build 之后从 file:// 地址打开那一个文件，用真实的按键玩一局。
// 通过说明：图画代替同名的 texture，按它自己的像素大小画在场地上；一局结束时听见的是录音；这个文件没有请求任何别的文件；
// 浏览器读不了的图画与录音让游戏停在开始的地方，错误里有它们的名称。
// 先运行 npm run build：检查把两次 build 写出的文件名互相比较。
// tests/assets/ 里的两个文件由 ffmpeg 生成：drawing.png 是四个不同颜色的长方形，voice.mp3 是 700 Hz 的正弦波，长 3 秒，音量很低
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { EVENTS } from '../src/events.js';
import { FIELD_TEXTURES } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, startRound, stepToResult } from './play.mjs';

const VOICE_HERTZ = 700;
const LARGEST_HERTZ_DIFFERENCE = 10;
// 一个像素与图画相同：每个颜色 channel 相差不超过 LARGEST_CHANNEL_DIFFERENCE
const LARGEST_CHANNEL_DIFFERENCE = 12;
const SMALLEST_SAME_SHARE = 0.9;
const COPIED = ['index.html', 'package.json', 'vite.config.js', 'engine/phaser.esm.min.js', 'public', 'src'];
const COPY_FOLDER = '.scratch/assets-check';

const inGame = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const DRAWING = 'tests/assets/drawing.png';
const VOICE = 'tests/assets/voice.mp3';
// 一个既不是图画也不是录音的文件
const UNREADABLE = 'package.json';
const pictureName = FIELD_TEXTURES[0];
const recordingName = EVENTS.over.sound;

// assets 是 { copy 的 src/assets/ 里的文件名: 这个游戏里的文件 }。游戏自己的 src/assets/ 留在 copy 的外面，所以 copy 里只有检查的文件
async function buildCopy(assets) {
  rmSync(inGame(COPY_FOLDER), { recursive: true, force: true });
  const ownAssets = inGame('src/assets');
  for (const path of COPIED) cpSync(inGame(path), inGame(`${COPY_FOLDER}/${path}`), { recursive: true, filter: (source) => source !== ownAssets });
  mkdirSync(inGame(`${COPY_FOLDER}/src/assets`));
  for (const [file, source] of Object.entries(assets)) cpSync(inGame(source), inGame(`${COPY_FOLDER}/src/assets/${file}`));
  await build({ root: inGame(COPY_FOLDER), configFile: inGame(`${COPY_FOLDER}/vite.config.js`), logLevel: 'warn' });
}

// 在 page.goto 之前调用。游戏送到扬声器的声音同时送到一个 AnalyserNode，window.readOutput() 返回此刻最响的频率与它的大小。
// Tone.js 让许多个 node 与 destination 相连，它们全部送到同一个 AnalyserNode
const listenToOutput = (page) =>
  page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    let analyser = null;
    AudioNode.prototype.connect = function connectAndListen(target, ...channels) {
      const result = connect.call(this, target, ...channels);
      if (this.context instanceof AudioContext && target === this.context.destination) {
        analyser ??= new AnalyserNode(this.context, { fftSize: 8192, smoothingTimeConstant: 0 });
        connect.call(this, analyser);
      }
      return result;
    };
    window.readOutput = () => {
      if (analyser === null) return { hertz: 0, decibels: -Infinity };
      const levels = new Float32Array(analyser.frequencyBinCount);
      analyser.getFloatFrequencyData(levels);
      const decibels = Math.max(...levels);
      return { hertz: (levels.indexOf(decibels) * analyser.context.sampleRate) / analyser.fftSize, decibels };
    };
  });

// 此刻画面上每一个使用 textureKey 的图形：它占用的大小，以及它的位置上有多少像素与图画相同。canvasScale 是一个 world 像素显示成多少 CSS 像素
const readDrawings = (page, textureKey, drawingUrl) =>
  page.evaluate(
    async ([key, url, largestDifference]) => {
      const drawing = new Image();
      drawing.src = url;
      await drawing.decode();
      const { width, height } = drawing;
      const readPixels = (source, left, top) => {
        const context = new OffscreenCanvas(width, height).getContext('2d');
        context.drawImage(source, -left, -top);
        return context.getImageData(0, 0, width, height).data;
      };
      const wanted = readPixels(drawing, 0, 0);
      const { game } = window;
      const figures = window.listFigures().others.filter((figure) => figure.texture.key === key);
      // canvas 的像素只在画出它们的同一个 task 里可以读取
      game.step(game.loop.time, 0);
      const shown = figures.map((figure) => {
        const bounds = figure.getBounds();
        const pixels = readPixels(game.canvas, bounds.left, bounds.top);
        const isSame = (pixel) => [0, 1, 2].every((channel) => Math.abs(pixels[pixel * 4 + channel] - wanted[pixel * 4 + channel]) <= largestDifference);
        const sameCount = Array.from({ length: width * height }, (unused, pixel) => isSame(pixel)).filter(Boolean).length;
        return { width: bounds.width, height: bounds.height, sameShare: sameCount / (width * height) };
      });
      return { width, height, shown, canvasScale: game.canvas.getBoundingClientRect().width / game.canvas.width };
    },
    [textureKey, drawingUrl, LARGEST_CHANNEL_DIFFERENCE],
  );

async function checkDrawing(page, { stepUntil }) {
  await stepUntil(`a "${pictureName}" is on the field`, 5, (key) => window.listFigures().others.some((figure) => figure.texture.key === key), pictureName);
  const drawingUrl = `data:image/png;base64,${readFileSync(inGame(DRAWING)).toString('base64')}`;
  const { width, height, shown, canvasScale } = await readDrawings(page, pictureName, drawingUrl);
  assert.equal(canvasScale, 1, 'at 1280 x 720 one world px is one CSS px');
  for (const figure of shown) assert.deepEqual([figure.width, figure.height], [width, height], 'the drawing takes as many world px as it has pixels');
  // 别的图形可以遮住其中的几个，所以至少有一个完整地画在场地上
  const largestShare = Math.max(...shown.map(({ sameShare }) => sameShare));
  assert.ok(largestShare >= SMALLEST_SAME_SHARE, `${(largestShare * 100).toFixed(0)}% of the pixels on the field are those of the drawing`);
  console.log(`ok   the drawing takes the place of "${pictureName}": ${shown.length} on the field, each ${width} x ${height} px as in its file, with ${(largestShare * 100).toFixed(0)}% of its pixels in their colours`);
}

async function checkVoice(page, stepper) {
  const readOutput = () => page.evaluate(() => window.readOutput());
  const isVoice = ({ hertz }) => Math.abs(hertz - VOICE_HERTZ) <= LARGEST_HERTZ_DIFFERENCE;
  await page.waitForFunction(() => window.readOutput().decibels > -100);
  const before = await readOutput();
  assert.ok(!isVoice(before), `before the end of the round the loudest tone is ${before.hertz.toFixed(0)} Hz, the voice is silent`);
  await stepToResult(stepper);
  await page.waitForFunction(([hertz, difference]) => Math.abs(window.readOutput().hertz - hertz) <= difference, [VOICE_HERTZ, LARGEST_HERTZ_DIFFERENCE]);
  console.log(`ok   the recording takes the place of the sound "${recordingName}": when the round ends, the loudest tone at the output goes from ${before.hertz.toFixed(0)} Hz to the ${VOICE_HERTZ} Hz of the recording`);
}

// copy 里有一张读不了的图画与一段读不了的录音，所以这个页面必须出错，不用 page.mjs 的 watch 打开它
async function checkUnreadable(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const [error] = await Promise.all([page.waitForEvent('pageerror'), page.goto(builtFileUrl(`${COPY_FOLDER}/dist`, { lang: 'en' }))]);
  for (const [kind, name] of [['picture', pictureName], ['recording', recordingName]]) {
    assert.ok(error.message.includes(`no ${kind} can be read from the file of "${name}" (`), `the page error names the ${kind}: ${error.message}`);
  }
  assert.equal(await page.evaluate(() => window.game.scene.isActive('title')), false, 'the title screen stays away');
  console.log(`ok   a picture and a recording that cannot be read stop the start of the game: ${error.message}`);
  await page.close();
}

await buildCopy({ [`${pictureName}.png`]: DRAWING, [`${recordingName}.mp3`]: VOICE });
assert.deepEqual(readdirSync(inGame(`${COPY_FOLDER}/dist`)).sort(), readdirSync(inGame('dist')).sort(), 'the build with a drawing and a recording writes the same files as the build of the game');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'a drawing and a recording');
  await listenToOutput(page);
  // blob: 是页面自己内存里的内容，Tone.js 用它建立计时的 worker
  const requests = [];
  page.on('request', (request) => new URL(request.url()).protocol !== 'blob:' && requests.push(request.url()));
  const url = builtFileUrl(`${COPY_FOLDER}/dist`, { lang: 'en', seed: 1 });
  const stepper = await openStepped(page, url);
  await startRound(page, stepper);
  await checkDrawing(page, stepper);
  await checkVoice(page, stepper);
  assert.deepEqual(requests, [url], 'the page reads one file, index.html');
  console.log('ok   both are inside index.html: the build writes the same files as without them, and the page reads index.html alone');
  await page.close();
  await buildCopy({ [`${pictureName}.png`]: UNREADABLE, [`${recordingName}.mp3`]: UNREADABLE });
  await checkUnreadable(browser);
  console.log('\nasset checks passed: no other page error, and no console error or failed request along the way');
} finally {
  await browser.close();
}
