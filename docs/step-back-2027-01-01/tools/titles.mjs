// 每个标题画面的重叠：同一个画面在 12 秒里每 0.5 秒读一次，三种字体。
// 字体 usual 是这台机器的 system-ui（Inter）；wide 是 DejaVu Sans，narrow 是 Liberation Sans，它们代替 Mac 上没有装在这里的 system-ui，
// 说明文字变宽或者变窄的时候画面还容得下多少。用法：node titles.mjs
import { chromium, GAMES, listTextOverlaps, openGame, readMasks, save, shoot, takeOverTime } from './lib.mjs';

const FONTS = { usual: null, wide: 'DejaVu Sans', narrow: 'Liberation Sans' };
const swapFont = (family) => `{
  const { prototype } = CanvasRenderingContext2D;
  const { get, set } = Object.getOwnPropertyDescriptor(prototype, 'font');
  Object.defineProperty(prototype, 'font', { configurable: true, get, set(value) { set.call(this, String(value).replace('system-ui', '"${family}"')); } });
}`;

const browser = await chromium.launch();
const results = [];
const jobs = Object.keys(GAMES).flatMap((game) => ['en', 'zh-Hans'].flatMap((lang) => Object.keys(FONTS).map((font) => ({ game, lang, font }))));
const run = async ({ game, lang, font }) => {
  const { context, page, problems } = await openGame(browser, game, { parameters: { lang, seed: '1' }, init: FONTS[font] === null ? [] : [swapFont(FONTS[font])] });
  const { step } = await takeOverTime(page);
  const worst = new Map();
  for (let half = 0; half <= 24; half += 1) {
    for (const found of listTextOverlaps(await readMasks(page), { smallest: 15 })) {
      const key = `${found.under} | ${found.above}`;
      if (found.pixels > (worst.get(key)?.pixels ?? 0)) worst.set(key, { ...found, atSeconds: half / 2 });
    }
    if (font === 'usual' && lang === 'en' && half % 4 === 0) await shoot(page, `${game}-title-second-${String(half / 2).padStart(2, '0')}`);
    await step(30);
  }
  results.push({ game, lang, font, problems, overlaps: [...worst.values()] });
  await context.close();
};
// 四个页面同时前进
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length > 0) await run(queue.shift());
}));
await browser.close();
results.sort((one, other) => `${one.game}${one.lang}${one.font}`.localeCompare(`${other.game}${other.lang}${other.font}`));
save('titles', results);
for (const { game, lang, font, problems, overlaps } of results) {
  console.log(`== ${game} ${lang} ${font} ${problems.join(' ; ')}`);
  for (const { under, above, pixels, shareOfUnder, shareOfAbove, atSeconds } of overlaps) console.log(`   ${pixels} px at ${atSeconds} s: ${above} OVER ${under} (${shareOfUnder} of the lower, ${shareOfAbove} of the upper)`);
}
