// 读出一次游玩的数值。用法：npm run read:session -- <按 0 键保存的 session-*.json>
import { readFileSync } from 'node:fs';
import { describeMeasures } from './session-measures.mjs';

const [, , file] = process.argv;
if (file === undefined) throw new Error('usage: npm run read:session -- <session-*.json>');
for (const line of describeMeasures(JSON.parse(readFileSync(file, 'utf8')))) console.log(line);
