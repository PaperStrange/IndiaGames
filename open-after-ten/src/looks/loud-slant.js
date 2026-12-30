// Loud Slant：每个人用光大声说话，斜着的光柱穿过一条紫色的街，房子是黑的。
// 来历与每种颜色的对比度在 LOOK.md 的 L4。ink 与 step 的名称是 House lights 的，说明在 street.js。
import { createStreetLook } from './street.js';

export const loudSlant = createStreetLook({
  id: 'loud-slant',
  nameKey: 'lookLoudSlant',
  inks: {
    navy: '#14062b',
    coral: '#ffa51f',
    mint: '#5ff2ea',
    cream: '#fff7dc',
    grey: '#4a1a9e',
    slate: '#b09ef2',
    wood: '#8a0f5a',
  },
  steps: {
    wall: '#6526d2',
    wallStripe: '#5a1fc0',
    house: '#37166e',
    houseFar: '#220d47',
    coralWall1: '#d92f86',
    coralWall2: '#ff6a2b',
    mintWall1: '#2f6bf0',
    mintWall2: '#17b4e6',
    creamWall: '#a878e8',
    wood1: '#960f62',
    wood2: '#9f1168',
    personShade: '#7a5fd0',
    personDeep: '#5a3fb0',
    personCoral1: '#ee6a8a',
    personCoral2: '#ff8a4a',
    personCoral3: '#ffc05a',
    personMint1: '#6fa2ff',
    personMint2: '#5cc8ff',
    personMint3: '#9cfff4',
    quietCoral: '#c9741c',
    quietMint: '#2a7f92',
    wildFlesh1: '#cf7a14',
    wildFlesh2: '#a8520f',
    meterRest: '#b7a6cf',
  },
  personStyle: { shadow: 8, rows: false },
});
