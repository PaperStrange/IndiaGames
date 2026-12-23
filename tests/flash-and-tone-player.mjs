// tests/capture-round-browser.mjs 使用的 player module：游戏静音，每个 turn 在同一刻显示一张白色的画面并播放一个音。
// 检查在录像里比较两者的时间。没有玩家按动作键，这一局由时钟或者 shade 结束。
const MARK_MILLISECONDS = 300;
const PAUSE_MILLISECONDS = 1200;
let isMuted = false;

export default async function takeTurn(page) {
  if (!isMuted) {
    await page.keyboard.press('KeyM');
    isMuted = true;
  }
  await page.waitForTimeout(PAUSE_MILLISECONDS);
  await page.evaluate(async (markMilliseconds) => {
    window.toneContext ??= new AudioContext();
    await window.toneContext.resume();
    const { width, height } = window.game.scale;
    const scene = window.game.scene.getScene('play');
    if (!window.game.scene.isActive('play')) return;
    const picture = scene.add.rectangle(width / 2, height / 2, width, height, 0xffffff).setDepth(1000);
    const tone = new OscillatorNode(window.toneContext, { frequency: 1000 });
    tone.connect(window.toneContext.destination);
    tone.start();
    tone.stop(window.toneContext.currentTime + markMilliseconds / 1000);
    await new Promise((resolve) => setTimeout(resolve, markMilliseconds));
    picture.destroy();
  }, MARK_MILLISECONDS);
}
