// 用法：node run.cjs <game-id> <variant> [...]
// variant：en-portrait、en-landscape（两者都在路线中途旋转）、en-tablet、ja-portrait、ja-landscape、
// zh-portrait、zh-landscape、motion-full、motion-reduce
const { runRoute } = require('./lib.cjs');

const ROUTES = {
  'small-hours': require('./route-small-hours.cjs'),
  'keepers-frame': require('./route-keepers-frame.cjs'),
  'thirteenth-bell': require('./route-thirteenth-bell.cjs'),
  'toms-notebook': require('./route-toms-notebook.cjs'),
};

const VARIANTS = {
  'en-portrait': { device: 'phonePortrait', locale: 'en', rotate: true },
  'en-landscape': { device: 'phoneLandscape', locale: 'en', rotate: true },
  'en-tablet': { device: 'tablet', locale: 'en' },
  'ja-portrait': { device: 'phonePortrait', locale: 'ja' },
  'ja-landscape': { device: 'phoneLandscape', locale: 'ja' },
  'zh-portrait': { device: 'phonePortrait', locale: 'zh-Hans' },
  'zh-landscape': { device: 'phoneLandscape', locale: 'zh-Hans' },
  'motion-full': { device: 'desktop', locale: 'en', reducedMotion: 'no-preference', motion: true },
  'motion-reduce': { device: 'desktop', locale: 'en', reducedMotion: 'reduce', motion: true },
};

async function main() {
  const [gameId, ...variantNames] = process.argv.slice(2);
  const game = ROUTES[gameId];
  if (!game) throw new Error(`unknown game ${gameId}`);
  for (const variantName of variantNames) {
    const variant = VARIANTS[variantName];
    if (!variant) throw new Error(`unknown variant ${variantName}`);
    await runRoute({
      gameId, buildRoot: game.buildRoot, port: game.port,
      url: game.urlFor ? game.urlFor(variant.locale) : game.url,
      device: variant.device, locale: variant.locale, reducedMotion: variant.reducedMotion ?? 'no-preference',
      rotateAtStep: variant.rotate ? game.rotateAtStep : null,
      collectMotion: Boolean(variant.motion), sampleFrames: Boolean(variant.motion),
      routeSteps: game.steps, runName: `${gameId}-${variantName}`,
    });
  }
}

main().catch(error => { console.error(error); process.exit(1); });
