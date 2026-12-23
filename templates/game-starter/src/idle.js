import * as Phaser from 'phaser';

const INPUT_EVENTS = ['keydown', 'keyup', 'pointerdown', 'pointerup'];

const isPadUsed = ({ buttons, axes }, stickDeadZone) => buttons.some(({ pressed }) => pressed) || Math.hypot(axes[0], axes[1]) > stickDeadZone;

// 按住的手指与鼠标按钮算作输入，gamepad 按住的按钮与离开中间的 stick 也是。
// 用 http 地址打开的页面里，有的浏览器没有 navigator.getGamepads，这时 device.input.gamepads 是 false
function isInputHeld({ input, device }, stickDeadZone) {
  if (input.pointers.some(({ isDown }) => isDown)) return true;
  return device.input.gamepads && [...navigator.getGamepads()].some((pad) => pad !== null && isPadUsed(pad, stickDeadZone));
}

// 游戏的时间连续 seconds 秒没有任何输入时，执行一次 onIdle；下一次输入之后重新开始计算。移动鼠标不算输入，桌子的震动也会移动它
export function followIdleTime(game, { seconds, stickDeadZone }, onIdle) {
  let secondsLeft = seconds;
  const restart = () => {
    secondsLeft = seconds;
  };
  for (const type of INPUT_EVENTS) window.addEventListener(type, restart, { capture: true });
  game.events.on(Phaser.Core.Events.POST_STEP, (time, delta) => {
    if (isInputHeld(game, stickDeadZone)) restart();
    if (secondsLeft <= 0) return;
    secondsLeft -= delta / 1000;
    if (secondsLeft <= 0) onIdle();
  });
}
