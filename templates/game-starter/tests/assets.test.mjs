import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { PLAYER_LOOKS } from '../src/art.js';
import { describeAsset } from '../src/asset-names.js';
import { EVENTS } from '../src/events.js';
import { readAssets } from './asset-files.mjs';

const CREDITS_HEADING = '## Credits and tools';

test('the ending of a file says whether it is a picture or a recording, and every other file is refused by its name', () => {
  assert.deepEqual(describeAsset('mote.png'), { file: 'mote.png', name: 'mote', kind: 'picture' });
  assert.deepEqual(describeAsset('player-two.jpeg'), { file: 'player-two.jpeg', name: 'player-two', kind: 'picture' });
  assert.deepEqual(describeAsset('over.mp3'), { file: 'over.mp3', name: 'over', kind: 'recording' });
  for (const file of ['IMG_2031.HEIC', 'Mote.png', 'my drawing.png', 'voice.m4a', 'mote', 'mote.png.txt']) {
    assert.throws(() => describeAsset(file), (error) => error.message.startsWith(`src/assets/${file}: `));
  }
});

test('every file in src/assets/ has a name of its own and its line in "Credits and tools" of DESIGN.md', () => {
  const assets = readAssets();
  for (const { file, name, kind } of assets) {
    const sameNames = assets.filter((asset) => asset.name === name && asset.kind === kind).map((asset) => asset.file);
    assert.deepEqual(sameNames, [file], `one ${kind} has the name "${name}"`);
  }
  const design = readFileSync(new URL('../DESIGN.md', import.meta.url), 'utf8');
  assert.ok(design.includes(CREDITS_HEADING), `DESIGN.md has the section "${CREDITS_HEADING}"`);
  const credits = design.slice(design.indexOf(CREDITS_HEADING));
  const missing = assets.map(({ file }) => file).filter((file) => !credits.includes(`\`${file}\``));
  assert.deepEqual(missing, [], 'these files of src/assets/ have no line in "Credits and tools" of DESIGN.md');
});

test('every recording in src/assets/ is the sound of an event, and the source names every picture', () => {
  const assets = readAssets();
  const filesOf = (wantedKind, isUsed) => assets.filter(({ name, kind }) => kind === wantedKind && !isUsed(name)).map(({ file }) => file);
  const eventSounds = Object.values(EVENTS).map(({ sound }) => sound);
  assert.deepEqual(filesOf('recording', (name) => eventSounds.includes(name)), [], 'no event in src/events.js plays these recordings');

  const folder = new URL('../src/', import.meta.url);
  const sourceFiles = readdirSync(folder, { recursive: true }).filter((file) => file.endsWith('.js'));
  const source = sourceFiles.map((file) => readFileSync(new URL(file, folder), 'utf8')).join('\n');
  assert.deepEqual(filesOf('picture', (name) => source.includes(`'${name}'`)), [], 'no file in src/ names these pictures');
});

test('a player with a picture of one state has a picture of every state', () => {
  const pictures = readAssets().filter(({ kind }) => kind === 'picture').map(({ name }) => name);
  for (const [index, textureKeys] of PLAYER_LOOKS.entries()) {
    const wanted = Object.values(textureKeys);
    const given = wanted.filter((key) => pictures.includes(key));
    if (given.length > 0) assert.deepEqual(given, wanted, `src/assets/ has a picture of player ${index + 1} for every state`);
  }
});
