// 把所有运行压成一行一条的表：语言、控件、字号、溢出、拖动、旋转、动画与帧时间。
const fs = require('node:fs');
const path = require('node:path');

const RUNS_DIR = path.join(__dirname, 'runs');
const games = ['small-hours', 'keepers-frame', 'thirteenth-bell', 'toms-notebook'];
const variants = ['en-portrait', 'en-landscape', 'en-tablet', 'ja-portrait', 'ja-landscape', 'zh-portrait', 'zh-landscape', 'motion-full', 'motion-reduce'];

for (const game of games) {
  console.log(`\n### ${game}`);
  for (const variant of variants) {
    const file = path.join(RUNS_DIR, `${game}-${variant}.json`);
    if (!fs.existsSync(file)) continue;
    const record = JSON.parse(fs.readFileSync(file, 'utf8'));
    const summary = record.summary;
    const textSmall = summary.textUnder14;
    const playTexts = new Set(textSmall.map(item => item.sample));
    const drags = record.drags.map(drag => `${drag.step}:${drag.scrolledDuringDrag ? 'scroll' + drag.maxScrollDelta : 'still'}/cancel${drag.pointerCancel}`).join(' ');
    const rotation = record.rotation ? `rot ${record.rotation.from}->${record.rotation.to} headings=${record.rotation.headingsKept} focus=${record.rotation.focusKept} overflowAfter=${record.rotation.horizontalOverflowPxAfter}` : '';
    const lastNote = (record.notes ?? []).filter(note => note.result).at(-1);
    console.log(`${variant}: done=${record.completed} lang=${record.lang} steps=${record.steps.length} controls=${summary.controlCount} under44=${summary.under44.length} smallest=${summary.smallestControl?.minSide} minText=${summary.minTextPx} textStylesUnder14=${textSmall.length} distinctSmallStrings=${playTexts.size} overflowX=${summary.maxHorizontalOverflow.px} textOutside=${summary.textOutsideViewport.length} clipped=${summary.clippedText.length} covered=${summary.coveredTaps.length} drags=[${drags}] ${rotation} ${lastNote ? 'lastResult=' + lastNote.result.slice(0, 40) : ''}`);
    if (record.frames) {
      const byKind = {};
      for (const animation of record.animations) byKind[animation.kind] = (byKind[animation.kind] ?? 0) + 1;
      const long = record.animations.filter(animation => animation.durationMs > 1000 || animation.iterations === 'infinite');
      const longSummary = {};
      for (const animation of long) {
        const key = `${animation.kind} ${animation.name} ${animation.target} ${animation.durationMs}ms x${animation.iterations}`;
        longSummary[key] = (longSummary[key] ?? 0) + 1;
      }
      const runningEnd = record.steps.at(-1).motion?.running ?? [];
      const computed = record.steps.map(step => step.motion).filter(Boolean);
      const maxAnimated = Math.max(...computed.map(motion => motion.animated));
      const maxTransitioned = Math.max(...computed.map(motion => motion.transitioned));
      const maxRunning = Math.max(...computed.map(motion => motion.running.length));
      const infiniteRunning = new Set(computed.flatMap(motion => motion.running.filter(item => item.iterations === 'infinite').map(item => `${item.name}@${item.target}`)));
      console.log(`  frames=${JSON.stringify(record.frames)} gameRaf=${record.gameRafCalls} perSec=${Math.round(record.gameRafCalls / (record.durationMs / 1000))} animationsSeen=${record.animations.length} ${JSON.stringify(byKind)} maxAnimatedEls=${maxAnimated} maxTransitionEls=${maxTransitioned} maxRunning=${maxRunning} runningAtEnd=${runningEnd.length}`);
      console.log(`  infiniteRunning=${JSON.stringify([...infiniteRunning])}`);
      console.log(`  long(>1s or infinite)=${JSON.stringify(longSummary)}`);
      const waits = record.steps.filter(step => step.waitMs > 200).map(step => `${step.step} ${step.label} ${step.waitMs}ms`);
      console.log(`  waits>200ms=${JSON.stringify(waits)}`);
    }
  }
}
