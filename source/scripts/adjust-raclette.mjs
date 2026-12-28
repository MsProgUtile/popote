import fs from 'node:fs/promises';
const seeds=JSON.parse(await fs.readFile('public/seeds.json','utf8'));
const legacy=JSON.parse(await fs.readFile('public/catalog-legacy.json','utf8'));
const ids=['famille-raclette-halal','famille-raclette-traditionnelle'];
for(const id of ids){
 const recipe=seeds.find(r=>r.id===id);
 if(!recipe)throw Error('Missing recipe '+id);
 if(recipe.catalogRevision===16)continue;
 if(recipe.catalogRevision!==6)throw Error('Unexpected recipe revision '+id);
 if(legacy.some(r=>r.id===id))throw Error('Unexpected baseline '+id);
 legacy.push(structuredClone(recipe));
 for(const ingredient of recipe.ingredients){
  if(ingredient.name==='fromage à raclette')ingredient.quantity=String(Number(ingredient.quantity)*1.1);
  else if(/^(jambon de poulet|saucisson de poulet|poulet fumé|jambon blanc|jambon cru|rosette|coppa)$/.test(ingredient.name))ingredient.quantity=String(Number(ingredient.quantity)*.9);
 }
 recipe.notes=recipe.notes.replace('300 g de fromage','330 g de fromage').replace('180 g de charcuterie','162 g de charcuterie');
 recipe.catalogRevision=16;recipe.updatedAt='2026-12-28T12:00:00.000Z';
}
await fs.writeFile('public/seeds.json',JSON.stringify(seeds,null,2)+'\n');
await fs.writeFile('public/catalog-legacy.json',JSON.stringify(legacy,null,2)+'\n');
console.log('Raclettes : fromage 1320 g, charcuterie 648 g, pour 4 personnes.');
