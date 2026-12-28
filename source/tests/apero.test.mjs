import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { validateRecipe } from '../src/core.js';
import { updateCatalog, CATALOG_REVISION } from '../src/catalog.js';
import { buildShoppingList } from '../src/shopping.js';
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url))).filter(r=>(r.introducedIn??1)<=15);
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const added=recipes.filter(r=>r.introducedIn===15);
const old=recipes.filter(r=>(r.introducedIn??1)<15);

test('revision 15 has 29 distinct illustrated aperitif recipes for 4, 163 total and 30 aperitifs',async()=>{
  assert.equal(added.length,29);assert.equal(recipes.length,163);
  assert.equal(recipes.filter(r=>r.category==='Apéro').length,30);
  assert.equal(new Set(recipes.map(r=>r.id)).size,163);
  assert.equal(new Set(recipes.map(r=>r.photo)).size,163);
  for(const r of added){
    validateRecipe(r);assert.equal(r.servings,4);assert.equal(r.category,'Apéro');
    assert.ok(r.notes.includes('pour 4 personnes'));assert.ok(r.steps.length>=2);
    const bytes=await fs.readFile(new URL('../public/'+r.photo,import.meta.url));
    assert.ok(bytes.length>1000&&bytes.length<150000,r.photo+' optimized size');
    assert.equal(bytes.subarray(0,2).toString('hex'),'ffd8',r.photo+' is JPEG');
  }
});

test('revision 15 adds once without changing original recipes, personal progress or deleted dishes',()=>{
  const before={catalogRevision:14,recipes:structuredClone(old.slice(1)),favorites:[old[1].id],categories:['Famille'],progress:{[old[1].id]:{ingredients:['personal'],steps:[],servings:7}},shopping:{selections:[{id:old[1].id,servings:7}],checked:['kept']},fridge:{checked:['lait'],includeCondiments:true},timers:[{id:'timer',end:123}]};
  before.recipes[0].notes+=' Ma variante';before.recipes[0].photo='personal.jpg';
  before.recipes.push({...structuredClone(old[2]),id:'personal',title:'Ma recette'});
  const snapshot=structuredClone(before),result=updateCatalog(before,legacy,recipes);
  assert.ok(CATALOG_REVISION>=15);assert.equal(result.added,29);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
  assert.deepEqual(result.state.recipes.slice(0,snapshot.recipes.length),snapshot.recipes);
  for(const field of ['favorites','categories','shopping','fridge','timers'])assert.deepEqual(result.state[field],snapshot[field]);
  assert.deepEqual(result.state.progress[old[1].id],snapshot.progress[old[1].id]);
  assert.ok(!result.state.recipes.some(r=>r.id===old[0].id));assert.deepEqual(before,snapshot);
  assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,result.state);
  const deleted=structuredClone(result.state);deleted.recipes=deleted.recipes.filter(r=>r.id!=='apero-houmous');
  assert.ok(!updateCatalog(deleted,legacy,recipes).state.recipes.some(r=>r.id==='apero-houmous'));
});

test('simple ham rolls contain exactly ham and cheese; mini quiches contain no pastry',()=>{
  const rolls=recipes.find(r=>r.id==='apero-roules-jambon');
  assert.equal(rolls.ingredients.length,2);assert.ok(rolls.notes.includes('24 petits tronçons'));
  for(const id of ['apero-mini-lorraine','apero-mini-fromage']){
    const r=recipes.find(r=>r.id===id);assert.ok(r.title.includes('sans pâte'));
    assert.ok(!r.ingredients.some(i=>/pâte feuilletée|pâte brisée/.test(i.name)));
  }
  assert.equal(added.filter(r=>r.id.startsWith('apero-bruschetta-')).length,4);
  assert.ok(recipes.some(r=>r.id==='famille-bruschettas-charcuterie'&&r.category==='Plat principal'));
});

test('shopping includes snacks, merges cheese and scales the simple rolls without adding optional alternatives',()=>{
  const value={selections:[{id:'apero-roules-jambon',servings:8},{id:'apero-fruits-secs',servings:4}],checked:[]};
  const items=buildShoppingList(recipes,value);
  assert.equal(items.find(i=>i.name.includes('fromage frais')).total,320);
  assert.ok(items.some(i=>i.name.includes('cacahuète')));assert.ok(items.some(i=>i.name.includes('cajou')));
  assert.ok(!items.some(i=>i.name.includes('poulet')),'halal replacement stays an alternative, not a second purchase');
});
