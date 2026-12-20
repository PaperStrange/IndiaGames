import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, begin, contribute, arrange, testAssembly, sealAssembly, editObject, assemblyText, keepsakeSvg, ARRANGEMENTS } from '../play/state.js';
import { LOCALES, graphemes, message } from '../play/locales.js';
import { view } from '../play/views.js';

function pair(sceneIndex = 0, mode = 'pair') {
  let state = {...begin(fresh(), mode), sceneIndex, step:'build-a'};
  state = contribute(state, 'a teaspoon');
  assert.equal(state.step, 'pass-build-b');
  state = contribute({...state,step:'build-b'}, 'a ribbon');
  assert.equal(state.step, 'assemble');
  return state;
}

test('two actual contributions and an explicit placement/test are required to seal', () => {
  let state = {...fresh(),step:'build-a'};
  assert.equal(contribute(state,'  '),state);
  assert.equal(arrange(state,'over'),state);
  state = contribute(state,'a spoon');
  assert.equal(sealAssembly(state),state);
  state = contribute({...state,step:'build-b'},'a sock');
  assert.equal(testAssembly(state),state);
  assert.equal(arrange(state,'not-a-position'),state);
  state = arrange(state,'beside');
  assert.equal(sealAssembly(state),state);
  state = sealAssembly(testAssembly(state));
  assert.equal(state.step,'action'); assert.equal(state.assembled,true);
  assert.equal(state.answers[0],null,'private predictions are not an assembly prerequisite');
});

test('all scenes have three distinct consequences in every locale', () => {
  for (const locale of LOCALES) for (const sceneIndex of [0,1,2]) {
    const outcomes = ARRANGEMENTS.map(position => {
      const state = testAssembly(arrange(pair(sceneIndex),position));
      const result = assemblyText(state,locale);
      assert(result.includes(state.objects[0])); assert(result.includes(state.objects[1]));
      assert(view(state,'date',locale).includes(result));
      return result;
    });
    assert.equal(new Set(outcomes).size,3);
  }
});

test('moving or replacing either contribution invalidates the tested agreement but preserves writing', () => {
  const source = {...testAssembly(arrange(pair(),'over')),lines:['A remembered this','B remembered that']};
  const moved = arrange(source,'under');
  assert.equal(moved.tested,false); assert.equal(sealAssembly(moved),moved);
  for (const person of [0,1]) {
    const changed = contribute(editObject(source,person),'a new object');
    assert.equal(changed.step,'assemble'); assert.equal(changed.tested,false);
    assert.deepEqual(changed.lines,source.lines);
    assert.notEqual(assemblyText(changed),assemblyText(source));
    assert.equal(source.objects[person],person ? 'a ribbon' : 'a teaspoon','previous state remains immutable');
  }
});

test('tested places stay tried across a move until either object is replaced', () => {
  const moved = arrange(testAssembly(arrange(pair(),'beside')),'under');
  assert.deepEqual(moved.triedPlaces,['beside']);
  assert.deepEqual(testAssembly(arrange(testAssembly(moved),'beside')).triedPlaces,['beside','under']);
  assert.deepEqual(contribute(editObject(moved,1),'a ribbon').triedPlaces,['beside'],'saving the same object keeps the invention');
  assert.deepEqual(contribute(editObject(moved,0),'a new object').triedPlaces,[]);
});

test('finished keepsake can be revised without discarding either private memory', () => {
  const state = {...pair(), arrangement:'beside', tested:true, assemblyReturn:'keepsake',lines:['A private detail','B private detail']};
  const sealed = sealAssembly(state);
  assert.equal(sealed.step,'keepsake'); assert.deepEqual(sealed.lines,state.lines);
});

test('40-grapheme objects and exported decisions are escaped, while predictions stay private', () => {
  const object = 'か\u3099👩🏽‍🚀'.repeat(30);
  let state = contribute({...fresh(),step:'build-a'},object);
  assert.equal(graphemes(state.objects[0]).length,40);
  state = contribute({...state,step:'build-b'},'<button & moon>');
  state = sealAssembly(testAssembly(arrange(state,'under')));
  state = {...state,answers:[{choice:'secret choice',guess:'private prediction'},null]};
  for (const locale of LOCALES) {
    const svg = keepsakeSvg(state,'date',locale);
    assert(svg.includes('&lt;button &amp; moon&gt;'));
    assert(svg.includes(message(locale,'workshop.museum.under.label')));
    assert(!svg.includes('private prediction')); assert(!svg.includes('secret choice'));
  }
});

test('solo rehearsal offers every assembly outcome and labels the same complete artifact honestly', () => {
  for (const position of ARRANGEMENTS) {
    const state=sealAssembly(testAssembly(arrange(pair(0,'solo'),position)));
    assert.equal(state.assembled,true);
    assert(keepsakeSvg(state,'date').includes('SOLO REHEARSAL'));
  }
});
