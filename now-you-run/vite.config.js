import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import packageInfo from './package.json' with { type: 'json' };

// 源码里的 import 'phaser' 读取这个文件，它由 npm run build:engine 从 npm package phaser 生成
const engineFile = fileURLToPath(new URL('engine/phaser.esm.min.js', import.meta.url));

// 源码所在的 commit，完整的 hash。这个文件夹里有还没有 commit 的改动时，或者 Git 不跟踪这个文件夹时，后面加上 '-dirty'。
// 在 .gitignore 忽略的文件夹里（例如 .scratch/ 里的一份 copy），git status 什么也不写出来，所以跟踪与改动分开来问
function readCommit() {
  const git = (...parameters) => execFileSync('git', parameters, { cwd: import.meta.dirname, encoding: 'utf8' }).trim();
  const isTracked = git('ls-files', '--', 'package.json') !== '';
  const isUnchanged = git('status', '--porcelain', '--', '.') === '';
  return `${git('rev-parse', 'HEAD')}${isTracked && isUnchanged ? '' : '-dirty'}`;
}

// 同一份源码有两种 build，每一种的 index.html 都是完整的游戏，双击就能打开：
//   vite build                 写到 dist/，公开的版本
//   vite build --mode session  写到 dist-session/，有人在场游玩时使用：带有 src/session-log.js 的记录，暂停与结算画面写出保存它的 0 键
export default defineConfig(({ mode }) => {
  const isSessionBuild = mode === 'session';
  return {
    // 相对路径，导出的文件夹可以放在任意子路径下
    base: './',
    plugins: [viteSingleFile()],
    resolve: { alias: { phaser: engineFile } },
    define: {
      __GAME_ID__: JSON.stringify(packageInfo.name),
      __GAME_VERSION__: JSON.stringify(packageInfo.version),
      __SESSION_BUILD__: JSON.stringify(isSessionBuild),
      // 只有 session build 写出 commit，所以公开的 build 在没有 Git 的文件夹里也能运行，例如解压出来的源码
      __GAME_COMMIT__: JSON.stringify(isSessionBuild ? readCommit() : null),
    },
    build: {
      outDir: isSessionBuild ? 'dist-session' : 'dist',
      // build 里从 node_modules 读取的全部 package 与它们的许可文字。引擎的许可文字在 public/phaser-parts-licenses.txt
      license: { fileName: 'third-party-notices.txt' },
    },
  };
});
