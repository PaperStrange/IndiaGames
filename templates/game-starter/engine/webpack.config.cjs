// 从 npm package phaser 的源文件生成 phaser.esm.min.js，游戏里的 import 'phaser' 读取的就是它（vite.config.js 的 alias）。
// entry、DefinePlugin 与 TerserPlugin 的选项和 Phaser 自己的 config/webpack.dist.config.js 里名为 phaser-esm 的一份相同。
// 只有一个源文件不同：polyfills/requestVideoFrame.js 来自 rvfc-polyfill，那个 package 写的许可是 GPL-3.0，这里用 no-video-polyfill.js 代替它
const path = require('node:path');
const webpack = require('webpack');
const TerserPlugin = require('terser-webpack-plugin');

const phaserFolder = path.dirname(require.resolve('phaser/package.json'));
const { version } = require('phaser/package.json');

module.exports = {
  experiments: { outputModule: true },
  mode: 'production',
  context: path.join(phaserFolder, 'src'),
  entry: { 'phaser.esm.min': './phaser-esm.js' },
  output: { path: __dirname, filename: '[name].js', library: { type: 'module' } },
  performance: { hints: false },
  optimization: {
    minimizer: [
      new TerserPlugin({
        extractComments: false,
        terserOptions: { format: { comments: false }, compress: true, ie8: false, ecma: 6, warnings: false },
      }),
    ],
  },
  plugins: [
    new webpack.DefinePlugin({
      'typeof CANVAS_RENDERER': JSON.stringify(true),
      'typeof WEBGL_RENDERER': JSON.stringify(true),
      'typeof WEBGL_DEBUG': JSON.stringify(false),
      'typeof EXPERIMENTAL': JSON.stringify(false),
      'typeof FEATURE_SOUND': JSON.stringify(true),
    }),
    new webpack.NormalModuleReplacementPlugin(/\/polyfills\/requestVideoFrame$/, path.join(__dirname, 'no-video-polyfill.js')),
    // 在压缩以后才写上这一行，所以它留在文件里
    new webpack.BannerPlugin({
      banner: `Phaser ${version} without src/polyfills/requestVideoFrame.js, built by engine/webpack.config.cjs. Licences: public/phaser-licenses.txt`,
      stage: webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT,
    }),
  ],
};
