import test from 'node:test';
import assert from 'node:assert/strict';
import {recipeSharePayload, invokeRecipeShare, recipeTextFile, supportsFileShare, invokeFileShare} from '../src/sharing.js';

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

test('long recipes are attached byte-for-byte, through the final line, instead of sent in the message body',async()=>{
  const long={...recipe,originalText:'Recette originale\n'+'ÉTAPE détaillée 🥘\n'.repeat(5000)+'FIN DE LA NOTE ORIGINALE'};
  const expected=recipeSharePayload(long,7).text,file=recipeTextFile(long,7);
  assert.equal(file.type,'text/plain');assert.ok(file.name.endsWith('.txt'));
  assert.equal(await file.text(),expected);
  let called=false;
  const result=invokeFileShare(file,{canShare:({files})=>files[0]===file,share(payload){called=true;assert.deepEqual(Object.keys(payload),['files']);assert.equal(payload.files[0],file);return Promise.resolve();}});
  assert.equal(called,true);assert.equal(await result,'shared');
  assert.ok(expected.endsWith('Partagé depuis Popote'));
  assert.ok(expected.includes('FIN DE LA NOTE ORIGINALE'));
});

test('unsupported and refused file sharing leave the original downloadable file intact',async()=>{
  const file=recipeTextFile(recipe),before=await file.text();let attempts=0;
  assert.equal(supportsFileShare(file,{}),false);
  assert.equal(supportsFileShare(file,{share(){},canShare(){throw Error('unsupported');}}),false);
  assert.equal(await invokeFileShare(file,{share(){attempts++;},canShare:()=>false}),'unavailable');
  assert.equal(attempts,0);
  assert.equal(await invokeFileShare(file,{canShare:()=>true,share:()=>Promise.reject({name:'NotAllowedError'})}),'unavailable');
  assert.equal(await invokeFileShare(file,{canShare:()=>true,share:()=>Promise.reject({name:'AbortError'})}),'cancelled');
  assert.equal(await file.text(),before);
});
