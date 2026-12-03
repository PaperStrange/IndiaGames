'use strict';
const copy = {
  "en": {
    "skip": "Skip to the state",
    "studio": "IndiaGames · design studies",
    "language": "Language",
    "edition": "Small Hours / paired construction",
    "title": "Your part. My part.\nOur impossible little thing.",
    "study": "Design study · scripted states · not a game build",
    "scope": "One bold visual identity for a shared museum scene. The buttons inspect six prepared states.",
    "draft": "Baseline 0.3.1 · all translations are drafts",
    "currentActor": "Whose turn / intention",
    "personA": "Person A",
    "personB": "Person B",
    "previous": "Previous state",
    "next": "Next state",
    "questionTag": "The question for players",
    "question": "Can both people see what they changed?",
    "boundary": "The names are an authored example. A study cannot establish collaboration, enjoyment or a wish to keep the result.",
    "play": "Play the current game · 0.3.1",
    "notes": "Study notes and limits",
    "assets": "Resource provenance",
    "inspector": "State meaning",
    "contributions": "The two contributions",
    "strip": "Six storyboard states",
    "beat": "State",
    "of": "of",
    "awaiting": "Not contributed yet",
    "objectA": "Blue umbrella",
    "objectB": "Red kite",
    "states": [
      {
        "short": "A visitor waits",
        "title": "Someone needs a way through.",
        "status": "Need / before acting",
        "actor": "Both people",
        "description": "A tiny visitor is stranded in the pocket museum. Give two ordinary objects an impossible job to help them travel.",
        "resultLabel": "Goal",
        "result": "Help the visitor travel. Two contributions will shape one shared invention.",
        "caption": "The visitor waits beside an empty gap. Neither object has been named."
      },
      {
        "short": "A contributes",
        "title": "A leaves the first piece.",
        "status": "One contribution",
        "actor": "Person A",
        "description": "A names “Blue umbrella”. The first piece stays recognizable while the second person decides what to bring.",
        "resultLabel": "Still open",
        "result": "One name is present. There is no arrangement or tested outcome yet.",
        "caption": "The round-edged A piece is present; the second place is still open."
      },
      {
        "short": "B proposes",
        "title": "Two pieces. A possibility.",
        "status": "Draft / not tested",
        "actor": "Person B, then both",
        "description": "B names “Red kite” and places it above A. The pair proposes a guiding lantern. Choosing a position is not the same as testing it.",
        "resultLabel": "Proposed relation",
        "result": "B above A → a guiding lantern. The visitor has not followed the light yet.",
        "caption": "The square-edged B piece sits above A. The guide is a proposal, not a completed route."
      },
      {
        "short": "First test",
        "title": "Their first idea works.",
        "status": "Tested / scripted result",
        "actor": "Both people inspect",
        "description": "In this authored result, Red kite shines over Blue umbrella. The visitor follows the light through the dark exhibit.",
        "resultLabel": "Observed in this storyboard",
        "result": "A guiding lantern: the visitor follows the light. This is one valid result, not a failure.",
        "caption": "A lit trail and the visitor at the upper exhibit show the tested lantern result."
      },
      {
        "short": "Revise together",
        "title": "Try a different relationship.",
        "status": "Revised / test again",
        "actor": "Either person, with the other",
        "description": "The pair moves B beside A. Now they propose an impossible bridge. The earlier lantern test no longer qualifies this new arrangement.",
        "resultLabel": "Not yet confirmed",
        "result": "B beside A → a possible bridge. Test the revised arrangement before keeping it.",
        "caption": "The two pieces sit beside each other. The faint bridge is a proposal; the visitor has not crossed it."
      },
      {
        "short": "Keep the result",
        "title": "A little thing they made.",
        "status": "Retested / shared keepsake",
        "actor": "Both people agree",
        "description": "After another test, the visitor crosses the gap. With both people’s agreement, the later keepsake carries both contributions and this chosen relationship.",
        "resultLabel": "Kept relation",
        "result": "Red kite joins Blue umbrella into an impossible bridge. Both names remain part of the result.",
        "caption": "The visitor has crossed the bridge. A and B remain visible in the shared exhibit."
      }
    ],
    "hypothesis": "Equal blue and poppy pieces keep both contributions visible; a bold join shows their chosen relationship. Reject this direction if one person appears to do all the work or the illustration suggests unsupported actions."
  },
  "ja": {
    "skip": "状態へ移動",
    "studio": "IndiaGames · デザイン案",
    "language": "言語",
    "edition": "Small Hours / ふたりでつくる",
    "title": "あなたのひとつ。私のひとつ。\nふたりの小さな不思議。",
    "study": "デザイン案 · 用意された状態 · ゲーム本編ではありません",
    "scope": "博物館の同じ場面を、ひとつの新しい見せ方で示します。ボタンで用意された6つの状態を確認できます。",
    "draft": "基準版 0.3.1 · 翻訳はすべて草案です",
    "currentActor": "誰の番・どんな意図",
    "personA": "参加者 A",
    "personB": "参加者 B",
    "previous": "前の状態",
    "next": "次の状態",
    "questionTag": "プレイヤーに確かめたいこと",
    "question": "ふたりとも、自分たちが変えたことを見つけられる？",
    "boundary": "物の名前は用意された例です。このデザイン案だけで、協力の実感、楽しさ、残したい気持ちは確認できません。",
    "play": "現在のゲームで遊ぶ · 0.3.1",
    "notes": "デザイン案の説明と限界",
    "assets": "素材の出典",
    "inspector": "状態の意味",
    "contributions": "ふたりの持ち寄った物",
    "strip": "6つの状態",
    "beat": "状態",
    "of": "／",
    "awaiting": "まだ名前がありません",
    "objectA": "青い傘",
    "objectB": "赤い凧",
    "states": [
      {
        "short": "待っているお客さん",
        "title": "先へ進む方法が必要です。",
        "status": "目的 / 行動の前",
        "actor": "ふたり",
        "description": "ポケット博物館で、小さなお客さんが立ち往生しています。ふたつのありふれた物に、移動を助ける不思議な仕事を与えます。",
        "resultLabel": "目的",
        "result": "お客さんの移動を助けましょう。ふたりの持ち寄った物で、ひとつの発明をつくります。",
        "caption": "お客さんがすき間のそばで待っています。まだ物の名前はありません。"
      },
      {
        "short": "A が持ち寄る",
        "title": "A が最初のひとつを置く。",
        "status": "ひとつ目の貢献",
        "actor": "参加者 A",
        "description": "A が「青い傘」と名づけます。もうひとりが何を持ち寄るか考える間も、最初の物は見えるままです。",
        "resultLabel": "まだ決まっていないこと",
        "result": "名前がひとつあります。配置も、試した結果もまだありません。",
        "caption": "丸い縁の A の紙片が現れました。もうひとつの場所は空いています。"
      },
      {
        "short": "B が提案する",
        "title": "ふたつの物から、ひとつの案へ。",
        "status": "案 / まだ試していない",
        "actor": "参加者 B、そしてふたり",
        "description": "B が「赤い凧」と名づけ、A の上に置きます。ふたりは道しるべの灯りを提案します。位置を選ぶことと、試すことは別です。",
        "resultLabel": "提案した関係",
        "result": "B が A の上 → 道しるべの灯り。お客さんはまだ光をたどっていません。",
        "caption": "四角い縁の B の紙片が A の上にあります。道しるべはまだ提案です。"
      },
      {
        "short": "最初に試す",
        "title": "最初の案がうまくいく。",
        "status": "試した状態 / 用意された結果",
        "actor": "ふたりで確かめる",
        "description": "この用意された結果では、赤い凧が青い傘の上で光ります。お客さんは光をたどって、暗い展示を進みます。",
        "resultLabel": "この絵コンテで示す結果",
        "result": "道しるべの灯りで、お客さんが進みます。これは有効な結果のひとつで、失敗ではありません。",
        "caption": "光の道と上の展示にいるお客さんが、灯りを試した結果を示します。"
      },
      {
        "short": "ふたりで直す",
        "title": "別の関係を試してみる。",
        "status": "配置を変更 / もう一度試す",
        "actor": "相手と相談しながら、どちらからでも",
        "description": "ふたりは B を A の隣に動かします。今度は、ありえない橋を提案します。前の灯りの試しだけでは、新しい配置の確認になりません。",
        "resultLabel": "まだ確かめていないこと",
        "result": "B が A の隣 → 橋になるかもしれません。残す前に、新しい配置を試しましょう。",
        "caption": "ふたつの紙片が並びました。薄い橋は提案で、お客さんはまだ渡っていません。"
      },
      {
        "short": "一緒に残す",
        "title": "ふたりでつくった、小さなもの。",
        "status": "再確認 / ふたりの記念",
        "actor": "ふたりが同意する",
        "description": "もう一度試すと、お客さんがすき間を渡ります。ふたりが同意したあと、最後の記念の一枚に、両方の物と選んだ関係が残ります。",
        "resultLabel": "残した関係",
        "result": "赤い凧と青い傘が、ありえない橋になります。どちらの名前も結果に残っています。",
        "caption": "お客さんが橋を渡りました。共有の展示には A と B の両方が見えます。"
      }
    ],
    "hypothesis": "同じ大きさの青と赤の紙片で、ふたりの貢献を見せます。太いつなぎ目は選んだ関係を示します。ひとりだけが働いているように見えたり、未対応の操作を期待させたりするなら、この案を見直します。"
  },
  "zh-Hans": {
    "skip": "跳到当前状态",
    "studio": "IndiaGames · 设计研究",
    "language": "语言",
    "edition": "Small Hours / 双人拼构",
    "title": "你的一份，我的一份。\n我们小小的不可能。",
    "study": "设计研究 · 预设状态 · 并非游戏版本",
    "scope": "用一个鲜明的新视觉方案呈现共同的博物馆场景。按钮用于查看六个预设状态。",
    "draft": "基准版本 0.3.1 · 所有翻译均为草稿",
    "currentActor": "谁在行动 / 有何意图",
    "personA": "参与者 A",
    "personB": "参与者 B",
    "previous": "上一个状态",
    "next": "下一个状态",
    "questionTag": "想向玩家了解的问题",
    "question": "两个人都能看出自己改变了什么吗？",
    "boundary": "物品名称是预先编写的示例。这份设计研究不能证明合作感、乐趣或保存结果的意愿。",
    "play": "游玩当前游戏 · 0.3.1",
    "notes": "设计说明与限制",
    "assets": "资源来源",
    "inspector": "状态含义",
    "contributions": "两人的贡献",
    "strip": "六个故事板状态",
    "beat": "状态",
    "of": "／",
    "awaiting": "尚未命名",
    "objectA": "蓝色雨伞",
    "objectB": "红色风筝",
    "states": [
      {
        "short": "访客在等待",
        "title": "它需要一条向前的路。",
        "status": "目标 / 行动之前",
        "actor": "两个人",
        "description": "口袋博物馆里，一位小访客被困住了。让两件普通物品担任不可能的工作，帮助它前进。",
        "resultLabel": "目标",
        "result": "帮助访客前进。两人的贡献将组成一个共同的发明。",
        "caption": "访客在空隙旁等待。两件物品都还没有名字。"
      },
      {
        "short": "A 提供物品",
        "title": "A 留下第一件物品。",
        "status": "已有一份贡献",
        "actor": "参与者 A",
        "description": "A 写下“蓝色雨伞”。当另一人考虑要带来什么时，第一件物品仍然清楚可见。",
        "resultLabel": "仍未确定",
        "result": "现在有一个名字，但还没有布置，也没有测试结果。",
        "caption": "圆边的 A 纸片已经出现，另一件物品的位置仍然空着。"
      },
      {
        "short": "B 提出方案",
        "title": "两件物品，一种可能。",
        "status": "方案 / 尚未测试",
        "actor": "参与者 B，然后是两个人",
        "description": "B 写下“红色风筝”，把它放在 A 上方。两人提出“指路的灯”。选择位置不等于已经测试。",
        "resultLabel": "提出的关系",
        "result": "B 在 A 上方 → 指路的灯。访客还没有跟着光前进。",
        "caption": "方边的 B 纸片在 A 上方。指路方式仍是提案，而不是已完成的路线。"
      },
      {
        "short": "第一次测试",
        "title": "第一个想法成功了。",
        "status": "已测试 / 预设结果",
        "actor": "两个人一起观察",
        "description": "在这个预设结果中，红色风筝在蓝色雨伞上方发光。访客跟着光穿过黑暗的展厅。",
        "resultLabel": "故事板中呈现的结果",
        "result": "指路的灯让访客前进。这是一个有效的结果，并非失败。",
        "caption": "发亮的路线和上方展区的访客，展示了测试灯光后的结果。"
      },
      {
        "short": "一起修改",
        "title": "试试另一种关系。",
        "status": "已经修改 / 需要重测",
        "actor": "任何一人，与对方商量",
        "description": "两人把 B 移到 A 旁边，提出一座不可能的桥。先前的灯光测试不再能确认新的布置。",
        "resultLabel": "尚未确认",
        "result": "B 在 A 旁边 → 可能成为一座桥。保存之前，需要测试修改后的布置。",
        "caption": "两张纸片并排放置。浅色的桥仍是提案，访客还没有走过。"
      },
      {
        "short": "保存共同成果",
        "title": "一件两人共同做出的小东西。",
        "status": "已重测 / 共同纪念品",
        "actor": "两个人都同意",
        "description": "再次测试后，访客跨过了空隙。两人同意后，最终的纪念品保留了双方的物品名称和选择的关系。",
        "resultLabel": "保留的关系",
        "result": "红色风筝连接蓝色雨伞，组成一座不可能的桥。两个名字都留在成果中。",
        "caption": "访客已经走过桥。在共同的展品里，A 和 B 都仍然可见。"
      }
    ],
    "hypothesis": "同样醒目的蓝色和朱红纸片让双方的贡献保持可见，粗实的接合处表现选择的关系。如果画面看起来只有一人在付出，或暗示尚不支持的操作，就应重新考虑这个方案。"
  }
};
const params=new URLSearchParams(location.search);
let locale=Object.hasOwn(copy,params.get('lang'))?params.get('lang'):'en';
let step=/^[0-5]$/.test(params.get('step')||'')?Number(params.get('step')):0;
const $=id=>document.getElementById(id);
function artwork(){
  const hasA=step>=1,hasB=step>=2,above=step===2||step===3,lantern=step===3,beside=step>=4,bridge=step===5;
  const ax=beside?165:215,ay=beside?210:225,bx=above?400:435,by=above?65:210;
  const aPiece=hasA?`<g><path d="M${ax+10} ${ay+10}h205v100H${ax+10}q-22 0-22-22v-56q0-22 22-22z" class="paper-shadow"/><path d="M${ax} ${ay}h205v100H${ax}q-22 0-22-22v-56q0-22 22-22z" class="paper-a"/><circle cx="${ax+20}" cy="${ay+50}" r="7" fill="white"/><text x="${ax+104}" y="${ay+68}" text-anchor="middle" class="paper-letter">A</text></g>`:'<path d="M185 225h205v100H185q-22 0-22-22v-56q0-22 22-22z" class="draft-piece"/>';
  const bPiece=hasB?`<g><path d="M${bx+10} ${by+10}h183l22 22v78h-205z" class="paper-shadow"/><path d="M${bx} ${by}h183l22 22v78h-205z" class="paper-b"/><path d="M${bx+183} ${by}v22h22" class="paper-fold"/><text x="${bx+102}" y="${by+68}" text-anchor="middle" class="paper-letter">B</text></g>`:'<path d="M435 225h183l22 22v78H435z" class="draft-piece"/>';
  const route=lantern?'<path class="route" d="M80 326Q95 45 330 42T700 146"/>':bridge?'<path class="route" d="M80 326H704"/>':'';
  const x=lantern?708:bridge?705:80,y=lantern?140:323;
  const visitor=`<g class="visitor" transform="translate(${x} ${y})"><ellipse cx="0" cy="24" rx="22" ry="5" fill="#cad6e8"/><circle cy="-14" r="9"/><path d="M-13 20V5q0-11 13-11t13 11v15z"/><path d="M-13 6-24 16m37-10 11 10" fill="none" stroke="#172238" stroke-width="5" stroke-linecap="round"/></g>`;
  const light=lantern?'<path d="M500 115 95 325H730z" fill="#d4e9ff"/><path d="m500 94-16-24m34 32 27-9m-51 42-27 17" fill="none" stroke="#0059e6" stroke-width="7"/>':'';
  const platform='<path d="M24 344h242v20H24zM552 344h224v20H552zM651 163h125v18H651z" fill="#172238"/><path d="M24 344h242v7H24zM552 344h224v7H552zM651 163h125v6H651z" fill="#0059e6"/>';
  const link=beside?`<g ${bridge?'':'class="predicted"'}><path d="M248 331h160v26H248z" class="paper-a"/><path d="M408 331h160v26H408z" class="paper-b"/><path d="m388 331 20 7-20 7 20 7-20 5" fill="none" stroke="white" stroke-width="6"/><path d="M248 331v26m320-26v26" stroke="#172238" stroke-width="4"/></g>`:'';
  const join=beside?'<path d="m378 245 30 15-30 15m54-30-30 15 30 15" stroke="#172238" stroke-width="8" stroke-linejoin="miter" fill="none"/>':'';
  return `<svg viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="400" fill="white"/><path d="M35 30h120M35 30v70M765 30H645M765 30v70M35 375h120m610 0H645" class="work-guide"/><path d="m65 46 17 17m-17 0 17-17m644 0 17 17m-17 0 17-17" stroke="#cf263d" stroke-width="6"/><path d="M105 190h126m432 14h81" class="work-guide"/>${light}${platform}${link}${route}${aPiece}${bPiece}${join}${visitor}${step===5?'<g transform="translate(46 86) rotate(-8)"><path d="M0 0h118v38H0z" fill="white" stroke="#172238" stroke-width="3"/><path d="m15 17 10 9 22-22" fill="none" stroke="#0059e6" stroke-width="6"/><path d="m66 17 10 9 22-22" fill="none" stroke="#cf263d" stroke-width="6"/></g>':''}</svg>`;
}
function render(){
  const focusBefore=document.activeElement;
  const t=copy[locale],s=t.states[step];
  document.documentElement.lang=locale;document.body.dataset.state=String(step);
  document.querySelectorAll('[data-copy]').forEach(el=>{el.textContent=t[el.dataset.copy];});
  $('language').value=locale;
  $('inspector').setAttribute('aria-label',t.inspector);$('contributions').setAttribute('aria-label',t.contributions);$('state-strip').setAttribute('aria-label',t.strip);
  $('beat-count').textContent=`${t.beat} ${String(step+1).padStart(2,'0')} ${t.of} 06`;
  $('state-title').textContent=s.title;$('state-description').textContent=s.description;$('state-status').textContent=s.status;$('actor').textContent=s.actor;$('scene-caption').textContent=s.caption;$('result-label').textContent=s.resultLabel;$('result-text').textContent=s.result;
  $('object-a').textContent=step>=1?t.objectA:t.awaiting;$('object-b').textContent=step>=2?t.objectB:t.awaiting;
  $('hypothesis').textContent=t.hypothesis;
  $('scene-art').innerHTML=artwork();$('step-indicator').textContent=`${step+1} / 6`;
  $('previous-state').disabled=step===0;$('next-state').disabled=step===5;
  document.querySelectorAll('[data-step]').forEach(button=>{const n=Number(button.dataset.step);button.querySelector('.beat-label').textContent=t.states[n].short;if(n===step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
  const next=new URLSearchParams({step:String(step),lang:locale});history.replaceState(null,'',`${location.pathname}?${next}${location.hash}`);
  if(focusBefore?.disabled && ['previous-state','next-state'].includes(focusBefore.id))$('state-title').focus();
}
$('previous-state').addEventListener('click',()=>{step=Math.max(0,step-1);render();});$('next-state').addEventListener('click',()=>{step=Math.min(5,step+1);render();});
$('language').addEventListener('change',event=>{locale=event.target.value;render();});
document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{step=Number(button.dataset.step);render();}));
render();
