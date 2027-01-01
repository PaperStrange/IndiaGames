// Open After Ten：坐着的人怎样动。每一步（1/60 秒）读出每个人的每一块的位置与贴图，没有人操作，所以人等到光熄灭。
// 也量出一刀的时间窗口：从第一道光出现到它经过刀，以及三种按下得到的回答。用法：node ten-people.mjs [look]
import { chromium, openGame, save, shoot, takeOverTime } from './lib.mjs';

const [look = 'loud-slant'] = process.argv.slice(2);
const browser = await chromium.launch();
const { page } = await openGame(browser, 'ten', { parameters: { lang: 'en', seed: '5', look } });
const { step } = await takeOverTime(page);
await step(30);
await page.keyboard.press('Space');
await step(6);

const read = () =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    return play.neighbourFigures.map((figure, seat) => {
      if (figure === null) return null;
      const neighbour = play.state.seats[seat];
      return {
        person: figure.getData('person'),
        litCount: Math.ceil((neighbour.lightSecondsLeft / neighbour.lightSeconds) * 8),
        figureY: figure.y,
        parts: figure.list.map((part) => ({ texture: part.texture?.key ?? part.type, frame: part.frame?.name ?? null, x: part.x, y: part.y, angle: part.angle, visible: part.visible })),
      };
    });
  });

const people = new Map();
let before = null;
for (let count = 0; count < 20 * 60; count += 1) {
  const now = await read();
  now.forEach((figure, seat) => {
    if (figure === null) return;
    const key = `${seat} ${figure.person} ${figure.litCount > 4 ? '5 to 8 blocks' : figure.litCount > 2 ? '3 or 4 blocks' : '1 or 2 blocks'}`;
    const entry = people.get(key) ?? { steps: 0, moves: 0, stillSteps: 0, distances: new Map(), frames: new Set(), frameChanges: 0 };
    entry.steps += 1;
    const last = before?.[seat];
    if (last !== null && last !== undefined && last.person === figure.person && last.figureY === figure.figureY) {
      let isMoving = false;
      figure.parts.forEach((part, index) => {
        const old = last.parts[index];
        if (old === undefined || !part.visible) return;
        const distance = Math.round(Math.hypot(part.x - old.x, part.y - old.y) * 10) / 10;
        if (distance > 0) {
          isMoving = true;
          const name = `part ${index} ${distance} px`;
          entry.distances.set(name, (entry.distances.get(name) ?? 0) + 1);
        }
        if (part.frame !== old.frame || part.texture !== old.texture) {
          isMoving = true;
          entry.frameChanges += 1;
        }
        entry.frames.add(`${part.texture}/${part.frame}`);
      });
      if (isMoving) entry.moves += 1;
      else entry.stillSteps += 1;
    }
    people.set(key, entry);
  });
  if (count % 30 === 0 && count < 900) await shoot(page, `ten-people-waiting-${look}-second-${(count / 60).toFixed(1).padStart(4, '0')}`);
  before = now;
  await step(1);
}
for (const [key, { steps, moves, distances, frameChanges }] of people) {
  if (steps < 60) continue;
  console.log(`${key}: ${(steps / 60).toFixed(1)} s, something changes in ${moves} steps (${(moves / (steps / 60)).toFixed(1)} a second), pictures swapped ${frameChanges}; ${[...distances].sort((one, other) => other[1] - one[1]).slice(0, 7).map(([name, count]) => `${name} x${count}`).join(', ')}`);
}
save(`ten-people-${look}`, [...people].map(([key, entry]) => ({ key, ...entry, distances: [...entry.distances], frames: [...entry.frames] })));
await browser.close();
