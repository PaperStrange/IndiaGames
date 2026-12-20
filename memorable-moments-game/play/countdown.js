// Timer-owned lifecycle; game.js owns the DOM and cancels this on every stage change.
export function createCountdown({
  onTick,
  onFinish,
  now = () => Date.now(),
  schedule = (callback, delay) => setInterval(callback, delay),
  unschedule = handle => clearInterval(handle),
}) {
  let handle = null;
  let started = false;
  let generation = 0;
  let deadline = null;

  function remaining() { return Math.max(0, Math.ceil((deadline - now()) / 1000)); }

  // 'ready' 未开始，'running' 计时中，'finished' 已到零；重新渲染画面时据此恢复计时显示
  function status() {
    if (!started) return { state:'ready', remaining:45 };
    return { state:handle === null ? 'finished' : 'running', remaining:remaining() };
  }

  function cancel() {
    if (handle !== null) unschedule(handle);
    handle = null;
    started = false;
    generation += 1;
  }

  function start() {
    if (started) return false;
    started = true;
    const current = ++generation;
    deadline = now() + 45000;
    handle = schedule(() => {
      // A queued callback from an earlier screen must not update the current one.
      if (current !== generation) return;
      const left = remaining();
      onTick(left);
      if (left === 0) {
        unschedule(handle);
        handle = null;
        generation += 1;
        onFinish();
      }
    }, 1000);
    return true;
  }

  return { start, cancel, status };
}
