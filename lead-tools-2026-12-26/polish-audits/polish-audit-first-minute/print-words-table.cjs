// 把 out-<game-id>/steps.json 里的 route-words-table 整理成 markdown 表格行：每个画面一行，列出三种语言的总字数和两种视口的视口内字数
// 用法：node print-words-table.cjs <game-id>
const fs = require('fs');
const path = require('path');
const { OUT_ROOT } = require('./audit-lib.cjs');

const gameId = process.argv[2];
const steps = JSON.parse(fs.readFileSync(path.join(OUT_ROOT, `out-${gameId}`, 'steps.json'), 'utf8'));
const table = steps.find((s) => s.step === 'route-words-table');
const firstNumber = (text, index) => text.match(/\d+/g)[index];
console.log('| Screen | en words (desktop / in view desktop / in view phone) | ja characters | zh-Hans characters | overflow count (all six) |');
console.log('|---|---|---|---|---|');
for (const [screen, cells] of Object.entries(table)) {
  if (screen === 'step') continue;
  const cell = (lang) => `${firstNumber(cells[`desktop-${lang}`], 0)} / ${firstNumber(cells[`desktop-${lang}`], 1)} / ${firstNumber(cells[`phone-${lang}`], 1)}`;
  const overflowTotal = Object.values(cells).reduce((sum, text) => sum + Number(text.match(/overflow (\d+)/)[1]), 0);
  console.log(`| ${screen} | ${cell('en')} | ${cell('ja')} | ${cell('zh-Hans')} | ${overflowTotal} |`);
}
