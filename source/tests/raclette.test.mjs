import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {updateCatalog} from '../src/catalog.js';
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const ids=['famille-raclette-halal','famille-raclette-traditionnelle'];
const state=()=>({catalogRevision:15,recipes:structuredClone(recipes).map(r=>ids.includes(r.id)?structuredClone(legacy.find(old=>old.id===r.id)):r),favorites:[ids[0]],progress:{[ids[0]]:{ingredients:[ids[0]+'-i1'],steps:[ids[0]+'-s0'],servings:10}},shopping:{selections:[{id:ids[0],servings:10}],checked:['pommes-de-terre']},fridge:{checked:['lait']},timers:[],categories:['Famille']});
test('les deux raclettes ont exactement +10% de fromage et -10% de chaque charcuterie',()=>{
 for(const id of ids){
  const before=legacy.find(r=>r.id===id),after=recipes.find(r=>r.id===id);
  assert.equal(after.servings,4);assert.equal(after.catalogRevision,16);
  let meat=0;
  for(let n=0;n<before.ingredients.length;n++){
   const a=before.ingredients[n],b=after.ingredients[n];
   assert.equal(a.id,b.id);assert.equal(a.name,b.name);
   if(a.name==='fromage à raclette')assert.equal(Number(b.quantity),Number(a.quantity)*1.1);
   else if(/^(jambon de poulet|saucisson de poulet|poulet fumé|jambon blanc|jambon cru|rosette|coppa)$/.test(a.name)){
    assert.equal(Number(b.quantity),Number(a.quantity)*.9);meat+=Number(b.quantity);
   }else assert.deepEqual(b,a);
  }
  assert.equal(meat,648);assert.match(after.notes,/330 g de fromage/);assert.match(after.notes,/162 g de charcuterie/);
  assert.deepEqual(after.steps,before.steps);
 }
});
test('migration 15 vers 16 : seules les deux fiches officielles changent, portions et choix conservés',()=>{
 const before=state(),snapshot=structuredClone(before),result=updateCatalog(before,legacy,recipes);
 assert.equal(result.replaced,2);assert.equal(result.added,0);assert.equal(result.preserved,0);
 assert.equal(result.state.recipes.length,snapshot.recipes.length);
 for(const r of before.recipes)if(!ids.includes(r.id))assert.deepEqual(result.state.recipes.find(n=>n.id===r.id),r);
 for(const field of ['progress','favorites','shopping','fridge','timers','categories'])assert.deepEqual(result.state[field],before[field]);
 assert.deepEqual(before,snapshot);assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,result.state);
});
test('une raclette personnalisée et une suppression sont préservées',()=>{
 const before=state();before.recipes.find(r=>r.id===ids[0]).notes+=' Mon fromage préféré';
 before.recipes=before.recipes.filter(r=>r.id!==ids[1]);
 const custom=structuredClone(before.recipes.find(r=>r.id===ids[0]));
 const result=updateCatalog(before,legacy,recipes);
 assert.deepEqual(result.state.recipes.find(r=>r.id===ids[0]),custom);
 assert.equal(result.preserved,1);assert.ok(result.state.recipes.some(r=>r.catalogOriginalId===ids[0]&&r.catalogRevision===16));
 assert.ok(!result.state.recipes.some(r=>r.id===ids[1]));
 assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,result.state);
});
