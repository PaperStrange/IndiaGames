// 把一次运行的 results.json 压缩成每步一行，便于写报告时核对数字。
const fs = require('node:fs');

const file = process.argv[2];
const record = JSON.parse(fs.readFileSync(file, 'utf8'));
record.steps.forEach((step, index) => {
  // 按钮颜色过渡在每次点击都会出现，单独列出会淹没其他动画
  const animations = step.animations
    .filter(a => !/color$/.test(a.name))
    .map(a => `${a.name}(${a.target.split('.')[0]}) ${a.durationMs}ms${a.iterations === 'infinite' ? ' infinite' : ''}`);
  const live = step.liveIn300.map(l => `${l.where.split('.')[0]} ${l.how}`);
  console.log([
    `${index + 1}. ${step.label}`,
    `first ${step.firstMutationMs}ms m300 ${step.mutationsIn300}`,
    `text+${step.textAddedCount}/-${step.textRemovedCount}`,
    `draws300 ${step.drawsIn300} lastDraw ${step.lastDrawMs}`,
    `anim [${[...new Set(animations)].join('; ')}]`,
    `live [${live.join('; ')}]`,
    `audio ${step.audio.length}`,
    `focus ${step.activeElement.split(' ')[0]}`,
    `cap ${step.capture}`,
  ].join(' | '));
});
console.log('browser', record.browserVersion, 'audio total', record.totals.audioEvents.length, 'AudioContext available', record.totals.audioContextExists, 'media elements', record.totals.mediaElements);
console.log('console', JSON.stringify(record.console.filter(entry => entry.type !== 'warning')));
