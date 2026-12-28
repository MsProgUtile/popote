import fs from 'node:fs/promises';
const seedsFile=new URL('../public/seeds.json',import.meta.url),legacyFile=new URL('../public/catalog-legacy.json',import.meta.url);
const recipes=JSON.parse(await fs.readFile(seedsFile,'utf8')),legacy=JSON.parse(await fs.readFile(legacyFile,'utf8'));
const recipe=recipes.find(r=>r.id==='menu-festif-fruits-de-mer');
if(!recipe)throw Error('Menu public absent');
if(recipe.catalogRevision!==19){
 if(recipe.catalogRevision!==18||recipe.category!=='Plat principal')throw Error('Menu inattendu');
 legacy.push(structuredClone(recipe));
 recipe.category='Autre';recipe.catalogRevision=19;recipe.updatedAt='2026-12-28T20:30:00.000Z';
 await fs.writeFile(seedsFile,JSON.stringify(recipes,null,2)+'\n');
 await fs.writeFile(legacyFile,JSON.stringify(legacy,null,2)+'\n');
}
console.log('Menu festif déplacé dans Autre, contenu et identifiants conservés.');
