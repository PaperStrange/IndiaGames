// Open After Ten 的同一个时刻在三个 look 里的样子，device scale 2。
// 第一段：没有人操作，拍下三个人等待、光将熄灭时的头。第二段：同一个 bot、同一个 seed，拍下第一次卖出与第一个失去的客人。
// 用法：node last-look-shop.mjs
import { chromium, FRAMES, openGame, save, takeOverTime } from './lib.mjs';
import { DRIVERS } from './drivers.mjs';

const LOOKS = ['loud-slant', 'negative', 'house-lights'];
const STILL_SECONDS = [1, 4, 8, 10, 12];
const SHAKE_FRAMES = 10;
const SHAKE_STEPS = 3;
const browser = await chromium.launch();
const report = {};

async function shootLook(page, name) {
  await page.evaluate(() => window.probe.renderNow());
  await page.screenshot({ path: `${FRAMES}/look-shop-${name}-2x-1280x720.png` });
}

const readSeats = (page) =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    return play.state.seats.map((seat, index) =>
      seat === null ? null : { person: play.neighbourFigures[index]?.getData('person') ?? null, blocks: Math.ceil((seat.lightSecondsLeft / seat.lightSeconds) * 8) });
  });

for (const look of LOOKS) {
  const entry = { still: {}, shake: null, sale: null };
  report[look] = entry;
  {
    const { context, page } = await openGame(browser, 'ten', { scale: 2, parameters: { lang: 'en', seed: '5', look } });
    const { step } = await takeOverTime(page);
    await step(60);
    await shootLook(page, `${look}-title`);
    await page.keyboard.press('Space');
    let passed = 0;
    for (const second of STILL_SECONDS) {
      await step(second * 60 - passed);
      passed = second * 60;
      entry.still[second] = await readSeats(page);
      await shootLook(page, `${look}-waiting-second-${String(second).padStart(2, '0')}`);
    }
    await context.close();
  }
  {
    // 等到一个人只剩下一格或两格光，然后每 3 步（50 ms）拍一次
    const { context, page } = await openGame(browser, 'ten', { scale: 2, parameters: { lang: 'en', seed: '5', look } });
    const { step } = await takeOverTime(page);
    await step(60);
    await page.keyboard.press('Space');
    await step(12);
    let count = 12;
    while (!(await readSeats(page)).some((seat) => seat !== null && seat.blocks <= 2)) {
      await step(1);
      count += 1;
    }
    await step(12);
    entry.shake = { second: (count + 12) / 60, seats: await readSeats(page) };
    for (let index = 0; index < SHAKE_FRAMES; index += 1) {
      await shootLook(page, `${look}-shake-${String(index).padStart(2, '0')}`);
      await step(SHAKE_STEPS);
    }
    await context.close();
  }
  {
    const driver = DRIVERS['ten-practised'];
    const { context, page } = await openGame(browser, 'ten', { scale: 2, parameters: { lang: 'en', seed: '5', look } });
    const { step } = await takeOverTime(page);
    await page.evaluate((source) => {
      window.readDriver = new Function(`return (${source})`)();
    }, driver.read.toString());
    await step(60);
    await page.keyboard.press('Space');
    await step(12);
    const decide = driver.createPlayer(0);
    const servedOf = () => page.evaluate(() => window.game.scene.getScene('play').state.servedWays.length);
    const before = await servedOf();
    let steps = 0;
    while ((await servedOf()) === before && steps < 1800) {
      const view = await page.evaluate(() => window.readDriver());
      for (const code of decide(view).presses) await page.keyboard.press(code);
      await step(1);
      steps += 1;
    }
    entry.sale = { second: steps / 60, before, after: await servedOf() };
    for (let index = 0; index < 8; index += 1) {
      await step(index === 0 ? 1 : 5);
      await shootLook(page, `${look}-sale-${index}`);
    }
    await context.close();
  }
}
save('last-look-shop', report);
console.log(JSON.stringify(report, null, 1));
await browser.close();
