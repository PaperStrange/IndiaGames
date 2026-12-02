const test=require('node:test'),assert=require('node:assert/strict');
const plan=require('../js/visit-plan.js');
const echo=require('../js/echo-time.js');
const square=require('../js/square-event.js');

test('revising a projected action never spends resources or records evidence',()=>{
 const state=Object.freeze({phase:0,fracture:1,momentum:3,actions:2});
 assert.deepEqual(plan.project(state,2,true),{fracture:3,catastrophe:false,hold:true,nextPhase:0,momentumCost:1});
 assert.deepEqual(plan.project(state,1,false),{fracture:2,catastrophe:false,hold:false,nextPhase:1,momentumCost:0});
 assert.deepEqual(state,{phase:0,fracture:1,momentum:3,actions:2});
});

test('projection agrees with scheduled, borrowed and catastrophe boundaries for every clock/cost state',()=>{
 for(let phase=0;phase<3;phase++)for(let fracture=0;fracture<4;fracture++)for(const gain of [1,2])for(const borrowed of [false,true]){
  const projected=plan.project({phase,fracture},gain,borrowed),after=Math.min(4,fracture+gain);
  assert.equal(projected.hold,echo.holdsBell(borrowed,after));
  assert.equal(projected.fracture,after);
  assert.equal(projected.nextPhase,after>=4?3:borrowed?phase:phase+1);
  if(phase===0){const event=square.settle({phase,fracture:after,loop:1,squareDay:square.day(1),squareClue:null},{actionId:'ordinary',place:{root:'square'},borrowed});assert.equal(projected.hold,event.hold);assert.equal(projected.catastrophe,event.interrupted)}
 }
});

test('an unaffordable catastrophe remains visible even with borrowed time',()=>{
 assert.deepEqual(plan.project({phase:0,fracture:3},2,true),{fracture:4,catastrophe:true,hold:false,nextPhase:3,momentumCost:1});
});
