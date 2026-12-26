import { PITCH_RULES, duel } from '../check-1/tub.mjs';

// 用法：node clock-rows.mjs '<rules JSON>'。补上 0.27 s 的一行；0.9、1.5 与 2.1 s 的计划 b 各玩 1000 局
const rules = { ...PITCH_RULES, ...JSON.parse(process.argv[2]) };
const act = { kind: 'act', height: 1, ahead: 0.7, wallDistance: 250, extra: 0 };
const rivals = {
  act,
  never: { kind: 'never' },
  reply: { ...act, kind: 'reply', extra: undefined },
  behind: { ...act, kind: 'behind', extra: undefined },
};
const show = (name, mine, other, rounds) => {
  const result = duel(rules, mine, other, rounds);
  console.log(`${name}, ${rounds} rounds: ${result.win} / ${result.loss} / ${result.draw}`);
};
const interval = rules.dryRise * rules.riseSeconds;
for (const [name, rival] of Object.entries(rivals)) {
  show(`clock ${interval} a / ${name}`, { ...act, kind: 'clock', interval }, rival, 200);
  show(`clock ${interval} b / ${name}`, { ...act, extra: interval }, rival, 200);
}
for (const extra of [interval, rules.riseSeconds, rules.tumbleSeconds, rules.protectedSeconds]) {
  show(`clock ${extra} b / act`, { ...act, extra }, act, 1000);
}
