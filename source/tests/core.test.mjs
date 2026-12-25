import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { quantity, parseIngredient, ingredientLine, matches, move, validateRecipe, CATEGORIES, blankRecipe } from '../src/core.js';
import { makeZip, readZip, crc32 } from '../src/zip.js';
test('quantités calculées depuis la référence, décimales, fractions et plages',()=>{
  assert.equal(quantity('250',4,7),'437,5');assert.equal(quantity('1/2',4,8),'1');assert.equal(quantity('½',4,8),'1');assert.equal(quantity('1,6',8,4),'0,8');assert.equal(quantity('700–800',4,8),'1 400 à 1 600');assert.equal(quantity('selon le goût',4,7),'selon le goût');assert.equal(quantity('250',null,7),'250');
  const i=parseIngredient('250 g de crème');assert.equal(i.name,'crème');assert.equal(ingredientLine(i,4,7),'440 g crème');assert.equal(i.quantity,'250');
  assert.equal(parseIngredient('1 c. à café de curry').unit,'c. à café');
});
test('recherche accentuée, catégories et favoris',()=>{
  const r={id:'recette',title:'Crème brûlée',category:'Dessert',ingredients:[{name:'œufs'}]};assert.ok(matches(r,'creme'));assert.ok(!matches(r,'creme','Apéro'));assert.ok(!matches(r,'','',true,[]));assert.ok(matches(r,'','',true,['recette']));assert.ok(CATEGORIES.includes('Apéro'));assert.equal(blankRecipe().servings,4);
});
test('réorganisation et validation des identifiants importés',()=>{
  assert.deepEqual(move([1,2,3],0,1),[2,1,3]);assert.deepEqual(move([1,2,3],0,-1),[1,2,3]);
  assert.throws(()=>validateRecipe({id:'__proto__',title:'x',ingredients:[],steps:[],servings:4}));
});
test('ZIP UTF-8 : aller-retour des textes accentués et des octets',async()=>{
  const entries=new Map([['manifest.json','{"version":1}'],['recettes/été.xml','<plat>Crème & café</plat>'],['images/photo.jpg',new Uint8Array([255,216,1,2,3])]]);
  const blob=await makeZip(entries),restored=await readZip(blob);assert.equal(new TextDecoder().decode(restored.get('recettes/été.xml')),entries.get('recettes/été.xml'));assert.deepEqual(restored.get('images/photo.jpg'),entries.get('images/photo.jpg'));
  assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
});
test('ZIP corrompu ou chemin sortant refusé',async()=>{
  await assert.rejects(makeZip(new Map([['../hors-du-carnet','x']])));
  const blob=await makeZip(new Map([['note.txt','bonjour']])),bytes=new Uint8Array(await blob.arrayBuffer());bytes[38]^=1;await assert.rejects(readZip(new Blob([bytes])));
  await assert.rejects(readZip(new Blob(['pas un zip'])));
});
test('les notes Keep publiées sont culinaires et les références sont valides',async()=>{
  const seeds=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));assert.equal(seeds.length,163);seeds.forEach(validateRecipe);
  assert.ok(!JSON.stringify(seeds).includes('PETITE ATTENTION POUR MA FEMME'));assert.ok(!JSON.stringify(seeds).includes('Deux jours après son opération'));
  assert.ok(seeds.every(r=>Number.isFinite(r.servings)&&r.servings>0));assert.ok(seeds.filter(r=>(r.introducedIn??1)<5).every(r=>r.servings===4));assert.ok(seeds.every(r=>CATEGORIES.includes(r.category)));
  assert.equal(new Set(seeds.map(r=>r.photo)).size,seeds.length);
  for(const r of seeds){assert.ok(r.photo);assert.ok(r.steps.length>=([11,15].includes(r.introducedIn)?2:4));assert.ok(r.prep&&([11,15].includes(r.introducedIn)||r.cook||r.rest));if(r.photo){assert.ok(r.photo.startsWith('dish-'));assert.ok((await fs.stat(new URL('../public/'+r.photo,import.meta.url))).size>1000);}else assert.fail('Couverture absente');}
});


