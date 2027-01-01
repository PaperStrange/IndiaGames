// Open After Ten：一刀早或者晚多少还算对，画面怎样回答；教学的那一行什么时候不见。
// 每一次打开同样的一夜，第一个人到了之后，在光经过刀的时刻加上 offset 秒按下空格。用法：node ten-cut.mjs
import { chromium, openGame, save, shoot, takeOverTime } from './lib.mjs';

const browser = await chromium.launch();
const results = [];
for (const offset of [-0.3, -0.2, -0.16, -0.14, 0, 0.14, 0.16, 0.2, 0.3]) {
  const { context, page } = await openGame(browser, 'ten', { parameters: { lang: 'en', seed: '5' } });
  const { step } = await takeOverTime(page);
  await step(30);
  await page.keyboard.press('Space');
  await step(2);
  const read = () => page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const { state, rules, glow, knife, lessons } = play;
    return { glowSeconds: state.glowSeconds, passSeconds: rules.knife.passSeconds, hasPiece: state.seats[state.place] !== null, cuts: state.seats[state.place]?.cuts ?? null, way: state.seats[state.place]?.way ?? null, glowX: Math.round(glow.x), glowWidth: Math.round(glow.displayWidth), knifeX: Math.round(knife.x), clean: state.cleanCuts, dull: state.dullCuts, lesson: lessons.text.visible ? lessons.text.text : null, texts: window.probe.listLeaves().filter(({ isShown, object }) => isShown && object.type === 'Text').map(({ object }) => object.text) };
  });
  let view = await read();
  while (!view.hasPiece || view.glowSeconds < view.passSeconds + offset - 1e-6) {
    await step(1);
    view = await read();
  }
  const before = view;
  if ([-0.14, 0, 0.2].includes(offset)) await shoot(page, `ten-cut-offset-${offset}-before`);
  await page.keyboard.press('Space');
  await step(6);
  const after = await read();
  if ([-0.14, 0, 0.2].includes(offset)) await shoot(page, `ten-cut-offset-${offset}-after`);
  const answer = after.texts.filter((text) => !before.texts.includes(text));
  results.push({ offset, way: before.way, cuts: before.cuts, distance: before.glowX - before.knifeX, glowWidth: before.glowWidth, outcome: after.clean > 0 ? 'cut' : after.dull > 0 ? 'missed' : 'nothing', answer, lessonBefore: before.lesson, lessonAfter: after.lesson });
  console.log(JSON.stringify(results.at(-1)));
  await context.close();
}
save('ten-cut', results);
await browser.close();
