import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { exportFilename, shoppingFilename } from '../src/export-filenames.js';
import { shoppingChecklistFile, recipeChecklistFile } from '../src/checklist-export.js';
import { recipeTextFile } from '../src/sharing.js';

const now = new Date(2026,11,29,18,45);
const recipe = {id:'menu',title:'Menu festif de fruits de mer',category:'Autre',servings:4,ingredients:[{id:'i',name:'huîtres',quantity:'12',unit:''}],steps:[{id:'s',title:'Servir',text:'Dresser le plateau.'}]};
const shopping = {selections:[{id:recipe.id,servings:4}],checked:[]};

test('les exports reprennent le titre et la date/heure locale courte pour HTML, ZIP et TXT',()=>{
  for(const extension of ['html','zip','txt']){
    assert.equal(exportFilename('courses',[recipe],extension,now),`courses-menu-festif-fruits-mer-291226-1845.${extension}`);
  }
  assert.equal(exportFilename('recette',[{title:'Mousse aux œufs & chocolat'}],'html',now),'recette-mousse-oeufs-chocolat-291226-1845.html');
  const midnight = new Date(2027,0,1,0,5);
  assert.equal(exportFilename('courses',[recipe],'html',midnight),'courses-menu-festif-fruits-mer-010127-0005.html');
});

test('plusieurs recettes gardent le premier titre et un compteur sans allonger le nom',()=>{
  const recipes = [recipe,{id:'b',title:'Crème brûlée'},{id:'c',title:'Salade'}];
  const selected={selections:[{id:'b',servings:4},{id:'missing',servings:4},{id:'b',servings:4},{id:'menu',servings:4},{id:'c',servings:4}],checked:[]};
  const name=shoppingFilename(recipes,selected,'html',now);
  assert.equal(name,'courses-creme-brulee-et-2-autres-291226-1845.html');
  assert.match(exportFilename('recettes',recipes.slice(0,2),'zip',now),/-et-1-autre-291226-1845\.zip$/);
  const long=exportFilename('courses',[{title:'Très longue recette '.repeat(100)},...recipes],'html',now);
  assert.ok(long.length<=64,long);
  assert.doesNotMatch(long,/--/);
});

test('titres importés, listes vides et sauvegardes donnent des noms sûrs et lisibles',()=>{
  const name=exportFilename('courses',[{title:'../../Œufs : <script> 😀 / ? * \\'}],'html',now);
  assert.match(name,/^[a-z0-9-]+\.html$/);
  assert.equal(exportFilename('sauvegarde-popote',[],'zip',now),'sauvegarde-popote-291226-1845.zip');
  assert.equal(shoppingFilename([],{},'html',now),'courses-291226-1845.html');
  assert.equal(exportFilename('recette',[{title:'😀'}],'txt',now),'recette-recette-291226-1845.txt');
  assert.throws(()=>exportFilename('courses',[],'../html',now));
});

test('le fichier HTML externe et ses copies cochées portent exactement le même nom descriptif',async()=>{
  const file=shoppingChecklistFile([recipe],shopping,now),html=await file.text();
  assert.equal(file.name,'courses-menu-festif-fruits-mer-291226-1845.html');
  assert.match(html,new RegExp('data-filename="'+file.name.replaceAll('.','\\.')+'"'));
  const handlers={},elements={
    'file-actions':{},'check-status':{},
    'save-copy':{addEventListener:(_,callback)=>{handlers.save=callback;}},
    'share-copy':{addEventListener:()=>{}}
  };
  let saved;
  const document={
    body:{dataset:{filename:file.name},append:()=>{}},
    querySelectorAll:()=>[],getElementById:id=>elements[id],
    documentElement:{cloneNode:()=>({querySelectorAll:()=>[],outerHTML:'<html>Copie cochée</html>'})},
    createElement:()=>({click(){},remove(){}})
  };
  vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document,navigator:{},File,URL:{createObjectURL:blob=>{saved=blob;return 'blob:test';},revokeObjectURL:()=>{}},setTimeout:callback=>callback()});
  handlers.save();assert.equal(saved.name,file.name);
});

test('la recette HTML et le texte partagé conservent le titre, les quantités et les cases',async()=>{
  const htmlFile=recipeChecklistFile(recipe,8,{ingredients:['i'],steps:['s']},now);
  assert.equal(htmlFile.name,'recette-menu-festif-fruits-mer-291226-1845.html');
  const html=await htmlFile.text();
  assert.ok(html.includes('data-filename="'+htmlFile.name+'"'));
  assert.match(html,/24 huîtres/);assert.equal((html.match(/type="checkbox" checked/g)||[]).length,2);
  const text=recipeTextFile(recipe,8,now);
  assert.equal(text.name,'recette-menu-festif-fruits-mer-291226-1845.txt');
  assert.match(await text.text(),/24 huîtres/);
});
