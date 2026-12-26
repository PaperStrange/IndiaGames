import { PITCH_RULES, duel } from './tub.mjs';

// 用法：node search.mjs '{"keptAtWall":1}'，比较不同起身高度的 "Act"
const rules = { ...PITCH_RULES, ...JSON.parse(process.argv[2] ?? '{}') };
const full = { kind: 'act', height: 1 };
const row = (name, plan, other) => {
  const { win, loss, draw, points, ownWater, early } = duel(rules, plan, other);
  console.log(`${name}: ${win} / ${loss} / ${draw}  points ${points} own ${ownWater} early ${early}`);
};
console.log(JSON.stringify(process.argv[2] ?? 'pitch'));
row('full itself', full, full);
row('hold', { kind: 'hold' }, full);
for (const height of [0.35, 0.62, 0.7, 0.8, 0.9]) row(`height ${height}`, { kind: 'act', height }, full);
for (const height of [0.62, 0.8, 1]) {
  for (const ahead of [0.5, 0.65]) {
    row(`height ${height} ahead ${ahead}`, { kind: 'act', height, ahead }, full);
    row(`height ${height} ahead ${ahead} seat 250`, { kind: 'act', height, ahead, wallDistance: 250 }, full);
  }
}
