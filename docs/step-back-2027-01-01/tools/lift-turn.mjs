// Lift Your End!：在标题画面上用真实的按键转玻璃（玩家 1 按 W，玩家 2 按 ↓），再举起。每 0.1 秒读一次：
// 玻璃画出来的长度，以及每个人被玻璃、手臂与同伴盖住多少。上面一个人离我们更远，玻璃却画在他的后面。
import { chromium, createKeyHolder, openGame, readMasks, save, shoot, takeOverTime } from './lib.mjs';

const browser = await chromium.launch();
const rows = [];
for (const [name, turning, lifting] of [
  ['low', ['KeyW', 'ArrowDown'], []],
  ['raised', ['KeyW', 'ArrowDown'], ['Space', 'Enter']],
]) {
  const { context, page } = await openGame(browser, 'lift', { parameters: { lang: 'en', seed: '5' } });
  const { step } = await takeOverTime(page);
  const hold = createKeyHolder(page);
  await step(20);
  // 举起的键在标题画面上也是开始的键，所以一局里才举起：先开始一局，等车道关着的时候转
  for (const code of ['Space', 'Enter']) {
    await page.keyboard.press(code);
    await step(12);
  }
  const isWaiting = () => page.evaluate(() => window.game.scene.getScene('play').introSecondsLeft > 0);
  while (await isWaiting()) await step(1);
  await hold(new Set(lifting));
  await step(20);
  for (let count = 0; count <= 12; count += 1) {
    const { objects } = await readMasks(page);
    const state = await page.evaluate(() => {
      const { pose, workers } = window.game.scene.getScene('play').state;
      return { degrees: Math.round((Math.atan2(pose.along.y, pose.along.x) * 180) / Math.PI), height: workers.map(({ height }) => Math.round(height * 100) / 100) };
    });
    const find = (wanted) => objects.find((object) => object.name === wanted);
    const [one, two, pane, arms] = ['street.figures.0', 'street.figures.1', 'street.paneGraphics', 'street.armsGraphics'].map(find);
    const shareBy = (item, above) => (item === undefined || above === undefined ? 0 : Math.round(((item.coveredBy[above.index] ?? 0) / item.area) * 100));
    const row = { name, second: count / 10, ...state, paneBox: pane?.box, manOneUnderArms: shareBy(one, arms), manTwoUnderArms: shareBy(two, arms), manOneUnderManTwo: shareBy(one, two), manTwoUnderManOne: shareBy(two, one), paneUnderMenAndArms: Math.round((pane?.coveredShare ?? 0) * 100), frame: count % 3 === 0 ? await shoot(page, `lift-turn-${name}-second-${(count / 10).toFixed(1)}`) : null };
    rows.push(row);
    console.log(JSON.stringify(row));
    await hold(new Set([...turning, ...lifting]));
    await step(6);
  }
  await context.close();
}
save('lift-turn', rows);
await browser.close();
