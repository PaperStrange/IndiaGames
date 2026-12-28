import * as Phaser from 'phaser';
import { PAGE_COLORS, PALETTE } from './art.js';
import { KEY_OWNERS } from './controls.js';
import { writeDescription } from './description.js';
import { initI18n, onLocaleChange, t } from './i18n.js';
import { followIdleTime } from './idle.js';
import { hideRestingPointer } from './mouse-pointer.js';
import { BootScene } from './scenes/boot-scene.js';
import { DemoScene } from './scenes/demo-scene.js';
import { OverScene } from './scenes/over-scene.js';
import { PauseScene } from './scenes/pause-scene.js';
import { PlayScene } from './scenes/play-scene.js';
import { TitleScene } from './scenes/title-scene.js';
import { startSessionLog } from './session-log.js';
import { startAudio } from './sounds.js';
import { countSteps, FIRST_REST_MILLISECONDS, STEP_MILLISECONDS, STEPS_PER_SECOND } from './steps.js';
import { hasAudience } from './text-size.js';
import { TUNING } from './tuning.js';

// URL 开关：?lang=en|ja|zh-Hans 指定语言，?seed=7 让随机序列可以重现，?debug 显示 physics body，
// ?look=<id> 换一个 look（由 art.js 读取），?size=large 使用大屏幕的文字尺寸（由 text-size.js 读取）
const params = new URLSearchParams(window.location.search);

for (const [name, color] of Object.entries(PAGE_COLORS)) document.documentElement.style.setProperty(`--${name}`, color);

const turnHint = document.getElementById('turn-hint');

// <html lang> 跟随当前 locale，浏览器按照它为日文与中文挑选字形
onLocaleChange((locale) => {
  document.documentElement.lang = locale;
  turnHint.textContent = t('turnHint');
  writeDescription();
});
await initI18n();

// Phaser 的循环在屏幕的每一帧调用一次 loop.callback。这里把一帧换算成整数的步（见 steps.js）：
// 一帧里的最后一步画到屏幕上，它前面的步只计算；一步也没有走完的帧保留屏幕上的画面
class SteppedGame extends Phaser.Game {
  start() {
    super.start();
    let restMilliseconds = FIRST_REST_MILLISECONDS;
    let stepAt = this.loop.time;
    this.loop.callback = (frameAt, frameMilliseconds) => {
      const counted = countSteps(restMilliseconds, frameMilliseconds);
      restMilliseconds = counted.restMilliseconds;
      for (let stepsLeft = counted.stepCount; stepsLeft > 0; stepsLeft -= 1) {
        stepAt += STEP_MILLISECONDS;
        if (stepsLeft === 1) this.step(stepAt, STEP_MILLISECONDS);
        else this.headlessStep(stepAt, STEP_MILLISECONDS);
      }
    };
  }
}

const game = new SteppedGame({
  type: Phaser.AUTO,
  parent: 'game',
  width: TUNING.view.width,
  height: TUNING.view.height,
  backgroundColor: PALETTE.ground,
  // autoFocus 为 false：游戏在加载时没有 window.focus() 调用。
  // 宿主页面用 permissions policy 限制 focus-without-user-activation 时，那样的调用会成为 console error
  autoFocus: false,
  seed: [params.get('seed') ?? String(Date.now())],
  // 整个页面进入全屏，竖着拿设备时的提示也留在画面上
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: document.documentElement },
  physics: { default: 'arcade', arcade: { fps: STEPS_PER_SECOND, debug: params.has('debug') } },
  // preventDefaultDown 为 false：canvas 上的 mousedown 保留浏览器的默认行为。
  // 游戏嵌入别的页面的 frame 时，玩家的第一次点击让这个 frame 获得键盘焦点。
  // 拖动鼠标时页面文字保持未选中，由 index.html 里的 user-select: none 负责
  // activePointers 为 4：两个玩家时每人在自己的半边最多用两根手指（转向与 dash）
  input: { gamepad: true, activePointers: 4, mouse: { preventDefaultDown: false } },
  // 声音全部由 Tone.js 负责（见 sounds.js），Phaser 自带的 sound manager 不启动
  audio: { noAudio: true },
  // 每次 draw call 只用一个 texture。Phaser 4.2.1 在一次 draw call 里放多个 texture 时，shader 用 == 比较插值得到的编号，
  // 倾斜的图形与文字会缺少像素。Canvas renderer 没有这个设置
  callbacks: {
    postBoot: ({ renderer }) => {
      if (renderer.type === Phaser.WEBGL) renderer.renderNodes.setMaxParallelTextureUnits(1);
    },
  },
  // 列表里靠后的 scene 画在靠前的上面：演示在标题画面的后面
  scene: [BootScene, DemoScene, TitleScene, PlayScene, PauseScene, OverScene],
});

// 声音从浏览器算作用户手势的第一次输入开始，与这次输入在游戏里有没有动作无关。
// 按键是 keydown，鼠标是 pointerdown，触摸是 pointerup 与 touchend
for (const type of ['keydown', 'pointerdown', 'pointerup', 'touchend']) {
  window.addEventListener(type, () => startAudio(), { capture: true });
}

// 竖着拿的触屏设备（viewport 高度大于宽度）：显示横过来的提示，并暂停正在进行的一局。
// 设备横过来之后提示消失，因为这个提示而暂停的一局继续；玩家自己暂停的一局保持暂停
let pausedForTurn = false;
function followOrientation() {
  const turnNeeded = navigator.maxTouchPoints > 0 && window.innerHeight > window.innerWidth;
  if (turnHint.hidden === turnNeeded) turnHint.hidden = !turnNeeded;
  if (turnNeeded && game.scene.isActive('play')) {
    game.scene.getScene('play').pauseRound();
    pausedForTurn = true;
  }
  if (!turnNeeded && pausedForTurn) {
    pausedForTurn = false;
    if (game.scene.isActive('pause')) game.scene.getScene('pause').resumeRound();
  }
}
// 每一个 game step 之后检查一次，也覆盖竖着拿时用键盘开始的一局
game.events.on(Phaser.Core.Events.POST_STEP, followOrientation);

hideRestingPointer(game, TUNING.input.pointerRestSeconds);

// 长时间没有输入之后，无论在哪一个画面，都回到标题画面，从默认的 mode 开始；还没有人碰过的标题画面保持不变。
// 语言、文字的尺寸、音量与全屏也保持不变。文字的尺寸是 large 时，只有标题画面这样做：
// 观众看着的一局、暂停画面与结算画面由介绍游戏的人离开
const ROUND_SCENES = ['play', 'pause', 'over'];
function returnToTitle() {
  const { scene } = game;
  const openScenes = ROUND_SCENES.filter((key) => scene.isActive(key) || scene.isPaused(key));
  if (openScenes.length > 0 && hasAudience()) return;
  if (openScenes.length === 0 && scene.getScene('title').isUntouched()) return;
  for (const key of openScenes) scene.stop(key);
  scene.start('title', {});
}

// session build 的玩家与在场的人谈论他们看到的内容，所以每个画面一直保持到有人操作
if (__SESSION_BUILD__) startSessionLog(game, KEY_OWNERS, TUNING.input);
else followIdleTime(game, { seconds: TUNING.idle.titleSeconds, stickDeadZone: TUNING.input.stickDeadZone }, returnToTitle);

// 调试与浏览器测试都通过这个实例读取 scene 与状态
window.game = game;
