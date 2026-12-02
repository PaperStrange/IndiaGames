/* Read-only visit projection. Never awards clues, forecast rewards or story outcomes. */
(function(root){
  'use strict';
  function project(state, gain, borrowed){
    var fracture=Math.min(4,state.fracture+gain),catastrophe=fracture>=4;
    var hold=!!borrowed&&!catastrophe;
    return {fracture:fracture,catastrophe:catastrophe,hold:hold,
      nextPhase:catastrophe?3:hold?state.phase:state.phase+1,
      momentumCost:borrowed?1:0};
  }
  var api={project:project};root.TTB_PLAN=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
