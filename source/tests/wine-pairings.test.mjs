import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {winePairingText,winePairingSection,suggestedWinePairing} from '../src/wine.js';
import {validateRecipe} from '../src/core.js';
import {sameRecipeContent,updateCatalog} from '../src/catalog.js';
import {recipeChecklistHtml} from '../src/checklist-export.js';
import {recipeSharePayload} from '../src/sharing.js';
import {recipesXML} from '../src/archive.js';
import {buildShoppingList} from '../src/shopping.js';
import {shoppingCategory} from '../src/shopping-categories.js';
import {ingredientEnergy} from '../src/nutrition.js';
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
const legacy=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const additions=recipes.filter(r=>r.introducedIn===20);
test('170 recettes ont un accord local non vide, adapté à plusieurs familles de plats',()=>{
 assert.equal(recipes.length,170);assert.equal(additions.length,2);
 for(const r of recipes){const text=winePairingText(r);assert.ok(text.length>40,r.title);assert.ok(text.length<2000,r.title);}
 assert.ok(new Set(recipes.map(winePairingText)).size>=20);
 assert.match(winePairingText(recipes.find(r=>r.id==='famille-gigot-sept-heures')),/Rhône/);
 assert.match(winePairingText(recipes.find(r=>r.id==='famille-pulled-pork')),/Juliénas/);
 assert.match(winePairingText(recipes.find(r=>r.id==='famille-mousse-chocolat')),/Banyuls|Maury/);
 assert.match(winePairingText(recipes.find(r=>r.id==='famille-raclette-halal')),/sans alcool/);
 assert.match(winePairingText({title:'Ma recette',category:'Sauce',ingredients:[]}),/plat|poisson|viande/);
});
test('les accords personnalisés sont prioritaires, échappés dans le HTML et conservés dans les exports',()=>{
 const r={...recipes[0],winePairing:'Mon vin <léger> & fruité'};
 assert.equal(winePairingText(r),r.winePairing);
 assert.ok(winePairingSection(r).includes('Mon vin &lt;léger&gt; &amp; fruité'));
 assert.ok(recipeChecklistHtml(r).includes('Mon vin &lt;léger&gt; &amp; fruité'));
 assert.ok(recipeSharePayload(r).text.includes('ACCORD METS ET VIN\n'+r.winePairing));
 assert.ok(recipesXML([r]).includes('<winePairing>Mon vin &lt;léger&gt; &amp; fruité</winePairing>'));
 assert.ok(recipesXML([recipes[0]]).includes('<winePairing>'));
 assert.equal(winePairingText({...r,winePairing:' '}),suggestedWinePairing(r));
 assert.throws(()=>validateRecipe({...r,winePairing:{}}));
 assert.throws(()=>validateRecipe({...r,winePairing:'x'.repeat(2001)}));
 assert.equal(sameRecipeContent(r,recipes[0]),false);
});
test('l’affichage des accords ne modifie ni les recettes ni les courses et n’ajoute pas de bouteilles à acheter',()=>{
 const snapshot=structuredClone(recipes),selection={selections:[{id:recipes[0].id,servings:4}],checked:[]};
 const before=buildShoppingList(recipes,selection);
 recipes.forEach(winePairingText);recipes.forEach(winePairingSection);
 assert.deepEqual(recipes,snapshot);assert.deepEqual(buildShoppingList(recipes,selection),before);
});
test('les deux nouveaux plats sont illustrés pour 4 avec leur accompagnement et des rayons connus',async()=>{
 for(const r of additions){
  validateRecipe(r);assert.equal(r.servings,4);assert.ok(r.steps.length>=6);
  assert.equal(r.ingredients.find(i=>/pommes de terre/.test(i.name)).quantity,'1200');
  for(const i of r.ingredients)assert.notEqual(shoppingCategory(i.name),'Autres',i.name);
  const bytes=await fs.readFile(new URL('../public/'+r.photo,import.meta.url));
  assert.equal(bytes.subarray(0,2).toString('hex'),'ffd8');assert.ok(bytes.length>1000&&bytes.length<150000);
 }
 assert.equal(ingredientEnergy({name:'gigot d’agneau avec os',quantity:'1800',unit:'g'}),null);
 assert.ok(additions[0].steps.some(s=>s.minutes==='420'));
 assert.ok(additions[1].steps.some(s=>s.minutes==='480'));
});
test('migration 19 vers 21 : six ajouts seulement, accords personnels, favoris et listes conservés',()=>{
 const old=structuredClone(recipes.filter(r=>(r.introducedIn??1)<20)),id=old[0].id;
 old[0].notes+=' Ma variante';old[0].winePairing='Mon Chinon';
 const before={catalogRevision:19,recipes:old,favorites:[id],progress:{[id]:{ingredients:['kept'],steps:[],servings:7}},shopping:{selections:[{id,servings:7}],checked:['kept']},fridge:{checked:['lait']},timers:[],categories:['Famille']};
 const snapshot=structuredClone(before),result=updateCatalog(before,legacy,recipes);
 assert.equal(result.added,6);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
 assert.deepEqual(result.state.recipes.slice(0,164),snapshot.recipes);
 for(const f of ['favorites','shopping','fridge','timers','categories'])assert.deepEqual(result.state[f],snapshot[f]);
 assert.deepEqual(result.state.progress[id],snapshot.progress[id]);assert.deepEqual(before,snapshot);
 assert.deepEqual(updateCatalog(result.state,legacy,recipes).state,result.state);
});
test('les accompagnements se recalculent avec le plat sans seconde sélection',()=>{
 const selections=additions.map(r=>({id:r.id,servings:8}));
 const items=buildShoppingList(recipes,{selections,checked:[]});
 assert.equal(items.filter(i=>/pomme de terre/.test(i.name)).reduce((sum,i)=>sum+i.total,0),4800);
 assert.ok(items.some(i=>/agneau/.test(i.name)&&i.total===3600));
 assert.ok(items.some(i=>/porc/.test(i.name)&&i.total===3000));
});
