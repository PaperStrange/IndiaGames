import { describeAsset } from './asset-names.js';

// src/assets/ 里人画的图画与人录的声音，写成 { 名称: data URI }。Vite 在 build 时读取整个文件夹，
// 所以它们在 index.html 里面，游戏运行的时候不需要请求任何文件。
// boot scene 读取它们，把内容交给 art.js 的 addPictures 与 sounds.js 的 addRecordings
const files = import.meta.glob(['./assets/*', '!./assets/README.md'], { eager: true, query: '?inline', import: 'default' });
const assets = Object.entries(files).map(([path, url]) => ({ ...describeAsset(path.split('/').at(-1)), url }));
const urlsOf = (wantedKind) => Object.fromEntries(assets.filter(({ kind }) => kind === wantedKind).map(({ name, url }) => [name, url]));

export const PICTURES = urlsOf('picture');
export const RECORDINGS = urlsOf('recording');
