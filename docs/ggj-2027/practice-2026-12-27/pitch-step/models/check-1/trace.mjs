import { RULE, playRound } from './rule.mjs';

// 打印 designer 对 quarter 一局的前 12 秒
const base = { breath: 1, dodge: false, onDark: 'flee', ownDark: 'run', press: 'own' };
const rule = { ...RULE, fullCandles: Number(process.argv[2]), roundSeconds: 14 };
const result = playRound(rule, [base, { ...base, breath: 0.2 }], 7, -1, (line) => console.log(line));
console.log(JSON.stringify(result));
