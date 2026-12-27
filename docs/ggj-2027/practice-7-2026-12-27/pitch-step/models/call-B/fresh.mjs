import { ACT, RULE, round } from './pot.mjs';

// N2 用 2000 个新的 seed，两种 rattle 使用相同的 seed
const act = { ...ACT, fear: 3, jab: 1, hop: 150 };
for (const rattle of [1.7, 1.5]) {
  const rule = { ...RULE, atPress: 1, evenSwap: 1, rattle, startDrops: 1, drops: 6, piece3: 8 };
  let early = 0;
  for (let k = 0; k < 2000; k++) if (round(rule, [act, act], 700000 + k).log.big.some((b) => b.moved === 8 && b.t <= 15)) early++;
  console.log(`rattle ${rattle}: eight pieces by second 15 in ${(early / 20).toFixed(1)}% of 2000 fresh rounds`);
}
