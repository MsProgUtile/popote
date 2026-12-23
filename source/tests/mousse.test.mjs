import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {updateCatalog} from '../src/catalog.js';
import {recipeEnergy} from '../src/nutrition.js';
const seeds=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const id='famille-mousse-chocolat',old=legacy.find(r=>r.id===id),latest=seeds.find(r=>r.id===id);
const state=()=>({catalogRevision:12,recipes:[structuredClone(old)],favorites:[id],progress:{[id]:{servings:7,ingredients:old.ingredients.map(i=>i.id),steps:[old.steps[4].id]}},shopping:{selections:[{id,servings:7}],checked:['chocolat']},fridge:{checked:['oeufs']},categories:['Famille'],timers:[]});

test('mousse contains only chocolate, eggs and water, and calories follow those ingredients',()=>{
  assert.deepEqual(latest.ingredients.map(i=>i.name),['chocolat noir 70 %','œufs','eau']);
  assert.ok(!/beurre|sucre|pincée de sel/.test(latest.steps.map(s=>s.text).join(' ')));
  assert.ok(recipeEnergy(latest,4).perPerson<recipeEnergy(old,4).perPerson);
});

test('revision 13 updates the standard mousse once, retaining portions and personal state',()=>{
  const before=state(),snapshot=structuredClone(before),result=updateCatalog(before,legacy,seeds);
  const mousse=result.state.recipes.find(r=>r.id===id);
  assert.deepEqual(mousse,latest);assert.equal(result.replaced,1);
  assert.equal(result.state.progress[id].servings,7);
  assert.deepEqual(result.state.progress[id].ingredients,old.ingredients.slice(0,2).map(i=>i.id));
  for(const field of ['favorites','shopping','fridge','categories','timers'])assert.deepEqual(result.state[field],snapshot[field]);
  assert.deepEqual(before,snapshot);
  assert.deepEqual(updateCatalog(result.state,legacy,seeds).state,result.state);
});

test('custom mousse and photos survive with a separate corrected recipe; deleted mousse stays deleted',()=>{
  const before=state();before.recipes[0].notes+=' Ma variante';before.recipes[0].photo='personal.jpg';
  const snapshot=structuredClone(before.recipes[0]),result=updateCatalog(before,legacy,seeds);
  assert.deepEqual(result.state.recipes.find(r=>r.id===id),snapshot);
  const corrected=result.state.recipes.find(r=>r.catalogOriginalId===id);
  assert.deepEqual(corrected.ingredients,latest.ingredients);
  assert.equal(result.preserved,1);
  before.recipes=[];assert.ok(!updateCatalog(before,legacy,seeds).state.recipes.some(r=>r.id===id||r.catalogOriginalId===id));
});
