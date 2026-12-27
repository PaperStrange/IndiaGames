// 按 游戏 × 语言 × 视口 汇总所有运行的步骤（旋转后的步骤归到新视口）：最小字号、小于 14 px 的文字条数、小于 44 px 的控件、溢出。
const fs = require('node:fs');
const path = require('node:path');
const { aggregate } = require('./lib.cjs');

const RUNS_DIR = path.join(__dirname, 'runs');
const groups = new Map();
for (const file of fs.readdirSync(RUNS_DIR).filter(name => name.endsWith('.json') && !name.startsWith('frames'))) {
  const record = JSON.parse(fs.readFileSync(path.join(RUNS_DIR, file), 'utf8'));
  for (const step of record.steps) {
    if (!step.layout) continue;
    const key = `${record.gameId} | ${record.locale} | ${step.layout.viewport}`;
    if (!groups.has(key)) groups.set(key, { steps: [], runs: new Set() });
    groups.get(key).steps.push(step);
    groups.get(key).runs.add(record.runName);
  }
}
const verbose = process.env.VERBOSE === '1';
for (const key of [...groups.keys()].sort()) {
  const group = groups.get(key);
  const summary = aggregate({ steps: group.steps });
  const smallStrings = new Set(summary.textUnder14.map(item => item.sample)).size;
  const allTexts = group.steps.flatMap(step => step.layout.texts);
  const share = allTexts.length ? Math.round(allTexts.filter(text => text.fontPx < 14).length / allTexts.length * 100) : 0;
  console.log(`${key}: steps=${group.steps.length} minText=${summary.minTextPx} textNodesUnder14=${share}% distinctSmallStrings=${smallStrings} under44=${summary.under44.length} smallestControl=${summary.smallestControl?.minSide} overflowX=${summary.maxHorizontalOverflow.px} textOutside=${summary.textOutsideViewport.length} clipped=${summary.clippedText.length} runs=${[...group.runs].join(',')}`);
  if (verbose) {
    console.log('   under44: ' + summary.under44.join(' ; '));
    console.log('   smallest texts: ' + summary.textUnder14.slice(0, 6).map(item => `${item.fontPx}px ${item.where} "${item.sample.slice(0, 30)}"`).join(' ; '));
  }
}
