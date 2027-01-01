// 六个文件的第一个画面：文字与它们的底占多少，最大的一个图占多少，每一段文字的位置。用法：node last-look-titles.mjs
import { chromium, GAMES, openGame, readMasks, save, takeOverTime } from './lib.mjs';

const browser = await chromium.launch();
const report = {};
for (const game of Object.keys(GAMES)) {
  const { context, page } = await openGame(browser, game, { parameters: { lang: 'en', seed: '5' } });
  const { step } = await takeOverTime(page);
  await step(120);
  const { objects } = await readMasks(page);
  const shown = objects.filter(({ isBackground }) => !isBackground);
  const words = shown.filter(({ type }) => type === 'Text');
  const pictures = shown.filter(({ type, texture }) => type !== 'Text' && texture !== null).sort((one, other) => other.area - one.area);
  const full = 1280 * 720;
  report[game] = {
    wordCount: words.reduce((sum, { text }) => sum + text.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length, 0),
    textCount: words.length,
    textShare: words.reduce((sum, { area }) => sum + area, 0) / full,
    pictures: pictures.slice(0, 4).map(({ texture, area, box }) => ({ texture, share: area / full, box })),
    texts: words.map(({ text, box }) => ({ text, box })),
  };
  const { wordCount, textCount, textShare, pictures: largest } = report[game];
  console.log(`${game}: ${wordCount} words in ${textCount} texts, plates and words ${(textShare * 100).toFixed(1)}% of the picture; largest pictures ${largest.map(({ texture, share, box }) => `${texture} ${(share * 100).toFixed(1)}% [${box}]`).join(', ')}`);
  for (const { text, box } of report[game].texts) console.log(`   [${box}] ${text.replaceAll('\n', ' / ')}`);
  await context.close();
}
save('last-look-titles', report);
await browser.close();
