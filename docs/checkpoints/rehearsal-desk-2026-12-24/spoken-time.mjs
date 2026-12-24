// 估计 session sheet 里口头语句的朗读时间。用法：node spoken-time.mjs <sheet.md>
import { readFileSync } from 'node:fs';

const WORDS_PER_MINUTE = 130;
const CHINESE_CHARACTERS_PER_MINUTE = 220;
const JAPANESE_CHARACTERS_PER_MINUTE = 300;
const SPOKEN_TO_THE_PAIR = ['A1', 'A2', 'A3', 'B', 'C', 'D', 'E', 'S', 'F', 'G', 'H', 'K', 'S', 'L', 'M', 'I'];

const rows = new Map(
  readFileSync(process.argv[2], 'utf8')
    .split('\n')
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .filter((cells) => cells.length === 6)
    .map(([, code, english, chinese, japanese]) => [code, { english, chinese, japanese }]),
);
const total = { english: 0, chinese: 0, japanese: 0 };
for (const code of SPOKEN_TO_THE_PAIR) {
  const { english, chinese, japanese } = rows.get(code);
  total.english += english.split(/\s+/).length / WORDS_PER_MINUTE;
  total.chinese += [...chinese].length / CHINESE_CHARACTERS_PER_MINUTE;
  total.japanese += [...japanese].length / JAPANESE_CHARACTERS_PER_MINUTE;
}
console.log(Object.entries(total).map(([language, minutes]) => `${language} ${minutes.toFixed(1)} minutes`).join(', '));
