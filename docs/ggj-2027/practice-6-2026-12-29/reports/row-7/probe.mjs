// 读出结算画面里屋子的内容与文字大小，并为 owner 保存截图
import { mkdirSync } from 'node:fs';
import { chromium } from '../row-7/out-you-go/node_modules/playwright/index.mjs';
import { LOCALES } from '../row-7/out-you-go/src/locales.js';
import { openStepped, watch } from '../row-7/out-you-go/tests/page.mjs';
import { builtFileUrl, playToEnd, startRound } from '../row-7/out-you-go/tests/play.mjs';

const folder = new URL('./captures/', import.meta.url).pathname;
mkdirSync(folder, { recursive: true });

const browser = await chromium.launch();
for (const lang of LOCALES) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await watch(page, lang);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang, seed: 1 }), 60);
  // 截图之前走满一次画图的间隔
  const shoot = async (name) => {
    await stepper.step(60);
    await page.screenshot({ path: `${folder}${name}-${lang}.png` });
  };
  await shoot('title');
  await startRound(page, stepper);
  await stepper.step(6);
  await page.keyboard.press('KeyP');
  await stepper.waitForScene('pause');
  await shoot('pause');
  await page.keyboard.press('KeyP');
  await stepper.waitForScene('play');
  await playToEnd(page, stepper.step, { seed: 1, stepsPerDecision: 6 });
  await shoot('result');
  const report = await page.evaluate(() => {
    const over = window.game.scene.getScene('over');
    const list = over.children.list;
    const room = list.find(({ type }) => type === 'Container');
    const box = ({ x, y, width, height }) => ({ x, y, right: x + width, bottom: y + height });
    const parts = room.list.filter(({ type, texture }) => type === 'Image' && texture.key !== 'sampler-cloth').map((part) => ({ key: part.texture.key, ...box(part.getBounds()) }));
    const texts = list.filter(({ type, visible }) => type === 'Text' && visible).map((text) => ({ words: text.text, size: parseFloat(text.style.fontSize), ...box(text.getBounds()) }));
    const met = parts.flatMap((part) =>
      texts.filter((text) => part.x < text.right && text.x < part.right && part.y < text.bottom && text.y < part.bottom).map((text) => `${part.key} / ${text.words}`),
    );
    return {
      holes: over.result.holes.length,
      parts: parts.map(({ key }) => key),
      roomParts: [Math.min(...parts.map(({ x }) => x)), Math.min(...parts.map(({ y }) => y)), Math.max(...parts.map(({ right }) => right)), Math.max(...parts.map(({ bottom }) => bottom))],
      met,
      smallestText: Math.min(...texts.map(({ size }) => size)),
      motifs: list.filter(({ type, texture }) => type === 'Image' && texture.key.startsWith('motif')).length,
      seams: list.filter(({ type, visible, texture }) => type === 'Image' && visible && texture.key.startsWith('seam')).length,
      leader: over.result.leader,
    };
  });
  console.log(lang, JSON.stringify(report));
  await context.close();
}
await browser.close();
