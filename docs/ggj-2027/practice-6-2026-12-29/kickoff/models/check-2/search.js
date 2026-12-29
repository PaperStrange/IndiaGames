import { PITCH_RULE, runPair } from './cats-rule.js';

// 用法: node search.js '{"callPauseSeconds":0.8}'
const rule = { ...PITCH_RULE, ...JSON.parse(process.argv[2] ?? '{}') };
const near = { kind: 'move', far: false };
for (const carry of [1, 2]) for (const robbery of [0.5, 1]) for (const chase of [0, 0.5]) for (const back of [0.5, 1]) for (const hold of [0, 50]) {
  const total = runPair({ kind: 'move', far: true, carry, robbery, chase, back, hold }, near, 60, rule, 3000);
  console.log(`carry ${carry} robbery ${robbery} chase ${chase} back ${back} hold ${hold}: far ${total.a} near ${total.b} draw ${total.draw} of 60`);
}
