import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {validateRecipe} from '../src/core.js';
import {updateCatalog} from '../src/catalog.js';
import {shoppingCategory} from '../src/shopping-categories.js';
import {buildShoppingList} from '../src/shopping.js';
import {recipeEnergy,ingredientEnergy} from '../src/nutrition.js';
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url))).filter(r=>(r.introducedIn??1)<20);
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const id='menu-festif-fruits-de-mer',menu=recipes.find(r=>r.id===id);
test('un menu complet illustré pour 4 porte le catalogue à 164 recettes',async()=>{
 validateRecipe(menu);assert.equal(menu.servings,4);assert.equal(recipes.length,164);
 assert.equal(new Set(recipes.map(r=>r.id)).size,164);
 assert.equal(new Set(recipes.map(r=>r.photo)).size,164);
 assert.equal(menu.ingredients.find(i=>i.name==='saumon fumé').quantity,'320');
 assert.equal(menu.ingredients.find(i=>i.name==='tourteaux entiers cuits').quantity,'2');
 assert.match(menu.notes,/20 à 25 %/);
 const photo=await fs.readFile(new URL('../public/'+menu.photo,import.meta.url));
 assert.equal(photo.subarray(0,2).toString('hex'),'ffd8');assert.ok(photo.length>1000&&photo.length<150000);
 for(const i of menu.ingredients)assert.notEqual(shoppingCategory(i.name),'Autres',i.name);
});
test('migration 16 vers 17 : ajout unique sans modifier les 163 recettes ou les choix personnels',()=>{
 const old=structuredClone(recipes.filter(r=>r.id!==id));old[0].notes+=' Ma variante';old.splice(1,1);
 const first=old[0].id;
 const before={catalogRevision:16,recipes:old,favorites:[first],progress:{[first]:{ingredients:['custom'],steps:[],servings:7}},shopping:{selections:[{id:first,servings:7}],checked:['custom']},fridge:{checked:['lait']},timers:[],categories:['Famille']};
 const snapshot=structuredClone(before),result=updateCatalog(before,legacy,recipes);
 assert.equal(result.added,1);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
 assert.deepEqual(result.state.recipes.slice(0,old.length),snapshot.recipes);
 for(const f of ['favorites','shopping','fridge','timers','categories'])assert.deepEqual(result.state[f],snapshot[f]);
 for(const [key,value] of Object.entries(snapshot.progress))assert.deepEqual(result.state.progress[key],value);
 assert.deepEqual(result.state.progress[id],{ingredients:[],steps:[],servings:null});
 assert.deepEqual(before,snapshot);assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,result.state);
});
test('courses du menu pour 8 : saumon, coquillages et accompagnements communs ne sont comptés qu’une fois',()=>{
 const items=buildShoppingList(recipes,{selections:[{id,servings:8}],checked:[]});
 assert.equal(items.find(i=>/saumon/.test(i.name)).total,640);
 assert.equal(items.find(i=>/tourteau/.test(i.name)).total,4);
 assert.equal(items.filter(i=>/pain/.test(i.name)).length,2);
 assert.equal(items.find(i=>/pain de seigle/.test(i.name)).total,600);
 assert.equal(items.find(i=>/pain de mie/.test(i.name)).total,400);
 assert.equal(items.find(i=>/hu[iî]tre/.test(i.name)).total,24);
});
test('les carapaces des crevettes entières ne sont pas assimilées à de la chair pour les calories',()=>{
 assert.equal(ingredientEnergy({name:'crevettes roses entières cuites',quantity:'600',unit:'g'}),null);
 assert.equal(ingredientEnergy({name:'crevettes décortiquées',quantity:'600',unit:'g'}),570);
 const energy=recipeEnergy(menu);assert.ok(energy.perPerson>0);assert.ok(energy.missing.includes('crevettes roses entières cuites'));
});

test('menu révisé : 8 mini-quiches, 12 huîtres, 1 kg de crevettes et cinq fromages pesés',()=>{
 const get=name=>menu.ingredients.find(i=>i.name===name);
 assert.equal(get('huîtres').quantity,'12');assert.equal(get('crevettes roses entières cuites').quantity,'1000');
 assert.equal(get('pain de mie brioché').quantity,'200');assert.equal(get('mélange de fruits de mer cuit et décortiqué').quantity,'100');
 const cheeses=menu.ingredients.filter(i=>i.group.startsWith('Plateau de cinq fromages'));
 assert.equal(cheeses.length,5);assert.ok(cheeses.every(i=>i.unit==='g'&&Number(i.quantity)===60));
 assert.equal(cheeses.reduce((sum,i)=>sum+Number(i.quantity),0),300);
 assert.ok(menu.steps.some(s=>s.title==='Cuire les mini-quiches sans pâte'&&s.text.includes('180 °C')));
 assert.ok(menu.steps.some(s=>s.title==='Présenter le plateau de cinq fromages'));
 const items=buildShoppingList(recipes,{selections:[{id,servings:8}],checked:[]});
 assert.equal(items.find(i=>/crevettes? roses?/.test(i.name)).total,2000);
 assert.equal(items.find(i=>/creme fraiche|crème fraîche/.test(i.name)).total,400);
 for(const cheese of cheeses){
  const key=cheese.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const found=items.find(i=>i.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(key));
  assert.ok(found,cheese.name);assert.equal(found.unit,'g');assert.equal(found.total,120);
 }
});
test('migration 17 vers 18 : mise à jour du menu officiel, données personnelles et autres recettes conservées',()=>{
 const baseline=legacy.find(r=>r.id===id);assert.equal(baseline.catalogRevision,17);
 const official=structuredClone(baseline);official.photo='photo-personnelle.jpg';
 const before={catalogRevision:17,recipes:structuredClone(recipes).map(r=>r.id===id?official:r),favorites:[id],progress:{[id]:{ingredients:[id+'-i4'],steps:[id+'-s0'],servings:8}},shopping:{selections:[{id,servings:8}],checked:['custom']},fridge:{checked:['lait']},timers:[],categories:['Famille']};
 const snapshot=structuredClone(before),result=updateCatalog(before,legacy,recipes);
 assert.equal(result.replaced,1);assert.equal(result.added,0);assert.equal(result.preserved,0);
 assert.equal(result.state.recipes.length,164);
 const revised=result.state.recipes.find(r=>r.id===id);assert.equal(revised.catalogRevision,19);assert.equal(revised.photo,'photo-personnelle.jpg');
 for(const r of snapshot.recipes)if(r.id!==id)assert.deepEqual(result.state.recipes.find(n=>n.id===r.id),r);
 for(const f of ['favorites','progress','shopping','fridge','timers','categories'])assert.deepEqual(result.state[f],snapshot[f]);
 assert.deepEqual(before,snapshot);assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,result.state);
 const own=structuredClone(before);own.recipes.find(r=>r.id===id).notes+=' Ma variante';
 const preserved=updateCatalog(own,legacy,recipes);assert.equal(preserved.preserved,1);
 assert.ok(preserved.state.recipes.find(r=>r.id===id).notes.endsWith('Ma variante'));
 const deleted=structuredClone(before);deleted.recipes=deleted.recipes.filter(r=>r.id!==id);
 assert.ok(!updateCatalog(deleted,legacy,recipes).state.recipes.some(r=>r.id===id));
});

test('le menu officiel de révision 18 passe dans Autre sans changer les quantités ni les choix enregistrés',()=>{
 const old=legacy.find(r=>r.id===id&&r.catalogRevision===18);assert.ok(old);
 const before={catalogRevision:18,recipes:[structuredClone(old)],favorites:[id],progress:{[id]:{ingredients:[id+'-i4'],steps:[id+'-s0'],servings:8}},shopping:{selections:[{id,servings:8}],checked:['custom']},fridge:{checked:['lait']},timers:[],categories:['Famille']};
 const snapshot=structuredClone(before),next=updateCatalog(before,legacy,recipes).state;
 const moved=next.recipes.find(r=>r.id===id);
 assert.equal(moved.category,'Autre');
 assert.deepEqual(moved.ingredients,old.ingredients);assert.deepEqual(moved.steps,old.steps);
 assert.equal(next.recipes.filter(r=>r.id===id||r.catalogOriginalId===id).length,1);
 for(const field of ['favorites','progress','shopping','fridge','timers','categories'])assert.deepEqual(next[field],snapshot[field]);
 assert.deepEqual(before,snapshot);
 const personal=structuredClone(before);personal.recipes[0].notes+=' Ma variante';
 const preserved=updateCatalog(personal,legacy,recipes).state;
 assert.ok(preserved.recipes.find(r=>r.id===id).notes.endsWith('Ma variante'));
});
