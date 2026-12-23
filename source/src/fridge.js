import {ingredientName} from './ingredient-names.js';
import { fold, esc, CATEGORIES } from './core.js';
import { SHOPPING_CATEGORIES, shoppingCategory, isCookingWater } from './shopping-categories.js';
import { cleanShopping, reconcileShopping } from './shopping.js';

export function fridgeKey(value){
  let key=fold(ingredientName(value)).replace(/œ/g,'oe').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
  key=key.replace(/^(?:(?:tres )?(?:petit|petite|petits|petites|gros|grosse|grosses|grand|grande|grandes)\s+)+/,'');
  if(/^(?:gousse d'|d')?ail$/.test(key))return 'ail';
  if(/^oeuf(?: battus?| entier)?$/.test(key))return 'oeuf';
  if(/^pomme de terre\b/.test(key))return 'pomme de terre';
  if(/^(?:blanc|filet) de poulet$/.test(key))return 'filet de poulet';
  if(/^beurre(?: doux)?(?: mou)?$/.test(key))return 'beurre';
  if(/^farine(?: de ble)?$/.test(key))return 'farine';
  if(/^lait(?: entier)?$/.test(key))return 'lait';
  if(/^tomate(?: a farcir)?$/.test(key))return 'tomate';
  if(/^avocat(?: mur)?$/.test(key))return 'avocat';
  if(/^thon (?:au naturel|en boite)$/.test(key))return 'thon en boite';
  if(/^creme fraiche(?: entiere| normande| de normandie)?$/.test(key))return 'creme fraiche';
  if(/^creme fraiche epaisse(?: de normandie)?$/.test(key))return 'creme fraiche epaisse';
  if(/^(?:bouquet de )?coriandre$/.test(key))return 'coriandre';
  if(/^(?:branche de )?thym$/.test(key))return 'thym';
  if(/^(?:bouquets? de )?chou-fleur$/.test(key))return 'chou-fleur';
  if(/^blanc de poireau$/.test(key))return 'blanc de poireau';
  if(/^(?:pincee de )?(?:sel|muscade)$/.test(key))return key.replace('pincee de ','');
  if(/^(?:basilic|aneth|persil|menthe|coriandre|gingembre)(?: frais| fraiche)?$/.test(key))return key.replace(/ (?:frais|fraiche)$/,'');
  if(/^ciboulette(?: ciselee)?$/.test(key))return 'ciboulette';
  if(/^parmesan (?:rape|en copeaux)$/.test(key))return 'parmesan';
  return key;
}
const fridgeLabels=new Map(Object.entries({'oeuf':'Œufs','ail':'Ail','oignon':'Oignons','pomme de terre':'Pommes de terre','filet de poulet':'Filets de poulet','beurre':'Beurre','lait':'Lait','farine':'Farine','tomate':'Tomates','avocat':'Avocats','thon en boite':'Thon en boîte','creme fraiche':'Crème fraîche','creme fraiche epaisse':'Crème fraîche épaisse','coriandre':'Coriandre fraîche','thym':'Thym frais','chou-fleur':'Chou-fleur','basilic':'Basilic frais','aneth':'Aneth frais','parmesan':'Parmesan','persil':'Persil frais','menthe':'Menthe fraîche'}));
export function fridgeMatchesSearch(text,query){
  const terms=fridgeKey(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const words=fold(String(text??'')).replace(/œ/g,'oe').split(/[^\p{L}\p{N}]+/u);
  return terms.every(term=>words.some(word=>word.startsWith(term)));
}
export function isFridgeCondiment(ingredient){
  const key=fridgeKey(typeof ingredient==='string'?ingredient:ingredient.name);
  return /^(?:(?:gros )?sel(?: et poivre(?: blanc)?)?|fleur de sel|poivre(?: et sel)?|muscade|cumin(?: moulu)?|curcuma|curry(?: doux| en poudre)?|paprika(?: doux)?|safran|colombo|massale|ras el-hanout|herbe de provence|clou de girofle|(?:feuille de )?laurier|huile(?: d'olive| neutre| de noix)?|vinaigre(?: balsamique| de cidre| de vin)?|.+ seche(?:e|es|s)?|piment(?: en poudre| d'espelette))$/.test(key);
}
export function cleanFridge(value){
  return {checked:[...new Set((Array.isArray(value?.checked)?value.checked:[]).filter(v=>typeof v==='string'&&v.trim()&&v.length<=300).slice(0,10000).map(fridgeKey))],includeCondiments:value?.includeCondiments===true};
}
export function fridgeCatalog(recipes){
  const groups=new Map();
  for(const recipe of recipes)for(const ingredient of recipe.ingredients){
    if(!ingredient.name?.trim()||isCookingWater(ingredient.name))continue;
    const key=fridgeKey(ingredient.name);if(!key)continue;
    if(!groups.has(key))groups.set(key,{key,name:ingredientName(fridgeLabels.get(key)??ingredient.name),condiment:isFridgeCondiment(ingredient),category:shoppingCategory(ingredient.name)});
  }
  return [...groups.values()].sort((a,b)=>SHOPPING_CATEGORIES.indexOf(a.category)-SHOPPING_CATEGORIES.indexOf(b.category)||a.name.localeCompare(b.name,'fr'));
}
export function matchFridgeRecipe(recipe,value){
  const fridge=cleanFridge(value),checked=new Set(fridge.checked),groups=new Map();
  for(const ingredient of recipe.ingredients){
    if(!ingredient.name?.trim()||isCookingWater(ingredient.name)||(!fridge.includeCondiments&&isFridgeCondiment(ingredient)))continue;
    const key=fridgeKey(ingredient.name);
    if(!groups.has(key))groups.set(key,{key,name:ingredientName(fridgeLabels.get(key)??ingredient.name),ids:[]});
    groups.get(key).ids.push(ingredient.id);
  }
  const items=[...groups.values()],present=items.filter(i=>checked.has(i.key)),missing=items.filter(i=>!checked.has(i.key));
  return {recipe,total:items.length,present,missing,ratio:items.length?present.length/items.length:0};
}
export function rankFridgeRecipes(recipes,value,category=''){
  return recipes.filter(r=>!category||r.category===category).map(r=>matchFridgeRecipe(r,value)).sort((a,b)=>b.ratio-a.ratio||Number(b.total>0)-Number(a.total>0)||a.missing.length-b.missing.length||a.recipe.title.localeCompare(b.recipe.title,'fr'));
}
export function addFridgeMissing(shopping,recipes,recipeId,value,servings){
  const recipe=recipes.find(r=>r.id===recipeId);if(!recipe)return reconcileShopping(shopping,recipes);
  const match=matchFridgeRecipe(recipe,value),missingIds=new Set(match.missing.flatMap(i=>i.ids)),next=cleanShopping(shopping,recipes);
  if(!missingIds.size)return next;
  const excluded=recipe.ingredients.filter(i=>!missingIds.has(i.id)).map(i=>i.id),existing=next.selections.find(s=>s.id===recipeId);
  if(existing){if(existing.excluded?.length){existing.excluded=existing.excluded.filter(id=>excluded.includes(id));if(!existing.excluded.length)delete existing.excluded;}}
  else next.selections.push({id:recipeId,servings:Number.isInteger(servings)&&servings>0&&servings<=1000?servings:recipe.servings??1,...(excluded.length?{excluded}: {})});
  return reconcileShopping(next,recipes);
}
export function fridgeResults(recipes,value,card,recipeCategory=''){
  const rows=rankFridgeRecipes(recipes,value,recipeCategory),available=rows.filter(r=>r.total>0&&!r.missing.length).length;
  return `<div class="section-heading"><h2>Les recettes de mon frigo <span class="count" role="status">${available} avec tous les ingrédients</span></h2></div><p class="mini-note">Tri par pourcentage d’ingrédients présents, puis par nombre d’ingrédients manquants. Vérifiez les quantités et les précisions des ingrédients dans chaque recette (variété, halal, cuisson…).</p><div class="fridge-results">${rows.map(m=>`<div class="fridge-result"><div class="fridge-score ${m.total&&!m.missing.length?'complete':''}"><strong>${m.total?(m.missing.length?Math.min(99,Math.round(m.ratio*100)):100)+' %':'À compléter'}</strong><span>${m.present.length} / ${m.total} ingrédient${m.total>1?'s':''} présent${m.present.length>1?'s':''}</span></div>${card(m.recipe)}<div class="fridge-missing">${m.total?(m.missing.length?`<p><strong>Il manque :</strong> ${m.missing.map(i=>esc(i.name)).join(', ')}.</p><button class="button secondary small" data-action="fridge-missing" data-id="${esc(m.recipe.id)}">Ajouter les manquants aux courses</button>`:'<p class="fridge-ready">Tous les ingrédients sont présents. Vérifiez les quantités avant de cuisiner.</p>'):'<p>Cette recette ne contient pas d’ingrédient à comparer.</p>'}</div></div>`).join('')||(recipeCategory?'<p class="prose">Aucune recette dans cette catégorie.</p>':'<p class="prose">Ajoutez une recette pour retrouver ses ingrédients ici.</p>')}</div>`;
}
export function fridgePage(recipes,value,icon,card,query='',pickerOpen=true,recipeCategory=''){
  const fridge=cleanFridge(value),checked=new Set(fridge.checked),items=fridgeCatalog(recipes).filter(i=>fridge.includeCondiments||!i.condiment);
  const categories=[...new Set([...CATEGORIES,...recipes.map(r=>r.category).filter(Boolean)])];
  let category=null;
  return `<main id="main" class="fridge-page"><a class="back" href="#home" data-nav>${icon('back')}Revenir au carnet</a><span class="eyebrow">Cuisiner avec ce que j’ai</span><h1>Mon frigo</h1><p class="prose">Cochez les ingrédients que vous avez au frigo ou dans les placards. Retrouvez les recettes les plus proches, sans saisir de quantités.</p><button type="button" class="button ghost small" data-action="fridge-reset">Réinitialiser mon frigo</button><label class="check-row fridge-condiments"><input type="checkbox" id="fridge-condiments" ${fridge.includeCondiments?'checked':''}><span>Vérifier aussi les condiments</span></label><p class="mini-note">Par défaut : sel, poivre, épices sèches, huiles et vinaigres courants ignorés. La crème, le beurre, le bouillon, l’ail, les sauces et les herbes fraîches restent à vérifier.</p><label class="field fridge-recipe-filter">Type de recette<select id="fridge-recipe-category"><option value="">Toutes les recettes</option>${categories.map(c=>`<option value="${esc(c)}" ${c===recipeCategory?'selected':''}>${esc(c)}</option>`).join('')}</select></label><div class="fridge-layout"><details id="fridge-picker" class="recipe-section" ${pickerOpen?'open':''}><summary>Ce que j’ai chez moi <span id="fridge-count" class="count">${items.filter(i=>checked.has(i.key)).length} / ${items.length} cochés</span></summary><label class="field">Rechercher un ingrédient<input type="search" id="fridge-search" value="${esc(query)}" placeholder="Ex. œufs, lait, oignons" autocomplete="off"></label><div class="fridge-inventory">${items.map(item=>{const heading=item.category!==category?`<h3 class="fridge-category" data-fridge-category="${esc(item.category)}">${esc(item.category)}</h3>`:'';category=item.category;return heading+`<label class="check-row" data-fridge-filter="${esc(fold(item.name+' '+item.key))}" data-fridge-row-category="${esc(item.category)}"><input type="checkbox" data-fridge-key="${esc(item.key)}" ${checked.has(item.key)?'checked':''}><span>${esc(item.name)}</span></label>`;}).join('')}</div><p id="fridge-no-match" class="mini-note" hidden>Aucun ingrédient ne correspond.</p><button class="button secondary small" data-action="fridge-ready">Voir les recettes</button><p class="mini-note">Vos cases sont mémorisées sur cet appareil et incluses dans les sauvegardes complètes. Aucune quantité n’est déduite automatiquement.</p></details><section id="fridge-results" aria-label="Recettes classées par ingrédients présents">${fridgeResults(recipes,fridge,card,recipeCategory)}</section></div></main>`;
}

