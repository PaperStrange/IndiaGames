const designer = { breath: 1, dodge: false, onDark: 'flee', ownDark: 'run', press: 'own' };
const ahead = { ...designer, breath: 'match', ahead: true };
const eager = { ...ahead, eager: true };
const loose = { ...designer, breath: 0.2 };

export const PLANS = {
  designer,
  'designer+keep': { ...designer, ownDark: 'keep' },
  'ahead+keep': { ...ahead, ownDark: 'keep' },
  eager,
  'eager+keep': { ...eager, ownDark: 'keep' },
  'eager+dodge': { ...eager, dodge: true },
  'eager+accept': { ...eager, onDark: 'accept' },
  'eager+stall': { ...eager, onDark: 'stall' },
  'eager+spite': { ...eager, ownDark: 'spite' },
  'eager full': { ...eager, breath: 1 },
  'loose+dodge+keep': { ...loose, dodge: true, ownDark: 'keep' },
  'eager loose': { ...loose, eager: true },
};
