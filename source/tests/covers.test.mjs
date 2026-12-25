import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {updateCatalog,CATALOG_REVISION} from '../src/catalog.js';
import {builtinImageIds} from '../src/images.js';
// Keep the historical 0.16 migration checks scoped to their original catalogue.
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url))).filter(r=>(r.introducedIn??1)<15);
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
test('the image loader accepts all 134 covers including numbered filenames and preserves saved images',()=>{
  const saved=new Map(recipes.filter(r=>r.introducedIn!==11).map(r=>[r.photo,new Blob(['saved'])]));
  const missing=builtinImageIds(recipes,saved);assert.equal(missing.length,55);
  assert.deepEqual(new Set(missing),new Set(recipes.filter(r=>r.introducedIn===11).map(r=>r.photo)));
  const personal=[{photo:'personal.jpg',steps:[{photos:['../dish-outside.jpg','https://example.com/dish-outside.jpg','dish-popote-016-0.jpg']}]}];
  assert.deepEqual(builtinImageIds(personal,new Map()),['dish-popote-016-0.jpg']);
  saved.set('dish-popote-016-0.jpg',new Blob(['personal']));assert.ok(!builtinImageIds(recipes,saved).includes('dish-popote-016-0.jpg'));
});
test('134 covers, 55 additions, unique local assets',async()=>{
  assert.equal(recipes.length,134);
  assert.equal(recipes.filter(r=>r.introducedIn===11).length,55);
  assert.equal(new Set(recipes.map(r=>r.photo)).size,134);
  for(const r of recipes){assert.match(r.photo,/^dish-[a-z0-9-]+\.jpg$/);await fs.access(new URL('../public/'+r.photo,import.meta.url));}
});
test('cover migration preserves edits, personal photos, deletions and all personal state',()=>{
  const before={catalogRevision:11,recipes:structuredClone(recipes),favorites:['popote-016-1'],categories:['Famille'],progress:{'popote-016-0':{ingredients:['x'],steps:['y'],servings:7}},shopping:{selections:[{id:'popote-016-0',servings:7}],checked:['sel']},fridge:{checked:['beurre'],includeCondiments:true},timers:[{id:'t',end:123}]};
  for(const r of before.recipes)if(r.introducedIn===11){r.photo='';delete r.photoCredit;}
  before.recipes.find(r=>r.id==='popote-016-0').notes+=' Ma variante';
  before.recipes.find(r=>r.id==='popote-016-1').photo='image-personnelle';
  before.recipes=before.recipes.filter(r=>r.id!=='popote-016-2');
  before.recipes.push({...structuredClone(before.recipes.find(r=>r.id==='popote-016-0')),id:'variant',catalogOriginalId:'popote-016-0'});
  const snapshot=structuredClone(before),result=updateCatalog(before,legacy,recipes);
  const expected=structuredClone(snapshot);expected.catalogRevision=CATALOG_REVISION;
  for(const r of expected.recipes){const latest=recipes.find(x=>x.id===(r.catalogOriginalId??r.id));if(latest?.introducedIn===11&&!r.photo){r.photo=latest.photo;r.photoCredit=latest.photoCredit;}}
  assert.deepEqual(result.state,expected);assert.deepEqual(before,snapshot);
  assert.equal(result.added,0);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
  assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,expected);
});
test('revision 10 installs all 55 new recipes with their covers once',()=>{
  const before={catalogRevision:10,recipes:structuredClone(recipes.filter(r=>r.introducedIn!==11)),progress:{}};
  const result=updateCatalog(before,legacy,recipes);assert.equal(result.added,55);assert.equal(result.state.recipes.length,134);assert.ok(result.state.recipes.every(r=>r.photo));
  assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,result.state);
});

