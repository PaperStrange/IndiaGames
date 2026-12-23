import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, initialMarks, newGarden, point, raster, saveGarden, loadGarden, validateGarden, SAVE_KEY, type Mark, type Store } from '../src/ink/engine.ts';
import { CATALOGS, LOCALES, preferredLocale } from '../src/ink/content.ts';
const mark = (coords: number[][], tool: 'draw' | 'erase' = 'draw'): Mark => ({ tool, points: coords.map(([x, y]) => point(x, y)) });
const channel = mark([[80,260],[160,260],[240,120],[630,120],[750,260]]);
const shelter = mark([[280,150],[570,150],[570,390],[280,390],[280,150]]);
const corridor = mark([[260,230],[590,230]], 'erase');
test('blank pages have specific unresolved goals', () => {
  assert.equal(evaluate(0, []).reason, 'dry'); assert.equal(evaluate(1, []).reason, 'exposed'); assert.equal(evaluate(2, []).reason, 'closed');
});
test('water follows connected geometry, reaches the seed, and reports a connected blot first', () => {
  assert.equal(evaluate(0, [channel]).reason, 'watered');
  const bad = mark([[80,260],[750,260]]); const result = evaluate(0, [bad]);
  assert.equal(result.reason, 'spill'); assert.ok(result.path.length > 20);
  assert.equal(evaluate(0, [bad, mark([[80,260],[750,260]], 'erase'), channel]).reason, 'watered');
  assert.equal(evaluate(0, [channel, mark([[610,90],[610,160]], 'erase')]).reason, 'dry');
});
test('separate strokes can join and pressure cannot change a geometric outcome', () => {
  const halves = [mark([[80,260],[240,120],[420,120]]), mark([[420,120],[630,120],[750,260]])];
  assert.equal(evaluate(0, halves).ok, true);
  assert.deepEqual(raster(0, [channel]), raster(0, [{ ...channel, points: channel.points.map(p => ({ ...p, pressure: 0 })) }]));
});
test('enclosure protects both sprouts, a gap leaks, and an ink repair closes it', () => {
  assert.equal(evaluate(1, [shelter]).reason, 'sheltered');
  const gap = mark([[400,120],[400,180]], 'erase'); const failure = evaluate(1, [shelter, gap]);
  assert.equal(failure.reason, 'exposed'); assert.ok(failure.path.length > 0);
  assert.equal(evaluate(1, [shelter, gap, mark([[365,150],[435,150]])]).reason, 'sheltered');
  assert.equal(evaluate(1, [shelter, mark([[370,270],[470,270]])]).reason, 'covered');
  assert.equal(evaluate(1, [mark([[300,200],[410,200],[410,330],[300,330],[300,200]])]).reason, 'exposed');
});
test('erasure opens both walls; bank damage is visible, repairable and not a hidden life cost', () => {
  assert.equal(evaluate(2, [corridor]).reason, 'free');
  assert.equal(evaluate(2, [mark([[260,230],[340,230]], 'erase')]).reason, 'closed');
  const damage = mark([[650,365],[790,365]], 'erase'); const bad = evaluate(2, [corridor, damage]);
  assert.equal(bad.reason, 'bank'); assert.ok(bad.integrity! < 85); assert.ok(bad.damaged!.length > 0);
  assert.equal(evaluate(2, [corridor, damage, initialMarks(2)[2]]).reason, 'free');
});
test('save validator bounds and protects data instead of trusting hostile or future schemas', () => {
  const g = newGarden(); g.folios[0].marks.push(channel); assert.deepEqual(validateGarden(g), g);
  assert.equal(validateGarden({ ...g, schema: 3 }), null); assert.equal(validateGarden({ ...g, page: 2 }), null);
  const malformed = newGarden(); malformed.folios[0].marks.push({ tool: 'draw', points: [{x: Infinity,y:2,pressure:.5}] }); assert.equal(validateGarden(malformed), null);
  const tooMany = newGarden(); tooMany.folios[0].marks = Array.from({length:121}, () => channel); assert.equal(validateGarden(tooMany), null);
  const data = new Map<string,string>(), store: Store = { getItem: k => data.get(k) ?? null, setItem: (k,v) => {data.set(k,v);}, removeItem: k => {data.delete(k);} };
  assert.equal(saveGarden(store,g), 'saved'); assert.equal(loadGarden(store).kind, 'saved');
  data.set(SAVE_KEY,'{"schema":3}'); assert.equal(saveGarden(store,g),'protected'); assert.equal(data.get(SAVE_KEY),'{"schema":3}');
  data.set(SAVE_KEY,'broken'); assert.equal(loadGarden(store).kind,'protected');
  const denied: Store = { getItem(){throw Error('denied');}, setItem(){throw Error('denied');}, removeItem(){throw Error('denied');} }; assert.equal(saveGarden(denied,g),'unavailable');
});
test('the texts say what this build does: saving names no AI, and no sentence promises pressure, glow or amber', () => {
  for (const locale of LOCALES) {
    assert.doesNotMatch(CATALOGS[locale].saveHint, /AI|人工|智能|知能/i);
    for (const message of Object.values(CATALOGS[locale])) assert.doesNotMatch(message, /pressure|glow|amber|筆圧|光る|黄色|压感|发光|琥珀/i);
  }
});
test('all messages exist in every locale; Traditional Chinese is not silently relabelled', () => {
  for (const locale of LOCALES) { assert.deepEqual(Object.keys(CATALOGS[locale]).sort(),Object.keys(CATALOGS.en).sort()); assert.ok(Object.values(CATALOGS[locale]).every(Boolean)); }
  assert.equal(preferredLocale(null,['zh-TW']),'en'); assert.equal(preferredLocale(null,['zh-CN']),'zh-Hans'); assert.equal(preferredLocale('ja',['en']),'ja');
});
