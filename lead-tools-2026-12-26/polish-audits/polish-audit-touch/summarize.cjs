// 打印一次或多次运行的摘要：控件、文字、溢出、拖动、旋转、动画与帧时间。
const fs = require('node:fs');
const path = require('node:path');

const RUNS_DIR = path.join(__dirname, 'runs');
const names = process.argv.slice(2);
const detail = process.env.DETAIL === '1';

for (const name of names) {
  const record = JSON.parse(fs.readFileSync(path.join(RUNS_DIR, `${name}.json`), 'utf8'));
  const summary = record.summary;
  console.log(`\n=== ${name} completed=${record.completed} steps=${record.steps.length} durationMs=${record.durationMs} lang=${record.lang} meta="${record.meta}"`);
  if (record.stoppedAt) console.log('stopped', JSON.stringify(record.stoppedAt));
  console.log('controls', summary.controlCount, 'smallest', JSON.stringify(summary.smallestControl));
  console.log('under44:\n  ' + summary.under44.join('\n  '));
  console.log('minText', summary.minTextPx, summary.minTextSample);
  console.log('textUnder14:\n  ' + summary.textUnder14.map(item => `${item.fontPx}px ${item.where} "${item.sample}" @${item.step}`).join('\n  '));
  console.log('maxOverflow', JSON.stringify(summary.maxHorizontalOverflow));
  console.log('textOutside', JSON.stringify(summary.textOutsideViewport.slice(0, 8)));
  console.log('controlsOutside', JSON.stringify(summary.controlsOutsideViewport.slice(0, 8)));
  console.log('clipped', JSON.stringify(summary.clippedText.slice(0, 8)));
  console.log('coveredTaps', JSON.stringify(summary.coveredTaps));
  console.log('notes', JSON.stringify(record.notes ?? []));
  for (const drag of record.drags) {
    console.log(`drag @${drag.step} ${drag.label}: scrolled=${drag.scrolledDuringDrag} maxScrollDelta=${drag.maxScrollDelta} zoomed=${drag.zoomedDuringDrag} touchmoves=${drag.moves} prevented=${drag.prevented} pointerMoves=${drag.pointerMoves} pointerCancel=${drag.pointerCancel} start=${drag.startTarget.element} touchAction=${JSON.stringify(drag.startTarget.touchActionChain)} before=${JSON.stringify(drag.before)} after=${JSON.stringify(drag.after)}`);
  }
  if (record.rotation) console.log('rotation', JSON.stringify(record.rotation));
  const waits = record.steps.filter(step => step.waitMs > 300).map(step => `${step.step} ${step.label} wait=${step.waitMs}`);
  console.log('waits>300ms', JSON.stringify(waits));
  console.log('callErrors', JSON.stringify(record.callErrors), 'errors', JSON.stringify(record.errors));
  console.log('console', JSON.stringify(record.console.filter(entry => entry.type !== 'log' && entry.type !== 'debug' && entry.type !== 'info').slice(0, 10)), 'logs', record.console.length);
  console.log('matchMedia', JSON.stringify(record.matchMediaQueries));
  if (record.frames) console.log('frames', JSON.stringify(record.frames), 'gameRafCalls', record.gameRafCalls);
  if (detail) {
    const hover = record.hoverRules;
    console.log('hover rules', hover.hover.length, 'without partner', hover.hover.filter(rule => !rule.hasPartner).length, 'reveal', JSON.stringify(hover.hover.filter(rule => rule.reveals.length)));
    console.log('hover without partner', JSON.stringify(hover.hover.filter(rule => !rule.hasPartner).map(rule => `${rule.selector} {${rule.properties.join(',')}} ${rule.media}`)));
    console.log('titled', JSON.stringify(hover.titled));
  }
}
