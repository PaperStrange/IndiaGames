import { readdirSync } from 'node:fs';
import { describeAsset } from '../src/asset-names.js';

// src/assets/ 里的每一个图画与录音，每一项的形状见 src/asset-names.js 的 describeAsset
export const readAssets = () =>
  readdirSync(new URL('../src/assets/', import.meta.url))
    .filter((file) => file !== 'README.md')
    .map(describeAsset);
