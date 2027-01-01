import {fold,numberOf,esc} from './core.js';
// Indicative generic values, kcal per 100 g of edible ingredient.
// These are rounded working estimates, not brand-specific Ciqual measurements.
// Piece weights and liquid densities are explicit assumptions; raw starches are dry.
const foods=[
 [/pains?.*chocolat/,430,90],
 [/citronnelle|combava|badiane|cannelle/,0,0,1],
 [/cube.*bouillon/,200,10],
 [/bouillon|fond de|fumet/,7,5,1],
 [/bisque|soupe.*poisson/,50,null,1],
 [/os a moelle/,750,15],[/moelle/,750],
 [/beurre de cacahu|pate d.arachide/,600,15,1],
 [/pate de curry/,180,null,1],
 [/graisse de canard|huile/,900,null,.92],
 [/beurre/,750,null,.96],
 [/mayonnaise|rouille/,700,null,.95],
 [/chocolat.*lait/,550],[/chocolat/,570],[/grue de cacao|cacao/,400],
 [/sucre|cassonade/,400,null,.85],[/miel|sirop/,310,null,1.4],
 [/amande|cacahuete|pignon|sesame/,600,1,.65],
 [/mascarpone/,420],[/parmesan/,420],[/emmental|comte|gruyere/,390],
 [/raclette|reblochon|tartiflette|maroilles/,350],[/roquefort|gorgonzola|\bbleu\b/,350],
 [/camembert/,290],[/chevre/,300],[/burrata|feta|halloumi/,270],[/ricotta/,175],
 [/kiri|fromage frais/,240],[/yaourt grec/,120],[/yaourt/,65],
 [/creme/,300,null,1],[/lait de coco/,190,null,1],[/lait.*demi/,46,null,1.03],[/lait/,64,null,1.03],
 [/blanc.*oeuf/,46,33],[/jaune.*oeuf/,320,17],[/oeuf/,145,50],
 [/pains?.*chocolat/,430,90],[/biscuit.*cuillere/,385],[/biscuit/,430],
 [/pate.*(?:sablee|brisee|feuilletee)/,410],
 [/tortilla/,310,30],[/feuille.*riz/,350,9],
 [/ravioles/,260],[/cro[uû]ton|chapelure/,400],
 [/pain/,265,35],[/farine|fecule/,360,null,.6],
 [/riz|pate|lasagne|vermicelle|tagliatelle|nouille|semoule/,355],
 [/haricot mungo/,30],[/pois chiche.*cuit|haricot.*cuit/,130],[/edamame/,125],
 [/lentille.*cuit/,115],[/lentille/,340],
 [/chataigne/,180],[/pomme.*terre|patate douce/,80,180],[/manioc/,160],
 [/tomate.*sechee/,250],[/concentre.*tomate/,90,null,1.05],[/tomate/,20,150],
 [/avocat/,160,150],[/pasteque/,30],[/mangue/,65,300],
 [/pamplemousse/,40,250],[/peche/,45,130],[/fraise/,35],
 [/pomme/,52,150],[/poire/,57,160],[/banane/,89,120],[/jus.*citron/,25,null,1],[/citron/,30,45],
 [/olive/,150,4],[/mais|mini-epis/,90],
 [/carotte/,40,100],[/oignon/,40,100],[/echalote/,70,30],[/ail/,130,5],
 [/aubergine/,25,250],[/courgette/,20,200],[/poivron/,30,150],
 [/concombre/,15,300],[/poireau/,30,150],[/navet/,30,120],
 [/chou|brocoli|pak-choi|courge|potimarron|epinard/,30,500],
 [/champignon/,25,30],[/celeri/,20,40],
 [/laitue|salade|mesclun|romaine|roquette/,15,150],[/radis/,15,10],
 [/gingembre|galanga/,80,5],[/piment|jalapeno/,30,5],
 [/cornichon|capre/,25,5],[/persil|ciboulette|basilic|aneth|menthe|coriandre|estragon|cerfeuil/,35,15],
 [/cuiss.*canard.*confit/,340,200],
 [/rosette|coppa|saucisson/,420],
 [/lardon|lard fume|bacon/,320,25],
 [/merguez|saucisse|chair a saucisse/,300,60],
 [/jambon cru/,240],[/jambon.*poulet/,115],[/jambon/,125],
 [/poulet fume/,170],[/pilon.*poulet/,170,100],
 [/cuiss.*poulet/,170,180],[/poulet/,120],
 [/boulette.*boeuf/,220,40],[/boeuf/,200],[/veau/,165],[/agneau/,240],[/porc/,150],
 [/os a moelle/,750,15],[/moelle/,750],
 [/saumon fume/,180],[/saumon/,210],[/thon/,120],
 [/anchois/,170,4],[/haddock/,90],
 [/crevette/,95,10],[/poisson|colin|cabillaud|merlu/,90],
 [/bisque|soupe.*poisson/,50,null,1],
 [/bouillon|fond de|fumet/,7,5,1],
 [/sauce.*(?:arrabbiata|tomate)/,60,null,1],
 [/sauce.*soja|nuoc|worcestershire/,60,null,1.1],[/tabasco|sriracha|harissa/,80,null,1],
 [/ketchup/,100,null,1],[/moutarde/,150,null,1],
 [/vin|amaretto|marsala/,85,null,1],[/cidre|biere/,40,null,1],
 [/rhum|cognac|calvados/,230,null,.95],[/vinaigre/,20,null,1],
 [/gelatine/,350],[/levure/,100],
 [/^(?:(?:(?:petite )?pincee de |gros |fleur de )?sel(?: et poivre(?: blanc)?)?|poivre et sel|eau(?: chaude| tiede| de cuisson)?|cafe(?: fort)?|(?:extrait de |gousses? de )?vanille|(?:branches? de )?thym|feuilles? de laurier|laurier|bouquet garni|herbes? de provence)$/,0,0,1],
 [/^(?:safran|(?:noix de |(?:petite )?pincee de )?muscade|poivre(?: vert| blanc)?|cumin(?: moulu)?|curry(?: doux| en poudre)?|curcuma|paprika(?: doux)?|massale|colombo|ras el-hanout|clous? de girofle)$/,300,.2,.4]
];
const compiledFoods=foods.map(([pattern,...values])=>[new RegExp('(?:^|[^a-z])(?:'+pattern.source+')(?:s)?(?=$|[^a-z])'),...values]);
const normalize=value=>fold(value).replace(/œ/g,'oe').replace(/[’‘]/g,"'");
export function ingredientEnergy(item){
  const name=normalize(item.name),unit=normalize(item.unit).trim();
  // Gross shell-on weights cannot be counted as edible flesh.
  if(/\b(?:entier|entiere)s?\b/.test(name)&&/crevette|crustace|crabe|tourteau|homard/.test(name))return null;
  if(/edulcorant|carcasse|avec os/.test(name))return null;
  const row=compiledFoods.find(([pattern])=>pattern.test(name));if(!row)return null;
  const [,kcal,piece,density=1]=row;
  if(kcal===0)return 0;
  const quantity=numberOf(item.quantity);if(!Number.isFinite(quantity)||quantity<0)return null;
  let grams;
  if(unit==='g')grams=quantity;
  else if(unit==='kg')grams=quantity*1000;
  else if(unit==='mg')grams=quantity/1000;
  else if(/^(ml|cl|dl|l)$/.test(unit))grams=quantity*({ml:1,cl:10,dl:100,l:1000}[unit])*density;
  else if(/c\.? a soupe|cuillere.*soupe/.test(unit))grams=quantity*15*density;
  else if(/c\.? a cafe|cuillere.*cafe/.test(unit))grams=quantity*5*density;
  else if(unit==='gouttes')grams=quantity*.05*density;
  else if(unit==='pincee')grams=quantity*.3;
  else if(/bouquet/.test(unit))grams=quantity*15;
  else if(/tranche/.test(unit))grams=quantity*(/lard/.test(name)?25:35);
  else if((!unit||/^(?:piece|gousse|filet|branche|tige|feuille)s?$/.test(unit))&&piece!=null)grams=quantity*piece;
  else return null;
  return grams*kcal/100;
}
export function recipeEnergy(recipe,people=recipe.servings){
  const portions=Number(recipe.servings),count=Number(people);
  const manual=recipe.caloriesPerPerson;
  if(manual!==undefined&&manual!==null&&String(manual).trim()!==''){
    const value=Number(manual);if(Number.isFinite(value)&&value>=0&&value<=100000)return {perPerson:value,total:Number.isFinite(count)&&count>0?value*count:null,missing:[],manual:true};
  }
  const missing=[];let total=0;
  for(const item of recipe.ingredients){const kcal=ingredientEnergy(item);if(kcal===null)missing.push(item.name);else total+=kcal;}
  if(!recipe.ingredients.length||!Number.isFinite(portions)||portions<=0||(!total&&missing.length))return {perPerson:null,total:null,missing,manual:false};
  return {perPerson:total/portions,total:Number.isFinite(count)&&count>0?total*count/portions:null,missing,manual:false};
}
const rounded=(value,precise=false)=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(precise?value:Math.round(value/10)*10);
export function energyBadge(recipe){const energy=recipeEnergy(recipe);return energy.perPerson===null?'':`<span class="energy-badge">${energy.manual?'':'≈ '}${rounded(energy.perPerson,energy.manual)} kcal / pers.${energy.missing.length?' (partiel)':''}</span>`;}
export function energySection(recipe,people){
  const energy=recipeEnergy(recipe,people);
  const missing=energy.missing.length?`<p class="mini-note">Estimation partielle : ${energy.missing.map(esc).join(', ')} non compté(s), valeur ou quantité à préciser. Vous pouvez renseigner les kcal par personne dans Modifier.</p>`:'';
  return `<section class="recipe-section nutrition" aria-label="Calories de la recette"><h2>Calories par personne</h2>${energy.perPerson===null?`<p>Calcul à compléter.</p><p class="mini-note">Précisez le nombre de personnes et les ingrédients, ou renseignez les kcal par personne dans Modifier.</p>`:`<p class="nutrition-value">${energy.manual?'':'≈ '}${rounded(energy.perPerson,energy.manual)} kcal / personne${energy.missing.length?' (partiel)':''}</p>${energy.total===null?'':`<p>Total pour ${esc(people)} personne${Number(people)>1?'s':''} : ${energy.manual?'':'≈ '}${rounded(energy.total,energy.manual)} kcal${energy.missing.length?' (partiel)':''}.</p>`}<p class="mini-note">${energy.manual?'Valeur renseignée dans la recette.':'Estimation indicative à partir des quantités et de valeurs génériques par aliment. Les pièces et les cuillères utilisent des poids moyens ; les féculents sont comptés secs sauf mention contraire. Marques, cuisson, pertes et restes peuvent modifier le résultat.'}</p>`}${missing}</section>`;
}
