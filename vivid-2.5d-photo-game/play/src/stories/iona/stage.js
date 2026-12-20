// Scene geometry and narrative consequences are authored by this story pack.
export function harbourStage(s, t) {
  const tr = key => t(`ui.harbour.${key}`);
  const past = s.phase === 'recollection';
  const safe = !['intro', 'explore'].includes(s.phase);
  const explore = s.phase === 'explore';
  const lamp = {id:'lamp',x:50,y:83,art:'lamp',icon:'',label:tr('lamp')};
  if (past) return {
    theme:'harbour',label:tr('past'),status:tr(s.recollectionStage === 'wedged' ? 'fixed' : s.recollectionStage === 'braced' ? 'braced' : 'unsteady'),
    nodes:[lamp,{id:'wedge-trace',x:50,y:42,icon:s.recollectionStage === 'wedged'?'▰':'◇',label:t(s.recollectionStage === 'wedged'?'ui.wedgeObject':'ui.wedgeDestination')}],
    routes:[{path:s.recollectionStage === 'wedged'?'M50 80 L50 12':'M50 80 L32 12 M50 80 L68 12',kind:'beam'}],
  };
  const boat = safe ? [83,65] : s.lastSignal === 'shoals' ? [17,43] : s.lastSignal === 'holding' ? [50,42] : [50,23];
  const nodes = [lamp,
    {id:'west',x:17,y:14,art:'danger',icon:'',label:tr('west'),kind:'landmark',selected:s.bearing === 'west',...(explore?{event:{type:'SET_BEARING',value:'west'}}:{})},
    {id:'east',x:83,y:14,art:'safe',icon:'',label:tr('east'),kind:'landmark',selected:s.bearing === 'east',...(explore?{event:{type:'SET_BEARING',value:'east'}}:{})},
    {id:'ferry',x:boat[0],y:boat[1],art:'boat',icon:'',label:tr('boat'),kind:'ferry'},
    {id:'dock',x:83,y:88,art:'safe',icon:'',label:tr('dock'),kind:'landmark'},
    {id:'ledger',x:17,y:69,icon:'⌁',label:tr('ledger'),...(explore?{event:{type:'SURVEY',id:'ledger'}}:{})},
    {id:'plate',x:50,y:61,icon:'• ━ •',label:tr('plate'),...(explore?{event:{type:'SURVEY',id:'plate'}}:{})},
  ];
  return {theme:'harbour',label:tr('title'),nodes,
    status:tr(safe?'safe':s.lastSignal === 'shoals'?'wrongWest':s.lastSignal === 'holding'?'wrongRhythm':'wait'),
    routes:[{path:'M50 23 L83 35 L83 77',kind:'safe'},...(s.bearing?[{path:`M50 82 L${s.bearing==='east'?83:17} 18`,kind:'beam'}]:[])],
  };
}
