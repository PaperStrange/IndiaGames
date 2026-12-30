// Negative：一夜冲洗成一张底片，街道是浅色的，光是里面深色的墨。
// 来历与每种颜色的对比度在 LOOK.md 的 L5。ink 与 step 的名称是 House lights 的，说明在 street.js；
// 所以这里 navy 是最浅的底色，cream 是最深的文字与光。
import { createStreetLook } from './street.js';

export const negative = createStreetLook({
  id: 'negative',
  nameKey: 'lookNegative',
  inks: {
    navy: '#e4f59a',
    coral: '#c00f42',
    mint: '#1a53b0',
    cream: '#1c0b38',
    grey: '#ffc4dc',
    slate: '#7a6d94',
    wood: '#ffd3e2',
  },
  steps: {
    wall: '#d6e58e',
    house: '#b9c58a',
    houseFar: '#c8d68c',
    coralWall1: '#e9b48a',
    coralWall2: '#d9566a',
    mintWall1: '#a3c9b4',
    mintWall2: '#5b8fc4',
    creamWall: '#aeb886',
    wood1: '#fbc2d6',
    wood2: '#f5b0c9',
    personShade: '#82769b',
    personDeep: '#a49cb0',
    personCoral1: '#a84470',
    personCoral2: '#a8264f',
    personCoral3: '#8f0a34',
    personMint1: '#4a68a8',
    personMint2: '#2f55a4',
    personMint3: '#123c8c',
    quietCoral: '#dd8f7a',
    quietMint: '#9bbfae',
    wildFlesh1: '#dd8079',
    wildFlesh2: '#eba98c',
    meterRest: '#6c695f',
  },
  personStyle: { shadow: 0, rows: true },
});
