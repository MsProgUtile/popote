import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {validateRecipe} from '../src/core.js';
import {updateCatalog} from '../src/catalog.js';
import {shoppingCategory} from '../src/shopping-categories.js';
import {buildShoppingList} from '../src/shopping.js';
import {recipeEnergy,ingredientEnergy} from '../src/nutrition.js';
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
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
 assert.equal(items.filter(i=>/pain/.test(i.name)).length,1);
 assert.equal(items.find(i=>/pain/.test(i.name)).total,800);
 assert.equal(items.find(i=>/hu[iî]tre/.test(i.name)).total,48);
});
test('les carapaces des crevettes entières ne sont pas assimilées à de la chair pour les calories',()=>{
 assert.equal(ingredientEnergy({name:'crevettes roses entières cuites',quantity:'600',unit:'g'}),null);
 assert.equal(ingredientEnergy({name:'crevettes décortiquées',quantity:'600',unit:'g'}),570);
 const energy=recipeEnergy(menu);assert.ok(energy.perPerson>0);assert.ok(energy.missing.includes('crevettes roses entières cuites'));
});
