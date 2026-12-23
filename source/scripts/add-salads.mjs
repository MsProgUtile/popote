import fs from 'node:fs/promises';
import {validateRecipe} from '../src/core.js';
const additions=[];
function add(slug,title,ingredients,steps,notes){
 const id='famille-'+slug;
 additions.push(validateRecipe({id,title,category:'Plat principal',servings:4,prep:'25 min',cook:'12 min',rest:'1 h',difficulty:'Facile',equipment:'Casseroles\nPassoire\nGrand saladier\nCouteau\nRéfrigérateur',notes,source:'Popote — salade familiale ; proportions et préparation détaillées',photo:'dish-'+slug+'.jpg',photoCredit:'Illustration photographique générée pour Popote',ingredients:ingredients.map(([quantity,unit,name,detail=''],n)=>({id:id+'-i'+n,quantity:String(quantity),unit,name,detail,group:''})),steps:steps.map(([title,text,minutes=''],n)=>({id:id+'-s'+n,title,text,minutes:String(minutes),group:'',photos:[]})),originalText:'',importWarning:'',catalogRevision:9,introducedIn:9,updatedAt:'2026-12-23T12:00:00.000Z'}));
}
add('salade-riz-thon','Salade de riz, thon, tomates, œufs et herbes fraîches',[[320,'g','riz','poids cru'],[320,'g','thon au naturel','poids égoutté'],[400,'g','tomates'],[250,'g','concombre'],[4,'','œufs'],[80,'g','oignon rouge'],[15,'g','persil frais'],[10,'g','ciboulette'],[6,'cl','huile d’olive'],[3,'cl','vinaigre de vin'],[1,'c. à café','moutarde de Dijon'],['','','sel'],['','','poivre']],[
 ['Cuire le riz et les œufs','Cuire le riz selon le paquet, en le gardant ferme. Dans une autre casserole, cuire les œufs 10 minutes à partir du frémissement pour obtenir des œufs durs.',10],
 ['Refroidir rapidement','Égoutter le riz et l’étaler dans un plat peu profond pour le refroidir rapidement. Refroidir les œufs à l’eau froide, les écaler et les couper en quartiers. Placer rapidement les préparations refroidies au réfrigérateur, sans laisser le riz plusieurs heures à température ambiante.'],
 ['Préparer la salade','Égoutter le thon. Couper tomates et concombre en dés, émincer finement l’oignon et ciseler les herbes. Mélanger au riz froid.'],
 ['Assaisonner et réserver','Émulsionner moutarde, vinaigre et huile ; saler et poivrer. Mélanger avec la salade puis disposer les œufs dessus. Couvrir et réfrigérer une heure. Garder au froid jusqu’au service.',60]
 ],'Quatre portions généreuses en plat complet. Riz pesé cru et thon pesé égoutté. Les herbes fraîches restent parmi les ingrédients à cocher dans Mon frigo.');
add('salade-tagliatelles-crevettes','Salade de tagliatelles, crevettes et pamplemousse, sauce cocktail',[[350,'g','tagliatelles','poids sec'],[500,'g','crevettes cuites décortiquées'],[2,'','pamplemousses roses'],[100,'g','mesclun'],[10,'g','aneth frais'],[150,'g','mayonnaise'],[100,'g','fromage blanc'],[60,'g','ketchup'],[2,'c. à café','sauce Worcestershire'],['','','poivre']],[
 ['Cuire les tagliatelles','Cuire les tagliatelles al dente selon le paquet. Les égoutter, les rafraîchir brièvement à l’eau froide pour une salade puis les égoutter très soigneusement. Les étaler pour les refroidir rapidement.'],
 ['Préparer le pamplemousse','Peler les pamplemousses à vif et prélever les quartiers sans les membranes, au-dessus d’un bol pour recueillir le jus. Garder 2 cuillères à soupe de ce jus pour la sauce. Égoutter les quartiers.'],
 ['Faire la sauce cocktail','Mélanger mayonnaise, fromage blanc, ketchup, Worcestershire et les 2 cuillères à soupe de jus réservées. Poivrer et goûter avant de saler ; les sauces et les crevettes sont déjà salées.'],
 ['Assembler et réserver','Mélanger délicatement pâtes froides, crevettes déjà cuites et aneth ciselé avec la sauce. Incorporer les quartiers de pamplemousse en dernier pour ne pas les casser. Réfrigérer une heure et servir sur le mesclun lavé et essoré.',60]
 ],'Reconstitution de la salade décrite par la famille : tagliatelles, crevettes, pamplemousse et sauce cocktail relevée de Worcestershire. Le jus de la sauce est prélevé sur les deux fruits déjà comptés. Quatre portions généreuses.');
const existing=JSON.parse(await fs.readFile('public/seeds.json','utf8')),ids=new Set(additions.map(r=>r.id));
await fs.writeFile('public/seeds.json',JSON.stringify([...existing.filter(r=>!ids.has(r.id)),...additions],null,2)+'\n');
console.log('Deux salades ajoutées.');
