import fs from 'node:fs/promises';
import {increaseGaletteCreams} from './galette-cream-quantities.mjs';
import {validateRecipe} from '../src/core.js';
const seedPath=new URL('../public/seeds.json',import.meta.url),legacyPath=new URL('../public/catalog-legacy.json',import.meta.url);
const recipes=JSON.parse(await fs.readFile(seedPath,'utf8'));
const legacy=JSON.parse(await fs.readFile(legacyPath,'utf8'));
let changed=0;
const revised=recipes.map(recipe=>{
 const next=increaseGaletteCreams(recipe);
 if(next===recipe)return recipe;
 if(!legacy.some(old=>old.id===recipe.id&&old.catalogRevision===recipe.catalogRevision))legacy.push(recipe);
 changed++;return validateRecipe(next);
});
if(changed){
 if(changed!==3)throw Error('Révision partielle inattendue');
 await fs.writeFile(legacyPath,JSON.stringify(legacy,null,2)+'\n');
 await fs.writeFile(seedPath,JSON.stringify(revised,null,2)+'\n');
}
console.log(changed+' galettes révisées : +15 % traditionnelle, +10 % aux fruits ; 170 recettes conservées.');
