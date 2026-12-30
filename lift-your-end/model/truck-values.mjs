// Truck Street 的两组完整数值，形状与 src/tuning.js 的 ROUNDS.truckStreet 相同。BEFORE 是 0.1.0，AFTER 是 0.2.1。
export const BEFORE = {
  laneKinds: ['truck', 'car', 'truck'],
  targetPanes: 2,
  traffic: { car: { gapSeconds: [1.4, 1.6], longGapShare: 0 }, truck: { gapSeconds: [2.4, 2.8], longGapShare: 0 } },
};

export const AFTER = {
  laneKinds: ['truck', 'car', 'truck'],
  targetPanes: 2,
  vehicles: { truck: { speed: 450 } },
  traffic: { car: { gapSeconds: [2.1, 2.4], longGapShare: 0 }, truck: { gapSeconds: [1.9, 2.1], longGapShare: 0 } },
};
