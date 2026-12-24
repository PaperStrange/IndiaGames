import { readdirSync } from 'node:fs';
import { describeAsset } from '../src/asset-names.js';

// src/assets/ 里的每一个图画与录音，每一项的形状见 src/asset-names.js 的 describeAsset。
// 名称以点开头的文件是电脑自己写的，例如 Mac 的 .DS_Store，build 也不读它们
export const readAssets = () =>
  readdirSync(new URL('../src/assets/', import.meta.url))
    .filter((file) => file !== 'README.md' && !file.startsWith('.'))
    .map(describeAsset);
