import { PITCH_RULE, runPair } from './cats-rule.js';

const act = { kind: 'move', far: true, carry: 2, robbery: 2, chase: 1, back: 0.5, hold: 50 };
const rows = [
  { emptyDrops: true }, { emptyDrops: true, guardCats: 3 },
  { emptyDrops: true, callPauseSeconds: 0.3, emptyPauseSeconds: 0.3 },
  { emptyDrops: true, guardCats: 3, callPauseSeconds: 0.3, emptyPauseSeconds: 0.3 },
  { emptyDrops: true, guardCats: 2, callPauseSeconds: 0.3, emptyPauseSeconds: 0.3 },
];
for (const change of rows) {
  const rule = { ...PITCH_RULE, ...change };
  const show = (name, a, b) => {
    const total = runPair(a, b, 100, rule, 500);
    return `${name} ${total.a}:${total.b}:${total.draw} cats ${(total.livesA / 100).toFixed(1)}:${(total.livesB / 100).toFixed(1)} moments ${(total.moments / 100).toFixed(0)} guards ${(total.guardsA / 100).toFixed(1)} useful ${(total.gaveA / 100).toFixed(1)}`;
  };
  console.log(JSON.stringify(change));
  console.log(' ', show('act', act, act));
  console.log(' ', show('stand', { kind: 'stand' }, act));
  console.log(' ', show('spot100', { kind: 'spot', offset: 100 }, act));
  console.log(' ', show('camp60', { kind: 'spot', offset: 100, away: true, from: 60 }, act));
  console.log(' ', show('clock a', { ...act, mode: 'clockA', interval: rule.callPauseSeconds }, act));
  console.log(' ', show('clock b', { ...act, mode: 'clockB', interval: rule.callPauseSeconds }, act));
  for (const guard of rule.guardCats > 0 ? [1, 2] : []) console.log(' ', show(`act guard ${guard}`, { ...act, guard }, act));
}
