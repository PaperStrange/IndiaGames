'use strict';
const copy = {
  en: {
    skip:'Skip to the state',studio:'IndiaGames · design studies',language:'Language',edition:'Small Hours / museum scene',title:'Two people.\nOne impossible little thing.',study:'Design study · scripted states · not a game build',scope:'Two visual directions for the same scene. Use the controls to inspect the sequence.',draft:'Baseline 0.3.1 · all translations are drafts',directionA:'Paper workshop',directionB:'Museum cabinet',currentActor:'Whose turn / intention',personA:'Person A',personB:'Person B',previous:'Previous state',next:'Next state',questionTag:'The question for players',question:'Can both people see what they changed?',boundary:'The names are an authored example. A study cannot establish collaboration, enjoyment or a wish to keep the result.',play:'Play the current game · 0.3.1',notes:'Study notes and limits',assets:'Resource provenance',directionGroup:'Visual direction',inspector:'State meaning',contributions:'The two contributions',strip:'Six storyboard states',beat:'State',of:'of',awaiting:'Not contributed yet',objectA:'Blue umbrella',objectB:'Red kite',hypothesisA:'Paper joins make each contribution visible from the first test to the keepsake. Reject this direction if the decoration suggests actions the game does not support.',hypothesisB:'An exhibit gives the pair a small beneficiary and a reason to keep their shared invention. Reject this direction if the framing delays the first action.',
    states:[
      {short:'A visitor waits',title:'Someone needs a way through.',status:'Need / before acting',actor:'Both people',description:'A tiny visitor is stranded in the pocket museum. Give two ordinary objects an impossible job to help them travel.',resultLabel:'Goal',result:'Help the visitor travel. Two contributions will shape one shared invention.',caption:'The visitor waits beside an empty gap. Neither object has been named.'},
      {short:'A contributes',title:'A leaves the first piece.',status:'One contribution',actor:'Person A',description:'A names “Blue umbrella”. The first piece stays recognizable while the second person decides what to bring.',resultLabel:'Still open',result:'One name is present. There is no arrangement or tested outcome yet.',caption:'The round-edged A piece is present; the second place is still open.'},
      {short:'B proposes',title:'Two pieces. A possibility.',status:'Draft / not tested',actor:'Person B, then both',description:'B names “Red kite” and places it above A. The pair proposes a guiding lantern. Choosing a position is not the same as testing it.',resultLabel:'Proposed relation',result:'B above A → a guiding lantern. The visitor has not followed the light yet.',caption:'The square-edged B piece sits above A. The guide is a proposal, not a completed route.'},
      {short:'First test',title:'Their first idea works.',status:'Tested / scripted result',actor:'Both people inspect',description:'In this authored result, Red kite shines over Blue umbrella. The visitor follows the light through the dark exhibit.',resultLabel:'Observed in this storyboard',result:'A guiding lantern: the visitor follows the light. This is one valid result, not a failure.',caption:'A lit trail and the visitor at the upper exhibit show the tested lantern result.'},
      {short:'Revise together',title:'Try a different relationship.',status:'Revised / test again',actor:'Either person, with the other',description:'The pair moves B beside A. Now they propose an impossible bridge. The earlier lantern test no longer qualifies this new arrangement.',resultLabel:'Not yet confirmed',result:'B beside A → a possible bridge. Test the revised arrangement before keeping it.',caption:'The two pieces sit beside each other. The faint bridge is a proposal; the visitor has not crossed it.'},
      {short:'Keep the result',title:'A little thing they made.',status:'Retested / shared keepsake',actor:'Both people agree',description:'After another test, the visitor crosses the gap. With both people’s agreement, the later keepsake carries both contributions and this chosen relationship.',resultLabel:'Kept relation',result:'Red kite joins Blue umbrella into an impossible bridge. Both names remain part of the result.',caption:'The visitor has crossed the bridge. A and B remain visible in the shared exhibit.'}
    ]
  },
  ja: {
    skip:'状態へ移動',studio:'IndiaGames · デザイン案',language:'言語',edition:'Small Hours / 博物館の場面',title:'ふたりで、\n小さな不思議をつくる。',study:'デザイン案 · 用意された状態 · ゲーム本編ではありません',scope:'同じ場面を、ふたつの見せ方で比較します。ボタンで順番を確認できます。',draft:'基準版 0.3.1 · 翻訳はすべて草案です',directionA:'紙の工作台',directionB:'小さな展示棚',currentActor:'誰の番・どんな意図',personA:'参加者 A',personB:'参加者 B',previous:'前の状態',next:'次の状態',questionTag:'プレイヤーに確かめたいこと',question:'ふたりとも、自分たちが変えたことを見つけられる？',boundary:'物の名前は用意された例です。このデザイン案だけで、協力の実感、楽しさ、残したい気持ちは確認できません。',play:'現在のゲームで遊ぶ · 0.3.1',notes:'デザイン案の説明と限界',assets:'素材の出典',directionGroup:'見せ方',inspector:'状態の意味',contributions:'ふたりの持ち寄った物',strip:'6つの状態',beat:'状態',of:'／',awaiting:'まだ名前がありません',objectA:'青い傘',objectB:'赤い凧',hypothesisA:'紙のつなぎ目で、最初の試しから記念の一枚まで、ふたりの貢献を見せます。装飾が未対応の操作を期待させるなら、この案を見直します。',hypothesisB:'展示棚に小さなお客さんを置くことで、ふたりの発明を残す理由を示します。飾りが最初の行動を遅らせるなら、この案を見直します。',
    states:[
      {short:'待っているお客さん',title:'先へ進む方法が必要です。',status:'目的 / 行動の前',actor:'ふたり',description:'ポケット博物館で、小さなお客さんが立ち往生しています。ふたつのありふれた物に、移動を助ける不思議な仕事を与えます。',resultLabel:'目的',result:'お客さんの移動を助けましょう。ふたりの持ち寄った物で、ひとつの発明をつくります。',caption:'お客さんがすき間のそばで待っています。まだ物の名前はありません。'},
      {short:'A が持ち寄る',title:'A が最初のひとつを置く。',status:'ひとつ目の貢献',actor:'参加者 A',description:'A が「青い傘」と名づけます。もうひとりが何を持ち寄るか考える間も、最初の物は見えるままです。',resultLabel:'まだ決まっていないこと',result:'名前がひとつあります。配置も、試した結果もまだありません。',caption:'丸い縁の A の紙片が現れました。もうひとつの場所は空いています。'},
      {short:'B が提案する',title:'ふたつの物から、ひとつの案へ。',status:'案 / まだ試していない',actor:'参加者 B、そしてふたり',description:'B が「赤い凧」と名づけ、A の上に置きます。ふたりは道しるべの灯りを提案します。位置を選ぶことと、試すことは別です。',resultLabel:'提案した関係',result:'B が A の上 → 道しるべの灯り。お客さんはまだ光をたどっていません。',caption:'四角い縁の B の紙片が A の上にあります。道しるべはまだ提案です。'},
      {short:'最初に試す',title:'最初の案がうまくいく。',status:'試した状態 / 用意された結果',actor:'ふたりで確かめる',description:'この用意された結果では、赤い凧が青い傘の上で光ります。お客さんは光をたどって、暗い展示を進みます。',resultLabel:'この絵コンテで示す結果',result:'道しるべの灯りで、お客さんが進みます。これは有効な結果のひとつで、失敗ではありません。',caption:'光の道と上の展示にいるお客さんが、灯りを試した結果を示します。'},
      {short:'ふたりで直す',title:'別の関係を試してみる。',status:'配置を変更 / もう一度試す',actor:'相手と相談しながら、どちらからでも',description:'ふたりは B を A の隣に動かします。今度は、ありえない橋を提案します。前の灯りの試しだけでは、新しい配置の確認になりません。',resultLabel:'まだ確かめていないこと',result:'B が A の隣 → 橋になるかもしれません。残す前に、新しい配置を試しましょう。',caption:'ふたつの紙片が並びました。薄い橋は提案で、お客さんはまだ渡っていません。'},
      {short:'一緒に残す',title:'ふたりでつくった、小さなもの。',status:'再確認 / ふたりの記念',actor:'ふたりが同意する',description:'もう一度試すと、お客さんがすき間を渡ります。ふたりが同意したあと、最後の記念の一枚に、両方の物と選んだ関係が残ります。',resultLabel:'残した関係',result:'赤い凧と青い傘が、ありえない橋になります。どちらの名前も結果に残っています。',caption:'お客さんが橋を渡りました。共有の展示には A と B の両方が見えます。'}
    ]
  },
  'zh-Hans': {
    skip:'跳到当前状态',studio:'IndiaGames · 设计研究',language:'语言',edition:'Small Hours / 博物馆场景',title:'两个人，\n一件小小的不可能。',study:'设计研究 · 预设状态 · 并非游戏版本',scope:'用两种视觉方案比较同一个场景。通过按钮查看预设过程。',draft:'基准版本 0.3.1 · 所有翻译均为草稿',directionA:'纸片工作台',directionB:'微型展柜',currentActor:'谁在行动 / 有何意图',personA:'参与者 A',personB:'参与者 B',previous:'上一个状态',next:'下一个状态',questionTag:'想向玩家了解的问题',question:'两个人都能看出自己改变了什么吗？',boundary:'物品名称是预先编写的示例。这份设计研究不能证明合作感、乐趣或保存结果的意愿。',play:'游玩当前游戏 · 0.3.1',notes:'设计说明与限制',assets:'资源来源',directionGroup:'视觉方案',inspector:'状态含义',contributions:'两人的贡献',strip:'六个故事板状态',beat:'状态',of:'／',awaiting:'尚未命名',objectA:'蓝色雨伞',objectB:'红色风筝',hypothesisA:'纸片的连接让两人的贡献从第一次试验到纪念品始终可见。如果装饰让人误以为存在游戏尚不支持的操作，就应重新考虑这个方案。',hypothesisB:'展柜里的一位小访客，为两人保存共同发明提供一个理由。如果展示框架拖慢了第一次行动，就应重新考虑这个方案。',
    states:[
      {short:'访客在等待',title:'它需要一条向前的路。',status:'目标 / 行动之前',actor:'两个人',description:'口袋博物馆里，一位小访客被困住了。让两件普通物品担任不可能的工作，帮助它前进。',resultLabel:'目标',result:'帮助访客前进。两人的贡献将组成一个共同的发明。',caption:'访客在空隙旁等待。两件物品都还没有名字。'},
      {short:'A 提供物品',title:'A 留下第一件物品。',status:'已有一份贡献',actor:'参与者 A',description:'A 写下“蓝色雨伞”。当另一人考虑要带来什么时，第一件物品仍然清楚可见。',resultLabel:'仍未确定',result:'现在有一个名字，但还没有布置，也没有测试结果。',caption:'圆边的 A 纸片已经出现，另一件物品的位置仍然空着。'},
      {short:'B 提出方案',title:'两件物品，一种可能。',status:'方案 / 尚未测试',actor:'参与者 B，然后是两个人',description:'B 写下“红色风筝”，把它放在 A 上方。两人提出“指路的灯”。选择位置不等于已经测试。',resultLabel:'提出的关系',result:'B 在 A 上方 → 指路的灯。访客还没有跟着光前进。',caption:'方边的 B 纸片在 A 上方。指路方式仍是提案，而不是已完成的路线。'},
      {short:'第一次测试',title:'第一个想法成功了。',status:'已测试 / 预设结果',actor:'两个人一起观察',description:'在这个预设结果中，红色风筝在蓝色雨伞上方发光。访客跟着光穿过黑暗的展厅。',resultLabel:'故事板中呈现的结果',result:'指路的灯让访客前进。这是一个有效的结果，并非失败。',caption:'发亮的路线和上方展区的访客，展示了测试灯光后的结果。'},
      {short:'一起修改',title:'试试另一种关系。',status:'已经修改 / 需要重测',actor:'任何一人，与对方商量',description:'两人把 B 移到 A 旁边，提出一座不可能的桥。先前的灯光测试不再能确认新的布置。',resultLabel:'尚未确认',result:'B 在 A 旁边 → 可能成为一座桥。保存之前，需要测试修改后的布置。',caption:'两张纸片并排放置。浅色的桥仍是提案，访客还没有走过。'},
      {short:'保存共同成果',title:'一件两人共同做出的小东西。',status:'已重测 / 共同纪念品',actor:'两个人都同意',description:'再次测试后，访客跨过了空隙。两人同意后，最终的纪念品保留了双方的物品名称和选择的关系。',resultLabel:'保留的关系',result:'红色风筝连接蓝色雨伞，组成一座不可能的桥。两个名字都留在成果中。',caption:'访客已经走过桥。在共同的展品里，A 和 B 都仍然可见。'}
    ]
  }
};
const params=new URLSearchParams(location.search);
let direction=params.get('direction')==='b'?'b':'a';
let locale=Object.hasOwn(copy,params.get('lang'))?params.get('lang'):'en';
let step=/^[0-5]$/.test(params.get('step')||'')?Number(params.get('step')):0;
const $=id=>document.getElementById(id);
function artwork(){
  const hasA=step>=1,hasB=step>=2,above=step===2||step===3,lantern=step===3,beside=step>=4,bridge=step===5;
  const ax=beside?130:145,ay=beside?223:232,bx=above?270:330,by=above?100:223;
  const aPiece=hasA?`<g class="paper-cut"><path d="M${ax} ${ay}q-14 0-14 14v54q0 14 14 14h133v-82z" class="role-a"/><circle cx="${ax+18}" cy="${ay+41}" r="4" fill="#e3dcb9"/><text x="${ax+65}" y="${ay+51}" text-anchor="middle" class="scene-roman">A</text></g>`:'<rect x="120" y="233" width="155" height="82" rx="16" class="absent"/>';
  const bPiece=hasB?`<g class="paper-cut"><path d="M${bx} ${by}h124l20 20v62h-144z" class="role-b"/><path d="M${bx+124} ${by}v20h20" fill="#e4a27a"/><text x="${bx+70}" y="${by+51}" text-anchor="middle" class="scene-roman">B</text></g>`:'<rect x="322" y="233" width="155" height="82" class="absent"/>';
  const route=lantern?'<path class="route" d="M82 306Q60 120 242 76T487 120"/>':bridge?'<path class="route" d="M82 306L485 306"/>':'';
  const x=lantern?492:bridge?492:78,y=lantern?122:300;
  const visitor=`<g class="visitor" transform="translate(${x} ${y})"><ellipse cx="1" cy="21" rx="16" ry="4" fill="#9a8b6b" opacity=".35"/><circle cy="-12" r="7"/><path d="M-10 19V4q0-8 10-8t10 8v15z"/><path d="M-9 4-17 12m26-8 8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></g>`;
  const lit=lantern?'<path d="M270 142 55 315H480z" fill="#f7cd54" opacity=".5"/><circle cx="276" cy="144" r="20" fill="#ffec99"/>':'';
  const link=beside?`<g ${bridge?'':'class="predicted"'}><path class="bridge" d="M168 312h280v14H168z"/><path d="M178 304h260M195 301v27m32-27v27m32-27v27m32-27v27m32-27v27m32-27v27m32-27v27m32-27v27" fill="none" stroke="#ead7a8" stroke-width="3"/></g>`:'';
  const join=beside?'<path d="m270 260 22 13-22 13m60-26-22 13 22 13" stroke="#b69151" stroke-width="4" fill="none"/>':'';
  return `<svg viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="400" class="paper-background" fill="#eee8d6"/><g class="paper-tools" fill="none" stroke="#b9bea1" stroke-width="1"><path d="M0 50h600M0 100h600M0 150h600M0 200h600M0 250h600M0 300h600M0 350h600M50 0v400M100 0v400M150 0v400M200 0v400M250 0v400M300 0v400M350 0v400M400 0v400M450 0v400M500 0v400M550 0v400" opacity=".35"/></g><path d="M90 325V132Q90 45 300 45t210 87v193" fill="none" stroke="#c8cbb0" stroke-width="12"/><path class="cabinet-arch" d="M59 342V150Q59 27 300 27t241 123v192" fill="none" stroke="#997343" stroke-width="15"/><path class="cabinet-light" d="M135 15 55 351h490L465 15z" fill="#fff3c3" opacity=".2"/><path d="M28 325h172v15H28zm385 0h158v15H413zM425 145h145v12H425z" fill="#8d9a78"/><path class="cabinet-shelf" d="M16 337h196v12H16zm385 0h183v12H401zM414 156h170v12H414z" fill="#7c532e"/><path class="workbench-guide" d="M105 220h181v105H105zM309 220h181v105H309z"/>${lit}${link}${route}${aPiece}${bPiece}${join}${visitor}<g class="paper-tools" transform="translate(492 41) rotate(12)"><path d="M0 0h54v13H0z" fill="#d8a57b"/><path d="M8 0v6m8-6v6m8-6v6m8-6v6m8-6v6" stroke="#815c3e" stroke-width="2"/></g>${step===5?'<g transform="translate(50 43) rotate(-10)"><path d="M0 0h91v33H0z" fill="#fff9e9" stroke="#8c9d7b" stroke-width="2"/><path d="m15 16 7 7 17-17m14 10 7 7 17-17" fill="none" stroke="#315e4c" stroke-width="3"/></g>':''}</svg>`;
}
function render(){
  const focusBefore=document.activeElement;
  const t=copy[locale],s=t.states[step];
  document.documentElement.lang=locale;document.body.dataset.direction=direction;
  document.querySelectorAll('[data-copy]').forEach(el=>{el.textContent=t[el.dataset.copy];});
  $('language').value=locale;
  $('direction-group').setAttribute('aria-label',t.directionGroup);$('inspector').setAttribute('aria-label',t.inspector);$('contributions').setAttribute('aria-label',t.contributions);$('state-strip').setAttribute('aria-label',t.strip);
  $('direction-a').setAttribute('aria-pressed',String(direction==='a'));$('direction-b').setAttribute('aria-pressed',String(direction==='b'));
  $('beat-count').textContent=`${t.beat} ${String(step+1).padStart(2,'0')} ${t.of} 06`;
  $('state-title').textContent=s.title;$('state-description').textContent=s.description;$('state-status').textContent=s.status;$('actor').textContent=s.actor;$('scene-caption').textContent=s.caption;$('result-label').textContent=s.resultLabel;$('result-text').textContent=s.result;
  $('object-a').textContent=step>=1?t.objectA:t.awaiting;$('object-b').textContent=step>=2?t.objectB:t.awaiting;
  $('hypothesis').textContent=direction==='a'?t.hypothesisA:t.hypothesisB;
  $('scene-art').innerHTML=artwork();$('step-indicator').textContent=`${step+1} / 6`;
  $('previous-state').disabled=step===0;$('next-state').disabled=step===5;
  document.querySelectorAll('[data-step]').forEach(button=>{const n=Number(button.dataset.step);button.querySelector('.beat-label').textContent=t.states[n].short;if(n===step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
  const next=new URLSearchParams({direction,step:String(step),lang:locale});history.replaceState(null,'',`${location.pathname}?${next}${location.hash}`);
  if(focusBefore?.disabled && ['previous-state','next-state'].includes(focusBefore.id))$('state-title').focus();
}
$('direction-a').addEventListener('click',()=>{direction='a';render();});$('direction-b').addEventListener('click',()=>{direction='b';render();});
$('previous-state').addEventListener('click',()=>{step=Math.max(0,step-1);render();});$('next-state').addEventListener('click',()=>{step=Math.min(5,step+1);render();});
$('language').addEventListener('change',event=>{locale=event.target.value;render();});
document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{step=Number(button.dataset.step);render();}));
render();
