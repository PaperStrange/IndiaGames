// 钟声层:全部声音用 Tone.js 15.1.22 合成,没有音频文件,也没有循环音乐。
// 规则代码只调用 TTB_SOUND.play(id)。音量单位是 dB,时长单位是秒。
// Tone.js 的 UMD build 一执行就创建 AudioContext 并开始两个 source,所以页面里只放它的文字
// (<script type="text/plain" id="toneLibrary">),第一次用户手势时才执行它,再创建乐器。
// 静音选择存在 localStorage 的 thirteenth-bell.sound,和语言的 key 同一种写法。
(function(){
  'use strict';
  var STORAGE_KEY='thirteenth-bell.sound';
  // 整体音量:嫌所有声音一起太响或太轻时只改这一个数
  var MASTER_DB=-10;
  var Tone=null,instruments=null,muted=false,gestured=false;
  try{muted=localStorage.getItem(STORAGE_KEY)==='muted'}catch(ignore){}

  // 开发版的 index.html 只给出文件路径;build.mjs 把文件文字直接放进标签。插入 inline script 时浏览器同步执行它
  function loadTone(){
    var holder=document.getElementById('toneLibrary'),source=holder.textContent;
    if(!source.trim()){var request=new XMLHttpRequest();request.open('GET',holder.dataset.src,false);request.send();if(request.status!==200)throw new Error('Tone.js not loaded: '+request.status);source=request.responseText}
    var script=document.createElement('script');script.textContent=source;document.head.appendChild(script);
    if(!window.Tone)throw new Error('Tone.js did not define window.Tone');
    return window.Tone;
  }

  function createInstruments(){
    // 钟:FMSynth 的非整数 harmonicity 给出钟的不协和泛音;PolySynth 让同一帧的两次敲击都能响
    var bell=new Tone.PolySynth(Tone.FMSynth,{harmonicity:3.01,modulationIndex:12,oscillator:{type:'sine'},envelope:{attack:0.002,decay:1.6,sustain:0,release:1.2},modulation:{type:'sine'},modulationEnvelope:{attack:0.002,decay:0.6,sustain:0,release:0.5}}).toDestination();
    bell.volume.value=-12;
    // 破局的钟:更低、更乱的泛音,经过 lowpass 之后更暗
    var crackFilter=new Tone.Filter({type:'lowpass',frequency:1400,Q:0.8}).toDestination();
    var crack=new Tone.PolySynth(Tone.FMSynth,{harmonicity:1.41,modulationIndex:22,oscillator:{type:'sine'},envelope:{attack:0.004,decay:2.2,sustain:0,release:1.4},modulation:{type:'square'},modulationEnvelope:{attack:0.002,decay:1.2,sustain:0,release:0.6}}).connect(crackFilter);
    crack.volume.value=-10;
    // 明亮的短音:好结果
    var chime=new Tone.PolySynth(Tone.Synth,{oscillator:{type:'triangle'},envelope:{attack:0.003,decay:0.22,sustain:0,release:0.18}}).toDestination();
    chime.volume.value=-18;
    // 界面声:很轻、很干的一下
    var tick=new Tone.PolySynth(Tone.MembraneSynth,{pitchDecay:0.008,octaves:2,envelope:{attack:0.001,decay:0.05,sustain:0,release:0.02}}).toDestination();
    tick.volume.value=-26;
    // 下降而粗糙:坏结果
    var groanFilter=new Tone.Filter({type:'lowpass',frequency:800,Q:0.7}).toDestination();
    var groan=new Tone.PolySynth(Tone.Synth,{oscillator:{type:'sawtooth'},envelope:{attack:0.01,decay:0.35,sustain:0,release:0.15}}).connect(groanFilter);
    groan.volume.value=-24;
    // 低沉的一下:承诺落定、亀裂点亮
    var thud=new Tone.PolySynth(Tone.MembraneSynth,{pitchDecay:0.05,octaves:3,oscillator:{type:'sine'},envelope:{attack:0.002,decay:0.3,sustain:0,release:0.1}}).toDestination();
    thud.volume.value=-16;
    // 噪声:街道裂开的沙沙声、人群
    var airFilter=new Tone.Filter({type:'bandpass',frequency:900,Q:0.9}).toDestination();
    var air=new Tone.NoiseSynth({noise:{type:'pink'},envelope:{attack:0.02,decay:0.4,sustain:0,release:0.1}}).connect(airFilter);
    air.volume.value=-24;
    return {bell:bell,crack:crack,chime:chime,tick:tick,groan:groan,thud:thud,air:air,airFilter:airFilter};
  }

  // NoiseSynth 是单音乐器,Tone 要求它的开始时间严格递增;同一帧的两次触发顺延 2 ms
  var lastNoiseS=-1;
  function noise(i,durationS,timeS,centerHz){var at=Math.max(timeS,lastNoiseS+0.002);lastNoiseS=at;i.airFilter.frequency.setValueAtTime(centerHz,at);i.air.triggerAttackRelease(durationS,at);return at}
  // 重复出现的声音每次音高略有不同:在 cents 范围内随机移调
  function vary(note,cents){return Tone.Frequency(note).transpose((Math.random()*2-1)*cents/100).toFrequency()}

  // 声音表:事件 id → 事件、应当听到什么(hear)、主人试听时注意什么(listen)、合成方法
  var SOUNDS={
    'run-begin':{event:'Step into Bellweather (or start again)',hear:'Two soft rising bell strokes, a fifth apart: the day opens.',listen:'Gentle and welcoming, quieter than the Noon bell. Too loud: bell.volume. Too long: bell envelope decay 1.6.',
      play:function(now,i){i.bell.triggerAttackRelease('G4',0.4,now);i.bell.triggerAttackRelease('D5',0.4,now+0.18)}},
    'forecast-lock':{event:'A forecast is declared and locks until the next bell',hear:'A dry click, then one short high chime: the guess is sealed.',listen:'A small "locked" sound, clearly an interface sound. Too harsh: chime oscillator triangle; too quiet: chime.volume.',
      play:function(now,i){i.tick.triggerAttackRelease('E4',0.03,now);i.chime.triggerAttackRelease(vary('B5',30),0.08,now+0.05)}},
    'encounter-open':{event:'A district is visited and its encounter panel opens',hear:'A quiet low tap with a short breath of street air.',listen:'Arriving somewhere; it should be barely there. Too loud: tick.volume and air.volume.',
      play:function(now,i){i.tick.triggerAttackRelease(vary('A3',80),0.05,now);noise(i,0.18,now,vary(700,40))}},
    'plan-draft':{event:'Contrast: an action is drafted into the plan (no cost spent)',hear:'One very quiet dry click.',listen:'The quietest sound in the game; drafting is free. Too loud: tick.volume -26.',
      play:function(now,i){i.tick.triggerAttackRelease(vary('D4',60),0.03,now)}},
    'commit':{event:'A commitment is made ("Commit · ring Noon" or a choice in Original)',hear:'A firm low thud, like a rope pulled: the action is done.',listen:'Decisive, short, with weight. Too boomy: thud octaves 3; too loud: thud.volume.',
      play:function(now,i){i.thud.triggerAttackRelease(vary('C2',40),0.2,now)}},
    'bell-noon':{event:'The Noon bell rings and its receipt opens',hear:'Two full bell strokes on the same note, the second a little softer.',listen:'This is the bell the game is named for: round, ringing about two seconds. Too long: bell decay 1.6 and release 1.2.',
      play:function(now,i){i.bell.triggerAttackRelease('C4',1.2,now+0.12);i.bell.triggerAttackRelease('C4',1.0,now+0.82,0.7)}},
    'bell-dusk':{event:'The Dusk bell rings and its receipt opens',hear:'Three bell strokes falling C, A, F: evening, lower than Noon.',listen:'Recognisably the same bell as Noon, but darker. Too slow: the 0.55 s gap between strokes.',
      play:function(now,i){['C4','A3','F3'].forEach(function(n,k){i.bell.triggerAttackRelease(n,1.0,now+0.12+k*0.55,1-k*0.15)})}},
    'bell-midnight':{event:'The scheduled midnight bell rings after the third visit',hear:'Four slow, low bell strokes.',listen:'Heavy and final, still calm. Too long: the 0.7 s gap between strokes.',
      play:function(now,i){['F3','F3','C3','F2'].forEach(function(n,k){i.bell.triggerAttackRelease(n,1.2,now+0.12+k*0.7,1-k*0.1)})}},
    'forecast-fulfilled':{event:'The bell confirms the forecast',hear:'Three bright notes rising, after the bell begins.',listen:'A clear "you were right". Too early over the bell: the 0.5 s offset.',
      play:function(now,i){['E5','G5','C6'].forEach(function(n,k){i.chime.triggerAttackRelease(n,0.12,now+0.5+k*0.09)})}},
    'forecast-missed':{event:'The bell disproves the forecast (or no forecast was made)',hear:'Two low rough notes stepping down.',listen:'Mild disappointment; nothing is lost. Too harsh: groanFilter frequency 800.',
      play:function(now,i){i.groan.triggerAttackRelease('A3',0.2,now+0.5);i.groan.triggerAttackRelease('F3',0.3,now+0.72)}},
    'forecast-interrupted':{event:'Fracture 4 interrupts the bell, so the forecast is cancelled',hear:'A rough note that slides down and stops short.',listen:'Cut off, unresolved. Too loud against the catastrophe: groan.volume.',
      play:function(now,i){i.groan.triggerAttackRelease('D3',0.15,now+1.0);i.groan.triggerAttackRelease('A2',0.25,now+1.12)}},
    'momentum-gain':{event:'Momentum rises by one',hear:'One small sparkle, high and short, after the forecast notes.',listen:'A coin-like reward, short. Too piercing: the note E6.',
      play:function(now,i){i.chime.triggerAttackRelease(vary('E6',20),0.1,now+0.85)}},
    'memory-anchor':{event:'A memory is anchored (Hidden route, Bell\'s true song, Ember lens)',hear:'A warm two-note chord that rings out over the bell.',listen:'Something kept for good; warmer than the forecast notes. Too long: chime release 0.18.',
      play:function(now,i){i.chime.triggerAttackRelease(['G4','D5'],0.4,now+0.35)}},
    'fracture-lit':{event:'A fracture dot lights (an action adds Fracture)',hear:'A low thud with a short gritty hiss, like stone cracking.',listen:'A warning, rougher than the commit thud. Too hissy: the 2400 Hz noise centre.',
      play:function(now,i){i.thud.triggerAttackRelease(vary('G1',50),0.15,now+0.06);noise(i,0.12,now+0.06,2400)}},
    'catastrophe':{event:'Fracture reaches 4: midnight interrupts the scheduled bell',hear:'A cracked, out-of-tune low bell with a long dark hiss of streets shearing.',listen:'The loudest and roughest sound; it must feel different from every ordinary bell. Too loud: crack.volume -10; too long: crack decay 2.2.',
      play:function(now,i){i.crack.triggerAttackRelease(['C3','F#3'],1.6,now+0.1);noise(i,1.2,now+0.1,500);i.crack.triggerAttackRelease('C2',1.4,now+0.7)}},
    'thirteenth-bell':{event:'"Face the thirteenth bell": the anchor board opens at midnight',hear:'One very low bell stroke, slightly out of tune, ringing long.',listen:'Strange and solemn, softer than the catastrophe. Too muddy: the note F2.',
      play:function(now,i){i.bell.triggerAttackRelease(vary('F2',35),2.0,now+0.05)}},
    'anchor-choose':{event:'A bond or an object is chosen on the anchor board',hear:'A quiet click with one soft note.',listen:'A selection, gentle. Too loud: tick.volume and chime.volume.',
      play:function(now,i){i.tick.triggerAttackRelease('E4',0.03,now);i.chime.triggerAttackRelease(vary('A4',40),0.06,now+0.03)}},
    'wake':{event:'Wake into the next Dawn with the chosen anchors',hear:'Four bell notes rising like a morning peal.',listen:'Relief and a fresh start; brighter than the midnight bell. Too fast: the 0.15 s gap.',
      play:function(now,i){['C4','E4','G4','C5'].forEach(function(n,k){i.bell.triggerAttackRelease(n,0.6,now+k*0.15,0.8)})}},
    'mina-crossing':{event:'Mina\'s crossing at the bell (witnessed, reported or interrupted); brighter when she reaches the well',hear:'A soft murmur of a crowd, then two light notes; when she reaches the well the notes rise higher.',listen:'People in the square, under the bell. Too loud: air.volume -24.',
      play:function(now,i,safe){noise(i,0.6,now+0.2,1100);i.chime.triggerAttackRelease(safe?'G5':'D5',0.1,now+0.6);i.chime.triggerAttackRelease(safe?'D6':'A4',0.14,now+0.72)}},
    'objective-new':{event:'A new objective appears after waking',hear:'One short high note after the morning peal.',listen:'"Something new to do"; it should follow the peal, not cover it. Too early: the 0.8 s offset.',
      play:function(now,i){i.chime.triggerAttackRelease('G5',0.1,now+0.8)}}
  };

  function play(id,detail){
    var sound=SOUNDS[id];if(!sound)throw new Error('Unknown sound: '+id);
    // 第一次用户手势之前不创建 AudioContext,也不开始任何 source
    if(muted||!gestured)return;
    if(!instruments){
      Tone=loadTone();
      // Tone.start() 必须在用户手势里调用;它的 Promise 失败时作为 unhandledrejection 报出
      Tone.start();
      Tone.getContext().lookAhead=0;
      Tone.getDestination().volume.value=MASTER_DB;
      instruments=createInstruments();
    }
    sound.play(Tone.now(),instruments,detail);
  }
  function setMuted(value){
    muted=!!value;
    try{if(muted)localStorage.setItem(STORAGE_KEY,'muted');else localStorage.removeItem(STORAGE_KEY)}catch(ignore){}
    // 静音时也截断正在响的尾音;AudioContext 还没创建时不去创建它
    if(instruments)Tone.getDestination().mute=muted;
  }
  ['pointerdown','keydown','touchstart','mousedown'].forEach(function(type){addEventListener(type,function(event){if(event.isTrusted)gestured=true},true)});
  window.TTB_SOUND={SOUNDS:SOUNDS,play:play,setMuted:setMuted,isMuted:function(){return muted}};
})();
