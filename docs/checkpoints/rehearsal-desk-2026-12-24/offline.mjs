// 用法: unshare -rn node offline.mjs <stick-folder> <build-index.html> <film.mp4>：没有网络时，从文件地址打开游戏与录像
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { networkInterfaces } from 'node:os';

const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const [gamePath, filmPath] = process.argv.slice(2);
console.log('network interfaces that are up:', Object.keys(networkInterfaces()));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });

const game = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const requests = [];
game.on('pageerror', (error) => errors.push(error.message));
game.on('request', (request) => { if (!/^(file|data|blob):/.test(request.url())) requests.push(request.url()); });
await game.goto(`${pathToFileURL(gamePath).href}?lang=en`);
const waitForScene = (key) => game.waitForFunction((scene) => window.game?.scene.isActive(scene), key, { timeout: 150_000 });
await waitForScene('title');
await game.waitForTimeout(1000);
const openedAt = Date.now();
// 一个人用两只手开始两个人的一局
await game.keyboard.press('Space');
await game.keyboard.press('Enter');
await waitForScene('play');
console.log(`one person starts the round for two after ${((Date.now() - openedAt) / 1000).toFixed(1)} s`);
let presses = 0;
while (await game.evaluate(() => window.game.scene.isActive('play'))) {
  await game.keyboard.press(presses % 2 ? 'Enter' : 'Space');
  presses += 1;
  await game.waitForTimeout(1500);
}
await waitForScene('over');
const texts = await game.evaluate(() => {
  const textsOf = (object) => (Array.isArray(object.list) ? object.list.flatMap(textsOf) : object.visible && object.text ? [object.text] : []);
  return window.game.scene.getScene('over').children.list.flatMap(textsOf);
});
console.log('result screen:', JSON.stringify(texts));
await game.waitForTimeout(4000);
await game.keyboard.press('Space');
await game.keyboard.press('Enter');
await waitForScene('play');
console.log('another round starts by a key; page errors:', errors.length, 'requests to a server:', requests.length);
await game.close();

const film = await browser.newPage();
await film.goto(pathToFileURL(filmPath).href);
const played = await film.evaluate(async () => {
  const video = document.querySelector('video');
  if (video.readyState < 1) await new Promise((resolve) => video.addEventListener('loadedmetadata', resolve, { once: true }));
  const ended = new Promise((resolve) => video.addEventListener('ended', resolve, { once: true }));
  video.currentTime = 0;
  await video.play();
  await ended;
  return { seconds: video.duration, width: video.videoWidth, audioBytes: video.webkitAudioDecodedByteCount, error: video.error?.message ?? null };
});
console.log('the film played to its end:', JSON.stringify(played));
await browser.close();
