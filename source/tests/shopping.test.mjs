import test from 'node:test';
import assert from 'node:assert/strict';
import { buildShoppingList,cleanShopping,reconcileShopping,shoppingText,shoppingPage } from '../src/shopping.js';
import fs from 'node:fs/promises';
const ingredient=(name,quantity,unit='',detail='',id=name)=>({id,name,quantity:String(quantity),unit,detail});
const recipe=(id,ingredients,servings=4)=>({id,title:'Recette '+id,servings,ingredients});
const selection=(...ids)=>({selections:ids.map(id=>({id,servings:4})),checked:[]});

test('regroupe les poids et volumes compatibles, avec portions par recette',()=>{
  const recipes=[recipe('a',[ingredient('pommes de terre',500,'g'),ingredient('lait',25,'cl')]),recipe('b',[ingredient('Pommes de terre',1,'kg'),ingredient('Lait',0.5,'l')])];
  const shopping=selection('a','b');shopping.selections[1].servings=2;
  const before=structuredClone({recipes,shopping}),items=buildShoppingList(recipes,shopping);
  assert.equal(items.length,2);
  const potatoes=items.find(i=>i.family==='mass'),milk=items.find(i=>i.family==='volume');
  assert.equal(potatoes.quantity,'1');assert.equal(potatoes.unit,'kg');assert.equal(potatoes.sources.length,2);
  assert.equal(milk.quantity,'50');assert.equal(milk.unit,'cl');
  assert.deepEqual({recipes,shopping},before);
});

test('reconnaît pluriels, accents, ligatures et apostrophes françaises',()=>{
  const recipes=[recipe('a',[ingredient('œufs',2),ingredient('gousses d’ail',2),ingredient('Crème fraîche',10,'cl')]),recipe('b',[ingredient('oeuf',1),ingredient("gousse d'ail",1),ingredient('creme fraiche',10,'cl')])];
  const items=buildShoppingList(recipes,selection('a','b'));
  assert.equal(items.length,3);assert.ok(items.some(i=>i.name==='œuf'&&i.quantity==='3'));assert.ok(items.some(i=>i.name==='gousse d’ail'&&i.quantity==='3'));
});

test('conserve les variétés et sépare pièces, poids, volumes et cuillères',()=>{
  const recipes=[recipe('a',[ingredient('crème liquide',20,'cl'),ingredient('crème épaisse',20,'cl'),ingredient('carottes',2),ingredient('carottes',200,'g'),ingredient('crème liquide',200,'g'),ingredient('cumin',1,'c. à café'),ingredient('cumin',1,'c. à soupe')])];
  assert.equal(buildShoppingList(recipes,selection('a')).length,7);
});

test('les quantités textuelles restent lisibles et les détails sont conservés',()=>{
  const recipes=[recipe('a',[ingredient('sel','','','selon le goût'),ingredient('huile','1 à 2','c. à soupe','facultatif')]),recipe('b',[ingredient('sel','','','goûter avant de saler'),ingredient('huile','un filet','','pour servir')])];
  const items=buildShoppingList(recipes,selection('a','b'));
  assert.equal(items.length,3);assert.equal(items.find(i=>i.name==='sel').sources.length,2);
  assert.ok(items.some(i=>i.quantity==='1 à 2'));assert.ok(items.some(i=>i.quantity==='un filet'));
  const text=shoppingText(recipes,selection('a','b'));assert.ok(text.includes('facultatif'));assert.ok(text.includes('quantité à adapter'));
});

test('préserve les achats inchangés et décoche les totaux modifiés',()=>{
  const recipes=[recipe('a',[ingredient('sucre',100,'g'),ingredient('œufs',2)]),recipe('b',[ingredient('sucre',50,'g')])];
  let shopping=selection('a');shopping.checked=buildShoppingList(recipes,shopping).map(i=>i.key);
  shopping.selections.push({id:'b',servings:4});shopping=reconcileShopping(shopping,recipes);
  assert.equal(shopping.checked.length,1);assert.equal(buildShoppingList(recipes,shopping).find(i=>shopping.checked.includes(i.key)).name,'œuf');
  assert.deepEqual(reconcileShopping(structuredClone(shopping),recipes),shopping);
  assert.equal(reconcileShopping(shopping,[]).checked.length,0);
});

test('gère les fractions, petites masses et références de portions absentes',()=>{
  const recipes=[recipe('a',[ingredient('safran','0,05','g'),ingredient('œufs','1 1/2'),ingredient('citron','¼')]),recipe('b',[ingredient('safran','0.05','g'),ingredient('œufs','½')],null)];
  const shopping=selection('a','b');shopping.selections[1].servings=8;
  const items=buildShoppingList(recipes,shopping);
  assert.equal(items.find(i=>i.name==='safran').quantity,'0,1');assert.equal(items.find(i=>i.name==='œuf').quantity,'2');assert.equal(items.find(i=>i.name==='citron').quantity,'1');
});

test('ignore les sélections disparues et dupliquées et valide les portions',()=>{
  const recipes=[recipe('a',[]),recipe('b',[])];
  const shopping=cleanShopping({selections:[{id:'a',servings:0},{id:'a',servings:99},{id:'b',servings:2},{id:'absent',servings:1}],checked:[1,'x']},recipes);
  assert.deepEqual(shopping,{selections:[{id:'a',servings:4},{id:'b',servings:2}],checked:['x']});
  assert.deepEqual(cleanShopping(null,recipes),{selections:[],checked:[]});
});

test('le catalogue réel additionne ail et pommes de terre pour deux plats',async()=>{
  const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
  const shopping=selection('famille-cocotte-mer','famille-saumon-poireaux'),items=buildShoppingList(recipes,shopping);
  assert.equal(items.find(i=>i.name==='pomme de terre').quantity,'2');assert.equal(items.find(i=>i.name==='pomme de terre').unit,'kg');
  assert.equal(items.find(i=>i.name==='saumon').quantity,'1,2');
  const state=selection('famille-soupe-coco-crevettes','famille-lasagnes-poulet');
  assert.equal(buildShoppingList(recipes,state).find(i=>/gousse d/.test(i.name)).quantity,'4');
});

test('le texte et le rendu échappent les noms importés et reprennent les cases cochées',()=>{
  const recipes=[recipe('a',[ingredient('<img onerror=alert(1)>',1)])];recipes[0].title='<script>bad</script>';
  const shopping=selection('a');shopping.checked=buildShoppingList(recipes,shopping).map(i=>i.key);
  assert.ok(shoppingText(recipes,shopping).includes('[x]'));
  const html=shoppingPage(recipes,shopping,()=>'',true);
  assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<img onerror='));assert.ok(html.includes('data-shop-check'));
});
