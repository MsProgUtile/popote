import fs from 'node:fs/promises';
import {validateRecipe} from '../src/core.js';
const additions=[];
function add(slug,title,ingredients,steps,notes){
 const id='famille-'+slug;
 const recipe=validateRecipe({id,title,category:'Plat principal',servings:4,prep:'25 min',cook:'12 min',rest:'1 h',difficulty:'Facile',equipment:'Casseroles\nPassoire\nGrand saladier\nCouteau\nRéfrigérateur',notes,source:'Popote — salade familiale ; proportions et préparation détaillées',photo:'dish-'+slug+'.jpg',photoCredit:'Illustration photographique générée pour Popote',ingredients:ingredients.map(([quantity,unit,name,detail=''],n)=>({id:id+'-i'+n,quantity:String(quantity),unit,name,detail,group:''})),steps:steps.map(([title,text,minutes=''],n)=>({id:id+'-s'+n,title,text,minutes:String(minutes),group:'',photos:[]})),originalText:'',importWarning:'',catalogRevision:9,introducedIn:9,updatedAt:'2026-12-23T12:00:00.000Z'});additions.push(recipe);return recipe;
}
add('salade-riz-thon','Salade de riz, thon, tomates, œufs et herbes fraîches',[[320,'g','riz','poids cru'],[320,'g','thon au naturel','poids égoutté'],[400,'g','tomates'],[250,'g','concombre'],[4,'','œufs'],[80,'g','oignon rouge'],[15,'g','persil frais'],[10,'g','ciboulette'],[6,'cl','huile d’olive'],[3,'cl','vinaigre de vin'],[1,'c. à café','moutarde de Dijon'],['','','sel'],['','','poivre']],[
 ['Cuire le riz et les œufs','Cuire le riz selon le paquet, en le gardant ferme. Dans une autre casserole, cuire les œufs 10 minutes à partir du frémissement pour obtenir des œufs durs.',10],
 ['Refroidir rapidement','Égoutter le riz et l’étaler dans un plat peu profond pour le refroidir rapidement. Refroidir les œufs à l’eau froide, les écaler et les couper en quartiers. Placer rapidement les préparations refroidies au réfrigérateur, sans laisser le riz plusieurs heures à température ambiante.'],
 ['Préparer la salade','Égoutter le thon. Couper tomates et concombre en dés, émincer finement l’oignon et ciseler les herbes. Mélanger au riz froid.'],
 ['Assaisonner et réserver','Émulsionner moutarde, vinaigre et huile ; saler et poivrer. Mélanger avec la salade puis disposer les œufs dessus. Couvrir et réfrigérer une heure. Garder au froid jusqu’au service.',60]
 ],'Quatre portions généreuses en plat complet. Riz pesé cru et thon pesé égoutté. Les herbes fraîches restent parmi les ingrédients à cocher dans Mon frigo.');
const corrected=add('salade-tagliatelles-crevettes','Salade de tagliatelles, crevettes, avocats et pamplemousse, sauce cocktail',[[350,'g','tagliatelles','poids sec'],[500,'g','crevettes cuites décortiquées'],[2,'','pamplemousses roses'],[2,'','avocats','bien mûrs'],[10,'g','aneth frais'],[150,'g','mayonnaise'],[60,'g','ketchup'],[2,'c. à café','sauce Worcestershire','sauce anglaise'],[4,'gouttes','sauce Tabasco','à ajuster selon le goût'],[0.5,'c. à café','paprika'],['','','poivre']],[
 ['Cuire les tagliatelles','Cuire les tagliatelles al dente selon le paquet. Les égoutter, les rafraîchir brièvement à l’eau froide pour une salade puis les égoutter très soigneusement. Les étaler pour les refroidir rapidement.'],
 ['Préparer les fruits','Peler les pamplemousses à vif et prélever les quartiers sans les membranes. Bien les égoutter. Couper les deux avocats bien mûrs en morceaux au dernier moment, juste avant l’assemblage.'],
 ['Faire la sauce cocktail','Mélanger la mayonnaise, le ketchup et la sauce anglaise Worcestershire. Ajouter le Tabasco et le paprika, puis goûter et ajuster le piquant. Poivrer si souhaité. En option, incorporer 1 cl de cognac.'],
 ['Assembler et réserver','Mélanger délicatement les tagliatelles froides et les crevettes déjà cuites avec la sauce cocktail et l’aneth ciselé. Ajouter les morceaux des deux avocats et les quartiers de pamplemousse sans les écraser. Couvrir, réfrigérer une heure et servir frais en entrée.',60]
 ],'Entrée familiale corrigée selon les indications de la famille. Deux avocats bien mûrs pour la référence de 4 personnes. Sauce cocktail : mayonnaise, ketchup, sauce anglaise Worcestershire, Tabasco et paprika. Option : 1 cl de cognac, à ajouter seulement si souhaité ; il n’est pas inclus dans les courses par défaut. Les quantités précédentes de pâtes et de crevettes sont conservées : quatre entrées très généreuses, ou davantage de petites portions.');
Object.assign(corrected,{category:'Entrée',catalogRevision:10,photo:'dish-salade-tagliatelles-crevettes-avocat.jpg',updatedAt:'2026-12-23T12:45:00.000Z'});
// Keep IDs for ingredients already present so cooking progress and shopping
// exclusions cannot turn into a different product after the correction.
const stableIds={'tagliatelles':0,'crevettes cuites décortiquées':1,'pamplemousses roses':2,'aneth frais':4,'mayonnaise':5,'ketchup':7,'sauce Worcestershire':8,'poivre':9,'avocats':10,'sauce Tabasco':11,'paprika':12};
for(const ingredient of corrected.ingredients)ingredient.id=corrected.id+'-i'+stableIds[ingredient.name];
const existing=JSON.parse(await fs.readFile('public/seeds.json','utf8')),ids=new Set(additions.map(r=>r.id));
await fs.writeFile('public/seeds.json',JSON.stringify([...existing.filter(r=>!ids.has(r.id)),...additions],null,2)+'\n');
console.log('Deux salades ajoutées.');
