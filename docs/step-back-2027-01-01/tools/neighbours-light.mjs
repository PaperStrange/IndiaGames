// Mind the Neighbours：画面的亮度怎样变。第一天的早晨、一面墙砸坏屋顶之后的 0.5 秒，以及第二天的路灯。
import { chromium, openGame, save, shoot, takeOverTime } from './lib.mjs';

const browser = await chromium.launch();
const { page } = await openGame(browser, 'neighbours', { parameters: { lang: 'en', seed: '5' } });
const { step } = await takeOverTime(page);
await step(30);
await page.keyboard.press('Space');
await step(2);

// 整个画面的平均相对亮度（WCAG 的公式），以及四种 ink 各占多少像素
const readLight = () =>
  page.evaluate(() => {
    window.probe.renderNow();
    const { renderer, canvas } = window.game;
    const data = new Uint8Array(canvas.width * canvas.height * 4);
    renderer.gl.readPixels(0, 0, canvas.width, canvas.height, renderer.gl.RGBA, renderer.gl.UNSIGNED_BYTE, data);
    const linear = Array.from({ length: 256 }, (unused, value) => (value <= 10 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
    let sum = 0;
    let [white, yellow, black] = [0, 0, 0];
    for (let at = 0; at < data.length; at += 4) {
      const [red, green, blue] = [data[at], data[at + 1], data[at + 2]];
      sum += 0.2126 * linear[red] + 0.7152 * linear[green] + 0.0722 * linear[blue];
      if (red > 240 && green > 240 && blue > 240) white += 1;
      else if (red > 240 && blue < 60) yellow += 1;
      else if (red < 30) black += 1;
    }
    const pixels = data.length / 4;
    const share = (count) => Math.round((count / pixels) * 1000) / 10;
    return { luminance: Math.round((sum / pixels) * 1000) / 1000, white: share(white), yellow: share(yellow), black: share(black) };
  });

const morning = [];
for (let index = 0; index < 40; index += 1) {
  const lit = await page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    return Math.floor(play.sceneSeconds / 0.35) % 2 === 0 && play.askedSide(play.state) !== 0;
  });
  morning.push(lit);
  await step(6);
}
const switches = morning.filter((isLit, index) => index > 0 && isLit !== morning[index - 1]).length;
console.log(`the first brick goes on and off ${switches} times in 4 seconds of the morning`);

await page.keyboard.press('ArrowRight');
await step(32);
await page.keyboard.press('ArrowRight');
const phaseNow = () => page.evaluate(() => window.game.scene.getScene('play').state.phase);
let guard = 0;
while ((await phaseNow()) !== 'fall') {
  await step(1);
  guard += 1;
  if (guard > 1200) throw new Error('the wall did not fall');
}
console.log('before the fall', await readLight());
while ((await phaseNow()) === 'fall') await step(1);
const flash = [];
for (let index = 0; index < 30; index += 1) {
  const light = await readLight();
  const { sky, shake } = await page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    return { sky: Math.round(play.sky.alpha * 100) / 100, shake: [play.cameras.main.shakeEffect.isRunning, Math.round(play.cameras.main.shakeEffect._offsetX ?? 0)] };
  });
  flash.push({ step: index, sky, shake, ...light });
  if (index % 4 === 0) await shoot(page, `neighbours-roof-flash-step-${String(index).padStart(2, '0')}`);
  await step(1);
}
for (const entry of flash) console.log(JSON.stringify(entry));
save('neighbours-light', { switches, flash });
await browser.close();
