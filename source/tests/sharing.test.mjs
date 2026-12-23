import test from 'node:test';
import assert from 'node:assert/strict';
import {recipeSharePayload, invokeRecipeShare} from '../src/sharing.js';

const recipe = {title:'Gâteau maison',category:'Dessert',servings:4,prep:'15 min',cook:'30 min',rest:'1 h',difficulty:'Facile',ingredients:[{quantity:'200',unit:'g',name:'farine',group:'Pâte'},{quantity:'2',unit:'',name:'œufs',group:'Pâte'}],steps:[{group:'Cuisson',title:'Mélanger',text:'Fouetter puis cuire.'}],equipment:'Un moule',notes:'Servir tiède.',source:'Carnet familial',originalText:'Note manuscrite',favorites:['secret'],photo:'private-photo.webp'};

test('share includes the complete recipe and selected portions without exposing app metadata',()=>{
  const before=structuredClone(recipe), payload=recipeSharePayload(recipe,8);
  assert.deepEqual(Object.keys(payload),['title','text']);
  for(const text of ['Pour 8 personnes','400 g farine','4 œufs','Pâte','Cuisson','1. Mélanger','Fouetter puis cuire.','Un moule','Servir tiède.','Carnet familial','Note manuscrite','15 min','30 min','1 h']) assert.ok(payload.text.includes(text),text);
  assert.ok(!payload.text.includes('private-photo')&&!payload.text.includes('secret'));
  assert.deepEqual(recipe,before);
});

test('native share is invoked synchronously, with text only, without requiring file support',async()=>{
  const payload=recipeSharePayload(recipe);let called=false;
  const result=invokeRecipeShare(payload,{canShare(){throw Error('not needed');},share(actual){called=true;assert.equal(actual,payload);assert.ok(!('files' in actual));return Promise.resolve();}});
  assert.equal(called,true);
  assert.equal(await result,'shared');
});

test('unsupported platforms and rejected native sharing allow a copy/download fallback',async()=>{
  const payload=recipeSharePayload(recipe);
  assert.equal(await invokeRecipeShare(payload,{}),'unavailable');
  assert.equal(await invokeRecipeShare(payload,{share(){throw new Error('blocked');}}),'unavailable');
  assert.equal(await invokeRecipeShare(payload,{share:()=>Promise.reject({name:'NotAllowedError'})}),'unavailable');
});

test('cancellation is silent, including synchronous cancellation',async()=>{
  for(const share of [()=>Promise.reject({name:'AbortError'}),()=>{throw {name:'AbortError'};}]) assert.equal(await invokeRecipeShare({}, {share}),'cancelled');
});
