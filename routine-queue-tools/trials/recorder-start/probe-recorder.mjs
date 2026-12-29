// 用法：node probe-recorder.mjs <game folder> <port> <with-silence | as-on-main>
// 在标题画面上量 MediaRecorder 的 start 事件，同时列出每一个连接到 destination 的 AudioContext
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [gameFolder, port, variant] = process.argv.slice(2);
const WAIT_MILLISECONDS = 15_000;
const importFromGame = (name) => import(pathToFileURL(createRequire(join(gameFolder, 'package.json')).resolve(name)).href);

const { preview } = await importFromGame('vite');
const server = await preview({
  root: join(gameFolder, 'dist'),
  configFile: false,
  logLevel: 'error',
  build: { outDir: '.' },
  preview: { host: '127.0.0.1', port: Number(port) },
});
const playwright = await importFromGame('playwright');
const browser = await playwright.default.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

await page.addInitScript((withSilence) => {
  const connect = AudioNode.prototype.connect;
  const context = new AudioContext();
  const output = context.createMediaStreamDestination();
  const gameSound = new GainNode(context, { gain: 0 });
  connect.call(gameSound, output);
  if (withSilence) {
    const silence = new ConstantSourceNode(context, { offset: 0 });
    connect.call(silence, output);
    silence.start();
  }
  const branches = [];
  window.probe = { context, stream: output.stream, branches };
  AudioNode.prototype.connect = function connectAndCollect(target, ...channels) {
    const connected = connect.call(this, target, ...channels);
    if (this.context instanceof AudioContext && target === this.context.destination) {
      const branch = this.context.createMediaStreamDestination();
      connect.call(this, branch);
      connect.call(context.createMediaStreamSource(branch.stream), gameSound);
      branches.push({ node: this.constructor.name, context: this.context, milliseconds: performance.now() });
    }
    return connected;
  };
}, variant === 'with-silence');

await page.goto(`${server.resolvedUrls.local[0]}?lang=en`);
await page.waitForFunction(() => window.game?.scene.isActive('title'));
await page.waitForTimeout(1500);

const result = await page.evaluate(async (waitMilliseconds) => {
  const { context, stream, branches } = window.probe;
  const branchesBefore = branches.map(({ node, context: owner, milliseconds }) => ({ node, state: owner.state, milliseconds: Math.round(milliseconds) }));
  await context.resume();
  const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
  const callAt = performance.now();
  const started = new Promise((resolve) => {
    recorder.addEventListener('start', () => resolve(Math.round(performance.now() - callAt)), { once: true });
  });
  recorder.start();
  const waited = new Promise((resolve) => {
    setTimeout(() => resolve('no start'), waitMilliseconds);
  });
  const startMilliseconds = await Promise.race([started, waited]);
  return { recordingContext: context.state, branchesBefore, startMilliseconds };
}, WAIT_MILLISECONDS);

console.log(JSON.stringify({ game: gameFolder.split('/').at(-1), variant, ...result }));
await browser.close();
await server.close();
