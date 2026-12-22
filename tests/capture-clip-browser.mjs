// 检查 scripts/capture-play.mjs 的 clip 命令：录下一段真实的游戏，再用 ffprobe 与 ffmpeg 读取写出的 MP4。
// 用法: node tests/capture-clip-browser.mjs <game-folder> <build-folder> <output-folder> [player-module]
//   build-folder 是 npm run build 写出的 dist/；output-folder 还不存在
// 通过说明短片的长度、大小和格式正确，没有声音，画面在变化。短片好不好懂由看它的人判断。
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/capture-play.mjs', import.meta.url));
const CLIP_SECONDS = 10;
const [gameFolder, buildFolder, outputFolder] = process.argv.slice(2, 5).map((path) => resolve(path));
const playerOption = process.argv[5] ? ['--player', process.argv[5]] : [];
const clipPath = join(outputFolder, 'clip.mp4');

const passed = (label) => console.log(`ok   ${label}`);
const run = (...parameters) => spawnSync('node', [SCRIPT, 'clip', gameFolder, buildFolder, ...parameters], { encoding: 'utf8' });

mkdirSync(outputFolder);

const tooLong = run(join(outputFolder, 'too-long.mp4'), '--from', '1000', ...playerOption);
assert.notEqual(tooLong.status, 0);
assert.match(tooLong.stderr, /the round ended after/);
assert.equal(existsSync(join(outputFolder, 'too-long.mp4')), false);
passed('a round that ends before the clip is complete stops the script, and no clip is written');

const recorded = run(clipPath, ...playerOption);
assert.equal(recorded.status, 0, recorded.stderr);
const { streams, format } = JSON.parse(
  execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', clipPath], { encoding: 'utf8' }),
);
assert.equal(streams.length, 1, 'one video stream and no sound');
const [video] = streams;
assert.deepEqual(
  { codec: video.codec_name, pixels: video.pix_fmt, width: video.width, height: video.height },
  { codec: 'h264', pixels: 'yuv420p', width: 1280, height: 720 },
);
assert.ok(Math.abs(Number(format.duration) - CLIP_SECONDS) < 0.1, `the clip lasts ${format.duration} s`);
passed(`the clip is ${format.duration} s of h264 at 1280 x 720 without sound, ${format.size} bytes`);

// 每秒取一帧：framemd5 的每一行以这一帧的 md5 结尾
const frames = execFileSync('ffmpeg', ['-v', 'error', '-i', clipPath, '-vf', 'fps=1', '-f', 'framemd5', '-'], { encoding: 'utf8' });
const frameHashes = frames.trim().split('\n').filter((line) => !line.startsWith('#')).map((line) => line.split(',').at(-1).trim());
assert.equal(frameHashes.length, CLIP_SECONDS);
assert.equal(new Set(frameHashes).size, CLIP_SECONDS);
passed('the ten pictures taken one second apart are all different');

const TEXTS_LABEL = 'Texts on the screen during the clip: ';
const readTexts = ({ stdout }) => JSON.parse(stdout.trim().split('\n').at(-1).slice(TEXTS_LABEL.length));
assert.ok(readTexts(recorded).length > 0);
passed(`the texts on the screen are listed: ${readTexts(recorded).join(' | ')}`);

const briefTextPlayer = fileURLToPath(new URL('./brief-text-player.mjs', import.meta.url));
const briefText = run(join(outputFolder, 'brief-text.mp4'), '--seconds', '2', '--player', briefTextPlayer);
assert.equal(briefText.status, 0, briefText.stderr);
assert.ok(readTexts(briefText).includes('BRIEF TEXT'), briefText.stdout);
passed('a text inside a Layer that shows for 0.2 s of a turn of 1 s is listed');

const bytesBefore = readFileSync(clipPath);
const again = run(clipPath, ...playerOption);
assert.notEqual(again.status, 0);
assert.match(again.stderr, /exists/);
assert.ok(bytesBefore.equals(readFileSync(clipPath)));
passed('an existing clip stays as it is');
