import { PITCH_RULES, duel, turnedRounds } from './tub.mjs';

// 用法：node measure.mjs '<rules JSON>' '<act JSON>' <part>
// part: act（选 Act）、table（Q5、N1、N2、Q6）、ends（E1、E2）
const rules = { ...PITCH_RULES, ...JSON.parse(process.argv[2]) };
const act = { kind: 'act', ...JSON.parse(process.argv[3]) };
const part = process.argv[4];
const never = { kind: 'never' };
const reply = { ...act, kind: 'reply', extra: undefined };
const dodge = { ...act, kind: 'dodge', extra: undefined };
const behind = { ...act, kind: 'behind', extra: undefined };
const hold = { kind: 'hold' };
const mash = { kind: 'mash' };
const designerAct = { kind: 'act', height: 1 };
const clockTimes = [...new Set([rules.restSeconds, rules.riseSeconds, rules.tumbleSeconds, rules.longestLiftSeconds, rules.protectedSeconds])];
const show = (name, mine, other, rounds = 200) => {
  const result = duel(rules, mine, other, rounds);
  console.log(`${name}: ${result.win} / ${result.loss} / ${result.draw} | points ${result.points} own ${result.ownWater} early ${result.early} median ${result.median} times ${result.moments} | dead ${result.dead} rest+ ${result.deadWithRest} | longest ${result.seconds}`);
};
console.log(JSON.stringify({ rules: process.argv[2], act, part }));

if (part === 'act') {
  show('act / designer act', act, designerAct);
  show('act / hold', act, hold);
  show('designer act / hold', designerAct, hold);
  for (const height of [0.35, 0.62, 0.8, 1]) for (const wallDistance of [undefined, 180, 250, 320, 400]) show(`height ${height} seat ${wallDistance} / act`, { ...act, height, wallDistance }, act);
}
if (part === 'table') {
  const columns = { act, never, dodge, reply, behind };
  for (const [name, plan] of Object.entries(columns)) for (const [other, rival] of Object.entries(columns)) show(`${name} / ${other}`, plan, rival);
  show('1000 rounds, act / act', act, act, 1000);
  show('1000 rounds, clock rest b / act', { ...act, extra: rules.restSeconds }, act, 1000);
  show('hold / act', hold, act);
  show('mash / act', mash, act);
  show('quick 0.35 / act', { ...act, height: 0.35 }, act);
  for (const interval of clockTimes) {
    for (const [name, rival] of Object.entries({ act, never, reply, behind })) {
      show(`clock ${interval} a / ${name}`, { ...act, kind: 'clock', interval }, rival);
      show(`clock ${interval} b / ${name}`, { ...act, extra: interval }, rival);
    }
  }
}
if (part === 'ends') {
  const plans = { act, never, dodge, reply, behind, hold, mash };
  for (const interval of clockTimes) {
    plans[`clock ${interval} a`] = { ...act, kind: 'clock', interval };
    plans[`clock ${interval} b`] = { ...act, extra: interval };
  }
  let longest = 0;
  let pairs = 0;
  for (const mine of Object.values(plans)) for (const other of Object.values(plans)) {
    longest = Math.max(longest, Number(duel(rules, mine, other, 100).seconds));
    pairs += 1;
  }
  console.log(`E1: ${pairs} pairs, 100 rounds each, longest ${longest} s`);
  console.log('E2:', turnedRounds(rules, act));
}
