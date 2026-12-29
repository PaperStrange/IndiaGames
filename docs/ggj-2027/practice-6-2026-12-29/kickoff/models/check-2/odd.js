import { PITCH_RULE, runPair } from './cats-rule.js';

// 用法: node odd.js '{"callPauseSeconds":0.8}'
const rule = { ...PITCH_RULE, ...JSON.parse(process.argv[2] ?? '{}') };
const far = (carry, robbery, chase, back, hold) => ({ kind: 'move', far: true, carry, robbery, chase, back, hold });
const act = { ...far(2, 2, 1, 0.5, 50), ...JSON.parse(process.argv[3] ?? '{}') };
const plans = {
  'far 2 1 0 .5 50': far(2, 1, 0, 0.5, 50), 'far 2 .5 0 .5 50': far(2, 0.5, 0, 0.5, 50), 'far 1 1 .5 1 50': far(1, 1, 0.5, 1, 50),
  'far 2 1 .5 .2 50': far(2, 1, 0.5, 0.2, 50), 'far 3 1 .5 .5 50': far(3, 1, 0.5, 0.5, 50), 'far 3 1 .5 .2 50': far(3, 1, 0.5, 0.2, 50),
  'far 2 2 1 .5 50': far(2, 2, 1, 0.5, 50), 'far 2 2 1 .2 50': far(2, 2, 1, 0.2, 50), 'far 5 1 .5 .2 50': far(5, 1, 0.5, 0.2, 50), 'far 2 1 .5 .5 0': far(2, 1, 0.5, 0.5, 0),
  'far 2 1 .5 .5 50': far(2, 1, 0.5, 0.5, 50), 'far 2 1 .5 .5 50 guard 1': { ...far(2, 1, 0.5, 0.5, 50), guard: 1 }, 'far 1 2 1 .5 50': far(1, 2, 1, 0.5, 50), 'far 1.5 2 1 .3 50': far(1.5, 2, 1, 0.3, 50),
  'near': { kind: 'move', far: false },
  'spot home 0': { kind: 'spot', offset: 0 }, 'spot home 100': { kind: 'spot', offset: 100 }, 'spot home 200': { kind: 'spot', offset: 200 },
  'spot away from 0': { kind: 'spot', offset: 0, away: true, from: 0 }, 'spot away from 10': { kind: 'spot', offset: 100, away: true, from: 10 },
  'spot away from 60': { kind: 'spot', offset: 100, away: true, from: 60 }, 'spot away from 70': { kind: 'spot', offset: 100, away: true, from: 70 },
  'undo': { kind: 'undo' },
};
for (const [name, plan] of Object.entries(plans)) {
  const total = runPair(plan, act, 100, rule, 7000);
  console.log(`${name}: wins ${total.a} loses ${total.b} draw ${total.draw} of 100; cats ${(total.livesA / 100).toFixed(1)} : ${(total.livesB / 100).toFixed(1)}; presses ${(total.pressesA / 100).toFixed(1)}`);
}
