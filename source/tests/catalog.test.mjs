import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { updateCatalog, CATALOG_REVISION } from '../src/catalog.js';
const baselines=JSON.parse(await fs.readFile(new URL('../public/catalog-legacy.json',import.meta.url)));
const legacy=baselines.filter(r=>(r.introducedIn??1)<3);
const newestCatalog=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url))).filter(r=>(r.introducedIn??1)<11).map(r=>/^famille-raclette-/.test(r.id)?baselines.find(old=>old.id===r.id)??r:r);
const expandedCatalog=newestCatalog.filter(r=>r.introducedIn!==9);
const currentCatalog=expandedCatalog.filter(r=>r.introducedIn!==8);
const latestCatalog=currentCatalog.filter(r=>r.introducedIn!==7);
const fullCatalog=latestCatalog.filter(r=>r.introducedIn!==6);
const allRecipes=fullCatalog.filter(r=>r.introducedIn!==5);
const revised=allRecipes.filter(r=>!r.introducedIn);
const state=()=>({schema:1,recipes:structuredClone(legacy),favorites:[legacy[0].id],categories:['Famille'],progress:{[legacy[0].id]:{ingredients:[],steps:[],servings:8}},timers:[]});
test('les 19 anciennes recettes passent à 4 personnes, favoris conservés',()=>{
  const before=state(),result=updateCatalog(before,legacy,revised);
  assert.equal(result.replaced,19);assert.equal(result.state.recipes.length,19);assert.ok(result.state.recipes.every(r=>r.servings===4));assert.deepEqual(result.state.favorites,before.favorites);assert.equal(result.state.progress[legacy[0].id].servings,null);assert.equal(before.recipes[0].servings,8);
});
test('une recette personnalisée est conservée à côté de la nouvelle version',()=>{
  const before=state();before.recipes[0].notes+=' Ma variante personnelle';const result=updateCatalog(before,legacy,revised);assert.equal(result.preserved,1);assert.equal(result.state.recipes.length,20);assert.ok(result.state.recipes.find(r=>r.id===legacy[0].id).notes.includes('Ma variante'));assert.ok(result.state.recipes.some(r=>r.catalogOriginalId===legacy[0].id&&r.servings===4));
  assert.equal(updateCatalog(result.state,legacy,revised).state.recipes.length,20);
});
test('les suppressions et les créations personnelles survivent à la mise à jour',()=>{
  const before=state();before.recipes.shift();before.recipes.push({...structuredClone(legacy[0]),id:'perso',title:'Ma recette'});const result=updateCatalog(before,legacy,revised);assert.equal(result.state.recipes.length,19);assert.ok(!result.state.recipes.some(r=>r.id===legacy[0].id));assert.ok(result.state.recipes.some(r=>r.id==='perso'));assert.equal(result.replaced,18);
});
test('chaque illustration est distincte et toutes les recettes ont une base de 4',()=>{
  assert.equal(new Set(revised.map(r=>r.photo)).size,19);assert.ok(revised.every(r=>r.servings===4));assert.equal(revised[13].ingredients.find(i=>i.name==='riz rond à dessert').quantity,'95');assert.ok(revised[2].title.includes('diplomate'));
});

test('un carnet de révision 2 reçoit les neuf ajouts sans changer ses variantes ni ses suppressions',()=>{
  const before=state();before.catalogRevision=2;before.recipes=structuredClone(revised);
  before.recipes[0].notes+=' Ma variante';before.recipes.splice(1,1);
  const snapshot=structuredClone(before);
  const result=updateCatalog(before,legacy,allRecipes);
  assert.equal(result.added,9);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
  assert.equal(result.state.recipes.length,27);
  assert.deepEqual(result.state.recipes.slice(0,18),snapshot.recipes);
  assert.deepEqual(result.state.favorites,snapshot.favorites);
  assert.deepEqual(result.state.progress[legacy[0].id],snapshot.progress[legacy[0].id]);
  assert.deepEqual(before,snapshot);
  assert.equal(updateCatalog(result.state,legacy,allRecipes).added,0);
  const removed=structuredClone(result.state);removed.recipes=removed.recipes.filter(r=>r.id!=='famille-cocotte-mer');
  assert.ok(!updateCatalog(removed,legacy,allRecipes).state.recipes.some(r=>r.id==='famille-cocotte-mer'));
});

test('une révision 1 reçoit à la fois les anciennes corrections et les neuf ajouts',()=>{
  const result=updateCatalog(state(),legacy,allRecipes);
  assert.equal(result.added,9);assert.equal(result.replaced,19);assert.equal(result.state.recipes.length,28);
  const imported=state();imported.catalogRevision=2;
  imported.recipes.push(structuredClone(allRecipes.find(r=>r.id==='famille-cocotte-mer')));
  assert.equal(updateCatalog(imported,legacy,allRecipes).added,8);
});

test('la révision 4 complète les photos et ajoute le bourguignon sans écraser les données personnelles',()=>{
  const before=state();before.catalogRevision=3;
  before.recipes=structuredClone(allRecipes.filter(r=>r.introducedIn!==4));
  for(const r of before.recipes)if(r.introducedIn===3){r.photo='';r.photoCredit='';}
  before.recipes=before.recipes.filter(r=>r.id!=='famille-cocotte-mer');
  const custom=before.recipes.find(r=>r.id==='famille-dahl-coco');custom.photo='ma-photo.jpg';custom.notes+=' Ma variante';
  before.shopping={selections:[{id:custom.id,servings:6}],checked:[]};
  const snapshot=structuredClone(before),result=updateCatalog(before,legacy,allRecipes);
  assert.equal(result.added,1);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
  assert.equal(result.state.recipes.length,27);assert.ok(result.state.recipes.every(r=>r.photo));
  assert.ok(!result.state.recipes.some(r=>r.id==='famille-cocotte-mer'));
  assert.deepEqual(result.state.recipes.find(r=>r.id===custom.id),custom);
  assert.deepEqual(result.state.shopping,before.shopping);for(const [id,p] of Object.entries(before.progress))assert.deepEqual(result.state.progress[id],p);assert.deepEqual(result.state.favorites,before.favorites);
  assert.deepEqual(before,snapshot);
  assert.deepEqual(updateCatalog(result.state,legacy,allRecipes).state,result.state);
});

test('les 28 fiches ont chacune une photo distincte et le bourguignon est prévu pour 4 portions généreuses',()=>{
  assert.equal(new Set(allRecipes.map(r=>r.photo)).size,28);assert.ok(allRecipes.every(r=>r.photo));
  const r=allRecipes.find(r=>r.id==='famille-boeuf-bourguignon');assert.equal(r.servings,4);assert.equal(r.ingredients.find(i=>i.name==='bœuf à mijoter').quantity,'1200');
});

test('la révision 5 ajoute neuf fiches une fois et préserve tout le carnet existant',()=>{
  const before=state();before.catalogRevision=4;before.recipes=structuredClone(allRecipes);
  before.recipes=before.recipes.filter(r=>r.id!=='famille-boeuf-bourguignon');
  before.recipes[0].notes+=' Version personnelle';
  before.recipes.find(r=>r.id==='famille-cocotte-mer').photo='';
  before.shopping={selections:[{id:before.recipes[0].id,servings:3}],checked:['case-personnelle']};
  const snapshot=structuredClone(before),result=updateCatalog(before,legacy,fullCatalog);
  assert.equal(result.added,9);assert.equal(result.replaced,0);assert.equal(result.preserved,0);assert.equal(result.state.recipes.length,36);
  assert.deepEqual(result.state.recipes.slice(0,27),snapshot.recipes);
  assert.deepEqual(result.state.favorites,snapshot.favorites);assert.deepEqual(result.state.shopping,snapshot.shopping);
  for(const [id,p] of Object.entries(snapshot.progress))assert.deepEqual(result.state.progress[id],p);
  assert.deepEqual(updateCatalog(result.state,legacy,fullCatalog).state,result.state);
  assert.deepEqual(before,snapshot);
});

test('les neuf recettes retenues sont illustrées et conservent leurs références de portions',()=>{
  const additions=fullCatalog.filter(r=>r.introducedIn===5);
  assert.equal(additions.length,9);assert.equal(fullCatalog.length,37);
  assert.equal(new Set(fullCatalog.map(r=>r.photo)).size,37);
  assert.equal(additions.find(r=>r.id==='famille-tarte-fromages-sans-pate').servings,8);
  assert.equal(additions.find(r=>r.id==='famille-thieboudiene-poisson').servings,6);
  assert.equal(additions.find(r=>r.id==='famille-tartines-burrata-peche').servings,2);
  const cesar=additions.find(r=>r.id==='famille-salade-cesar');assert.ok(!cesar.ingredients.some(i=>/poulet|bacon/.test(i.name)));
  assert.equal(additions.filter(r=>r.source.includes('adaptation détaillée')).length,3);
});

test('la révision 6 ajoute six fiches sans modifier les variantes, photos, suppressions ou courses',()=>{
  const before=state();before.catalogRevision=5;before.recipes=structuredClone(fullCatalog);
  before.recipes=before.recipes.filter(r=>r.id!=='famille-bowl-saumon-avocat');
  before.recipes[0].notes+=' Ma variante';before.recipes[0].photo='photo-personnelle.jpg';
  before.recipes.find(r=>r.id==='famille-cocotte-mer').photo='';
  before.shopping={selections:[{id:before.recipes[0].id,servings:3}],checked:['achat-coché']};
  const snapshot=structuredClone(before),result=updateCatalog(before,legacy,latestCatalog);
  assert.equal(result.added,6);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
  assert.equal(result.state.recipes.length,42);
  assert.deepEqual(result.state.recipes.slice(0,36),snapshot.recipes);
  for(const field of ['favorites','shopping','progress']){
    if(field!=='progress')assert.deepEqual(result.state[field],snapshot[field]);
    else for(const [id,p] of Object.entries(snapshot.progress))assert.deepEqual(result.state.progress[id],p);
  }
  assert.equal(result.state.catalogRevision,CATALOG_REVISION);assert.deepEqual(before,snapshot);
  assert.deepEqual(updateCatalog(result.state,legacy,latestCatalog).state,result.state);
  const direct=state();direct.catalogRevision=4;direct.recipes=structuredClone(allRecipes);
  assert.equal(updateCatalog(direct,legacy,latestCatalog).added,15);
});

test('les quantités validées sont conservées et les variantes de raclette restent distinctes',()=>{
  const additions=latestCatalog.filter(r=>r.introducedIn===6);
  assert.equal(additions.length,6);assert.equal(latestCatalog.length,43);
  assert.equal(new Set(latestCatalog.map(r=>r.photo)).size,43);
  const esau=additions.find(r=>r.id==='famille-veloute-esau-lard');
  const quantity=(r,name)=>r.ingredients.find(i=>i.name===name)?.quantity;
  assert.equal(esau.servings,8);assert.equal(quantity(esau,'lentilles vertes du Berry'),'300');
  assert.equal(quantity(esau,'crème fraîche épaisse'),'50');assert.equal(quantity(esau,'lard fumé'),'6');
  assert.ok(!esau.ingredients.some(i=>/riz|carotte|poireau/.test(i.name)));
  const bruschetta=additions.find(r=>r.id==='famille-bruschettas-charcuterie');
  assert.equal(bruschetta.servings,4);assert.equal(quantity(bruschetta,'pain de campagne'),'400');
  assert.equal(quantity(bruschetta,'jambon cru'),'400');assert.equal(quantity(bruschetta,'huile d’olive'),'16');
  assert.equal(quantity(bruschetta,'basilic frais'),'30');assert.equal(quantity(bruschetta,'gousses d’ail'),'5');
  const halal=additions.find(r=>r.id==='famille-raclette-halal'),classic=additions.find(r=>r.id==='famille-raclette-traditionnelle');
  assert.ok(!halal.ingredients.some(i=>/porc|dinde|bœuf|coppa|rosette|jambon cru/.test(i.name)));
  assert.equal(quantity(halal,'fromage à raclette'),'1200');assert.equal(quantity(classic,'fromage à raclette'),'1200');
  assert.equal(halal.ingredients.filter(i=>/jambon de poulet|saucisson de poulet|poulet fumé/.test(i.name)).reduce((n,i)=>n+Number(i.quantity),0),720);
  assert.equal(classic.ingredients.filter(i=>/jambon blanc|jambon cru|rosette|coppa/.test(i.name)).reduce((n,i)=>n+Number(i.quantity),0),720);
  assert.equal(quantity(halal,'jambon de poulet'),'300');assert.equal(quantity(classic,'jambon cru'),'240');
});

test('la révision 7 ajoute sept fiches une fois et préserve le carnet existant',()=>{
  const before=state();before.catalogRevision=6;before.recipes=structuredClone(latestCatalog);
  before.recipes=before.recipes.filter(r=>r.id!=='famille-raclette-halal');
  before.recipes[0].notes+=' Version personnelle';before.recipes[0].photo='ma-photo.jpg';
  before.recipes.find(r=>r.id==='famille-cocotte-mer').photo='';
  before.shopping={selections:[{id:before.recipes[0].id,servings:3}],checked:['achat-personnel']};
  const snapshot=structuredClone(before),result=updateCatalog(before,legacy,currentCatalog);
  assert.equal(result.added,7);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
  assert.equal(result.state.recipes.length,49);assert.equal(result.state.catalogRevision,CATALOG_REVISION);
  assert.deepEqual(result.state.recipes.slice(0,42),snapshot.recipes);
  assert.deepEqual(result.state.favorites,snapshot.favorites);assert.deepEqual(result.state.shopping,snapshot.shopping);
  for(const [id,p] of Object.entries(snapshot.progress))assert.deepEqual(result.state.progress[id],p);
  assert.deepEqual(before,snapshot);assert.deepEqual(updateCatalog(result.state,legacy,currentCatalog).state,result.state);
  const direct=state();direct.catalogRevision=5;direct.recipes=structuredClone(fullCatalog);
  assert.equal(updateCatalog(direct,legacy,currentCatalog).added,13);
});

test('les sept nouvelles fiches respectent les corrections des tartiflettes, crêpes, quiche et parmentier',()=>{
  const additions=currentCatalog.filter(r=>r.introducedIn===7);
  assert.equal(additions.length,7);assert.equal(currentCatalog.length,50);
  assert.equal(new Set(currentCatalog.map(r=>r.photo)).size,50);
  assert.ok(additions.every(r=>r.servings===4));
  const find=slug=>additions.find(r=>r.id==='famille-'+slug);
  const quantity=(r,name)=>r.ingredients.find(i=>i.name===name)?.quantity;
  for(const slug of ['tartiflette-traditionnelle','tartiflette-halal']){
    const r=find(slug);assert.equal(quantity(r,'fromage à raclette'),'400');
    assert.ok(r.steps.some(s=>s.title==='Monter les deux couches'&&s.text.includes('Recouvrir cette première couche')));
  }
  assert.equal(quantity(find('tartiflette-traditionnelle'),'reblochon'),'750');
  const crepes=find('crepes-maison');assert.equal(quantity(crepes,'beurre'),'100');assert.equal(crepes.rest,'1 h');
  assert.ok(crepes.steps.findIndex(s=>s.title==='Ajouter le beurre à la fin')>crepes.steps.findIndex(s=>s.title==='Ajouter les œufs et le lait'));
  const quiche=find('quiche-lorraine');assert.ok(quiche.notes.includes('250 g de lardons de dinde certifiés halal'));
  assert.ok(!quiche.ingredients.some(i=>/dinde|fromage/.test(i.name)));
  const parmentier=find('parmentier-canard');assert.equal(quantity(parmentier,'oignons'),String(parmentier.servings));
  assert.ok(!parmentier.ingredients.some(i=>/échalote/.test(i.name)));
  const halal=find('tomates-farcies-halal');assert.equal(quantity(halal,'veau haché'),'400');
  assert.equal(quantity(halal,'haut de cuisse de poulet'),'200');
  assert.ok(!halal.ingredients.some(i=>/porc|dinde|bœuf/.test(i.name)));
});

test('la révision 8 ajoute les 27 recettes une seule fois sans perdre les choix personnels',()=>{
 const before=state();before.catalogRevision=7;before.recipes=structuredClone(currentCatalog);
 before.recipes[0].notes+=' Version personnelle';before.recipes.splice(1,1);
 before.fridge={checked:['oignon','oeuf'],includeCondiments:false};
 before.shopping={selections:[{id:before.recipes[0].id,servings:3}],checked:['achat-coché']};
 const snapshot=structuredClone(before),result=updateCatalog(before,legacy,expandedCatalog);
 assert.equal(result.added,27);assert.equal(result.replaced,0);assert.equal(result.preserved,0);
 assert.equal(result.state.recipes.length,76);assert.deepEqual(result.state.recipes.slice(0,49),snapshot.recipes);
 for(const field of ['fridge','shopping','favorites'])assert.deepEqual(result.state[field],snapshot[field]);
 for(const [id,p] of Object.entries(snapshot.progress))assert.deepEqual(result.state.progress[id],p);
 assert.deepEqual(before,snapshot);assert.deepEqual(updateCatalog(result.state,legacy,expandedCatalog).state,result.state);
 const deleted=structuredClone(result.state);deleted.recipes=deleted.recipes.filter(r=>r.id!=='famille-chili-sin-carne');
 assert.ok(!updateCatalog(deleted,legacy,expandedCatalog).state.recipes.some(r=>r.id==='famille-chili-sin-carne'));
});

test('la révision 9 complète les couvertures et ajoute deux salades sans modifier les variantes',()=>{
 const catalog=structuredClone(newestCatalog);
 for(const r of catalog)if(r.introducedIn===8){r.photo='dish-'+r.id.slice(8)+'.jpg';r.photoCredit='Illustration générée';}
 const before=state();before.catalogRevision=8;before.recipes=structuredClone(expandedCatalog);
 for(const r of before.recipes)if(r.introducedIn===8)r.photo='';
 const personal=before.recipes.find(r=>r.id==='famille-cake-citron');personal.photo='photo-personnelle.jpg';personal.notes+=' Ma variante';
 before.shopping={selections:[{id:personal.id,servings:3}],checked:['achat-coché']};
 const snapshot=structuredClone(before),result=updateCatalog(before,legacy,catalog);
 assert.equal(result.added,2);assert.equal(result.replaced,0);assert.equal(result.preserved,0);assert.equal(result.state.recipes.length,79);
 assert.equal(result.state.recipes.find(r=>r.id===personal.id).photo,'photo-personnelle.jpg');
 assert.equal(result.state.recipes.find(r=>r.id===personal.id).notes,personal.notes);
 assert.equal(result.state.recipes.filter(r=>r.introducedIn===8&&!r.photo).length,0);
 assert.deepEqual(result.state.shopping,snapshot.shopping);assert.deepEqual(before,snapshot);
 assert.deepEqual(updateCatalog(result.state,legacy,catalog).state,result.state);
 const earlier=state();earlier.catalogRevision=7;earlier.recipes=structuredClone(currentCatalog);
 assert.equal(updateCatalog(earlier,legacy,catalog).added,29);
});

test('la révision 10 corrige la salade existante et conserve les progrès des ingrédients inchangés',()=>{
 const id='famille-salade-tagliatelles-crevettes',old=baselines.find(r=>r.id===id);
 assert.ok(old);const before=state();before.catalogRevision=9;
 before.recipes=structuredClone(newestCatalog).map(r=>r.id===id?structuredClone(old):r);
 before.progress[id]={ingredients:[id+'-i0',id+'-i3',id+'-i6'],steps:[id+'-s0'],servings:2};
 before.shopping={selections:[{id,servings:2,excluded:[id+'-i0',id+'-i3',id+'-i6']}],checked:[]};
 const snapshot=structuredClone(before),result=updateCatalog(before,baselines,newestCatalog);
 assert.equal(result.replaced,1);assert.equal(result.added,0);assert.equal(result.preserved,0);assert.equal(result.state.recipes.length,79);
 const recipe=result.state.recipes.find(r=>r.id===id);assert.equal(recipe.category,'Entrée');
 assert.ok(!recipe.ingredients.some(i=>/mesclun|fromage blanc|cognac/.test(i.name)));
 assert.equal(recipe.ingredients.find(i=>i.name==='avocats').quantity,'2');
 assert.equal(recipe.ingredients.find(i=>i.name==='avocats').id,id+'-i10');
 assert.ok(recipe.ingredients.some(i=>i.name==='sauce Tabasco'));assert.ok(recipe.ingredients.some(i=>i.name==='paprika'));
 assert.ok(recipe.notes.includes('1 cl de cognac'));assert.ok(recipe.steps.some(s=>s.text.includes('Tabasco')&&s.text.includes('paprika')));
 assert.deepEqual(result.state.progress[id].ingredients,[id+'-i0']);assert.deepEqual(result.state.progress[id].steps,[id+'-s0']);
 assert.deepEqual(result.state.shopping,snapshot.shopping);assert.deepEqual(before,snapshot);
 assert.deepEqual(updateCatalog(result.state,baselines,newestCatalog).state,result.state);
 const own=structuredClone(before);own.recipes.find(r=>r.id===id).notes+=' Ma variante';own.recipes.find(r=>r.id===id).photo='photo-personnelle.jpg';
 const preserved=updateCatalog(own,baselines,newestCatalog);assert.equal(preserved.preserved,1);
 assert.equal(preserved.state.recipes.find(r=>r.id===id).photo,'photo-personnelle.jpg');
 assert.ok(preserved.state.recipes.some(r=>r.catalogOriginalId===id&&r.category==='Entrée'&&r.catalogRevision===10));
 const deleted=structuredClone(before);deleted.recipes=deleted.recipes.filter(r=>r.id!==id);
 assert.ok(!updateCatalog(deleted,baselines,newestCatalog).state.recipes.some(r=>r.id===id));
});

