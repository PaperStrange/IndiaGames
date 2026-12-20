export const ZONES = ['window', 'wall', 'door', 'shelf'];
export const PIECES = ['table', 'tea'];
export const initialLayout = () => ({table:'door',tea:'wall'});
export function roomOutcome(layout) {
  if (Object.values(layout).includes('door')) return 'blocked';
  if (layout.table === 'shelf') return 'noTable';
  return layout.tea === 'shelf' ? 'unfinished' : layout.table === 'window' ? 'repair' : 'meet';
}
export const viable = layout => !['blocked','noTable'].includes(roomOutcome(layout));
// 选中家具时、把家具移到它原来的位置时，状态行里的回应句
const placeOf = (s, t, piece) => ({piece:t(`ui.room.${piece}`),place:t(`ui.room.${s.layout[piece]}`)});
export const roomSelected = (s, t, piece) => t('ui.room.selected', placeOf(s, t, piece));
export const roomAlready = (s, t, piece) => t('ui.room.already', placeOf(s, t, piece));
export function roomStage(s, t) {
  const tr = key => t(`ui.room.${key}`);
  const positions = {window:[80,18],wall:[20,18],door:[30,63],shelf:[80,63]};
  const arranging = s.phase==='reveal';
  const nodes = ZONES.map(id => ({id:`zone-${id}`,x:positions[id][0],y:positions[id][1],icon:id==='window'?'▦':id==='door'?'⇧':'┄',label:tr(id),kind:'destination',...(arranging?{event:{type:'MOVE_PIECE',zone:id},accepts:{zone:id},...(s.layout[s.selectedPiece]===id?{announce:roomAlready(s, t, s.selectedPiece)}:{})}:{})}));
  for (const id of PIECES) {
    const p=positions[s.layout[id]];
    nodes.push({id:`piece-${id}`,x:p[0],y:p[1]+24,art:id==='table'?'table':'bench',icon:'',label:tr(id),kind:'piece',selected:s.selectedPiece===id,...(arranging?{event:{type:'SELECT_PIECE',piece:id},drop:{type:'MOVE_PIECE',piece:id},release:t('ui.room.putDown',{piece:tr(id)}),announce:roomSelected(s, t, id),dropAnnounce:{[`zone-${s.layout[id]}`]:roomAlready(s, t, id)}}:{})});
  }
  const outcome = roomOutcome(s.layout);
  const paths=[];
  if(s.previewed || s.opened){
    const target=outcome==='blocked'?[50,95]:positions[s.layout.table];
    paths.push({path:`M40 99 L40 60 L${target[0]} ${outcome==='blocked'?83:target[1]+15}`,kind:viable(s.layout)?'safe':'blocked'});
    nodes.push({id:'visitor',x:outcome==='blocked'?55:50,y:outcome==='blocked'?82:18,art:viable(s.layout)?outcome:'person',icon:'',label:tr(viable(s.layout)?`activity${outcome[0].toUpperCase()}${outcome.slice(1)}`:'visitor'),kind:'person',annotation:true});
  }
  return {theme:'workshop',label:tr('title'),nodes,routes:paths,...(arranging?{pickFirst:tr('pickFirst')}:{}),status:tr(s.previewed || s.opened ? outcome : s.moves ? 'pending':'first')};
}
