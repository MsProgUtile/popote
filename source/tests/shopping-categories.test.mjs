import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildShoppingList,reconcileShopping,shoppingText,shoppingPage} from '../src/shopping.js';
import {isCookingWater,shoppingCategory,SHOPPING_CATEGORIES} from '../src/shopping-categories.js';
const ingredient=(name,quantity,unit='')=>({id:name,name,quantity:String(quantity),unit,detail:''});
const recipe=(id,ingredients)=>({id,title:'Recette '+id,servings:4,ingredients});
const selection=(...ids)=>({selections:ids.map(id=>({id,servings:4})),checked:[]});

test('arrondit les pièces à acheter une seule fois après addition',()=>{
  const recipes=[recipe('a',[ingredient('carottes',1.65),ingredient('courgette',0.1)]),recipe('b',[ingredient('carottes',0.2),ingredient('courgette',1.1)])];
  const items=buildShoppingList(recipes,selection('a','b'));
  assert.equal(items.find(i=>i.name==='carotte').quantity,'2');
  assert.equal(items.find(i=>i.name==='courgette').quantity,'2');
  assert.equal(buildShoppingList(recipes,selection('a')).find(i=>i.name==='carotte').quantity,'2');
  assert.ok(items.every(i=>Number.isInteger(Number(i.quantity))));
});

test('sépare les pièces des poids et garde les petites masses précises',()=>{
  const recipes=[recipe('a',[ingredient('carottes',1.65),ingredient('carottes',250,'g'),ingredient('safran',0.05,'g')])];
  const items=buildShoppingList(recipes,selection('a'));
  assert.equal(items.filter(i=>i.name==='carotte').length,2);
  assert.ok(items.some(i=>i.name==='carotte'&&i.quantity==='2'&&!i.unit));
  assert.ok(items.some(i=>i.name==='carotte'&&i.quantity==='250'&&i.unit==='g'));
  assert.equal(items.find(i=>i.name==='safran').quantity,'0,05');
});

test('retire l’eau, y compris chaude ou tiède, sans retirer le bouillon et les eaux aromatiques',()=>{
  for(const name of ['eau','Eau chaude','eau tiède','eau froide (pour couvrir)','eau pour diluer','eau du robinet'])assert.ok(isCookingWater(name),name);
  for(const name of ['eau de fleur d’oranger','eau de rose','eau-de-vie','lait de coco','bouillon de légumes'])assert.ok(!isCookingWater(name),name);
  const recipes=[recipe('a',['eau','eau chaude','eau tiède'].map(name=>ingredient(name,50,'cl')).concat([ingredient('bouillon de légumes',25,'cl'),ingredient('eau de fleur d’oranger',1,'c. à soupe')]))];
  const before=structuredClone(recipes),items=buildShoppingList(recipes,selection('a'));
  assert.equal(items.length,2);assert.ok(items.every(i=>!isCookingWater(i.name)));assert.deepEqual(recipes,before);
  const text=shoppingText(recipes,selection('a'));assert.ok(!text.includes('[ ] 50 cl eau'));assert.ok(text.includes('bouillon de légume'));
});

test('reconnaît les rayons en conservant les produits préparés dans leur rayon',()=>{
  const cases=[['cheddar',4],['tahini',6],['Tabasco',6],['noix de cajou grillées',6],['cerneaux de noix',6],['romarin frais',2],['petits pois',2],['feuilles de brick',7],['bœuf à mijoter',0],['lardons',0],['saumon',1],['crevettes',1],['pommes de terre',2],['carottes',2],['persil',2],['pommes',3],['citron vert',3],['œufs',4],['crème fraîche',4],['lentilles corail',5],['riz basmati',5],['bouillon de volaille',6],['lait de coco',6],['sauce soja',6],['sucre',7],['chocolat au lait',7],['chocolat noir ou au lait',7],['sirop de fraise',7],['pâte sablée pur beurre',7],['pains au chocolat',8],['vin rouge',9],['mon ingrédient inconnu',10]];
  for(const [name,index] of cases)assert.equal(shoppingCategory(name),SHOPPING_CATEGORIES[index],name);
});

test('affiche et copie la liste par rayons dans le même ordre',()=>{
  const recipes=[recipe('a',[ingredient('pommes',2),ingredient('riz',200,'g'),ingredient('carottes',2),ingredient('poulet',500,'g')])];
  const shopping=selection('a'),items=buildShoppingList(recipes,shopping);
  assert.deepEqual(items.map(i=>i.category),[SHOPPING_CATEGORIES[0],SHOPPING_CATEGORIES[2],SHOPPING_CATEGORIES[3],SHOPPING_CATEGORIES[5]]);
  shopping.checked=[items[1].key,'ancienne-case-eau'];
  assert.deepEqual(reconcileShopping(shopping,recipes).checked,[items[1].key]);
  const html=shoppingPage(recipes,shopping,()=>''),text=shoppingText(recipes,shopping);
  assert.ok(html.includes('class="shopping-category"'));assert.ok(html.indexOf('Viandes et charcuterie')<html.indexOf('Légumes et herbes'));
  assert.ok(text.indexOf('VIANDES ET CHARCUTERIE')<text.indexOf('LÉGUMES ET HERBES'));assert.ok(text.includes('[x] 2 carotte'));
});

test('tous les ingrédients actuels trouvent un rayon et l’eau ne figure pas aux achats',async()=>{
  const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
  const items=buildShoppingList(recipes,selection(...recipes.map(r=>r.id)));
  assert.ok(items.every(i=>!isCookingWater(i.name)));assert.deepEqual(items.filter(i=>i.category==='Autres').map(i=>i.name),[]);
});

