import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { fridgeKey, fridgeMatchesSearch, isFridgeCondiment, cleanFridge, fridgeCatalog, matchFridgeRecipe, rankFridgeRecipes, addFridgeMissing, fridgePage, fridgeResults } from '../src/fridge.js';
import { buildShoppingList, cleanShopping, shoppingText, reconcileShopping } from '../src/shopping.js';
import { exportArchive } from '../src/archive.js';
import { readZip } from '../src/zip.js';
const ing=(name,id=name,quantity='1',unit='')=>({id,name,quantity,unit,detail:'',group:''});
const recipe=(id,ingredients)=>({id,title:id,servings:4,ingredients,steps:[]});
const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));

test('le filtre du frigo limite le classement et le compteur à la catégorie choisie sans modifier les cases',()=>{
  const pantry={checked:['lait'],includeCondiments:false},snapshot=structuredClone(pantry);
  const rows=[{...recipe('entree',[ing('lait')]),category:'Entrée'},{...recipe('dessert-incomplet',[ing('lait'),ing('farine')]),category:'Dessert'},{...recipe('dessert-pret',[ing('lait')]),category:'Dessert'}];
  assert.deepEqual(rankFridgeRecipes(rows,pantry,'Dessert').map(m=>m.recipe.id),['dessert-pret','dessert-incomplet']);
  const html=fridgeResults(rows,pantry,r=>`<article>${r.id}</article>`,'Dessert');
  assert.ok(html.includes('1 avec tous les ingrédients'));assert.ok(!html.includes('<article>entree</article>'));
  assert.equal(rankFridgeRecipes(recipes,pantry).length,recipes.length);
  assert.deepEqual(pantry,snapshot);assert.ok(fridgeResults(rows,pantry,()=>'', 'Soupe').includes('Aucune recette dans cette catégorie.'));
});

test('le filtre propose toutes les catégories et les catégories personnelles en conservant tout l’inventaire',()=>{
  const own={...recipe('perso',[ing('ingrédient personnel')]),category:'Brunch <maison>'},all=[...recipes,own];
  const page=fridgePage(all,{checked:['lait']},()=>'',r=>`<article>${r.id}</article>`,'',true,own.category);
  assert.ok(page.includes('Type de recette'));assert.ok(page.includes('<option value="">Toutes les recettes</option>'));
  for(const category of ['Entrée','Plat principal','Dessert','Soupe','Sauce'])assert.ok(page.includes(`value="${category}"`));
  assert.ok(page.includes('value="Brunch &lt;maison&gt;" selected'));assert.ok(page.includes('ingrédient personnel'));
  assert.ok(page.includes('<article>perso</article>'));assert.ok(!page.includes('<article>popote-016-0</article>'));
  assert.deepEqual(rankFridgeRecipes(all,{},own.category).map(m=>m.recipe.id),['perso']);
});

test('regroupe les pluriels et formes équivalentes sans confondre les aliments distincts',()=>{
  for(const [a,b] of [['œufs','oeuf'],['Gousses d’ail','ail'],['Petite carotte','carottes'],['gros oignon rouge','petit oignon rouge'],['filets de poulet','blancs de poulet'],['beurre doux mou','beurre'],['pommes de terre à chair ferme','pommes de terre à purée'],['bouquet de coriandre','coriandre'],['très grosses tomates à farcir','tomates']])assert.equal(fridgeKey(a),fridgeKey(b));
  for(const [a,b] of [['oignon rouge','oignon'],['crevettes crues','crevettes cuites'],['lait de coco','lait'],['beurre de cacahuète','beurre'],['jaune d’œuf','œuf'],['tomates cerises','tomates'],['poulet fumé','filet de poulet'],['crème fraîche épaisse','crème liquide entière']])assert.notEqual(fridgeKey(a),fridgeKey(b));
  const r=recipe('salade',[ing('oignon'),ing('oignons'),ing('sel'),ing('eau')]);
  const list=fridgeCatalog([r]);assert.equal(list.length,2);assert.equal(new Set(list.map(i=>i.key)).size,2);
});
test('ignore uniquement les assaisonnements usuels, garde sauces, ail et herbes fraîches',()=>{
  for(const name of ['sel','Gros sel et poivre','Poivre et sel','Sel et poivre blanc','petite pincée de muscade','huile d’olive','vinaigre de cidre','cumin moulu','feuilles de laurier','herbes de Provence'])assert.ok(isFridgeCondiment(name),name);
  for(const name of ['lait de coco','beurre','crème fraîche','bouillon de légumes','ail','persil','branches de thym','basilic frais','moutarde','sauce soja','huile de sésame','pâte de curry rouge','sucre vanillé'])assert.ok(!isFridgeCondiment(name),name);
  const r=recipe('soupe',[ing('lait de coco'),ing('sel'),ing('eau chaude')]);
  assert.equal(matchFridgeRecipe(r,{checked:['lait de coco']}).ratio,1);
  assert.equal(matchFridgeRecipe(r,{checked:['lait de coco'],includeCondiments:true}).ratio,.5);
});
test('compare par ingrédient unique et trie au pourcentage réel, puis aux achats manquants',()=>{
  const a=recipe('A',[ing('œuf','a'),ing('oeufs','b'),ing('lait'),ing('farine')]),b=recipe('B',[ing('œufs'),ing('lait')]),c=recipe('C',[ing('œuf'),ing('farine')]);
  const pantry={checked:['œufs']},rank=rankFridgeRecipes([a,c,b],pantry);
  assert.equal(matchFridgeRecipe(a,pantry).total,3);assert.equal(matchFridgeRecipe(a,pantry).present.length,1);
  assert.deepEqual(rank.map(m=>m.recipe.id),['B','C','A']);
  const complete=rankFridgeRecipes([a,b],{checked:['œufs','lait']});assert.equal(complete[0].recipe.id,'B');assert.equal(complete[0].ratio,1);
  assert.equal(matchFridgeRecipe(recipe('vide',[ing('sel'),ing('eau')]),{}).ratio,0);
});
test('le catalogue inclut toutes les recettes personnelles, sans eau ni doublons',()=>{
  const own=recipe('perso',[ing('mon fromage spécial')]),list=fridgeCatalog([...recipes,own]);
  assert.ok(list.some(i=>i.name==='mon fromage spécial'));
  assert.equal(list.filter(i=>i.key==='oeuf').length,1);assert.equal(list.filter(i=>i.key==='ail').length,1);
  assert.ok(!list.some(i=>/^eau\b/.test(i.key)));
  const quiche=recipes.find(r=>r.id==='famille-quiche-lorraine');
  const f={checked:['pâte brisée','œufs','crème fraîche entière','lait']};
  const match=matchFridgeRecipe(quiche,f);assert.equal(match.total,5);assert.equal(match.present.length,4);
  assert.deepEqual(match.missing.map(i=>i.key),['lardon fume']);
});
test('ajoute seulement les manquants, avec quantités et portions, sans modifier la préparation',()=>{
  const r=recipe('plat',[ing('œufs','egg','4'),ing('gousse d’ail','garlic','2'),ing('ail','garlic2','1'),ing('sel','salt'),ing('eau','water','50','cl')]);
  const current={selections:[],checked:[]},snapshot=structuredClone(r);
  const next=addFridgeMissing(current,[r],'plat',{checked:['oeuf']},2),items=buildShoppingList([r],next);
  assert.equal(next.selections[0].servings,2);assert.deepEqual(new Set(items.flatMap(i=>i.sources.map(s=>s.quantity))),new Set(['2','1']));
  assert.ok(items.every(i=>/ail/.test(i.name)));assert.deepEqual(current,{selections:[],checked:[]});assert.deepEqual(r,snapshot);
  assert.deepEqual(addFridgeMissing(next,[r],'plat',{checked:['oeuf']},2),next);
  assert.equal(addFridgeMissing(current,[r],'plat',{checked:['oeuf','ail']}).selections.length,0);
  assert.ok(shoppingText([r],next).includes('ingrédients manquants seulement'));
});
test('conserve les autres courses, les cases inchangées et les exclusions après sauvegarde',()=>{
  const a=recipe('a',[ing('œuf','egg','2'),ing('lait','milk','25','cl')]),b=recipe('b',[ing('riz','rice','300','g')]),rs=[a,b];
  let shopping=reconcileShopping({selections:[{id:'b',servings:4}],checked:[]},rs);
  shopping.checked=[buildShoppingList(rs,shopping)[0].key];
  shopping=addFridgeMissing(shopping,rs,'a',{checked:['oeuf']},4);
  const roundtrip=cleanShopping(JSON.parse(JSON.stringify(shopping)),rs);assert.deepEqual(roundtrip,shopping);
  const items=buildShoppingList(rs,shopping);assert.equal(items.length,2);assert.ok(items.some(i=>i.name==='lait'));assert.ok(!items.some(i=>i.name==='œuf'));
  assert.equal(shopping.checked.length,1);
  const merged=addFridgeMissing(shopping,rs,'a',{checked:['lait']});
  assert.equal(merged.selections.length,2);assert.equal(buildShoppingList(rs,merged).length,3);
  const full={selections:[{id:'a',servings:4}],checked:[]};assert.deepEqual(addFridgeMissing(full,rs,'a',{checked:['oeuf']}),full);
});
test('nettoie les entrées importées et conserve les cases masquées avec les condiments',()=>{
  const p={checked:['Œufs','oeuf','sel',null,7,'',{}],includeCondiments:'false',extra:'non'};
  assert.deepEqual(cleanFridge(p),{checked:['oeuf','sel'],includeCondiments:false});
  assert.equal(cleanFridge({checked:['sel'],includeCondiments:true}).checked[0],'sel');
  assert.deepEqual(cleanFridge(undefined),{checked:[],includeCondiments:false});
});
test('la sauvegarde complète inclut le frigo et les exclusions, le partage simple reste sans préférences',async()=>{
  const r=recipe('r',[ing('œufs')]),f=cleanFridge({checked:['œuf'],includeCondiments:true});
  const zip=await exportArchive([r],new Map(),{fridge:f,shopping:{selections:[],checked:[]}}),files=await readZip(zip);
  assert.deepEqual(JSON.parse(new TextDecoder().decode(files.get('personal.json'))).fridge,f);
  const simple=await readZip(await exportArchive([r],new Map()));assert.ok(!simple.has('personal.json'));
});
test('le rendu protège les noms importés et explique le tri et les quantités',()=>{
  const r=recipe('<script>',[ing('<img src=x onerror=alert(1)>')]);
  const html=fridgePage([r],{},()=>'',()=>'<article>Recette</article>','" autofocus');
  assert.ok(!html.includes('<img src=x'));assert.ok(html.includes('&lt;img'));
  assert.ok(html.includes('pourcentage'));assert.ok(html.includes('quantités'));assert.ok(html.includes('Vérifier aussi les condiments'));
});

test('la recherche distingue œufs et bœuf, accepte accents, préfixes et noms équivalents',()=>{
  assert.ok(fridgeMatchesSearch('Œufs oeuf','oeufs'));
  assert.ok(!fridgeMatchesSearch('bœuf à mijoter boeuf a mijoter','oeufs'));
  assert.ok(fridgeMatchesSearch('Ail ail','gousses d’ail'));
  assert.ok(fridgeMatchesSearch('Crème fraîche creme fraiche','creme frai'));
  assert.ok(fridgeMatchesSearch('Oignons oignon','oignons'));
  assert.ok(fridgeMatchesSearch('豆腐','豆'));
  assert.ok(fridgeMatchesSearch('Beurre beurre',''));
});


