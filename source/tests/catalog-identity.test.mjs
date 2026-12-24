import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {updateCatalog,sameRecipeContent} from '../src/catalog.js';
const seeds=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const id='famille-mousse-chocolat',old=legacy.find(r=>r.id===id),latest=seeds.find(r=>r.id===id);
const copy=value=>structuredClone(value);
function state(duplicate=true){
 const original={...copy(old),updatedAt:'2026-12-22T00:00:00Z',photo:'ma-photo.jpg',photoCredit:'Photo personnelle'};
 const variant={...copy(latest),id:'migration-copy',catalogOriginalId:id};
 return {catalogRevision:duplicate?13:12,recipes:duplicate?[original,variant]:[original],favorites:['migration-copy',id],progress:{[id]:{ingredients:[old.ingredients[0].id],steps:[old.steps[4].id],servings:7},'migration-copy':{ingredients:[latest.ingredients[1].id],steps:[latest.steps[1].id],servings:null}},shopping:{selections:[{id:'migration-copy',servings:7,excluded:[latest.ingredients[0].id]}],checked:['chocolat']},fridge:{checked:['oeufs']},categories:['Famille'],timers:[{id:'timer',end:5000,name:'Cuisson'}]};
}
test('content equality ignores technical metadata and row IDs but detects actual recipe edits',()=>{
 const technical=copy(old);technical.updatedAt='other';technical.id='other';technical.catalogRevision=99;technical.photo='personal.jpg';
 technical.ingredients.forEach((row,i)=>row.id='i'+i);technical.steps.forEach((row,i)=>row.id='s'+i);
 assert.equal(sameRecipeContent(technical,old),true);
 for(const edit of [r=>r.notes+=' ma note',r=>r.ingredients[0].quantity='300',r=>r.steps[0].text+=' ma technique',r=>r.steps[0].photos=['personnelle.jpg'],r=>r.caloriesPerPerson=999]){
  const changed=copy(technical);edit(changed);assert.equal(sameRecipeContent(changed,old),false);
 }
});
test('upgrading a standard mousse with a different timestamp or cover creates no extra recipe',()=>{
 const before=state(false),snapshot=copy(before),result=updateCatalog(before,legacy,[latest]);
 assert.equal(result.state.recipes.length,1);assert.deepEqual(result.state.recipes[0].ingredients,latest.ingredients);
 assert.equal(result.state.recipes[0].photo,'ma-photo.jpg');assert.equal(result.state.progress[id].servings,7);
 assert.deepEqual(before,snapshot);
});
test('known migration duplicate merges favourites, checks, portions, shopping and aliases without touching other data',()=>{
 const before=state(),snapshot=copy(before),result=updateCatalog(before,legacy,[latest]),next=result.state;
 assert.equal(next.recipes.length,1);assert.equal(next.recipes[0].id,id);assert.equal(next.recipes[0].photo,'ma-photo.jpg');
 assert.deepEqual(next.recipes[0].ingredients,latest.ingredients);assert.deepEqual(next.favorites,[id]);
 assert.equal(next.progress[id].servings,7);assert.equal(next.progress['migration-copy'],undefined);
 assert.deepEqual(new Set(next.progress[id].ingredients),new Set(latest.ingredients.slice(0,2).map(i=>i.id)));
 assert.equal(next.shopping.selections[0].id,id);assert.equal(next.shopping.selections[0].servings,7);
 assert.deepEqual(next.shopping.selections[0].excluded,[latest.ingredients[0].id]);assert.deepEqual(next.shopping.checked,snapshot.shopping.checked);
 assert.equal(next.recipeAliases['migration-copy'],id);
 for(const key of ['fridge','categories','timers'])assert.deepEqual(next[key],snapshot[key]);
 assert.deepEqual(before,snapshot);assert.deepEqual(updateCatalog(next,legacy,[latest]).state,next);
});
test('genuine culinary variants, custom covers, manual duplicates and ambiguous shopping plans are retained',()=>{
 for(const edit of [s=>s.recipes[0].notes+=' Ma variante',s=>s.recipes[1].ingredients[0].quantity='500',s=>s.recipes[1].photo='autre-photo.jpg',s=>s.recipes[1].photoCredit='Autre crédit personnel',s=>s.progress['migration-copy'].servings=4,s=>delete s.recipes[1].catalogOriginalId,s=>s.shopping.selections.push({id,servings:3})]){
  const before=state();edit(before);const recipes=copy(before.recipes);
  const next=updateCatalog(before,legacy,[latest]).state;assert.deepEqual(next.recipes,recipes);
 }
});
test('a deleted standard recipe is not recreated during duplicate repair',()=>{
 const before=state();before.recipes=before.recipes.filter(r=>r.id!==id);
 const next=updateCatalog(before,legacy,[latest]).state;
 assert.equal(next.recipes.length,1);assert.equal(next.recipes[0].id,'migration-copy');
});
