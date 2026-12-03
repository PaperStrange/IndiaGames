'use strict';

// Authored diagrams. This file does not import or run game rules.
const COPY = {
  en: {
    skip: 'Skip to the current state', dashboard: 'Game studio', study: 'Design study / scripted states / not a game build', language: 'Language',
    series: 'Bellweather / one crossing / two visual directions', title: 'The Thirteenth Bell', premise: 'One crate of redflowers. A town that repeats. What will you do with what you witnessed?', play: 'Play the real preview · 0.3.1 ↗',
    compare: 'Compare visual directions', directionA: 'Town instrument', directionAHint: 'Keep plan, cost and commitment together.', directionB: 'Witnessed crossing', directionBHint: 'Read the change through the place.', comparisonNote: 'Same six facts and costs. Different visual hierarchy. Neither direction is selected.',
    previous: '← Previous state', next: 'Next state →', scopeTitle: 'What this board does', scope: 'Navigation changes an authored diagram. It does not commit a game action, simulate a crossing or save progress. The real game resolves an ordinary visit and its consequence together; panels 4 and 5 separate those facts for inspection.',
    baseline: 'Concept v1 · Contrast baseline 0.3.1 · English / Japanese / Simplified Chinese are draft study translations.', limits: 'Source and art inspection only. No human appeal, fluent-language or physical-device approval is claimed. Original mode and all playable versions remain unchanged.', plan: 'Plan and source semantics', assets: 'Asset provenance',
    steps: ['Arrive', 'Witness', 'Revise', 'Commit', 'See change', 'Remember'], navigation: 'Six scripted states', state: 'State', of: 'of', square: 'Bell Square', actor: 'Mina + her crate of redflowers',
    action: 'Illustrated action', cost: 'Example cost ledger', clock: 'Clock', fracture: 'Fracture', momentum: 'Momentum cost', nothing: 'Not part of this panel', forecast: 'Projected, not paid', applied: 'Applied in this example', noAction: 'No new action',
    stalls: 'Auction stalls', well: 'Sheltered market well', location: 'Mina’s location', cause: 'The causal thread', ordinary: 'Ordinary visit · no borrowed minute', draft: 'Draft · change your mind freely',
    memory: 'Earlier witnessed condition', earlier: 'Before the crossing', now: 'This panel', previousBlocked: 'The masked crowd blocked the main alley. Mina stayed at the auction stalls.', beforeUnknown: 'Before Noon, no crossing outcome has been witnessed.',
    atomic: 'Two views of one resolved action', ordinaryLimit: 'Ordinary example only. Borrowing or Fracture 4 can change the timing in the real game.', unknownRoute: 'No outcome known', blockedRoute: 'Main alley blocked', projectedRoute: 'Proposed side passage · destination not yet witnessed', preparedRoute: 'Preparation committed · result shown in panel 5', safeRoute: 'Prepared side passage · witnessed crossing', rememberedRoute: 'A witnessed cause kept within this run',
    dawnOne: 'Loop I · Dawn', noonOne: 'Loop I · Noon', dawnTwo: 'Loop II · Dawn', noonTwo: 'Loop II · Noon', withinRun: 'Within this run', projectedClock: 'Dawn → Noon', paidClock: 'Noon reached',
    atStalls: 'At the auction stalls', notShown: 'Result isolated in the next panel', atWell: 'At the sheltered well', rememberedWell: 'Last witnessed at the sheltered well',
    states: [
      {tag:'Unresolved · first morning', title:'A crate worth saving.', description:'Mina is protecting her last crate of redflowers. Reach Bell Square before Noon to see what happens to her crossing.', knowledge:'No outcome witnessed', action:'Visit Bell Square before Noon', boundary:'The crossing has not happened.', boundaryText:'A plan is not proof of an outcome.', cause:'The person and her need come first. No route has been proved yet.'},
      {tag:'Witnessed · first Noon', title:'The alley closes around her.', description:'You personally witness the masked crowd block the main alley. Mina and her crate remain at the auction stalls. This witnessed blockage earns a clue for a later morning.', knowledge:'Witnessed blockage', action:'Keep the witnessed clue through midnight', boundary:'Seeing is different from hearing a report.', boundaryText:'A late visit or town report does not earn this eyewitness clue.', cause:'The crowd blocks the crossing. A flower purchase or a correct forecast does not open the alley.'},
      {tag:'Draft · a later morning', title:'Change the route, before the bell.', description:'At the next Dawn, the remembered clue makes “Prepare the side passage” available. This ordinary-visit example starts at Fracture 0 and Momentum 0. Selecting the plan spends nothing.', knowledge:'Draft / projected costs', action:'Prepare the side passage', boundary:'No cost paid while selecting.', boundaryText:'Change the action or leave before committing. The illustrated side route is a plan, not a witnessed arrival.', cause:'Remembering the blocked alley enables a different action. Preparing it can matter when Noon resolves.'},
      {tag:'Committed · cost view', title:'One ordinary visit is spent.', description:'The ordinary preparation is confirmed: Fracture rises from 0 to 1, Momentum cost is 0 and the clock advances to Noon. This panel isolates the cost; the next panel shows the result of that same resolved action.', knowledge:'Committed / actual cost', action:'Prepare the side passage · confirmed', boundary:'Two views of one resolved action.', boundaryText:'There is no extra waiting or second confirmation in the game. A borrowed visit can instead hold Dawn; it is outside this example.', cause:'Preparation alone is not a witnessed arrival. Here an ordinary visit reaches Noon, when the crossing resolves.'},
      {tag:'Witnessed · changed Noon', title:'One uncrushed flower reaches the well.', description:'The crowd still closes the main alley. Mina and her crate reach the sheltered market well through the side passage you prepared. This is the witnessed outcome of the ordinary commitment.', knowledge:'Witnessed change / actual outcome', action:'Observe the consequence', boundary:'The route made the difference.', boundaryText:'The cost and this result belong to the same resolved ordinary visit.', cause:'Remembered blockage → prepared side passage → different destination. The forecast did not cause the rescue.'},
      {tag:'Remembered · continue the run', title:'The town has more to tell you.', description:'Keep the witnessed cause and the successful intervention within this run. Follow the tower’s remaining threads, or revisit this comparison. A reload is not promised to preserve progress.', knowledge:'Remembered / within this run', action:'Continue the town’s remaining threads', boundary:'Keep the cause, not only the ending.', boundaryText:'These study controls revisit diagrams; they do not rewind or save the real game.', cause:'You changed what you did because of what you saw. Whether that makes another morning worth playing remains a human question.'}
    ]
  },
  ja: {
    skip:'現在の場面へ移動', dashboard:'ゲームスタジオ', study:'デザイン資料 / 事前に作成した場面 / ゲーム本体ではありません', language:'言語',
    series:'ベルウェザー / ひとつの横断 / ふたつの視覚案', title:'十三番目の鐘', premise:'赤い花を入れた木箱。繰り返す町。目撃したことを、次の行動にどう生かしますか。', play:'実際の試作版で遊ぶ · 0.3.1 ↗',
    compare:'視覚案を比較する', directionA:'町の計器盤', directionAHint:'計画・コスト・確定をひとつの流れに。', directionB:'目撃した横断', directionBHint:'場所の変化から結果を読み取る。', comparisonNote:'同じ六場面、同じ事実とコスト。情報の見せ方を比較します。採用案は未決定です。',
    previous:'← 前の場面', next:'次の場面 →', scopeTitle:'この資料でできること', scope:'操作すると、事前に作成した図が切り替わります。ゲームの行動確定、横断の計算、進行の保存は行いません。実際のゲームでは通常の訪問とその結果が一緒に解決されます。場面4と5では、その事実を分けて示しています。',
    baseline:'構想 v1 · 比較版の基準 0.3.1 · 英語・日本語・簡体字中国語は、この資料用の未校閲訳です。', limits:'ソースと視覚資料の検討です。人による魅力の評価、言語校閲、実機での承認は未実施です。Original モードと公開済みのゲームは変更していません。', plan:'計画と元のルール', assets:'素材の出典',
    steps:['到着','目撃','計画を変える','確定','変化を見る','覚えておく'], navigation:'事前に作成した六場面', state:'場面', of:'/', square:'鐘の広場', actor:'ミナと赤い花の木箱', action:'図で示す行動', cost:'この例のコスト', clock:'時刻', fracture:'亀裂', momentum:'機運の消費', nothing:'この場面では扱いません', forecast:'予測値・未消費', applied:'この例で適用済み', noAction:'新しい行動なし',
    stalls:'競り市の屋台', well:'屋根付きの市場の井戸', location:'ミナの居場所', cause:'原因と結果のつながり', ordinary:'通常の訪問・時間の借用なし', draft:'下書き・自由に変更可能', memory:'以前に目撃した状況', earlier:'横断の前', now:'この場面', previousBlocked:'仮面の群衆が大通りを塞ぎました。ミナは競り市の屋台に留まりました。', beforeUnknown:'正午になる前。横断の結果はまだ目撃していません。',
    atomic:'ひとつの解決済み行動を二つの視点で表示', ordinaryLimit:'通常の訪問の例です。実際のゲームでは時間の借用や亀裂4によって時刻の進み方が変わります。', unknownRoute:'結果はまだ不明', blockedRoute:'大通りが塞がれている', projectedRoute:'脇道の計画・到着はまだ目撃していない', preparedRoute:'準備を確定・結果は場面5に表示', safeRoute:'整えた脇道・横断を目撃済み', rememberedRoute:'このプレイ中に覚えている目撃した原因',
    dawnOne:'1周目・夜明け', noonOne:'1周目・正午', dawnTwo:'2周目・夜明け', noonTwo:'2周目・正午', withinRun:'このプレイ中', projectedClock:'夜明け → 正午', paidClock:'正午に到達', atStalls:'競り市の屋台にいる', notShown:'結果は次の場面で分けて表示', atWell:'屋根付きの井戸にいる', rememberedWell:'最後に目撃した場所は屋根付きの井戸',
    states:[
      {tag:'未解決・最初の朝',title:'守りたい、ひと箱の花。',description:'ミナは最後の赤い花の木箱を守ろうとしています。正午になる前に鐘の広場へ行き、横断がどうなるか見届けてください。',knowledge:'結果は未目撃',action:'正午前に鐘の広場を訪れる',boundary:'横断はまだ起きていません。',boundaryText:'計画があるだけでは、結果の証拠にはなりません。',cause:'まず、誰が何を必要としているか。道の有効性はまだ確かめられていません。'},
      {tag:'目撃済み・最初の正午',title:'群衆が路地を塞ぐ。',description:'仮面の群衆が大通りを塞ぐところを自分で目撃します。ミナと木箱は競り市の屋台に留まります。この目撃によって、次の朝に使える手がかりを得ます。',knowledge:'通行を阻まれたことを目撃',action:'目撃した手がかりを真夜中の先へ持ち越す',boundary:'目撃と伝聞は異なります。',boundaryText:'遅れて訪れたり町の報告を聞いたりするだけでは、この目撃の手がかりは得られません。',cause:'横断を止めるのは群衆です。花を買うことや予測を当てることでは、道は開きません。'},
      {tag:'下書き・次の朝',title:'鐘が鳴る前に、道を変える。',description:'次の夜明け、覚えている手がかりによって「脇道を整える」が選べます。この通常の訪問の例は、亀裂0・機運0から始まります。計画を選ぶだけでは何も消費しません。',knowledge:'下書き / コスト予測',action:'脇道を整える',boundary:'選択中のコスト消費はありません。',boundaryText:'確定前なら行動の変更や退出が可能です。図の脇道は計画であり、到着を目撃した証拠ではありません。',cause:'塞がれた路地を覚えているため、別の行動が可能になります。準備の効果は正午の解決時に現れます。'},
      {tag:'確定済み・コストの表示',title:'通常の訪問を一回使う。',description:'通常の準備行動を確定しました。亀裂は0から1へ、機運の消費は0、時刻は正午へ進みます。この場面はコストだけを示します。次の場面は同じ解決済み行動の結果です。',knowledge:'確定済み / 実際のコスト',action:'脇道を整える・確定済み',boundary:'ひとつの解決済み行動を二つの視点で表示。',boundaryText:'ゲームに新たな待ち時間や二度目の確定はありません。時間を借りる訪問なら夜明けのままですが、この例では扱いません。',cause:'準備しただけでは到着の目撃になりません。この例では通常の訪問で正午に達し、横断が解決します。'},
      {tag:'目撃済み・変わった正午',title:'無傷の花が、井戸へ届く。',description:'群衆は今も大通りを塞いでいます。ミナと木箱は、あなたが整えた脇道を通って屋根付きの市場の井戸に到着します。通常の確定行動による結果を目撃しました。',knowledge:'変化を目撃 / 実際の結果',action:'結果を見届ける',boundary:'違いを生んだのは、道です。',boundaryText:'コストとこの結果は、同じ解決済みの通常訪問に属します。',cause:'通行止めの記憶 → 脇道の準備 → 別の到着先。救出を引き起こしたのは予測ではありません。'},
      {tag:'記憶・このプレイを続ける',title:'町には、まだ続きがある。',description:'目撃した原因と成功した介入を、このプレイ中に覚えておきます。塔にまつわる残りの糸をたどるか、この比較を見直してください。再読み込み後の進行保存は約束していません。',knowledge:'記憶 / このプレイ中',action:'町に残る手がかりをたどる',boundary:'結末だけでなく、原因を覚えておく。',boundaryText:'資料の操作で戻るのは図だけです。実際のゲームを巻き戻したり保存したりはしません。',cause:'目撃したことが行動を変えました。それが次の朝も遊びたくなる理由になるかは、人の観察が必要です。'}
    ]
  },
  'zh-Hans': {
    skip:'跳到当前状态',dashboard:'游戏工作室',study:'设计研究 / 预设状态 / 不是游戏版本',language:'语言',series:'钟风镇 / 一次穿行 / 两种视觉方向',title:'第十三声钟',premise:'一箱红花。一座重复轮回的小镇。亲眼所见会如何改变你的行动？',play:'试玩实际版本 · 0.3.1 ↗',
    compare:'比较视觉方向',directionA:'小镇仪表台',directionAHint:'把计划、代价与确认放在一起。',directionB:'亲眼所见的穿行',directionBHint:'从地点变化读懂结果。',comparisonNote:'六个状态的事实和代价相同，视觉层级不同。尚未选定任何方案。',
    previous:'← 上一状态',next:'下一状态 →',scopeTitle:'这份设计研究能做什么',scope:'导航只会切换预先绘制的图示，不会确认游戏行动、模拟穿行或保存进度。实际游戏会一起结算普通访问及其后果；第4和第5幅图将同一次结算的事实分开呈现。',
    baseline:'概念 v1 · Contrast 基准版本 0.3.1 · 英语、日语和简体中文均为本研究的待审译文。',limits:'仅完成源码与视觉资料检查。未声称获得真人吸引力评价、流利语言审核或真实设备认证。Original 模式和所有可玩版本均未改变。',plan:'计划与原有规则',assets:'素材来源',
    steps:['抵达','目击','修改计划','确认','看到变化','记住原因'],navigation:'六个预设状态',state:'状态',of:'/',square:'钟楼广场',actor:'米娜和她的一箱红花',action:'图示中的行动',cost:'示例代价表',clock:'时刻',fracture:'裂痕',momentum:'势能消耗',nothing:'此幅图不展示',forecast:'预计代价，尚未消耗',applied:'此例中已应用',noAction:'没有新行动',
    stalls:'拍卖摊位',well:'有遮蔽的市场水井',location:'米娜的位置',cause:'因果线索',ordinary:'普通访问，不借用时间',draft:'计划草稿，可以自由修改',memory:'此前亲眼所见的情况',earlier:'穿行之前',now:'当前图示',previousBlocked:'面具人群堵住了主巷。米娜留在拍卖摊位旁。',beforeUnknown:'正午尚未到来，还没有目击穿行结果。',
    atomic:'同一次已结算行动的两个视角',ordinaryLimit:'这里只展示普通访问。实际游戏中，借用时间或裂痕达到4会改变时间推进。',unknownRoute:'结果未知',blockedRoute:'主巷被堵住',projectedRoute:'计划中的侧道，尚未目击抵达',preparedRoute:'准备已确认，结果在第5幅图展示',safeRoute:'已清理的侧道，目击穿行',rememberedRoute:'本次游玩中保留的目击因果',
    dawnOne:'第一轮 · 黎明',noonOne:'第一轮 · 正午',dawnTwo:'第二轮 · 黎明',noonTwo:'第二轮 · 正午',withinRun:'本次游玩中',projectedClock:'黎明 → 正午',paidClock:'已到正午',atStalls:'在拍卖摊位旁',notShown:'结果单独展示在下一幅图',atWell:'在有遮蔽的水井旁',rememberedWell:'最后目击位置：有遮蔽的水井',
    states:[
      {tag:'尚未结算 · 第一个早晨',title:'值得守护的一箱花。',description:'米娜正在保护她最后一箱红花。在正午前抵达钟楼广场，亲眼看看她的穿行会怎样。',knowledge:'尚未目击结果',action:'正午前访问钟楼广场',boundary:'穿行还没有发生。',boundaryText:'计划不等于结果的证据。',cause:'先看见这个人及她的需要。还没有证明哪条路可行。'},
      {tag:'已经目击 · 第一次正午',title:'人群封住了巷口。',description:'你亲眼看见面具人群堵住主巷。米娜和木箱留在拍卖摊位旁。这次目击提供了可用于下一个早晨的线索。',knowledge:'目击阻塞',action:'把亲眼所见的线索带过午夜',boundary:'目击和听到报告不同。',boundaryText:'迟到的访问或镇上的报告不会提供这条目击线索。',cause:'阻止穿行的是人群。购买鲜花或预测正确并不会打开巷子。'},
      {tag:'计划草稿 · 下一个早晨',title:'钟响之前，改变路线。',description:'到了下一次黎明，记住的线索让你可以选择“清理侧道”。这个普通访问的例子从裂痕0、势能0开始。仅选择计划不会消耗任何资源。',knowledge:'草稿 / 预计代价',action:'清理侧道',boundary:'选择时尚未支付代价。',boundaryText:'确认前可更换行动或离开。图中的侧道只是计划，不代表已经目击抵达。',cause:'记得主巷被堵，才有了不同的行动。准备会在正午结算时产生作用。'},
      {tag:'已确认 · 代价视角',title:'用去一次普通访问。',description:'普通准备行动已确认：裂痕从0升到1，势能消耗为0，时刻推进到正午。这幅图单独呈现代价；下一幅图展示同一次已结算行动的结果。',knowledge:'已确认 / 实际代价',action:'清理侧道 · 已确认',boundary:'同一次已结算行动的两个视角。',boundaryText:'游戏中没有新增等待或第二次确认。借用时间可以停留在黎明，但不属于这个例子。',cause:'只有准备不等于目击抵达。这里的普通访问推进到正午，穿行随之结算。'},
      {tag:'已经目击 · 改变了的正午',title:'一朵完好的花抵达水井。',description:'人群依然堵着主巷。米娜和木箱沿着你清理的侧道抵达有遮蔽的市场水井。这是普通确认行动所带来的实际目击结果。',knowledge:'目击变化 / 实际结果',action:'观察后果',boundary:'带来变化的是路线。',boundaryText:'代价和这个结果属于同一次已结算的普通访问。',cause:'记住阻塞 → 清理侧道 → 不同的目的地。不是预测造成了营救。'},
      {tag:'记住原因 · 继续本次游玩',title:'小镇还有故事未讲完。',description:'在本次游玩中，保留目击到的原因和成功干预。继续追寻钟塔的其他线索，或重看这个比较。这里不承诺刷新后保留进度。',knowledge:'记忆 / 本次游玩中',action:'追寻小镇剩余的线索',boundary:'记住原因，而不只是结局。',boundaryText:'这些研究控件只回看图示，不会倒退或保存实际游戏。',cause:'你因亲眼所见而改变了行动。这是否值得玩家再度游玩，需要真人观察来回答。'}
    ]
  }
};

const localeValues = Object.keys(COPY);
const query = new URLSearchParams(location.search);
const state = {
  direction: ['a', 'b'].includes(query.get('direction')) ? query.get('direction') : 'a',
  step: /^[0-5]$/.test(query.get('step') || '') ? Number(query.get('step')) : 0,
  lang: localeValues.includes(query.get('lang')) ? query.get('lang') : 'en'
};
const $ = selector => document.querySelector(selector);
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const labels = () => COPY[state.lang];
function clockDrawing() { const hourEnd = [0,2].includes(state.step) ? '23 57' : '36 18'; return `<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="31" fill="#1d2c31" stroke="#deb773" stroke-width="2"/><circle cx="36" cy="36" r="25" fill="none" stroke="#748379"/><path d="M36 15V36L${hourEnd}M36 5V11M67 36H61M36 67V61M5 36H11" fill="none" stroke="#f5dfb0" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="36" r="4" fill="#deb773"/></svg>`; }

function townDrawing(kind, light = false) {
  const ink = light ? '#3d5752' : '#aec5b9';
  const roof = light ? '#c2b391' : '#344c52';
  const ground = light ? '#e1d2af' : '#243940';
  const route = light ? '#536f60' : '#a0c9b8';
  const witness = ['blocked','safe','remembered'].includes(kind);
  const prepared = ['projected','prepared','safe','remembered'].includes(kind);
  const arrived = ['safe','remembered'].includes(kind);
  const outcomeHidden = kind === 'prepared';
  const minaX = arrived ? 430 : 87;
  const crowd = witness || kind === 'prepared' ? `<g fill="${light ? '#705d4d' : '#d3ad77'}"><circle cx="237" cy="101" r="11"/><path d="M223 144V119Q237 107 251 119V144Z"/><circle cx="272" cy="92" r="11"/><path d="M258 144V110Q272 98 286 110V144Z"/><circle cx="307" cy="101" r="11"/><path d="M293 144V119Q307 107 321 119V144Z"/></g>` : '';
  const sideRoute = prepared ? `<path d="M91 155V202Q91 214 103 214H424Q439 214 439 198V153" fill="none" stroke="${route}" stroke-width="10" stroke-linecap="round" ${kind === 'projected' ? 'stroke-dasharray="11 14"' : ''}/><path d="M426 171L439 154L451 171" fill="none" stroke="${route}" stroke-width="6" stroke-linecap="round"/>` : '';
  const mina = outcomeHidden ? '' : `<g transform="translate(${minaX} 124)"><circle cy="-16" r="10" fill="${light ? '#a15337' : '#ffd0a2'}"/><path d="M-16 30L-10 0Q0-8 10 0L16 30Z" fill="${light ? '#3c625a' : '#8fc1b1'}" stroke="${ink}" stroke-width="2"/><path d="M-7 31V43M7 31V43" stroke="${ink}" stroke-width="5"/><rect x="17" y="7" width="37" height="29" rx="2" fill="${roof}" stroke="${ink}" stroke-width="2"/><path d="M18 14H53M18 28H53M30 7V36M42 7V36" stroke="${ink}"/><path d="M36 8V-8" stroke="${ink}" stroke-width="3"/><circle cx="36" cy="-11" r="7" fill="${light ? '#af402f' : '#ffb09b'}"/><circle cx="29" cy="-6" r="5" fill="${light ? '#af402f' : '#ffb09b'}"/><circle cx="43" cy="-6" r="5" fill="${light ? '#af402f' : '#ffb09b'}"/></g>`;
  return `<svg viewBox="0 0 560 250" aria-hidden="true" focusable="false"><rect x="8" y="39" width="544" height="157" rx="6" fill="${ground}"/><path d="M17 156H547" stroke="${ink}" stroke-opacity=".3" stroke-width="2"/><path d="M126 140H430" stroke="${ink}" stroke-width="4" stroke-dasharray="3 8"/>${sideRoute}<g stroke="${ink}" stroke-width="3" fill="${roof}"><path d="M30 81L48 44H154L173 81ZM49 83V138M153 83V138"/><path d="M401 70L466 32L532 70ZM419 72V136M513 72V136"/><ellipse cx="466" cy="126" rx="32" ry="11"/><path d="M434 127V148Q466 169 498 148V127"/></g>${crowd}${mina}${outcomeHidden ? `<path d="M260 170H300M280 160V180" stroke="${ink}" stroke-width="3"/>` : ''}</svg>`;
}

function currentFacts() {
  const c = labels(), n = state.step;
  return {
    phase: [c.dawnOne,c.noonOne,c.dawnTwo,c.noonTwo,c.noonTwo,c.withinRun][n],
    kind: ['unknown','blocked','projected','prepared','safe','remembered'][n],
    route: [c.unknownRoute,c.blockedRoute,c.projectedRoute,c.preparedRoute,c.safeRoute,c.rememberedRoute][n],
    location: [c.atStalls,c.atStalls,c.atStalls,c.notShown,c.atWell,c.rememberedWell][n],
    badge: ['unknown','blocked','draft','actual','actual','actual'][n],
    costLabel: n===2?c.forecast:n===3||n===4?c.applied:c.noAction,
    clock: n===2?c.projectedClock:n===3||n===4?c.paidClock:c.nothing,
    fracture: n===2?'0 → 1 / 4':n===3||n===4?'1 / 4':'—',
    momentum: n>=2&&n<=4?'0':'—'
  };
}

function badge(s, f) { return `<span class="knowledge-badge" data-kind="${f.badge}"><span class="badge-symbol" aria-hidden="true">${f.badge==='draft'?'◇':f.badge==='blocked'?'■':f.badge==='actual'?'◆':'○'}</span>${escape(s.knowledge)}</span>`; }
function places(c) { return `<div class="place-labels"><span>${escape(c.stalls)}</span><span>${escape(c.well)}</span></div>`; }
function costs(c, f) { return `<div><p class="panel-label">${escape(c.cost)} · ${escape(f.costLabel)}</p><dl class="cost-ledger"><div><dt>${escape(c.clock)}</dt><dd>${escape(f.clock)}</dd></div><div><dt>${escape(c.fracture)}</dt><dd>${escape(f.fracture)}</dd></div><div><dt>${escape(c.momentum)}</dt><dd>${escape(f.momentum)}</dd></div></dl></div>`; }
function boundary(s) { return `<div class="boundary"><strong>${escape(s.boundary)}</strong><p>${escape(s.boundaryText)}</p></div>`; }
function cause(c, s, extra = '') { return `<div class="cause-strip ${extra}"><strong>${escape(c.cause)}</strong><p>${escape(s.cause)}</p></div>`; }

function renderScene() {
  const c=labels(), s=c.states[state.step], f=currentFacts();
  if(state.direction==='a') {
    $('#scene').innerHTML = `<div class="instrument-title"><p><strong>${escape(c.directionA)}</strong><span class="subtle">${escape(c.ordinary)}</span></p>${badge(s,f)}</div><div class="instrument-grid"><div class="instrument-map"><div class="map-top"><div><h3>${escape(c.square)}</h3><p class="subtle">${escape(c.actor)}</p></div><div class="clock-disc">${clockDrawing()}<span>${escape(f.phase)}</span></div></div><div class="route-art">${townDrawing(f.kind)}</div>${places(c)}<p class="location-status"><strong>${escape(c.location)}:</strong> ${escape(f.location)}<br>${escape(f.route)}</p></div><aside class="action-panel"><div><p class="panel-label">${escape(c.action)}</p><h3 class="action-name">${escape(s.action)}</h3></div>${costs(c,f)}${boundary(s)}</aside></div>${cause(c,s)}`;
  } else {
    const pastKind=state.step>=2?'blocked':'unknown';
    const pastTitle=state.step>=2?c.noonOne:c.dawnOne;
    const pastDescription=state.step>=2?c.previousBlocked:c.beforeUnknown;
    $('#scene').innerHTML = `<div class="crossing-header"><div><h3>${escape(c.directionB)}</h3><p>${escape(c.actor)} · ${escape(c.ordinary)}</p></div>${badge(s,f)}</div><div class="crossing-panels"><section class="crossing-panel"><p class="panel-label">${escape(state.step>=2?c.memory:c.earlier)}</p><h3>${escape(pastTitle)}</h3><div class="route-art">${townDrawing(pastKind,true)}</div>${places(c)}<p class="location-status">${escape(pastDescription)}</p></section><section class="crossing-panel"><p class="panel-label">${escape(c.now)}</p><h3>${escape(f.phase)}</h3><div class="route-art">${townDrawing(f.kind,true)}</div>${places(c)}<p class="location-status"><strong>${escape(c.location)}:</strong> ${escape(f.location)}<br>${escape(f.route)}</p></section></div><div class="crossing-ledger"><div><p class="panel-label">${escape(c.action)}</p><h3 class="action-name">${escape(s.action)}</h3>${boundary(s)}</div>${costs(c,f)}</div>${cause(c,s,'crossing-cause')}`;
  }
}

function render({focusTitle=false}={}) {
  const c=labels(), s=c.states[state.step];
  document.documentElement.lang=state.lang;
  document.body.dataset.direction=state.direction;
  document.title=`${c.title} · ${c.study}`;
  document.querySelectorAll('[data-copy]').forEach(node=>{node.textContent=c[node.dataset.copy];});
  $('#language').value=state.lang;
  $('#direction-a').setAttribute('aria-pressed',String(state.direction==='a'));
  $('#direction-b').setAttribute('aria-pressed',String(state.direction==='b'));
  $('#state-navigation').setAttribute('aria-label',c.navigation);
  // Keep these buttons stable so switching states does not discard keyboard focus.
  if(!$('#state-navigation').children.length) for(let i=0;i<6;i++) {
    const button=document.createElement('button');button.type='button';button.dataset.step=String(i);
    button.addEventListener('click',()=>{state.step=i;render();});$('#state-navigation').append(button);
  }
  document.querySelectorAll('[data-step]').forEach((node,i)=>{
    node.innerHTML=`<span class="step-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><span>${escape(c.steps[i])}</span>`;
    node.setAttribute('aria-label',`${c.state} ${i+1}: ${c.steps[i]}`);
    if(i===state.step)node.setAttribute('aria-current','step');else node.removeAttribute('aria-current');
  });
  $('#state-number').textContent=String(state.step+1).padStart(2,'0');
  $('#state-tag').textContent=s.tag;
  $('#state-title').textContent=s.title;
  $('#state-description').textContent=s.description;
  $('#position').textContent=`${c.state} ${state.step+1} ${c.of} 6`;
  $('#previous-state').disabled=state.step===0;
  $('#next-state').disabled=state.step===5;
  renderScene();
  const url=new URL(location.href);url.search='';url.searchParams.set('direction',state.direction);url.searchParams.set('step',String(state.step));url.searchParams.set('lang',state.lang);history.replaceState(null,'',url);
  if(focusTitle)$('#state-title').focus();
}

$('#direction-a').addEventListener('click',()=>{state.direction='a';render();});
$('#direction-b').addEventListener('click',()=>{state.direction='b';render();});
$('#language').addEventListener('change',event=>{state.lang=localeValues.includes(event.target.value)?event.target.value:'en';render();});
$('#previous-state').addEventListener('click',()=>{if(state.step>0){state.step--;render({focusTitle:state.step===0});}});
$('#next-state').addEventListener('click',()=>{if(state.step<5){state.step++;render({focusTitle:state.step===5});}});
render();
