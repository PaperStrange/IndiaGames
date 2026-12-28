import * as Phaser from 'phaser';

// index.html 的 style 在 <html> 有这个 class 的时候隐藏鼠标指针
const AT_REST_CLASS = 'pointer-at-rest';

// 鼠标停下 restSeconds 秒的游戏时间之后，指针从画面上消失；鼠标移动时它再次出现。点按照样有效
export function hideRestingPointer(game, restSeconds) {
  const { classList } = document.documentElement;
  let secondsLeft = restSeconds;
  window.addEventListener(
    'pointermove',
    ({ pointerType, movementX, movementY }) => {
      // 画面改变时浏览器在没有移动的鼠标下面也会发送这个事件，它的移动距离是 0
      if (pointerType !== 'mouse' || (movementX === 0 && movementY === 0)) return;
      secondsLeft = restSeconds;
      classList.remove(AT_REST_CLASS);
    },
    { capture: true },
  );
  game.events.on(Phaser.Core.Events.POST_STEP, (time, delta) => {
    if (secondsLeft <= 0) return;
    secondsLeft -= delta / 1000;
    if (secondsLeft <= 0) classList.add(AT_REST_CLASS);
  });
}
