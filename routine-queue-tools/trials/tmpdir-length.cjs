// 对每一个 TMPDIR 长度启动一次 Chromium，记录成功或失败，以及 SingletonSocket 链接指向的路径长度
// 参数：放测试目录的绝对路径（要短）、最小长度、最大长度
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const [root, shortest, longest] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];

(async () => {
  for (const channel of [undefined, 'chromium']) {
    for (let length = shortest; length <= longest; length += 1) {
      const folder = path.join(root, 'x'.repeat(length - root.length - 1));
      fs.mkdirSync(folder, { recursive: true });
      const result = await chromium
        .launch({ channel, env: { ...process.env, TMPDIR: folder } })
        .then(async (browser) => {
          const names = fs.readdirSync(folder).join(' ');
          await browser.close();
          return `started | ${names}`;
        }, (error) => `stopped | ${error.message.split('\n').filter((line) => /too long|Socket/.test(line)).join(' ').slice(0, 220)}`);
      console.log(`${channel ?? 'default'} | TMPDIR ${folder.length} characters | ${result}`);
    }
  }
})();
