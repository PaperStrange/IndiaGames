// House lights：街道像剧场里熄了灯的舞台，只有柜台前面亮着，每个得到光的邻居点亮自己家的一扇窗。
// 写法的说明在 street.js，这个 look 的来历在 docs/jam-readiness-2026-12-22/LOOK.md（编号 8）。
// 街道、光与刀都使用 street.js 里的画法，所以这里只有颜色。
import { createStreetLook } from './street.js';

export const houseLights = createStreetLook({
  id: 'house-lights',
  nameKey: 'lookHouseLights',
  inks: {
    navy: '#101a3a',
    coral: '#ff7a59',
    mint: '#b9f5dc',
    cream: '#fff0c2',
    grey: '#424b72',
    slate: '#6673a6',
    wood: '#45201f',
  },
});
