import { readdirSync } from 'node:fs';
import { describeAsset } from '../src/asset-names.js';

// src/assets/ 里的每一个图画与录音，每一项的形状见 src/asset-names.js 的 describeAsset。
// 名称以点开头的文件是电脑自己写的，例如 Mac 的 .DS_Store，build 也不读它们
export const readAssets = () =>
  readdirSync(new URL('../src/assets/', import.meta.url))
    .filter((file) => file !== 'README.md' && !file.startsWith('.'))
    .map(describeAsset);

// 找出 credits 里没有自己一行的文件，与那一行没有写出许可的文件。一行在反引号之间写出文件的名称，并写出作者给的许可，例如 licence: CC BY 4.0
export const findUncredited = (files, credits) => {
  const lines = credits.split('\n');
  const entries = files.map((file) => ({ file, line: lines.find((line) => line.includes(`\`${file}\``)) }));
  const namesOf = (found) => found.map(({ file }) => file);
  return {
    withoutLine: namesOf(entries.filter(({ line }) => line === undefined)),
    withoutLicence: namesOf(entries.filter(({ line }) => line !== undefined && !/\blicence: *\S/i.test(line))),
  };
};
