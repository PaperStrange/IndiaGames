// 玻璃有没有朝目标前进，两个人有没有站着不动，纯函数。play scene 用它决定指路的箭头与闪动的教学。
//   watch = {
//     anchorProgress    从这里前进 wayDistance 才算前进。progress 是玻璃的中心朝目标的坐标；没有拿着玻璃时是 null
//     noWaySeconds      多久没有前进
//     isNewWay          刚刚拿到新玻璃，两个人还没有都走过第一条车道
//     standSeconds      两个人多久没有动
//   }
import { HINTS } from './tuning.js';

// 比这个更慢（world 像素每秒）算作站着
const STANDING_SPEED = 10;

export const createWayWatch = () => ({ anchorProgress: null, noWaySeconds: 0, isNewWay: false, standSeconds: 0 });

function hasCrossedFirstLane({ lanes, workers, direction }) {
  const firstLane = direction > 0 ? lanes[0] : lanes.at(-1);
  return workers.every(({ x }) => (direction > 0 ? x >= firstLane.right : x <= firstLane.left));
}

// round 是走完这一步之后的状态，events 是这一步发生的事
export function watchWay(watch, round, events, seconds) {
  const { phase, pose, direction, tuning } = round;
  if (phase !== 'carry') return createWayWatch();
  const progress = pose.x * direction;
  if (events.some(({ type }) => type === 'newPane')) return { ...createWayWatch(), anchorProgress: progress, isNewWay: true };
  const anchorProgress = watch.anchorProgress ?? progress;
  const hasMadeWay = progress - anchorProgress >= HINTS.wayDistance;
  const endSpeed = (Math.abs(pose.spin) * tuning.pane.length) / 2;
  const isStanding = Math.hypot(pose.velocityX, pose.velocityY) + endSpeed < STANDING_SPEED;
  return {
    anchorProgress: hasMadeWay ? progress : Math.min(anchorProgress, progress),
    noWaySeconds: hasMadeWay ? 0 : watch.noWaySeconds + seconds,
    isNewWay: watch.isNewWay && !hasCrossedFirstLane(round),
    standSeconds: isStanding ? watch.standSeconds + seconds : 0,
  };
}

export const showsWay = ({ isNewWay, noWaySeconds }) => isNewWay || noWaySeconds >= HINTS.noWaySeconds;
export const isWaiting = ({ standSeconds }) => standSeconds >= HINTS.standSeconds;
