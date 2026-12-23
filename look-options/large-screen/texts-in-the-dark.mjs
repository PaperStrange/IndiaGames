// House lights：没有底板的文字身后有没有亮着的格子。两个玩家站在一起走过一个网格，所以全部的灯都打开；
// 每一处都数出碰到文字四周 READ_REACH 像素的格子。文字包括每一种尺寸、每一种语言与每一项教学。没有图片被保存或打开。
// 用法：STARTER=<templates/game-starter 的绝对路径> node texts-in-the-dark.mjs
// 运行之前在 STARTER 里执行 npm ci 与 npm run build。
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { STARTER } = process.env;
const fromStarter = (file) => import(pathToFileURL(join(STARTER, file)).href);
const { openStepped, watch } = await fromStarter('tests/page.mjs');
const { builtFileUrl, startRound } = await fromStarter('tests/play.mjs');
const { TEXT_SIZES } = await fromStarter('src/text-size.js');
const { LESSONS } = await fromStarter('src/lessons.js');
const { chromium } = createRequire(join(STARTER, 'package.json'))('playwright');

const LOCALES = ['en', 'ja', 'zh-Hans'];
// tests/look-measures.mjs 的 TEXT_GROUND_REACH
const READ_REACH = 6;

// 返回 { places, litTiles, touching }：位置的数量、亮着的格子的平均数，以及每一次碰到
function countTouching(reach) {
  const play = window.game.scene.getScene('play');
  play.scene.pause();
  const tiles = play.children.list.filter((object) => object.type === 'Image' && object.texture.key.startsWith('house-lights-tile-'));
  const texts = play.children.list.filter((object) => object.type === 'Text' && object.visible && object.style.backgroundColor === null);
  const touching = [];
  let places = 0;
  let litTiles = 0;
  let secondsLeft = 1e6;
  for (let x = 40; x <= 1240; x += 80) {
    for (let y = 40; y <= 680; y += 80) {
      const players = [x - 20, x + 20].map((playerX) => ({ x: playerX, y, isIn: true }));
      for (let update = 0; update < 2; update += 1) {
        secondsLeft -= 5;
        play.updateGround({ phase: 'playing', players, things: [], secondsLeft, reducedMotion: true });
      }
      places += 1;
      const lit = tiles.filter(({ visible }) => visible);
      litTiles += lit.length;
      for (const text of texts) {
        const { left, right, top, bottom } = text.getBounds();
        for (const tile of lit) {
          const isNear = tile.x + 28 > left - reach && tile.x - 28 < right + reach && tile.y + 28 > top + text.padding.top - reach && tile.y - 28 < bottom - text.padding.bottom + reach;
          if (isNear) touching.push(`${text.text} at tile ${tile.x},${tile.y}`);
        }
      }
    }
  }
  return { words: texts.map(({ text }) => text), places, litTiles: litTiles / places, touching: [...new Set(touching)] };
}

const browser = await chromium.launch();
for (const size of TEXT_SIZES) {
  for (const lang of LOCALES) {
    for (let learned = 0; learned < LESSONS.length; learned += 1) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
      await watch(page, `${size} ${lang}`);
      const stepper = await openStepped(page, builtFileUrl('dist', { look: 'house-lights', lang, seed: 1, size }));
      await startRound(page, stepper);
      await stepper.step(6);
      await page.evaluate((ids) => {
        const { lessons } = window.game.scene.getScene('play');
        for (const id of ids) for (const index of [0, 1]) lessons.learn(index, id);
      }, LESSONS.slice(0, learned).map(({ id }) => id));
      const { words, places, litTiles, touching } = await page.evaluate(countTouching, READ_REACH);
      console.log(`${size}, ${lang}: ${touching.length} lit tiles behind ${words.length} texts at ${places} places, ${litTiles.toFixed(1)} tiles lit on average (${words.join(' | ')})`);
      for (const line of touching) console.log(`    ${line}`);
      await page.close();
    }
  }
}
await browser.close();
