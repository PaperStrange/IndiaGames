// The Thirteenth Bell 0.4.0（Contrast）的已知路线：到第二个黎明 Mina 穿过广场。
// 计划与地点按英文名称在 en 运行中换算成序号，其它语言按序号重放。
const PORT = 8153;

async function steps(route, page) {
  const tap = (label, css, options) => route.tap(label, { css }, options);
  const choice = (label, name, options) => route.tap(label, { css: '#choices button', name }, options);
  const place = (label, name, options) => route.tap(label, { css: '#mapPlaces button', name }, options);

  await tap('begin the Contrast run', '#startBtn', { settleMs: 1500 });
  await tap('open the optional forecast', '#forecastSummary');
  await tap('declare the first forecast', '#predictionChoices button');
  await tap('visit Bell Square', '#followMina', { settleMs: 1500 });
  await choice('draft: read Brann’s delivery marks', 'Read Brann’s delivery marks');
  await tap('revise this plan', '#revisePlan');
  await choice('draft: help Mina sort the crate', 'Help Mina sort the crate');
  await tap('commit and ring Noon', '#continueBtn', { settleMs: 2000 });
  await tap('enter Noon', '#batchContinue', { settleMs: 1500 });
  await place('inspect North Gate', 'North Gate', { settleMs: 1200 });
  await choice('draft: wait beside the traveler', 'Wait beside the traveler');
  await tap('commit and ring Dusk', '#continueBtn', { settleMs: 2000 });
  await tap('enter Dusk', '#batchContinue', { settleMs: 1500 });
  await place('inspect Glassworks', 'Glassworks', { settleMs: 1200 });
  await choice('draft: release the ember moth', 'Release the ember moth');
  await tap('commit, midnight', '#continueBtn', { settleMs: 2000 });
  await tap('face the thirteenth bell', '#batchContinue', { settleMs: 1500 });
  await tap('wrong turn: press the disabled wake button', '#wakeBtn', { allowDisabled: true });
  await tap('choose a bond', '#bondOptions button');
  await tap('choose an object', '#objectOptions button');
  await tap('wake into the next Dawn', '#wakeBtn', { settleMs: 2000 });
  await tap('visit Bell Square at the second Dawn', '#followMina', { settleMs: 1500 });
  await choice('draft: prepare the side passage', 'Prepare the side passage');
  await tap('commit, Mina crosses', '#continueBtn', { settleMs: 2000 });
  await tap('enter Noon after the crossing', '#batchContinue', { settleMs: 2000 });
  await tap('open "How to play"', '#rulesBtn');
  await tap('close "How to play"', '#closeRules');
}

module.exports = {
  gameId: 'thirteenth-bell',
  buildRoot: '/home/user/IndiaGames/.scratch/main-builds/development/thirteenth-bell/0.4.0',
  port: PORT,
  url: `http://127.0.0.1:${PORT}/?mode=contrast`,
  urlFor: locale => `http://127.0.0.1:${PORT}/?mode=contrast&lang=${locale}`,
  rotateAtStep: 10,
  steps,
};
