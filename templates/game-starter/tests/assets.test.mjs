import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { PLAYER_LOOKS } from '../src/art.js';
import { describeAsset, readFiles } from '../src/asset-names.js';
import { EVENTS } from '../src/events.js';
import { findUncredited, readAssets } from './asset-files.mjs';

const CREDITS_HEADING = '\n## Credits\n';

test('the ending of a file says whether it is a picture or a recording, and every other file is refused by its name', () => {
  assert.deepEqual(describeAsset('mote.png'), { file: 'mote.png', name: 'mote', kind: 'picture' });
  assert.deepEqual(describeAsset('player-two.jpeg'), { file: 'player-two.jpeg', name: 'player-two', kind: 'picture' });
  assert.deepEqual(describeAsset('over.mp3'), { file: 'over.mp3', name: 'over', kind: 'recording' });
  for (const file of ['IMG_2031.HEIC', 'Mote.png', 'my drawing.png', 'voice.m4a', 'mote', 'mote.png.txt']) {
    assert.throws(() => describeAsset(file), (error) => error.message.startsWith(`src/assets/${file}: `));
  }
});

test('pictures and recordings that cannot be read are all named in one error, each with its reason', async () => {
  const read = async (url) => (await fetch(url)).json();
  const pictures = { mote: 'data:application/json,1', heart: 'data:application/json,2' };
  const recordings = { over: 'data:application/json,3' };
  const groupsOf = (pictureUrls, recordingUrls) => [
    { kind: 'picture', urls: pictureUrls, read },
    { kind: 'recording', urls: recordingUrls, read },
  ];
  assert.deepEqual(await readFiles(groupsOf(pictures, recordings)), [[['mote', 1], ['heart', 2]], [['over', 3]]]);

  const unreadable = 'data:application/json,{';
  const messageOf = (groups) =>
    readFiles(groups).then(
      () => assert.fail('every file is read'),
      ({ message }) => message.replaceAll(/\(SyntaxError: [^"]+?\)(?=[,;]|$)/g, '(reason)'),
    );
  assert.equal(
    await messageOf(groupsOf(pictures, { ...recordings, hello: unreadable, smash: unreadable })),
    'src/assets/: no recording can be read from the file of "hello" (reason), "smash" (reason)',
  );
  assert.equal(
    await messageOf(groupsOf({ ...pictures, shade: unreadable }, { over: unreadable })),
    'src/assets/: no picture can be read from the file of "shade" (reason); no recording can be read from the file of "over" (reason)',
  );
});

test('a file without a line in the credits and a file whose line names no licence are both found', () => {
  const credits = [
    '- `mote.png`: a lamp, drawn by a neighbour with a pencil; licence: CC BY 4.0',
    '- `over.mp3`: "Again!", spoken by a neighbour into a telephone',
    '- `heart.png`: a heart, drawn by a neighbour with a pencil; licence: ',
    'Every other picture is made by code; licence: MIT',
  ].join('\n');
  assert.deepEqual(findUncredited(['mote.png', 'over.mp3', 'heart.png', 'shade.png'], credits), {
    withoutLine: ['shade.png'],
    withoutLicence: ['over.mp3', 'heart.png'],
  });
});

test('every file in src/assets/ has a name of its own and its line with a licence in "Credits" of README.md', () => {
  const assets = readAssets();
  for (const { file, name, kind } of assets) {
    const sameNames = assets.filter((asset) => asset.name === name && asset.kind === kind).map((asset) => asset.file);
    assert.deepEqual(sameNames, [file], `one ${kind} has the name "${name}"`);
  }
  // 上传用的 source archive 带着 README.md，所以每个文件的来源与许可同它在一起
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.ok(readme.includes(CREDITS_HEADING), `README.md has the section "${CREDITS_HEADING.trim()}"`);
  const { withoutLine, withoutLicence } = findUncredited(assets.map(({ file }) => file), readme.slice(readme.indexOf(CREDITS_HEADING)));
  assert.deepEqual(withoutLine, [], 'these files of src/assets/ have no line in "Credits" of README.md');
  assert.deepEqual(withoutLicence, [], 'the lines of these files in "Credits" of README.md name no licence, for example "licence: CC BY 4.0"');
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
