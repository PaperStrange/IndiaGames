// Mind the Neighbours：工人怎样动，墙与房子走过他的时候盖住他多少像素，按键在一天的哪些时刻没有回答，画面里什么在闪。
// 用法：node neighbours-motion.mjs [days] [seed]
import { DRIVERS } from './drivers.mjs';
import { chromium, openGame, readMasks, save, shoot, takeOverTime } from './lib.mjs';

const [dayWords = '2', seed = '5'] = process.argv.slice(2);
const driver = DRIVERS['neighbours-newcomer'];
const browser = await chromium.launch();
const { page } = await openGame(browser, 'neighbours', { parameters: { lang: 'en', seed } });
const { step } = await takeOverTime(page);
await step(30);
await page.keyboard.press('Space');
await step(12);

// 一次按键之后立刻重新画出画面，数改变了的像素。规则的时间不前进
const pressAndCompare = (key) =>
  page.evaluate((name) => {
    const { renderer, canvas } = window.game;
    const read = () => {
      window.probe.renderNow();
      const data = new Uint8Array(canvas.width * canvas.height * 4);
      renderer.gl.readPixels(0, 0, canvas.width, canvas.height, renderer.gl.RGBA, renderer.gl.UNSIGNED_BYTE, data);
      return new Uint32Array(data.buffer);
    };
    window.beforePress = read();
    window.readAfter = () => {
      const after = read();
      let changed = 0;
      for (let at = 0; at < after.length; at += 1) if (after[at] !== window.beforePress[at]) changed += 1;
      return changed;
    };
    return name;
  }, key);

const describe = () =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const { state, worker, workerSide, plots, sky, lamps } = play;
    return {
      state,
      workerX: worker.x,
      workerSide,
      plots: plots.map(({ container }) => ({ x: container.x, visible: container.visible })),
      skyAlpha: sky.alpha,
      lamps: lamps.map(({ x, visible }) => ({ x, visible })),
      shake: window.game.scene.getScene('play').cameras.main.shakeEffect.isRunning,
    };
  });

const report = [];
for (let day = 1; day <= Number(dayWords); day += 1) {
  const decide = driver.createPlayer(day - 1);
  const phases = {};
  const sideJumps = [];
  const walks = [];
  const deadPresses = {};
  let skyFlashes = 0;
  let before = null;
  let walk = null;
  let lampChanges = 0;
  while (await page.evaluate(() => window.game.scene.isActive('play'))) {
    const now = await describe();
    const { state } = now;
    const isResting = state.phase === 'stand' && state.chipSecondsLeft > 0;
    const phase = isResting ? 'stand, chisel resting' : state.phase;
    if (state.isStarted) phases[phase] = (phases[phase] ?? 0) + 1;
    if (before !== null) {
      if (now.workerX !== before.workerX) sideJumps.push({ second: state.elapsedSeconds.toFixed(2), phase: state.phase, distance: Math.abs(now.workerX - before.workerX) });
      if (now.skyAlpha > 0 && before.skyAlpha === 0) skyFlashes += 1;
      lampChanges += now.lamps.filter(({ visible }, index) => visible !== before.lamps[index].visible).length;
    }
    if (state.phase === 'walk') {
      if (walk === null) {
        walk = { wall: state.wall.number, from: state.elapsedSeconds.toFixed(2), facesBackwards: now.workerSide === 1, steps: 0, workerMoved: 0, streetMoved: 0, fastest: 0, coveredByHouse: [] };
        walks.push(walk);
      }
      walk.steps += 1;
      const moved = Math.max(...now.plots.map(({ x, visible }, index) => (before?.plots[index].visible && visible ? Math.abs(x - before.plots[index].x) : 0)));
      if (moved < 200) {
        walk.streetMoved += moved;
        walk.fastest = Math.max(walk.fastest, moved * 60);
      }
      // 第 1 与第 2 次走路，每 4 步读一次像素
      if (walks.length <= 4 && walk.steps % 4 === 1) {
        const { objects } = await readMasks(page);
        const worker = objects.find(({ name }) => name === 'worker');
        const passing = Object.keys(worker === undefined ? {} : {});
        const touching = objects.filter(({ name, coveredBy }) => name.startsWith('plots.') && worker !== undefined && (coveredBy[worker.index] ?? 0) > 0).map(({ name, text, coveredBy }) => ({ name: text === null ? name : `"${text}"`, pixels: coveredBy[worker.index] }));
        if (touching.length > 0) walk.coveredByHouse.push({ second: state.elapsedSeconds.toFixed(2), share: Math.round((Math.max(...touching.map(({ pixels }) => pixels)) / worker.area) * 100) / 100, touching, passing });
        const behindPanel = objects.filter(({ name }) => name.startsWith('plots.')).flatMap(({ name, text, coveredBy }) => objects.filter(({ name: above, index }) => ['hammer', 'slots', 'keyText', 'hammerText'].includes(above) && (coveredBy[index] ?? 0) > 300).map(({ name: above, index }) => ({ under: text ?? name, above, pixels: coveredBy[index] })));
        if (behindPanel.length > 0) (walk.behindPanel ??= []).push({ second: state.elapsedSeconds.toFixed(2), behindPanel });
        if (walk.steps % 16 === 1) await shoot(page, `neighbours-walk-${day}-${walks.length}-step-${String(walk.steps).padStart(2, '0')}`);
      }
    } else walk = null;

    // 在每一种时刻试一次按键：画面有没有回答
    if (state.isStarted && (deadPresses[phase]?.length ?? 0) < 3 && Math.random() < 0.15 && !['stand'].includes(phase)) {
      const key = ['ArrowLeft', 'ArrowRight', 'Space'][(deadPresses[phase]?.length ?? 0) % 3];
      await pressAndCompare(key);
      await page.keyboard.press(key);
      const changed = await page.evaluate(() => window.readAfter());
      (deadPresses[phase] ??= []).push({ key, second: state.elapsedSeconds.toFixed(2), changedPixels: changed });
    } else {
      for (const code of decide({ state }).presses) await page.keyboard.press(code);
    }
    before = now;
    await step(1);
  }
  await step(160);
  const total = Object.values(phases).reduce((sum, count) => sum + count, 0);
  report.push({ day, phases, sideJumps, walks, deadPresses, skyFlashes, lampChanges });
  console.log(`day ${day}: ${total / 60} s`);
  for (const [phase, count] of Object.entries(phases)) console.log(`  ${phase}: ${(count / 60).toFixed(1)} s, ${Math.round((count / total) * 100)}%`);
  console.log(`  the worker changes his place in one step ${sideJumps.length} times: ${[...new Set(sideJumps.map(({ distance }) => distance))].join(', ')} px`);
  console.log(`  walks: ${walks.length}, facing backwards ${walks.filter(({ facesBackwards }) => facesBackwards).length}; the street moves ${Math.round(walks[0]?.streetMoved ?? 0)} px in a walk, at most ${Math.round(Math.max(0, ...walks.map(({ fastest }) => fastest)))} px a second; lamps appear or vanish ${lampChanges} times; the sky flashes ${skyFlashes} times`);
  for (const { from, coveredByHouse, behindPanel = [] } of walks) {
    for (const { second, share, touching } of coveredByHouse) console.log(`  walk from ${from}, at ${second}: the worker stands in front of ${touching.map(({ name, pixels }) => `${name} ${pixels} px`).join(', ')} (${share} of him)`);
    for (const { second, behindPanel: list } of behindPanel) console.log(`  walk from ${from}, at ${second}: ${list.map(({ under, above, pixels }) => `${under} behind ${above} ${pixels} px`).join(', ')}`);
  }
  for (const [phase, presses] of Object.entries(deadPresses)) console.log(`  presses during ${phase}: ${presses.map(({ key, changedPixels }) => `${key} ${changedPixels} px changed`).join('; ')}`);
  await page.keyboard.press('Space');
  await step(12);
}
save('neighbours-motion', report);
await browser.close();
