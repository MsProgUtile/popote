import test from 'node:test';
import assert from 'node:assert/strict';
import {createLayoutPreference} from '../src/layout.js';
test('layout preference restores each mode independently of text size',()=>{
  for(const mode of ['auto','mobile','wide']){
    const saved=new Map([['popote-layout',mode],['popote-display-size','xlarge']]),root={dataset:{displaySize:'xlarge'}};
    const storage={getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)};
    const pref=createLayoutPreference(root,storage);
    assert.equal(pref.get(),mode);assert.equal(root.dataset.layout,mode);
    pref.set('mobile');assert.equal(saved.get('popote-layout'),'mobile');
    assert.equal(saved.get('popote-display-size'),'xlarge');assert.equal(root.dataset.displaySize,'xlarge');
  }
});
test('invalid layout and blocked browser storage fall back safely',()=>{
  const root={dataset:{}},storage={getItem:()=>{throw Error('blocked');},setItem:()=>{throw Error('blocked');}};
  const pref=createLayoutPreference(root,storage);
  assert.equal(root.dataset.layout,'auto');assert.equal(pref.set('wide'),'wide');
  assert.equal(pref.set('unexpected'),'auto');assert.equal(root.dataset.layout,'auto');
});
