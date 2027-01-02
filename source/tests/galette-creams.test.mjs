import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {updateCatalog} from '../src/catalog.js';
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const revised=recipes.filter(r=>r.catalogRevision===22);
const creamGroups=['Crème pâtissière','Crème d’amande'];
test('crèmes augmentées de 15 % traditionnelle et de 10 % aux fruits ; pâte, dorure, fruits et chocolat inchangés',()=>{
 assert.equal(revised.length,3);assert.equal(recipes.length,170);
 for(const r of revised){
  const old=legacy.find(x=>x.id===r.id&&x.catalogRevision===21);assert.ok(old);
  const factor=r.id.endsWith('-frangipane')?1.15:1.10;
  assert.equal(r.servings,old.servings);assert.equal(r.photo,old.photo);assert.equal(r.winePairing,old.winePairing);
  assert.deepEqual(r.ingredients.map(i=>i.id),old.ingredients.map(i=>i.id));
  for(const [index,i] of r.ingredients.entries()){
   const before=old.ingredients[index];
   if(!creamGroups.includes(i.group)){assert.deepEqual(i,before);continue;}
   if(before.unit===''&&/œuf/.test(before.name)){
    const weight=before.name.includes('jaune')?17:50;
    assert.equal(i.unit,'g');assert.equal(Number(i.quantity),Math.round(Number(before.quantity)*weight*factor*10)/10);
   }else{assert.equal(i.unit,before.unit);assert.equal(Number(i.quantity),Math.round(Number(before.quantity)*factor*100)/100);}
  }
 }
 assert.equal(recipes.find(r=>r.id==='famille-galette-rois-pomme').catalogRevision,21);
});
test('migration 21 vers 22 : remplacement des trois fiches officielles et conservation des choix personnels',()=>{
 const oldRecipes=recipes.map(r=>structuredClone(legacy.find(old=>old.id===r.id&&old.catalogRevision===21)??r));
 const id=revised[0].id,old=oldRecipes.find(r=>r.id===id);
 const before={catalogRevision:21,recipes:oldRecipes,favorites:[id],progress:{[id]:{ingredients:[old.ingredients[2].id],steps:[old.steps[0].id],servings:8}},shopping:{selections:[{id,servings:8}],checked:['kept']},fridge:{checked:['lait']},timers:[],categories:['Famille']};
 const snapshot=structuredClone(before),res=updateCatalog(before,legacy,recipes);
 assert.equal(res.replaced,3);assert.equal(res.added,0);assert.equal(res.preserved,0);
 assert.equal(res.state.recipes.length,170);
 for(const field of ['favorites','progress','shopping','fridge','timers','categories'])assert.deepEqual(res.state[field],snapshot[field]);
 for(const r of recipes.filter(r=>r.catalogRevision!==22))assert.deepEqual(res.state.recipes.find(x=>x.id===r.id),r);
 assert.deepEqual(before,snapshot);assert.deepEqual(updateCatalog(res.state,legacy,recipes).state,res.state);
 const custom=structuredClone(before);custom.recipes.find(r=>r.id===id).winePairing='Mon vin';
 const kept=updateCatalog(custom,legacy,recipes);
 assert.equal(kept.preserved,1);assert.equal(kept.state.recipes.find(r=>r.id===id).winePairing,'Mon vin');
 assert.ok(kept.state.recipes.some(r=>r.catalogOriginalId===id&&r.catalogRevision===22));
 const deleted=structuredClone(before);deleted.recipes=deleted.recipes.filter(r=>r.id!==id);
 assert.ok(!updateCatalog(deleted,legacy,recipes).state.recipes.some(r=>r.id===id));
});
