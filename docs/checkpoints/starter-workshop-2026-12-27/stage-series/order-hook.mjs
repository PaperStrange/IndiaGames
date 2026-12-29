// 用 node --import 加载：look-browser.mjs 打开的每一个页面里，play scene 的画图顺序不同，仓库里的文件保持不变。
//   RAISED_TEXTURE=mote,shade   使用这些 texture 的图形画在 depth 20，也就是全部文字的上面。HUD 里的标记留在原来的位置
//   LOWER_HUD=1                 HUD 的文字画在场地的图形下面
//   PLAYER_COUNT=1              只改变有这么多个玩家的一局，没有写的时候改变每一局
// 页面关闭时写出 "altered objects: N"，N 是改变了 depth 的次数，它证明这个 hook 起了作用
import { chromium } from 'playwright';

const settings = {
  textures: (process.env.RAISED_TEXTURE ?? '').split(','),
  lowersHud: process.env.LOWER_HUD === '1',
  playerCount: process.env.PLAYER_COUNT === undefined ? null : Number(process.env.PLAYER_COUNT),
};
const launch = chromium.launch.bind(chromium);
let alteredCount = 0;
process.on('exit', () => console.log(`altered objects: ${alteredCount}`));
chromium.launch = async (...options) => {
  const browser = await launch(...options);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...contextOptions) => {
    const context = await newContext(...contextOptions);
    await context.exposeFunction('countAltered', () => {
      alteredCount += 1;
    });
    await context.addInitScript(({ textures, lowersHud, playerCount }) => {
      const HUD_DEPTH = 10;
      const setDepth = (object, depth) => {
        if (object.depth === depth) return;
        object.setDepth(depth);
        window.countAltered();
      };
      const timer = setInterval(() => {
        const { game } = window;
        if (!game?.scene?.getScene('play')) return;
        clearInterval(timer);
        game.events.on('prestep', () => {
          const play = game.scene.getScene('play');
          if (playerCount !== null && play.state?.players.length !== playerCount) return;
          for (const object of play.children?.list ?? []) {
            if (object.type !== 'Text' && object.texture && textures.includes(object.texture.key) && object.depth !== HUD_DEPTH) setDepth(object, 20);
          }
          if (lowersHud) {
            for (const text of [play.timeText, play.pauseControl, ...(play.playerHuds ?? []).flatMap(({ parts }) => parts)]) if (text?.scene) setDepth(text, -0.5);
          }
        });
      }, 1);
    }, settings);
    return context;
  };
  return browser;
};
