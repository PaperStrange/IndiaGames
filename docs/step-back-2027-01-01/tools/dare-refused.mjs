// Don't You Dare!：手边没有瓷器的时候按下动作键，画面与声音是否回答。用真实的按键打开朋友们玩过的那一个文件。
// 用法：node tools/dare-refused.mjs > data/dare-refused.txt
import { chromium, openGame, save, takeOverTime } from './lib.mjs';

const browser = await chromium.launch();
const { context, page, problems } = await openGame(browser, 'dare', { parameters: { lang: 'en', seed: '5' } });
const { step } = await takeOverTime(page);
await step(30);
for (const key of ['Digit2', 'Space', 'Enter']) {
  await page.keyboard.press(key);
  await step(2);
}
// 三秒的开场结束之后时钟才开始走
await step(200);

const read = () =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const marks = play.children.list.filter((object) => object.texture?.key === 'refused');
    return { catX: Math.round(play.state.cat.x), butlerX: Math.round(play.state.butler.x), visibleMarks: marks.filter(({ visible }) => visible).length };
  });

// 猫走到两件瓷器的中间（x 256 附近），两边的瓷器都超过她的 reach 60
await page.keyboard.down('KeyD');
let view = await read();
while (view.catX < 250) {
  await step(1);
  view = await read();
}
await page.keyboard.up('KeyD');
await step(1);

const lines = [];
for (const [who, key] of [['cat', 'Space'], ['butler', 'Enter']]) {
  await step(30);
  const before = await read();
  await page.keyboard.down(key);
  await step(2);
  const after = await read();
  await page.keyboard.up(key);
  await step(30);
  const later = await read();
  lines.push({ who, before, after, later });
  console.log(`${who}: marks in view before ${before.visibleMarks}, 2 steps after the press ${after.visibleMarks}, 30 steps later ${later.visibleMarks}; cat x ${before.catX}, butler x ${before.butlerX}`);
}
console.log(`Problems: ${problems.length}`);
save('dare-refused', lines);
await context.close();
await browser.close();
