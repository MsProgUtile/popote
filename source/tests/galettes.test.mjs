import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {validateRecipe,matches} from '../src/core.js';
import {updateCatalog,CATALOG_REVISION} from '../src/catalog.js';
import {winePairingText,winePairingSection} from '../src/wine.js';
import {shoppingCategory} from '../src/shopping-categories.js';
import {recipeEnergy} from '../src/nutrition.js';
import {buildShoppingList} from '../src/shopping.js';
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const galettes=recipes.filter(r=>r.introducedIn===21);
test('quatre galettes pour huit convives, toutes illustrées, classées parmi les desserts et recherchables',async()=>{
 assert.equal(galettes.length,4);assert.equal(recipes.length,170);
 assert.equal(new Set(galettes.map(r=>r.photo)).size,4);
 for(const r of galettes){
  validateRecipe(r);assert.equal(r.servings,8);assert.equal(r.category,'Dessert');assert.ok(matches(r,'galette des rois','Dessert'));
  assert.ok(r.steps.length>=5);assert.equal(r.ingredients.find(i=>i.name==='pâte feuilletée').quantity,'460');
  assert.match(r.steps.map(s=>s.text).join(' '),/190 °C/);
  const bytes=await fs.readFile(new URL('../public/'+r.photo,import.meta.url));
  assert.equal(bytes.subarray(0,2).toString('hex'),'ffd8');assert.ok(bytes.length>1000&&bytes.length<150000);
  for(const i of r.ingredients)assert.notEqual(shoppingCategory(i.name),'Autres',i.name);
  assert.deepEqual(recipeEnergy(r).missing,[],r.title);
 }
 assert.ok(galettes.filter(r=>r.title.includes('frangipane')).every(r=>r.ingredients.some(i=>i.group==='Crème pâtissière')&&r.ingredients.some(i=>i.group==='Crème d’amande')));
 const apple=galettes.find(r=>r.id.endsWith('-pomme'));assert.ok(!apple.ingredients.some(i=>i.name.includes('amande')));
 for(const fruit of ['poire','banane'])assert.ok(galettes.find(r=>r.id.includes(fruit)).ingredients.some(i=>i.name.includes('chocolat noir')));
});
test('les accords sont distincts et personnalisables, les vins ne sont pas ajoutés aux courses',()=>{
 assert.match(winePairingText(galettes[0]),/Vouvray/);
 assert.match(winePairingText(galettes[1]),/Maury/);
 assert.match(winePairingText(galettes[2]),/Coteaux du Layon/);
 assert.match(winePairingText(galettes[3]),/Banyuls/);
 assert.equal(new Set(galettes.map(winePairingText)).size,4);
 const custom={...galettes[0],winePairing:'Mon vin préféré'};
 assert.match(winePairingSection(custom),/Mon vin préféré/);
 const shopping=buildShoppingList(recipes,{selections:[{id:galettes[0].id,servings:16}],checked:[]});
 assert.ok(shopping.some(i=>i.name.includes('pâte feuilletée')&&i.total===920));
 assert.ok(!shopping.some(i=>/vin|cidre/.test(i.name)));
});
test('migration 20 vers 21 : ajout de quatre fiches uniquement, données personnelles et suppressions conservées',()=>{
 let old=structuredClone(recipes.filter(r=>r.introducedIn!==21));
 const deleted=old.pop(),id=old[0].id;
 old[0].notes+=' Personnalisée';old[0].winePairing='Mon accord';old[0].photo='perso.jpg';
 const personal={...old[0],id:'personnelle',title:'Ma recette'};
 old.push(personal);
 const before={catalogRevision:20,recipes:old,favorites:[id,'personnelle'],progress:{[id]:{ingredients:['kept'],steps:['kept'],servings:7}},shopping:{selections:[{id,servings:7}],checked:['kept']},fridge:{checked:['lait']},timers:[],categories:['Famille']};
 const snapshot=structuredClone(before),res=updateCatalog(before,legacy,recipes);
 assert.equal(CATALOG_REVISION,21);assert.equal(res.added,4);assert.equal(res.replaced,0);assert.equal(res.preserved,0);
 assert.deepEqual(res.state.recipes.slice(0,old.length),snapshot.recipes);
 assert.ok(!res.state.recipes.some(r=>r.id===deleted.id));
 for(const field of ['favorites','shopping','fridge','timers','categories'])assert.deepEqual(res.state[field],snapshot[field]);
 assert.deepEqual(res.state.progress[id],snapshot.progress[id]);assert.deepEqual(before,snapshot);
 assert.deepEqual(updateCatalog(res.state,legacy,recipes).state,res.state);
});
