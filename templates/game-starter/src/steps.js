// 游戏的时间一步一步前进，每一步都是 1/60 秒，规则、physics 与 this.time 都按步计算。
// 屏幕每秒画多少帧只决定一帧里走几步，所以同样的 seed 与同样的操作在每一块屏幕上得到同样的一局，检查推进的一局也是它。
export const STEPS_PER_SECOND = 60;
export const STEP_MILLISECONDS = 1000 / STEPS_PER_SECOND;

// 一帧之后还没有走的时间留给下一帧，开始的时候留着四分之一步。60 Hz 的一帧正好是一步，120 Hz 的一帧正好是半步，
// 从 0 开始时它们都结束在一步的边界上，帧的时间稍有误差，步数就在 0 与 2 之间变化
export const FIRST_REST_MILLISECONDS = STEP_MILLISECONDS / 4;

// 一帧经过 frameMilliseconds 之后要走的步数。restMilliseconds 传入上一帧留下的时间，返回留给下一帧的时间
export function countSteps(restMilliseconds, frameMilliseconds) {
  const waitingMilliseconds = restMilliseconds + frameMilliseconds;
  const stepCount = Math.floor(waitingMilliseconds / STEP_MILLISECONDS);
  return { stepCount, restMilliseconds: waitingMilliseconds - stepCount * STEP_MILLISECONDS };
}
