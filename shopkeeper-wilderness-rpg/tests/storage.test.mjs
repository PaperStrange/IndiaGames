import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, transition} from '../src/engine.js';
import {SAVE_KEY, loadGame, saveGame, clearGame} from '../src/storage.js';

function memoryStorage() {
  const data=new Map();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
}

test('saving and loading preserves actual expedition state without sharing references',()=>{
  const storage=memoryStorage();
  const state=transition(createGame('broker',321),{type:'DEPART'});
  assert.equal(saveGame(state,storage),true);
  const result=loadGame(storage);
  assert.equal(result.warning,null);
  assert.deepEqual(result.state,state);
  assert.notEqual(result.state,state);
  assert.equal(clearGame(storage),true);
  assert.equal(loadGame(storage).state,null);
});

test('corrupt or invalid saves are recoverable without overwriting the original record',()=>{
  const storage=memoryStorage();
  for(const raw of ['{broken',JSON.stringify({...createGame(),gold:-2}),JSON.stringify({version:99})]) {
    storage.setItem(SAVE_KEY,raw);
    const result=loadGame(storage);
    assert.equal(result.state,null);
    assert.ok(result.warning);
    assert.equal(storage.getItem(SAVE_KEY),raw);
  }
});

test('denied storage and quota exhaustion leave gameplay in memory and report failure',()=>{
  const blocked={getItem(){throw Error('denied');},setItem(){throw Error('quota');},removeItem(){throw Error('denied');}};
  assert.ok(loadGame(blocked).warning);
  assert.equal(saveGame(createGame(),blocked),false);
  assert.equal(clearGame(blocked),false);
});

test('invalid state never replaces a valid save',()=>{
  const storage=memoryStorage(),valid=createGame('trailwarden',456);
  assert.equal(saveGame(valid,storage),true);
  assert.equal(saveGame({...valid,phase:'made-up-phase'},storage),false);
  assert.deepEqual(loadGame(storage).state,valid);
});
