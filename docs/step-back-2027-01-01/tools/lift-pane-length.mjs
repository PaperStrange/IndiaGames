// Lift Your End!：玻璃转动一圈的时候，画出来的长度、它的中线离地面上的影子多远，以及两端的手在哪里。
// 规则里的长度总是 260；画出来的两端是两只手，见 src/art.js 的 paneEnd 与 src/sign-figures.js 的 layOutCarrying。
import { layOutCarrying } from '../src/lift-your-end/src/sign-figures.js';

const LENGTH = 260;
for (const height of [0, 1]) {
  for (const degrees of [0, 15, 30, 45, 60, 75, 90, -45, -90]) {
    const angle = (degrees * Math.PI) / 180;
    const workers = [
      { x: -Math.cos(angle) * LENGTH * 0.5, y: -Math.sin(angle) * LENGTH * 0.5 },
      { x: Math.cos(angle) * LENGTH * 0.5, y: Math.sin(angle) * LENGTH * 0.5 },
    ];
    const ends = workers.map((worker, player) => {
      const partner = workers[1 - player];
      const turn = (partner.x - worker.x) / LENGTH;
      const { hands } = layOutCarrying(player, height, turn);
      return { x: worker.x + hands.x, y: worker.y + hands.y, above: -hands.y };
    });
    const drawn = Math.hypot(ends[1].x - ends[0].x, ends[1].y - ends[0].y);
    console.log(`height ${height}, turned ${degrees} degrees: drawn ${drawn.toFixed(0)} px long, hands ${ends[0].above.toFixed(0)} and ${ends[1].above.toFixed(0)} px above the feet`);
  }
}
