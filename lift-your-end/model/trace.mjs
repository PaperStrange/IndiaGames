// 看一局的经过：node lift-your-end/model/trace.mjs <局名> <plan> <people> <seed> <到第几秒> [SECOND_VERSION 的名字,名字]
import { playRound } from './play.js';

const [roundName, plan, people, seed, untilSeconds, secondVersion] = process.argv.slice(2);
let nextPrintSeconds = 0;
playRound({
  roundName,
  plan,
  people,
  seed: Number(seed),
  roundNumber: 0,
  secondVersion: secondVersion === undefined ? [] : secondVersion.split(','),
  watch(before, after, events, inputs) {
    if (after.elapsedSeconds > Number(untilSeconds)) return;
    const important = events.filter((event) => event.type !== 'lift');
    if (after.elapsedSeconds < nextPrintSeconds && important.length === 0) return;
    nextPrintSeconds = after.elapsedSeconds + 0.2;
    const people = after.workers.map((worker, player) => `P${player + 1}(${worker.x.toFixed(0)},${worker.y.toFixed(0)} h${worker.height.toFixed(1)} keys ${inputs[player].x},${inputs[player].y},${inputs[player].lift ? 'L' : '-'})`);
    const vehicles = after.vehicles.map((vehicle) => `${vehicle.lane}:${vehicle.y.toFixed(0)}`).join(' ');
    console.log(after.elapsedSeconds.toFixed(2), people.join(' '), '|', vehicles, '|', important.map((event) => JSON.stringify(event)).join(' '));
  },
});
