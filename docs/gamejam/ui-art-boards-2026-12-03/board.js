'use strict';

// Original concept presentation. These six authored states are not a simulation.
// Baseline semantics: game/src/ink/engine.ts at a7382336eb6f749268a71b065e4cf30f0190dbe0.
const CATALOGS = {
  en: {
    skip: 'Skip to the study', studio: 'IndiaGames · studio', language: 'Language',
    studyLabel: 'Design study · scripted states · not a game build', title: 'The Margin Garden', premise: 'A line can carry a little life.',
    baseline: 'Based on Notebook 0.2.1', draft: 'EN / 日本語 / 简体中文 · draft translations', play: 'Play the current game',
    compareTitle: 'One waterway. Two ways to read it.', directionNote: 'The example and its rules stay the same.', directionGroup: 'Visual direction',
    aTitle: 'Living field sheet', aDetail: 'Ink, flow and contact share one surface.', bTitle: 'Conservation sheet', bDetail: 'Inspect the last test beside the current sheet.',
    navigation: 'Six scripted states', previous: 'Previous state', next: 'Next state', position: n => `State ${n} / 6`,
    read: 'Read the page', noticeTitle: 'What should be noticed', surfaceA: 'WATER FOLIO / FIELD SHEET', surfaceB: 'WATER FOLIO / CONSERVATION',
    keyLabel: 'Scene key', water: 'Water', ink: 'Authored example mark', blot: 'Water-absorbing blot', seed: 'Waiting seed', sprout: 'Watered seed',
    sheet: 'Water folio', specimen: 'Current sheet', reference: 'Reference sheet', prior: 'Previous failed test', noPrior: 'Before the first mark', sameTest: 'The test being inspected',
    sourceSeed: 'Water at left · seed at right', noInk: 'No ink yet', untested: 'Untested ink', tested: 'Tested trace', needsRepair: 'Contact needs repair', revised: 'Revised, not retested', complete: 'Successful example',
    bench: 'INSPECT / REVISE / COMPARE', authorship: 'An authored example, not your saved page', comparison: 'Both directions show the same geometry and six states.',
    ghost: 'Dotted rust line: previous failed test, not current ink.', oldSheet: 'The reference sheet records the previous test; the current sheet shows the revision.', firstRef: 'The reference keeps the starting page visible; it does not reveal a second solution.',
    questionLabel: 'A question for the next observation',
    questionA: 'Can the failed contact be found without explaining the picture?',
    questionB: 'Does seeing the previous test help a small repair, or add work?',
    questionLimit: 'The two compositions are alternatives. Appearance, understandable repair and the wish to keep drawing need separate player observations. No direction is selected by this study.',
    studyLimit: 'This viewer changes scripted illustrations only. Draw, test and optionally save in the current game; no player result is recorded here.',
    notes: 'Design brief and open questions', footer: 'Concept comparison · December 2026',
    states: [
      { short: 'Need', title: 'A seed waits across the page.', description: 'The water and the seed are separated by a dark blot. The intended task is to draw connected ink from the drop to the seed, going around the blot.', notice: 'The seed is the reason to act. The empty paper leaves room for different routes.', note: 'One water folio. No countdown and no prescribed outline.', scene: 'A blue drop on the left and a dry seed on the right are separated by a dark circular blot. No ink route is present.' },
      { short: 'First mark', title: 'A direct line makes a connection.', description: 'This authored first attempt joins the water to the seed through the blot. It is still untested; a drawn connection is not evidence that water has arrived.', notice: 'Ink is dark and continuous. The route crosses the absorbing blot.', note: 'An example mistake, not an instruction to copy this line.', scene: 'A dark ink line connects the left drop to the right seed directly through the central blot. The mark has not been tested.' },
      { short: 'Test', title: 'The test follows the ink.', description: 'The scripted test trace runs from the drop along the connected mark and reaches the blot. The blue trace shows tested movement; the dark line is the material it followed.', notice: 'Water response and ink are distinguishable. The seed has not sprouted.', note: 'This is a static test state. The viewer does not run water physics.', scene: 'A blue dashed trace follows the dark straight ink line from the water drop to its first contact with the blot. The remaining line is dark and the seed stays dry.' },
      { short: 'Contact', title: 'The blot takes the water first.', description: 'The failed contact is marked with a ring and cross. In the current game, connected ink that touches the blot fails before a connection to the seed can succeed.', notice: 'The failure is local: the connection into the blot. Nothing suggests a lost life or a consumed water supply.', note: 'Erase the connection to the blot, then try a different route.', scene: 'A rust-colored ring and cross mark where the tested straight route touches the blot. The water trace stops there; the seed remains dry.' },
      { short: 'Repair', title: 'Keep the useful ends. Change the middle.', description: 'The example removes the connection through the blot and joins the remaining ends with a route above it. This is a revision awaiting another test, not an automatic success.', notice: 'The water and seed ends remain connected by a bypass. The old failed test is reference only.', note: 'Other connected routes can work. This outline is not a tracing target.', scene: 'Dark ink now goes above the blot and reconnects to the original end sections. No blue current-test trace is shown. A separate reference preserves the earlier failed test.' },
      { short: 'Result', title: 'The revised line reaches the seed.', description: 'In this authored successful state, the trace follows the bypass to the seed and a leaf opens. The current game can keep an optional local save; this design viewer saves no marks or progress.', notice: 'The visible result follows this particular route. The page still suggests a mark that can be revised.', note: 'Keep the shape, or return to try another way: a player decision still to observe.', scene: 'The blue dashed trace follows the dark bypass above the blot all the way to the right-hand seed, which has become a small green plant.' },
    ],
  },
  ja: {
    skip: 'デザイン検討へ移動', studio: 'IndiaGames · スタジオ', language: '言語',
    studyLabel: 'デザイン検討 · 決められた状態 · ゲーム本体ではありません', title: '余白の庭', premise: '一本の線が、小さな命に水を届ける。',
    baseline: 'Notebook 0.2.1 をもとに作成', draft: '英語・日本語・簡体中文は仮訳です', play: '現在のゲームを遊ぶ',
    compareTitle: '同じ水の道を、二つの見せ方で。', directionNote: '例とルールは同じです。', directionGroup: '見せ方',
    aTitle: '生きた観察ノート', aDetail: 'インク、水の流れ、接触を同じ紙面に。', bTitle: '修復の記録シート', bDetail: '前の試行と現在の紙面を並べて観察。',
    navigation: '六つの決められた状態', previous: '前の状態', next: '次の状態', position: n => `状態 ${n} / 6`,
    read: '紙面を読む', noticeTitle: '気づいてほしいこと', surfaceA: '水のページ / 観察ノート', surfaceB: '水のページ / 修復記録',
    keyLabel: '図の凡例', water: '水', ink: '例として描いた線', blot: '水を吸うしみ', seed: '待っている種', sprout: '水が届いた種',
    sheet: '水のページ', specimen: '現在の紙面', reference: '比較用の紙面', prior: '前の失敗した試行', noPrior: '描く前の紙面', sameTest: '観察中の試行',
    sourceSeed: '左に水・右に種', noInk: 'まだ線はありません', untested: '未確認の線', tested: '試行の軌跡', needsRepair: '接触部分を修復', revised: '修正済み・再確認前', complete: '成功した例',
    bench: '観察 / 修正 / 比較', authorship: '作成した例です。保存したページではありません', comparison: '形と六つの状態は、両案で同じです。',
    ghost: 'さび色の点線は前の失敗の記録で、現在のインクではありません。', oldSheet: '比較用の紙面は前の試行、現在の紙面は修正後を示します。', firstRef: '比較用の紙面は最初の状態です。別の正解を示すものではありません。',
    questionLabel: '次の観察で確かめたいこと',
    questionA: '絵を説明しなくても、失敗した接触点を見つけられるでしょうか。',
    questionB: '前の試行が見えると、小さな修復がわかりやすくなるでしょうか。それとも手間が増えるでしょうか。',
    questionLimit: '二つの構図は比較候補です。見た目、修復の理解、描き続けたい気持ちは、それぞれ人による観察が必要です。この検討だけで案を選びません。',
    studyLimit: 'この画面は決められた図を切り替えるだけです。描画、試行、任意の保存は現在のゲームで行えます。ここではプレイヤーの結果を記録しません。',
    notes: 'デザイン方針と未解決の問い', footer: 'コンセプト比較 · 2026年12月',
    states: [
      { short: '必要', title: '紙面の向こうで種が待っています。', description: '水と種の間に黒いしみがあります。水滴から種まで、しみを避けてつながったインクの道を描くことが目標です。', notice: '種が行動の理由になります。空白には、いろいろな道を描く余地があります。', note: '水のページは一枚。制限時間も、なぞるための輪郭もありません。', scene: '左の青い水滴と右の乾いた種の間に、黒い丸いしみがあります。まだインクの道はありません。' },
      { short: '最初の線', title: 'まっすぐな線でつながりました。', description: 'この例では、最初の線がしみを通って水と種をつなぎます。まだ試していません。線がつながっただけでは、水が届いたことにはなりません。', notice: 'インクは暗い連続した線です。その道は水を吸うしみを通っています。', note: 'これは失敗の例で、この線をまねる指示ではありません。', scene: '暗いインクの線が、中央のしみを通って左の水滴と右の種をまっすぐつないでいます。まだ試していません。' },
      { short: '試す', title: '水はインクをたどります。', description: 'この決められた試行の軌跡は、水滴からつながった線をたどってしみに届きます。青い軌跡は試した流れ、暗い線はその通り道です。', notice: '水の反応とインクの違いが見えます。種はまだ芽を出していません。', note: '静止した試行の状態です。この画面では水の物理計算をしません。', scene: '青い破線の軌跡が、水滴から暗い直線に沿ってしみとの最初の接触点まで進みます。残りの線は暗く、種は乾いたままです。' },
      { short: '接触', title: 'しみが先に水を吸いました。', description: '失敗した接触点を輪とバツで示します。現在のゲームでは、つながったインクがしみに触れると、種につながっていても先に失敗します。', notice: '直す場所は、しみにつながる部分です。命や水の残量を失ったという意味ではありません。', note: 'しみへのつながりを消して、別の道を試します。', scene: '試した直線がしみに触れる場所を、さび色の輪とバツで示しています。水の軌跡はそこで止まり、種は乾いたままです。' },
      { short: '修復', title: '両端を残して、真ん中を変えます。', description: 'この例では、しみを通るつながりを消し、その上を通る道で両端をつなぎ直します。修正後はもう一度試す必要があり、自動的に成功するわけではありません。', notice: '水と種の端が回り道でつながっています。前の失敗は比較用の記録だけです。', note: 'ほかのつながった道も使えます。この形は、なぞるための正解ではありません。', scene: '暗いインクがしみの上を回り、元の両端につながっています。今回の青い試行軌跡はまだなく、前の失敗は別の比較表示に残っています。' },
      { short: '結果', title: '直した線が種まで届きました。', description: 'この成功例では、軌跡が回り道を通って種に届き、葉が開きます。現在のゲームでは任意でこのブラウザーへのローカル保存を選べますが、この検討画面は線や進行を保存しません。', notice: 'この道を通った結果が見えます。紙面には、まだ線を直せる余地が残ります。', note: '形を残すか、別の道を試すか。プレイヤーの選択を今後観察します。', scene: '青い破線が、暗いインクの回り道に沿ってしみの上を通り、右の種まで届いています。種は小さな緑の植物になりました。' },
    ],
  },
  'zh-Hans': {
    skip: '跳到设计研究', studio: 'IndiaGames · 工作室', language: '语言',
    studyLabel: '设计研究 · 预设状态 · 非游戏版本', title: '页边花园', premise: '一条线，也能把水送给小小生命。',
    baseline: '基于 Notebook 0.2.1', draft: '英语、日语、简体中文均为草稿', play: '游玩当前游戏',
    compareTitle: '同一条水路，两种呈现方式。', directionNote: '示例与规则保持一致。', directionGroup: '视觉方向',
    aTitle: '生动的观察手册', aDetail: '墨迹、水流与接触点都留在同一纸面。', bTitle: '修复记录表', bDetail: '把上一次测试与当前纸面并排观察。',
    navigation: '六个预设状态', previous: '上一个状态', next: '下一个状态', position: n => `状态 ${n} / 6`,
    read: '读懂纸面', noticeTitle: '希望被注意到的事', surfaceA: '水路页 / 观察手册', surfaceB: '水路页 / 修复记录',
    keyLabel: '图例', water: '水', ink: '预设示例墨线', blot: '吸水墨斑', seed: '等待的种子', sprout: '得到水的种子',
    sheet: '水路页', specimen: '当前纸面', reference: '参考纸面', prior: '上一次失败的测试', noPrior: '落笔之前', sameTest: '正在检查的测试',
    sourceSeed: '左边是水 · 右边是种子', noInk: '尚未落笔', untested: '尚未测试的墨线', tested: '测试轨迹', needsRepair: '需要修复接触点', revised: '已修改，尚未重测', complete: '成功示例',
    bench: '观察 / 修改 / 比较', authorship: '这是预设示例，不是你的存档', comparison: '两种方向呈现相同的几何形状与六个状态。',
    ghost: '锈色点线表示上次失败的记录，不是当前的墨迹。', oldSheet: '参考纸面记录上次测试，当前纸面显示修改后的状态。', firstRef: '参考纸面保留最初状态，并不展示另一条答案。',
    questionLabel: '留给下一次观察的问题',
    questionA: '不解释这幅图，玩家能找到失败的接触点吗？',
    questionB: '看见上一次测试，能让局部修复更清楚，还是增加了负担？',
    questionLimit: '两种构图都是候选方案。外观、对修复的理解，以及继续绘画的意愿，需要分别观察真实玩家。本研究不替玩家选定方向。',
    studyLimit: '此页面只切换预设图示。绘画、测试和可选保存请在当前游戏中进行；这里不记录玩家结果。',
    notes: '设计简报与待解决问题', footer: '概念比较 · 2026年12月',
    states: [
      { short: '需要', title: '种子在纸页另一端等待。', description: '水与种子之间隔着深色墨斑。目标是从水滴到种子画一条相连的墨线，并绕开墨斑。', notice: '种子给出了行动的理由。空白纸面为不同路线留下空间。', note: '只有一张水路页，没有倒计时，也没有必须描摹的轮廓。', scene: '左侧的蓝色水滴与右侧干燥的种子之间有一个深色圆形墨斑，目前没有墨线路径。' },
      { short: '第一笔', title: '一条直线建立了连接。', description: '这个预设的首次尝试穿过墨斑，把水与种子连接起来。它还没有经过测试；画出连接并不代表水已经到达。', notice: '墨迹是深色连续线，路线穿过了吸水墨斑。', note: '这是一次错误示例，不是在要求玩家照着画。', scene: '一条深色直线穿过中央墨斑，连接左侧水滴与右侧种子。这条墨线还没有经过测试。' },
      { short: '测试', title: '测试沿着墨线前进。', description: '预设的测试轨迹从水滴沿相连墨线到达墨斑。蓝色轨迹表示已经测试的流动，深色墨线是它经过的材料。', notice: '水的反应和墨迹可以区分，种子还没有发芽。', note: '这是静态测试状态，此页面不会运行水流物理模拟。', scene: '蓝色虚线从水滴沿深色直线流到墨斑的第一个接触点。后面的线仍是深色，种子保持干燥。' },
      { short: '接触', title: '墨斑先吸走了水。', description: '圆圈与叉号标出失败的接触点。在当前游戏中，相连墨线一旦接触墨斑，就会先判定失败，即使墨线也连到了种子。', notice: '问题位于通向墨斑的局部连接，并不表示损失生命或消耗了水量。', note: '擦掉通向墨斑的连接，再尝试另一条路线。', scene: '锈色圆圈与叉号标出直线接触墨斑的位置。水流轨迹停在那里，种子仍然干燥。' },
      { short: '修复', title: '留下两端，修改中间。', description: '示例擦掉了穿过墨斑的连接，再从上方绕行，把保留的两端连起来。这是等待重新测试的修改，不会自动获得成功。', notice: '水与种子两端由绕行路线连接。旧失败轨迹只作为参考。', note: '其他相连路线也可能成功，这个轮廓不是必须描摹的答案。', scene: '深色墨线从墨斑上方绕过，并连接原来的两端。当前还没有蓝色测试轨迹，之前的失败在独立参考中保留。' },
      { short: '结果', title: '修改后的线到达了种子。', description: '在这个预设成功状态中，轨迹沿绕行路线到达种子，叶片展开。当前游戏可选择本地保存；这个设计页面不会保存墨迹或进度。', notice: '可见结果来自这条具体路线，纸面仍保留继续修改的可能。', note: '留下这个形状，或回去尝试别的路线：这是仍需观察的玩家决定。', scene: '蓝色虚线沿深色绕行墨线从墨斑上方一直到达右侧种子，种子已变成一株绿色小植物。' },
    ],
  },
};

const params = new URLSearchParams(location.search);
let direction = params.get('direction') === 'b' ? 'b' : 'a';
let step = /^[0-5]$/.test(params.get('step') || '') ? Number(params.get('step')) : 0;
let language = Object.hasOwn(CATALOGS, params.get('lang')) ? params.get('lang') : 'en';
const $ = id => document.getElementById(id);
const stateButtons = [...document.querySelectorAll('[data-step]')];
const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const direct = 'M80 260H750';
const bypass = 'M80 260H280V120H560V260H750';

// All illustration is newly authored geometric SVG. Coordinates and material
// boundaries reflect the existing water-folio rules; no renderer/game code copied.
function drawing(state, ghost = false) {
  const successful = state === 5;
  const repaired = state >= 4;
  const mark = state > 0 ? `<path d="${repaired ? bypass : direct}" fill="none" stroke="#294e47" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  const flow = state === 2 || state === 3 || state === 5 ? `<path d="${successful ? bypass : 'M80 260H345'}" fill="none" stroke="#59c6cf" stroke-width="10" stroke-dasharray="14 13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${successful ? 750 : 345}" cy="260" r="9" fill="#126e80" stroke="#e9faf8" stroke-width="3"/>` : '';
  const old = ghost && repaired ? '<path d="M280 260H345" fill="none" stroke="#9c552e" stroke-width="3" stroke-dasharray="3 9"/><path d="M335 250l20 20m0-20-20 20" stroke="#9c552e" stroke-width="3"/>' : '';
  const contact = state === 3 ? '<circle cx="345" cy="260" r="28" fill="#fff9e9" stroke="#a44722" stroke-width="4"/><path d="M333 248l24 24m0-24-24 24" stroke="#a44722" stroke-width="5" stroke-linecap="round"/>' : '';
  const plant = successful ? '<path d="M750 270Q744 243 752 220" fill="none" stroke="#2e6146" stroke-width="6"/><path d="M748 248Q704 246 714 217Q744 214 748 248M750 233Q779 203 793 218Q784 244 750 233" fill="#467d4d" stroke="#28543d" stroke-width="2"/><path d="M746 245l-22-19m29 7 27-11" stroke="#aad198" stroke-width="2"/>' : '<ellipse cx="750" cy="260" rx="22" ry="15" transform="rotate(-30 750 260)" fill="#9b5c32" stroke="#694225" stroke-width="3"/><path d="M738 268l24-16" stroke="#edc498" stroke-width="3"/>';
  return `<svg viewBox="0 0 840 430" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <path d="M35 35V395M24 55H815M24 375H815" fill="none" stroke="#b6b99d" stroke-width="1" opacity=".35"/>
    <g fill="none" stroke="#8fa28a" stroke-width="2" opacity=".3"><path d="M52 345Q90 330 104 300M68 340Q52 317 68 315Q87 318 81 332M90 324Q115 322 113 306Q98 305 90 324"/><path d="M763 61Q751 84 770 102M758 76Q740 64 740 80Q742 90 760 90"/></g>
    ${mark}
    <circle cx="420" cy="260" r="76" fill="#36393b"/>
    <g fill="none" stroke="#777d7b" stroke-width="2" opacity=".55"><path d="M365 234Q406 209 463 234M369 285Q418 311 471 280"/><path d="M386 203l-5 7m62-5 8 7m-71 101 8 5m45-1 7-5"/></g>
    <circle cx="420" cy="260" r="81" fill="none" stroke="#6c7370" stroke-width="1" stroke-dasharray="2 8"/>
    <ellipse cx="750" cy="282" rx="33" ry="9" fill="#b8b396" opacity=".3"/>${plant}
    <path d="M80 211C70 231 53 245 53 261a27 27 0 0054 0c0-16-18-33-27-50Z" fill="#247c91" stroke="#155466" stroke-width="3"/>
    <path d="M65 250q-7 13 3 19" fill="none" stroke="#b5e0e7" stroke-width="4" stroke-linecap="round"/>
    ${flow}${old}${contact}
    ${repaired && !successful ? '<circle cx="280" cy="260" r="21" fill="none" stroke="#8c6031" stroke-width="2" stroke-dasharray="4 4"/><circle cx="560" cy="260" r="21" fill="none" stroke="#8c6031" stroke-width="2" stroke-dasharray="4 4"/>' : ''}
  </svg>`;
}

function sceneMarkup(c) {
  const stamps = [c.noInk, c.untested, c.tested, c.needsRepair, c.revised, c.complete];
  const e = escapeHTML;
  if (direction === 'a') return `<div class="field-paper"><div class="sheet-title"><span>${e(c.sheet)}</span><span aria-hidden="true">✦</span></div>${drawing(step, true)}<div class="sheet-foot"><span>${e(c.sourceSeed)}</span><span>${e(step >= 4 ? c.ghost : stamps[step])}</span></div></div>`;
  const referenceStep = step >= 4 ? 3 : 0;
  const referenceTitle = step >= 4 ? c.prior : c.noPrior;
  return `<div class="conservation-bench"><div class="bench-label"><strong>${e(c.bench)}</strong><span>${e(c.authorship)}</span></div><div class="specimen-grid"><div class="specimen reference"><div class="sheet-title">${e(c.reference)}</div>${drawing(referenceStep)}<div class="sheet-foot">${e(referenceTitle)}</div></div><div class="specimen current"><div class="sheet-title">${e(c.specimen)}</div>${drawing(step)}<div class="sheet-foot">${e(stamps[step])}</div></div></div><p class="bench-note">${e(step >= 4 ? c.oldSheet : c.firstRef)}</p></div>`;
}

function render(announce = false) {
  const previouslyFocused = document.activeElement;
  const c = CATALOGS[language];
  const current = c.states[step];
  document.documentElement.lang = language;
  document.title = `${c.title} · ${c.studyLabel}`;
  document.body.dataset.direction = direction;
  const labels = {
    skip: c.skip, studio: c.studio, 'language-label': c.language, 'study-label': c.studyLabel,
    title: c.title, premise: c.premise, baseline: c.baseline, draft: c.draft, play: c.play,
    'compare-title': c.compareTitle, 'direction-note': c.directionNote,
    'a-title': c.aTitle, 'a-detail': c.aDetail, 'b-title': c.bTitle, 'b-detail': c.bDetail,
    'previous-state': c.previous, 'next-state': c.next, 'state-position': c.position(step + 1),
    'read-label': c.read, 'notice-title': c.noticeTitle, 'surface-label': direction === 'a' ? c.surfaceA : c.surfaceB,
    'state-stamp': current.short, 'key-water': c.water, 'key-ink': c.ink, 'key-blot': c.blot,
    'key-seed': step === 5 ? c.sprout : c.seed, 'state-title': current.title, 'state-description': current.description,
    notice: current.notice, 'repair-note': current.note, 'question-label': c.questionLabel,
    'question-title': direction === 'a' ? c.questionA : c.questionB,
    'question-limit': c.questionLimit, 'study-limit': c.studyLimit, notes: c.notes, 'footer-note': c.footer,
  };
  for (const [id, value] of Object.entries(labels)) $(id).textContent = value;
  $('language').value = language;
  $('direction-group').setAttribute('aria-label', c.directionGroup);
  $('state-nav').setAttribute('aria-label', c.navigation);
  $('material-key').setAttribute('aria-label', c.keyLabel);
  $('direction-a').setAttribute('aria-pressed', String(direction === 'a'));
  $('direction-b').setAttribute('aria-pressed', String(direction === 'b'));
  $('previous-state').disabled = step === 0;
  $('next-state').disabled = step === 5;
  stateButtons.forEach((button, i) => {
    button.querySelector('strong').textContent = c.states[i].short;
    if (i === step) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
  });
  $('scene').setAttribute('aria-label', current.scene);
  $('scene').innerHTML = sceneMarkup(c);
  const url = new URL(location.href);
  url.search = new URLSearchParams({ direction, step: String(step), lang: language }).toString();
  history.replaceState(null, '', url);
  if (announce) $('announcement').textContent = `${direction === 'a' ? c.aTitle : c.bTitle}. ${c.position(step + 1)}. ${current.title}`;
  if (previouslyFocused instanceof HTMLButtonElement && previouslyFocused.disabled) $('state-title').focus({ preventScroll: true });
}

$('direction-a').addEventListener('click', () => { direction = 'a'; render(true); });
$('direction-b').addEventListener('click', () => { direction = 'b'; render(true); });
$('language').addEventListener('change', event => { language = event.target.value; render(true); });
$('previous-state').addEventListener('click', () => { if (step > 0) { step--; render(true); } });
$('next-state').addEventListener('click', () => { if (step < 5) { step++; render(true); } });
stateButtons.forEach(button => button.addEventListener('click', () => { step = Number(button.dataset.step); render(true); }));
render();
