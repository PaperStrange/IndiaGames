// Narrative states retained from the earlier source-bound study. Draft locales.
const COPY = {
  "en": {
    "dashboard": "IndiaGames dashboard",
    "study": "Design study · scripted states · not a game build",
    "play": "Play the actual game ↗",
    "story": "Story",
    "language": "Language",
    "stories": {
      "iona": "Iona · the harbor",
      "mara": "Mara · the workshop"
    },
    "controls": "Study controls",
    "steps": [
      "Need",
      "Intention",
      "Test",
      "Outcome",
      "Revision",
      "Keep"
    ],
    "states": "Scripted states",
    "nav": "State navigation",
    "previous": "← Previous state",
    "next": "Next state →",
    "footer": "Original CSS/SVG study · no saved progress · no human preference claim.",
    "brief": "Read the brief and limits ↗",
    "intention": "Intention / chosen action",
    "actual": "Actual world state",
    "cue": "What comes next",
    "actors": {
      "iona": "Iona / the harbor watch",
      "mara": "Mara / the unfinished workshop"
    },
    "iona": [
      [
        "A light for the last ferry",
        "The ferry is still offshore. Iona’s lamp can help its passengers find the home quay.",
        "Read the route mark and signal plate before choosing a bearing.",
        "No signal has been sent. The ferry waits offshore.",
        "A bearing changes where the lamp points; sending a signal changes the ferry’s route."
      ],
      [
        "A direction is not a departure",
        "A western bearing and a short–long–short rhythm are selected. This is a draft, not a sent signal.",
        "Aim west and prepare short–long–short.",
        "The beam points west. The ferry remains offshore.",
        "Compare the intended route with the route mark, then decide whether to send."
      ],
      [
        "The signal has been sent",
        "The western signal takes effect. The ferry reaches the shoals and anchors safely.",
        "Send the prepared western signal.",
        "The last sent result is now “shoals.” The passengers are safe, but not at home.",
        "Look at where the boat actually stopped; a sent signal has a consequence."
      ],
      [
        "Safe is not the same as home",
        "The boat is anchored by the western shoals. This route did not reach the quay.",
        "Recognize the mismatch between the intended rescue and the actual route.",
        "The ferry remains at the shoals; the rhythm was not the problem.",
        "Use the eastern channel shown by the route mark. There is time to correct the signal."
      ],
      [
        "Move the light, not the past",
        "The lamp now points east. Re-aiming does not undo the previous signal or move the ferry.",
        "Aim east; keep the short–long–short rhythm ready.",
        "The beam has changed. The ferry is still anchored at the shoals.",
        "Send the corrected signal to change the boat’s route."
      ],
      [
        "An arrival you made possible",
        "The corrected eastern short–long–short signal brings the ferry to the home quay.",
        "Send east + short–long–short.",
        "Passengers arrive at the quay. The game remembers the successful result.",
        "The later recollection belongs to an earlier watch; it does not send today’s ferry back to sea."
      ]
    ],
    "mara": [
      [
        "A room with no way in",
        "Mara has a worktable and a tea bench, but the table stands in the entrance. A visitor needs a clear way through.",
        "Make the workshop usable for someone arriving.",
        "The table is at the door. Tea is along the wall.",
        "Select a piece, arrange the room and rehearse before opening."
      ],
      [
        "Choose what you will change",
        "The worktable is selected. Choosing it has not moved it or made the entrance clear.",
        "Select the worktable to consider its position.",
        "The table still occupies the door; the tea bench stays along the wall.",
        "You can move the table or test the arrangement as it stands."
      ],
      [
        "Try the room before opening",
        "A rehearsal checks the current layout. The visitor’s route stops at the table in the doorway.",
        "Rehearse this arrangement.",
        "The entrance is blocked. The workshop cannot open with this layout.",
        "Find the obstruction in the room, then revise the placement."
      ],
      [
        "The obstruction has a name",
        "It is the table, not the visitor, that prevents entry. The rehearsal makes that relationship visible.",
        "Keep the workshop closed while the doorway is blocked.",
        "The table remains at the door. The visitor has no clear path through.",
        "Move the table to the window while keeping tea along the wall."
      ],
      [
        "A new place needs a new test",
        "The worktable is now beside the window. Moving it clears the door, but the earlier rehearsal no longer counts.",
        "Place the table at the window.",
        "The entrance is clear; tea stays along the wall. This changed plan has not been rehearsed.",
        "Rehearse the new arrangement before opening the workshop."
      ],
      [
        "A plan becomes someone’s place",
        "The revised room is rehearsed and opened. At the window, a neighbor notices a loose chair joint and begins a repair.",
        "Rehearse the new plan, then open the workshop.",
        "A chair is being repaired by the window, with tea available along the wall.",
        "Return later to revise the room. A new arrangement requires another rehearsal."
      ]
    ]
  },
  "ja": {
    "dashboard": "IndiaGames ダッシュボード",
    "study": "デザイン検討 · 台本に沿った状態表示 · ゲーム本編ではありません",
    "play": "実際のゲームを開く ↗",
    "story": "物語",
    "language": "言語",
    "stories": {
      "iona": "イオナ · 港",
      "mara": "マーラ · 工房"
    },
    "controls": "検討用の操作",
    "steps": [
      "必要",
      "意図",
      "試す",
      "結果",
      "見直す",
      "残るもの"
    ],
    "states": "台本の状態",
    "nav": "状態の移動",
    "previous": "← 前の状態",
    "next": "次の状態 →",
    "footer": "この検討用に制作した CSS/SVG · 進行保存なし · 人による好みの検証は未実施。",
    "brief": "企画と制限を読む ↗",
    "intention": "意図・選んだ行動",
    "actual": "実際の世界の状態",
    "cue": "次につながること",
    "actors": {
      "iona": "イオナ / 港の見張り",
      "mara": "マーラ / 未完成の工房"
    },
    "iona": [
      [
        "最後の船を迎える光",
        "渡し船はまだ沖にいます。イオナのランプは、乗客が岸壁へ帰るための道しるべになります。",
        "向きを選ぶ前に、航路の印と信号板を確認します。",
        "まだ信号は送られていません。船は沖で待っています。",
        "向きを変えると光の方向が変わり、信号を送ると船の航路が変わります。"
      ],
      [
        "向けるだけでは、船は動かない",
        "西向きと「短・長・短」の点滅を選びました。まだ準備中で、信号は送っていません。",
        "ランプを西へ向け、「短・長・短」を準備します。",
        "光は西を指しています。船はまだ沖にいます。",
        "送る前に、予定する航路を航路の印と照らし合わせられます。"
      ],
      [
        "送った信号が、結果を生む",
        "西向きの信号が届きました。船は浅瀬へ進み、安全に停泊しました。",
        "準備した西向きの信号を送ります。",
        "最後に送った信号の結果は「浅瀬」です。乗客は無事ですが、まだ帰着していません。",
        "船が実際に止まった場所を見ます。送った信号には結果があります。"
      ],
      [
        "無事でも、まだ帰れていない",
        "船は西の浅瀬に停泊しています。この航路では岸壁へ到着できませんでした。",
        "帰港させたいという意図と、実際の航路の違いを確認します。",
        "船は浅瀬にいます。点滅のリズムは間違っていません。",
        "航路の印が示す東の水路を使います。信号は直せます。"
      ],
      [
        "光を変えても、過去は変わらない",
        "ランプを東へ向けました。向きを変えただけでは、前の信号も船の位置も変わりません。",
        "東へ向け、「短・長・短」を準備したままにします。",
        "光の方向は変わりました。船はまだ浅瀬に停泊しています。",
        "修正した信号を送ると、船の航路を変えられます。"
      ],
      [
        "あなたの合図で、帰ってきた",
        "東向きの「短・長・短」が船を岸壁へ導きました。",
        "東向きで「短・長・短」を送ります。",
        "乗客は岸壁に到着しました。ゲームはこの成功した結果を記録します。",
        "この後の回想は以前の見張りの時間です。今日の船を沖へ戻す場面ではありません。"
      ]
    ],
    "mara": [
      [
        "入る道のない部屋",
        "マーラの工房には作業テーブルとお茶のベンチがあります。でも、テーブルが入口をふさいでいます。",
        "訪れる人が使える工房に整えます。",
        "テーブルは入口、お茶のベンチは壁沿いにあります。",
        "家具を選んで配置し、開く前に試してみます。"
      ],
      [
        "何を変えるか、選ぶ",
        "作業テーブルを選びました。選んだだけでは、まだ入口は空きません。",
        "作業テーブルを選び、置き場所を考えます。",
        "テーブルは入口にあり、お茶のベンチは壁沿いのままです。",
        "テーブルを動かすか、今の配置を試せます。"
      ],
      [
        "開く前に、部屋を試す",
        "今の配置で動線を確かめます。訪れた人の道は、入口のテーブルで止まりました。",
        "この配置をリハーサルします。",
        "入口がふさがっています。この配置のままでは工房を開けません。",
        "部屋のどこが通れない原因かを見て、配置を直します。"
      ],
      [
        "通れない理由が、見えてくる",
        "入口をふさいでいるのは訪問者ではなく、テーブルです。試すことで、その関係が見えました。",
        "入口がふさがっている間は、工房を開きません。",
        "テーブルはまだ入口にあり、訪問者には通り道がありません。",
        "お茶は壁沿いに残し、テーブルを窓際へ動かします。"
      ],
      [
        "動かしたら、もう一度試す",
        "テーブルは窓際に移りました。入口は空きましたが、前のリハーサルは新しい配置には使えません。",
        "テーブルを窓際に置きます。",
        "入口は空き、お茶は壁沿いのままです。この配置はまだ試していません。",
        "新しい配置をリハーサルしてから、工房を開きます。"
      ],
      [
        "図面が、人のいる場所になる",
        "新しい部屋を試して開きました。窓際で、近所の人が椅子の緩んだ継ぎ目に気づき、修理を始めます。",
        "新しい配置を試してから、工房を開きます。",
        "窓際では椅子を修理中で、壁沿いではお茶を用意できます。",
        "後で戻って配置を見直せます。変えたら、もう一度リハーサルが必要です。"
      ]
    ]
  },
  "zh-Hans": {
    "dashboard": "IndiaGames 项目看板",
    "study": "设计研究 · 按脚本展示状态 · 不是游戏版本",
    "play": "打开实际游戏 ↗",
    "story": "故事",
    "language": "语言",
    "stories": {
      "iona": "伊奥娜 · 港口",
      "mara": "玛拉 · 工坊"
    },
    "controls": "研究操作",
    "steps": [
      "需要",
      "意图",
      "试验",
      "结果",
      "修改",
      "留下"
    ],
    "states": "脚本状态",
    "nav": "切换状态",
    "previous": "← 上一个状态",
    "next": "下一个状态 →",
    "footer": "为本研究原创的 CSS/SVG · 不保存进度 · 尚无人类偏好验证。",
    "brief": "阅读方案与限制 ↗",
    "intention": "意图与所选行动",
    "actual": "实际世界状态",
    "cue": "接下来可以做什么",
    "actors": {
      "iona": "伊奥娜 / 港口守望",
      "mara": "玛拉 / 尚未完成的工坊"
    },
    "iona": [
      [
        "为最后一班船点亮方向",
        "渡船仍在近海。伊奥娜的灯能帮助乘客找到回家的码头。",
        "选择朝向前，先读航路标记和信号牌。",
        "尚未发送信号。渡船在近海等待。",
        "调整朝向只改变灯光方向；发送信号才会改变船的航路。"
      ],
      [
        "选了方向，还没有出发",
        "已选西向和“短—长—短”节奏。这只是准备，并未发送。",
        "将灯对准西边，准备短—长—短信号。",
        "灯光指向西边，渡船仍在近海。",
        "发送前，可将打算走的路线与航路标记对照。"
      ],
      [
        "发出的信号产生了结果",
        "西向信号已经生效。渡船到达浅滩，并安全抛锚。",
        "发送准备好的西向信号。",
        "上次发送的结果成为“浅滩”。乘客安全，但还没有到家。",
        "看看船实际停在了哪里。发出的信号有真实后果。"
      ],
      [
        "安全，不等于已经到家",
        "船停在西边的浅滩。这条路线没有抵达码头。",
        "辨认想要救船回港的意图，与实际航路之间的偏差。",
        "船仍在浅滩。信号节奏不是问题所在。",
        "利用航路标记所指的东侧水道。还有机会修正信号。"
      ],
      [
        "改变灯光，不会改写过去",
        "灯已转向东边。只调整朝向，不会撤销上次信号，也不会移动渡船。",
        "瞄准东边，保留短—长—短节奏。",
        "光束已经改变，船仍在浅滩抛锚。",
        "发送修正后的信号，才能改变船的航路。"
      ],
      [
        "这次到达，与你有关",
        "东向的短—长—短信号把渡船带回了码头。",
        "向东发送短—长—短信号。",
        "乘客抵达码头。游戏会记住这次成功的结果。",
        "后续回忆属于更早的一次值守，并不是把今天的渡船送回海上。"
      ]
    ],
    "mara": [
      [
        "一个进不去的房间",
        "玛拉有一张工作台和一条茶凳，但工作台挡住了入口。来访者需要一条通路。",
        "把工坊整理成来访者能使用的地方。",
        "工作台在门口，茶凳沿墙摆放。",
        "选家具、调整位置，开门前先演练。"
      ],
      [
        "先选择要改变的东西",
        "工作台已被选中。选中它，并不代表它已经移动，也不会自动清空入口。",
        "选中工作台，考虑它的位置。",
        "工作台仍在门口，茶凳仍靠着墙。",
        "可以移动工作台，也可以先试验当前布局。"
      ],
      [
        "开门之前，先试一次",
        "演练检查当前布局。来访者的路线被门口的工作台挡住了。",
        "演练这套布局。",
        "入口被挡住，工坊无法按当前布局开放。",
        "找出房间里的障碍，再修改家具位置。"
      ],
      [
        "障碍有了具体的名字",
        "挡路的是工作台，不是来访者。演练让这个关系变得可见。",
        "入口仍被阻挡时，先不要开门。",
        "工作台仍在门口，来访者没有可通行的路线。",
        "把工作台移到窗边，茶凳仍留在墙边。"
      ],
      [
        "新位置，需要新的演练",
        "工作台已移到窗边。入口空了，但旧演练不能证明新布局可用。",
        "将工作台放在窗边。",
        "入口已清空，茶凳仍靠墙。这套新布局尚未演练。",
        "先演练新布局，再开放工坊。"
      ],
      [
        "图纸成为有人使用的地方",
        "新布局已经演练并开放。邻居在窗边发现椅子的接头松了，开始修理。",
        "演练新方案，然后打开工坊。",
        "窗边正在修椅子，墙边仍能备茶。",
        "之后可以回来修改房间。新布局需要再演练一次。"
      ]
    ]
  }
};
// The narrative entries above are carried unchanged from the earlier study.
// This iteration changes presentation, not the authored game-state semantics.
const EDITION = {
  en: {series:'PLACES / 02',title:'A place changed\nby your care.',intro:'A signal across the water. A room with space for someone. See what your action leaves behind.',draft:'One visual hypothesis · original layered illustration · translations are drafts.',note:'Use the numbered states, story and language controls to inspect this scripted study. The scenery is a static illustration, not a gameplay recording or a photograph.',hypothesis:'Light, depth and a human gesture. An unvalidated presentation hypothesis.',skip:'Skip to the scene',place:{iona:'Blue hour / the last crossing',mara:'Afternoon / a room for a neighbor'},material:'Original layered illustration · scripted state'},
  ja: {series:'場所の表現 / 02',title:'あなたの気づかいが、\n場所を変える。',intro:'水面を越える光。誰かを迎える部屋。行動のあとに残る変化を見つめます。',draft:'一つの表現仮説 · オリジナルのレイヤーイラスト · 翻訳は草案です。',note:'番号・物語・言語の操作で、台本に沿った状態を確認できます。風景は静止したイラストであり、実際のプレイ記録や写真ではありません。',hypothesis:'光、奥行き、人のしぐさ。まだ検証されていない表現の仮説です。',skip:'風景へ移動',place:{iona:'薄暮 / 最後の渡し船',mara:'午後 / 隣人を迎える部屋'},material:'オリジナルのレイヤーイラスト · 台本の状態'},
  'zh-Hans': {series:'场所 / 02',title:'你的关怀，\n改变一个地方。',intro:'水面上的信号。为来访者留出空间的房间。看看行动留下了什么变化。',draft:'一个视觉假设 · 原创分层插画 · 翻译为草案。',note:'使用编号、故事和语言控件查看预设状态。场景是静态插画，并非游戏实录或照片。',hypothesis:'光线、纵深与人的动作。这是尚未验证的表现假设。',skip:'跳到场景',place:{iona:'蓝调时刻 / 最后一班渡船',mara:'午后 / 为邻居留出的房间'},material:'原创分层插画 · 预设状态'}
};
const params = new URLSearchParams(location.search);
const state = {step:/^[0-5]$/.test(params.get('step') || '') ? Number(params.get('step')) : 0,lang:Object.hasOwn(COPY,params.get('lang')) ? params.get('lang') : 'en',story:params.get('story') === 'mara' ? 'mara' : 'iona'};
const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg = body => `<svg viewBox="0 0 1200 720" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

function ferry(x,y) {
  return `<g transform="translate(${x} ${y})"><ellipse cy="43" rx="94" ry="9" fill="#667f9e" opacity=".35"/><path d="M-96 11Q-70 48 45 37L92 13Z" fill="#3c4c69"/><path d="M-94 12H91L80 23H-84Z" fill="#e7c6b7"/><path d="M-70-10-47-35H32L60-8Z" fill="#d6d4e5"/><path d="M-71-10H65V11H-71Z" fill="#d4b4ae"/><path d="M-49-28H-31V-13H-60ZM-21-28H-3V-13H-21ZM7-28H27L43-13H7Z" fill="#596987"/><path d="M-55-4H-39V7H-55ZM-28-4H-12V7H-28ZM0-4H16V7H0ZM28-4H44V7H28Z" fill="#f3d8bc"/><path d="M17-54H25V-35H17Z" fill="#4d5b78"/><path d="M21-52H52L21-40Z" fill="#d3948f"/><path d="M-84 10V-1M-76 10V-1M67 11V-1M77 11V-1" stroke="#e9d5cf" stroke-width="2"/><path d="M-79 42Q-26 52 58 44" stroke="#c6d1e3" stroke-width="3" fill="none"/></g>`;
}

function harbor(step) {
  const sent=step>=2, east=step>=4, home=step===5;
  const boatX=home?1001:sent?244:655,boatY=home?457:sent?411:319;
  const reflection=Array.from({length:23},(_,i)=>`<path d="M${770-(i%5)*17} ${324+i*11}h${38+(i%4)*21}" opacity="${.11+(i%3)*.05}"/>`).join('');
  const seaLines=Array.from({length:16},(_,i)=>`<path d="M${i%2?30:170} ${343+i*17}q100-7 183 0t205 0t190 0t215 0"/>`).join('');
  const windows=Array.from({length:7},(_,i)=>`<path d="M${870+i*40} 282h10v20h-10Z"/>`).join('');
  return svg(`<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a6b2d2"/><stop offset=".5" stop-color="#d0c8df"/><stop offset="1" stop-color="#f0c9bd"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#aabbd1"/><stop offset=".48" stop-color="#8d9fbf"/><stop offset="1" stop-color="#637b9c"/></linearGradient>
    <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8a91ad"/><stop offset="1" stop-color="#59647d"/></linearGradient>
    <linearGradient id="beam" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#fff1d8" stop-opacity=".74"/><stop offset="1" stop-color="#ffdfcc" stop-opacity=".02"/></linearGradient>
    <radialGradient id="lampGlow"><stop stop-color="#fff6e5" stop-opacity=".7"/><stop offset="1" stop-color="#ffdbcb" stop-opacity="0"/></radialGradient>
    <filter id="haze"><feGaussianBlur stdDeviation="7"/></filter>
  </defs>
  <path d="M0 0H1200V720H0Z" fill="url(#sky)"/>
  <ellipse cx="833" cy="168" rx="350" ry="65" fill="#f5d3c3" opacity=".28" filter="url(#haze)"/>
  <circle cx="837" cy="128" r="32" fill="#f4e9e4" opacity=".78"/>
  <path d="M0 280 110 224 217 253 357 195 485 240 602 211 733 267 851 232 1010 273 1200 218V356H0Z" fill="#929cbb" opacity=".52"/>
  <path d="M0 319Q180 262 354 304T753 288Q1014 252 1200 304V390H0Z" fill="#8697b4" opacity=".55"/>
  <path d="M0 329Q356 302 657 322T1200 312V720H0Z" fill="url(#sea)"/>
  <g stroke="#dce0eb" stroke-width="2" fill="none" opacity=".26">${seaLines}</g>
  <g stroke="#f7d2c2" stroke-width="5" fill="none">${reflection}</g>
  <path d="M0 379 45 356 85 377 116 350 151 383 202 371 237 394 278 401 301 429 268 445 195 431 146 447 75 423 0 443Z" fill="#76839e"/>
  <path d="M0 399 54 383 86 400 126 380 153 407 201 397 229 423" fill="none" stroke="#a2acc3" stroke-width="6"/>
  <path d="M25 447Q158 460 289 448" stroke="#d5dce9" stroke-width="3" fill="none" opacity=".7"/>
  <path d="M843 279 897 269 929 282 972 264 1017 286 1064 269 1107 293 1200 280V465L1106 479 1038 465 955 474 858 441Z" fill="#79839f"/>
  <g fill="#c9bdce"><path d="M853 281V220H906V286ZM918 291V197H966V288ZM978 288V228H1034V298ZM1046 294V211H1103V299ZM1117 300V240H1188V309Z"/></g>
  <g fill="#8a819b"><path d="m845 220 33-29 36 29Zm65-23 31-26 34 26Zm60 31 36-25 37 25Zm67-17 38-30 37 30Zm70 29 44-25 48 25Z"/></g>
  <g fill="#f2c5aa">${windows}</g>
  <g stroke="#9c91aa" stroke-width="3"><path d="M877 245V267M894 245V267M937 218V246M953 218V246M995 247V269M1020 247V269M1064 231V265M1089 231V265"/></g>
  <path d="M879 448H1200V464H879Z" fill="#d0b6b4"/><path d="M884 463H1200V477H884Z" fill="#626c87"/>
  <path d="M915 477V530M1038 477V544M1160 477V551" stroke="#576580" stroke-width="13"/>
  <path d="M920 450V420M1035 450V418M1153 450V418M919 424H1200" stroke="#c6b9c6" stroke-width="4"/>
  ${step>0?`<path d="M459 530 ${east?'1078 283 1183 411':'92 353 276 309'}Z" fill="url(#beam)"/>`:''}
  ${ferry(boatX,boatY)}
  ${home?'<g fill="#e8c5b5"><circle cx="1105" cy="401" r="9"/><path d="M1094 412Q1107 405 1117 413L1123 444H1090Z"/><path d="M1097 443V462M1114 443V461" stroke="#5a627a" stroke-width="6"/></g><path d="M1098 418 1080 409 1069 393" fill="none" stroke="#e8c5b5" stroke-width="6" stroke-linecap="round"/>':'<g fill="#c0b9ce"><circle cx="1140" cy="401" r="8"/><path d="M1130 412H1150L1156 445H1126Z"/><path d="M1134 444V462M1147 444V462" stroke="#5d6682" stroke-width="6"/></g>'}
  ${sent&&!home?'<path d="M245 446V470M231 464Q245 486 259 464" stroke="#e6d7dc" stroke-width="3" fill="none"/>':''}
  <path d="M0 599 86 565 177 586 255 549 344 564 397 544 472 571 552 569 624 609 718 634 901 682 1200 699V720H0Z" fill="url(#stone)"/>
  <path d="M0 624 170 620 248 595 354 610 481 589 633 632" stroke="#a2a8bf" stroke-width="3" fill="none" opacity=".5"/>
  <path d="M381 604 406 548 491 548 520 611Z" fill="#6b718b"/><path d="M402 548 448 522 493 547 450 572Z" fill="#b3adc2"/>
  <g transform="translate(454 517)"><circle r="66" fill="url(#lampGlow)"/><path d="M-24-24H24V27H-24Z" fill="#7d718b"/><path d="M-17-17H17V19H-17Z" fill="${step>0?'#fff0d7':'#d5c1c8'}"/><path d="M-28-27-15-43H15L28-27Z" fill="#706984"/><path d="M-2-21H2V24M-22 0H22" stroke="#b69ca4" stroke-width="3"/><path d="M-10 28H10V40H-10Z" fill="#665f79"/></g>
  <g transform="translate(354 542)"><path d="M-33 27Q-48 68-51 111H-3L21 36Z" fill="#414e6b"/><path d="M-3 107 5 143H21L16 102M-35 108-42 141H-23L-12 106" fill="#38455e"/><path d="M-34 33Q-35-6-16-18 3-24 19-5L34 35 4 79-42 72Z" fill="#69718f"/><path d="M-15-20Q-24-35-9-46 5-56 17-38L21-20 9-8-6-10Z" fill="#d9b1b1"/><path d="M-21-30Q-28-49-9-55 12-59 19-42L5-43-4-22Z" fill="#45495f"/><path d="M12 7Q31 25 63 13L86-1" stroke="#79809b" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M83-1 99-11" stroke="#d9b1b1" stroke-width="9" stroke-linecap="round"/><path d="M-29 8Q-18-4 10-4" stroke="#b9a3b4" stroke-width="5" fill="none"/></g>
  <path d="M0 692Q88 631 166 682L208 720H0Z" fill="#4e5e7a"/>
  <g fill="none" stroke="#656b87" stroke-width="2" opacity=".6"><path d="m211 126 10-5 10 5m267 33 8-4 8 4m-12-11 7-4 7 4"/></g>`);
}

function worktable(x,y) {
  return `<g transform="translate(${x} ${y})"><ellipse cy="84" rx="122" ry="17" fill="#887e9e" opacity=".17"/><path d="M-98 1-106 86H-88L-77 6M85 5 91 82H108L104 0" fill="#8d7a91"/><path d="M-111-18H111V5H-111Z" fill="#c7a4ad"/><path d="M-111-18-74-55H145L111-18Z" fill="#e0bdbb"/><path d="M111-18 145-55V-30L111 5Z" fill="#ab8a9d"/><path d="M-85-29H107M-66-43H124" stroke="#edcfca" stroke-width="2"/><path d="M-89 11 87 11" stroke="#a18a9c" stroke-width="7"/><path d="M-54-45H-6V-27H-54Z" fill="#d5c5ce"/><path d="m-42-38 30 4" stroke="#b7a6ba" stroke-width="2"/></g>`;
}

function workshop(step) {
  const moved=step>=4, opened=step===5, rehearsal=step===2||step===3;
  const tableX=moved?970:246;
  return svg(`<defs>
    <linearGradient id="plaster" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d2d3e5"/><stop offset=".65" stop-color="#e2d9e7"/><stop offset="1" stop-color="#f2d9cf"/></linearGradient>
    <linearGradient id="roomFloor" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#b2a9c2"/><stop offset="1" stop-color="#d1b6c3"/></linearGradient>
    <linearGradient id="windowSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#aebfda"/><stop offset="1" stop-color="#e4d9e6"/></linearGradient>
    <linearGradient id="dayLight" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#fff1dd" stop-opacity=".78"/><stop offset="1" stop-color="#fff1dd" stop-opacity=".08"/></linearGradient>
    <linearGradient id="doorDepth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#80839f"/><stop offset="1" stop-color="#b8aec8"/></linearGradient>
    <filter id="roomHaze"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <path d="M0 0H1200V720H0Z" fill="url(#plaster)"/>
  <path d="M0 0H83V478L0 573Z" fill="#b9bdd4"/>
  <path d="M83 471H1200V720H0V573Z" fill="url(#roomFloor)"/>
  <path d="M83 466H1200" stroke="#a8a5bd" stroke-width="10"/>
  <g fill="none" stroke="#a89bb5" stroke-width="2" opacity=".55"><path d="M83 487H1200M51 535H1200M21 588H1200M0 650H1200M0 716H1200M260 472 105 720M452 472 403 720M650 472 704 720M841 472 1005 720M1030 472 1200 634"/></g>
  <path d="M137 121H350V479H137Z" fill="#a4a3bf"/>
  <path d="M157 141H330V479H157Z" fill="url(#doorDepth)"/>
  <path d="M157 141 189 166V475H157Z" fill="#8687a3"/>
  <path d="M189 166H330V455H189Z" fill="#c0b6cd"/>
  ${opened?'<path d="M189 166H330V475H189Z" fill="#d8d4e5"/><path d="M203 185H330V426H203Z" fill="#e6dde8"/><path d="M189 426H330V476H189Z" fill="#b6adc6"/><path d="M157 142 194 166V475L157 478Z" fill="#9290af"/>':'<path d="M201 184H321V439H201Z" fill="#c9bfd4"/>'}
  <path d="M137 121H350" stroke="#ede3ee" stroke-width="9"/><path d="M150 480H345" stroke="#e5d1d6" stroke-width="8"/>
  <path d="M746 65H1119V393H746Z" fill="#a2a9c4"/>
  <path d="M763 82H1101V376H763Z" fill="url(#windowSky)"/>
  <path d="M764 273 807 238 838 259 888 219 930 250 974 228 1025 268 1101 249V377H764Z" fill="#9eacc6" opacity=".48"/>
  <path d="M765 321Q880 283 1003 320T1101 316V377H765Z" fill="#b1bad0"/>
  <g fill="#c3c0d3"><path d="M791 300V245H834V300ZM846 315V268H880V315ZM1009 308V242H1050V309Z"/></g>
  <path d="M932 75V381M756 217H1111" stroke="#e7dfe8" stroke-width="11"/>
  <path d="M737 390H1132V407H737Z" fill="#c8b7c8"/>
  <path d="M775 405 1105 407 1040 720 392 720Z" fill="url(#dayLight)"/>
  <path d="M933 404 914 720M757 566 1080 566" stroke="#b6a8c0" stroke-width="12" opacity=".25"/>
  <path d="M727 61Q693 182 724 393H763Q743 231 777 62Z" fill="#eae4ed" opacity=".73"/>
  <path d="M1120 63Q1155 221 1134 391H1186Q1167 205 1173 63Z" fill="#d5cddf" opacity=".76"/>
  <ellipse cx="996" cy="412" rx="197" ry="80" fill="#f8dccc" opacity=".16" filter="url(#roomHaze)"/>
  <path d="M431 187H654V199H431Z" fill="#b8abc4"/><path d="M455 201V217M633 201V217" stroke="#9e96b1" stroke-width="6"/>
  <g fill="#c7a5b7"><path d="M464 145H490V186H464ZM503 127H541V186H503ZM552 153H584V186H552Z"/></g>
  <path d="M605 185Q590 166 600 147 617 131 631 150 639 167 626 185Z" fill="#a8a8c2"/>
  <g stroke="#b8acc5" fill="none"><path d="M439 264H625V354H439Z" stroke-width="5"/><path d="M461 324Q484 283 511 313T596 294" stroke-width="3"/></g>
  <g transform="translate(558 431)"><ellipse cy="55" rx="94" ry="13" fill="#8f87a6" opacity=".15"/><path d="M-80-1V55H-67V0M73-1V55H85V0" fill="#9992af"/><path d="M-94-19H92V2H-94Z" fill="#bab5cc"/><path d="M-94-19-67-43H113L92-19Z" fill="#d8cddc"/><path d="M-31-64H-4V-43Q-17-32-31-43Z" fill="#f2e4df"/><path d="M-3-58Q17-60 9-44H-2" fill="none" stroke="#f2e4df" stroke-width="5"/><ellipse cx="28" cy="-45" rx="18" ry="5" fill="#c4b0be"/><path d="M23-55H37V-45H23Z" fill="#e3c1bc"/></g>
  ${rehearsal?'<g transform="translate(242 396)" fill="#a18ca7" opacity=".65"><circle cy="-63" r="15"/><path d="M-15-43Q0-54 16-43L25 18H-24Z"/><path d="M-14 18-17 62M13 18 18 62" stroke="#a18ca7" stroke-width="9"/></g>':''}
  ${worktable(tableX,464)}
  ${step===1||step===4?`<ellipse cx="${tableX}" cy="555" rx="144" ry="26" fill="none" stroke="#6b608b" stroke-width="3" stroke-dasharray="9 10"/>`:''}
  ${rehearsal?'<path d="M245 669V592" fill="none" stroke="#946480" stroke-width="5" stroke-dasharray="10 12"/><path d="M223 588H267" stroke="#946480" stroke-width="6"/><circle cx="245" cy="588" r="22" fill="none" stroke="#946480" stroke-width="2"/>':''}
  ${opened?`<path d="M248 521Q365 596 516 559T729 525" fill="none" stroke="#83779e" stroke-width="3" stroke-dasharray="9 14" opacity=".55"/>
  <g transform="translate(830 491)"><ellipse cy="59" rx="57" ry="13" fill="#8e7d9c" opacity=".22"/><path d="M-25-69H-14V60H-25ZM25-69H36V59H25Z" fill="#a4869b"/><path d="M-25-68H36V-54H-25ZM-26-39H35V-30H-26ZM-33-8H44V5H-33Z" fill="#b99da9"/><path d="M39 2 53 57" stroke="#a4869b" stroke-width="9"/><path d="M26-5 40 9M24 3 37 17" stroke="#ead3c5" stroke-width="5"/></g>
  <g transform="translate(758 482)"><ellipse cy="79" rx="52" ry="12" fill="#8c7d9c" opacity=".18"/><path d="M-14 8Q-26 43-12 63L19 76H47L47 64 13 44 22 16Z" fill="#74758f"/><path d="M11 21Q24 39 48 37L61 48-4 53-17 21Z" fill="#8c8aa3"/><path d="M-22-12Q-16-36 5-35L23-20 30 16-13 28Z" fill="#a1a0b7"/><path d="M-1-35Q-11-40-9-56 1-71 17-64L26-50 20-36 8-29Z" fill="#dcb0b3"/><path d="M-12-48Q-14-69 5-74 24-73 28-56L16-58 9-44Z" fill="#6e657f"/><path d="M14-13 44 10 70 4" fill="none" stroke="#a4a0b6" stroke-width="13" stroke-linecap="round"/><path d="M69 4 80 6" stroke="#dfb5b7" stroke-width="8" stroke-linecap="round"/><path d="M-6-8 24 20 67 24" fill="none" stroke="#b6acbd" stroke-width="11" stroke-linecap="round"/><path d="M68 24 79 14" stroke="#dfb5b7" stroke-width="7" stroke-linecap="round"/></g>`:''}
  <path d="M0 628Q70 608 113 653L143 720H0Z" fill="#aaa5c0" opacity=".7"/>
  <path d="M0 663Q47 644 86 676" fill="none" stroke="#bfb4cc" stroke-width="4"/>
  <path d="M1182 0H1200V720H1170Q1181 332 1182 0Z" fill="#9f9fbd" opacity=".4"/>`);
}

function renderScene(copy,edition,entry) {
  const [,,intention,actual,cue] = entry;
  const art=state.story==='iona'?harbor(state.step):workshop(state.step);
  return `<article class="atmosphere ${state.story}"><figure><div class="art-window">${art}</div><figcaption class="scene-caption"><strong>${esc(edition.place[state.story])}</strong><span>${esc(edition.material)} · ${state.step+1} / 6</span></figcaption></figure><dl class="facts"><div class="fact"><dt>${esc(copy.intention)}</dt><dd>${esc(intention)}</dd></div><div class="fact"><dt>${esc(copy.actual)}</dt><dd>${esc(actual)}</dd></div></dl><div class="next-cue"><strong>${esc(copy.cue)}</strong><p>${esc(cue)}</p></div></article>`;
}

function render() {
  const previouslyFocused=document.activeElement;
  const copy=COPY[state.lang],edition=EDITION[state.lang],entry=copy[state.story][state.step];
  document.documentElement.lang=state.lang;
  document.body.dataset.story=state.story;
  document.title=`Vivid · ${copy.stories[state.story]} · ${copy.steps[state.step]}`;
  $('dashboard-link').setAttribute('aria-label',copy.dashboard);
  const texts={'study-label':'study','game-link':'play','story-label':'story','language-label':'language','previous-state':'previous','next-state':'next','footer-note':'footer','brief-link':'brief'};
  for(const [id,key] of Object.entries(texts)) $(id).textContent=copy[key];
  const newTexts={'series-label':'series','page-title':'title','intro-copy':'intro','draft-note':'draft','reading-note':'note','hypothesis-note':'hypothesis','skip-link':'skip'};
  for(const [id,key] of Object.entries(newTexts)) $(id).textContent=edition[key];
  for(const [id,key] of Object.entries({'study-controls':'controls','state-strip':'states','bottom-nav':'nav'})) $(id).setAttribute('aria-label',copy[key]);
  $('language').value=state.lang; $('story').value=state.story;
  for(const option of $('story').options) option.textContent=copy.stories[option.value];
  for(const button of document.querySelectorAll('[data-step]')) {const n=Number(button.dataset.step);button.querySelector('span').textContent=copy.steps[n];if(n===state.step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');}
  $('actor-label').textContent=copy.actors[state.story];$('state-title').textContent=entry[0];$('state-description').textContent=entry[1];$('scene').innerHTML=renderScene(copy,edition,entry);
  $('previous-state').disabled=state.step===0;$('next-state').disabled=state.step===5;$('progress').textContent=`${state.step+1} / 6`;
  // Legacy a/b links both resolve to this one new hypothesis, never a hidden variant.
  const query=new URLSearchParams({direction:'a',step:String(state.step),lang:state.lang,story:state.story});history.replaceState(null,'',`${location.pathname}?${query}`);
  if ((previouslyFocused===$('previous-state')||previouslyFocused===$('next-state'))&&previouslyFocused.disabled) {$('state-title').focus({preventScroll:true});$('state-title').scrollIntoView({block:'start',behavior:'auto'});}
}
$('language').addEventListener('change',event=>{state.lang=event.target.value;render();});
$('story').addEventListener('change',event=>{state.story=event.target.value;state.step=0;render();});
$('previous-state').addEventListener('click',()=>{state.step=Math.max(0,state.step-1);render();});
$('next-state').addEventListener('click',()=>{state.step=Math.min(5,state.step+1);render();});
for(const button of document.querySelectorAll('[data-step]')) button.addEventListener('click',()=>{state.step=Number(button.dataset.step);render();});
render();
