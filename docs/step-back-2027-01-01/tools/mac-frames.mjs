// Mac 的窗口里的几个时刻，device scale 2：Lift Your End! 的第三条街的开头，Mind the Neighbours 走路的时候，
// 以及每个文件的一局的开头。第三条街由真实的按键走到：前两局没有人操作，时钟走完。
// 也在这个窗口里读一次重叠，说明它们与 1280 x 720 的窗口里相同。
import { chromium, FRAMES, listTextOverlaps, openGame, readMasks, save, takeOverTime } from './lib.mjs';
import { DRIVERS } from './drivers.mjs';

const browser = await chromium.launch();
const viewport = { width: 1440, height: 780 };
const report = {};
const shootMac = async (page, name) => {
  await page.evaluate(() => window.probe.renderNow());
  await page.screenshot({ path: `${FRAMES}/${name}-mac-2x-1440x780.png` });
};
const overlapsOf = async (page) => listTextOverlaps(await readMasks(page)).filter(({ under }) => !/Rectangle|#0:/.test(under)).map(({ above, under, pixels }) => `${above} OVER ${under}: ${pixels}`);

{
  const { context, page } = await openGame(browser, 'lift', { viewport, scale: 2, parameters: { lang: 'en', seed: '5' } });
  const { step } = await takeOverTime(page);
  await step(30);
  for (const code of ['Space', 'Enter']) {
    await page.keyboard.press(code);
    await step(12);
  }
  await shootMac(page, 'lift-round-1-start');
  for (let round = 1; round <= 2; round += 1) {
    while (!(await page.evaluate(() => window.game.scene.isActive('over')))) await step(60);
    await step(160);
    await page.keyboard.press('Space');
    await step(12);
  }
  await shootMac(page, 'lift-round-3-truck-banner');
  report.liftTruckBanner = await overlapsOf(page);
  await context.close();
}
{
  const { context, page } = await openGame(browser, 'neighbours', { viewport, scale: 2, parameters: { lang: 'en', seed: '5' } });
  const { step } = await takeOverTime(page);
  await step(30);
  await page.keyboard.press('Space');
  await step(12);
  await shootMac(page, 'neighbours-day-1-start');
  const decide = DRIVERS['neighbours-newcomer'].createPlayer(0);
  const stateNow = () => page.evaluate(() => window.game.scene.getScene('play').state);
  let state = await stateNow();
  while (state.phase !== 'walk') {
    for (const code of decide({ state }).presses) await page.keyboard.press(code);
    await step(1);
    state = await stateNow();
  }
  for (const count of [18, 18, 12, 12, 12]) {
    await step(count);
    const at = (await stateNow()).elapsedSeconds.toFixed(2);
    await shootMac(page, `neighbours-first-walk-second-${at}`);
  }
  await context.close();
}
for (const game of ['dare', 'run', 'potato', 'ten']) {
  const { context, page } = await openGame(browser, game, { viewport, scale: 2, parameters: { lang: 'en', seed: '5' } });
  const { step } = await takeOverTime(page);
  await step(30);
  for (const code of DRIVERS[game === 'ten' ? 'ten-newcomer' : game].start) {
    await page.keyboard.press(code);
    await step(12);
  }
  await shootMac(page, `${game}-round-1-start`);
  report[game] = await overlapsOf(page);
  await step(240);
  await shootMac(page, `${game}-round-1-second-04`);
  await context.close();
}
save('mac-frames', report);
console.log(JSON.stringify(report, null, 1));
await browser.close();
