import { defineConfig } from 'vite';
import packageInfo from './package.json' with { type: 'json' };

export default defineConfig({
  // 相对路径，导出的文件夹可以放在任意子路径下
  base: './',
  define: { __GAME_VERSION__: JSON.stringify(packageInfo.version) },
  build: { chunkSizeWarningLimit: 4000 },
});
