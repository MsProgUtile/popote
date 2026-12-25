import {ingredientName,ingredientKey} from './ingredient-names.js';
import { CATEGORIES, fold, esc, numberOf } from './core.js';
import { SHOPPING_CATEGORIES, isCookingWater, shoppingCategory } from './shopping-categories.js';

function shopWords(value){return fold(value).replace(/œ/g,'oe').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();}
const shopName=ingredientKey;
function shopUnit(value){
  const unit=shopWords(value).replace(/\./g,'').trim();
  const metric={mg:['mass',0.001],g:['mass',1],kg:['mass',1000],ml:['volume',1],cl:['volume',10],dl:['volume',100],l:['volume',1000],litre:['volume',1000],litres:['volume',1000]};
  if(Object.hasOwn(metric,unit))return {family:metric[unit][0],factor:metric[unit][1],label:unit};
  if(/^(?:c a soupe|cuilleres? a soupe|cuillerees? a soupe|cas)$/.test(unit))return {family:'spoon-soup',factor:1,label:'c. à soupe'};
  if(/^(?:c a cafe|cuilleres? a cafe|cuillerees? a cafe|cac)$/.test(unit))return {family:'spoon-tea',factor:1,label:'c. à café'};
  if(!unit||/^(?:pieces?|unites?)$/.test(unit))return {family:'count',factor:1,label:''};
  return {family:'unit:'+shopName(unit),factor:1,label:String(value).trim()};
}
function shopNumber(value){
  const text=String(value??'').trim();
  const mixed=text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mixed&&Number(mixed[3]))return Number(mixed[1])+Number(mixed[2])/Number(mixed[3]);
  const unicode=text.match(/^(\d+)?\s*([½¼¾⅛⅜⅝⅞])$/);
  if(unicode)return Number(unicode[1]??0)+({'½':0.5,'¼':0.25,'¾':0.75,'⅛':0.125,'⅜':0.375,'⅝':0.625,'⅞':0.875}[unicode[2]]);
  return numberOf(text);
}
const shopRound=value=>Number(value.toPrecision(12));
function shopFormat(value){return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:Math.abs(value)>0&&Math.abs(value)<0.000001?12:6}).format(shopRound(value));}

export function cleanShopping(value,recipes){
  const byId=new Map(recipes.map(r=>[r.id,r])),seen=new Set(),selections=[];
  if(Array.isArray(value?.selections))for(const item of value.selections){
    const r=byId.get(item?.id);if(!r||seen.has(r.id))continue;
    seen.add(r.id);
    const servings=Number.isInteger(item.servings)&&item.servings>=1&&item.servings<=1000?item.servings:r.servings??1;
    const excluded=[...new Set((Array.isArray(item.excluded)?item.excluded:[]).filter(id=>r.ingredients.some(i=>i.id===id)))];
    selections.push({id:r.id,servings,...(excluded.length?{excluded}: {})});
  }
  return {selections,checked:Array.isArray(value?.checked)?value.checked.filter(k=>typeof k==='string'):[]};
}

export function buildShoppingList(recipes,shopping){
  const selected=cleanShopping(shopping,recipes).selections,byId=new Map(recipes.map(r=>[r.id,r])),groups=new Map();
  for(const selection of selected){
    const recipe=byId.get(selection.id),ratio=recipe.servings?selection.servings/recipe.servings:1;
    for(const ingredient of recipe.ingredients){
      if(!ingredient.name?.trim()||isCookingWater(ingredient.name)||selection.excluded?.includes(ingredient.id))continue;
      const name=shopName(ingredient.name),unit=shopUnit(ingredient.unit),quantity=shopNumber(ingredient.quantity);
      const numeric=Number.isFinite(quantity)&&quantity>=0;
      const unspecified=!String(ingredient.quantity??'').trim();
      // Unknown quantities and ranges are kept verbatim, separately for each contribution.
      const mode=numeric?'numeric':unspecified?'unspecified':`raw:${recipe.id}:${ingredient.id}`;
      const identity=JSON.stringify([name,unit.family,mode]);
      if(!groups.has(identity))groups.set(identity,{identity,name:ingredientName(ingredient.name),family:unit.family,unit:unit.label,total:0,numeric,raw:unspecified?'':String(ingredient.quantity),sources:[]});
      const group=groups.get(identity);
      if(numeric)group.total+=quantity*ratio*unit.factor;
      group.sources.push({recipeId:recipe.id,title:recipe.title,servings:recipe.servings?selection.servings:null,detail:ingredient.detail??'',group:ingredient.group??'',quantity:String(ingredient.quantity??''),unit:ingredient.unit??'',ratio});
    }
  }
  return [...groups.values()].map(item=>{
    item.total=shopRound(item.total);
    let amount=item.total;
    const whole=item.family==='count'||/^unit:(?:piece|unite|gousse|botte|bouquet|branche|feuille|pincee)s?$/.test(item.family);
    if(item.numeric&&whole&&amount>0)amount=Math.max(1,Math.ceil(amount-1e-10));
    if(item.family==='mass'){item.unit=amount>=1000?'kg':'g';if(amount>=1000)amount/=1000;}
    if(item.family==='volume'){item.unit=amount>=1000?'l':amount>=10?'cl':'ml';if(amount>=1000)amount/=1000;else if(amount>=10)amount/=10;}
    item.quantity=item.numeric?shopFormat(amount):item.raw;
    item.category=shoppingCategory(item.name);
    // Changed quantities are unchecked; an unchanged shopping need retains its check.
    item.key=JSON.stringify([item.identity,item.numeric?item.total:item.raw]);
    return item;
  }).sort((a,b)=>SHOPPING_CATEGORIES.indexOf(a.category)-SHOPPING_CATEGORIES.indexOf(b.category)||a.name.localeCompare(b.name,'fr')||a.unit.localeCompare(b.unit,'fr'));
}

export function reconcileShopping(value,recipes){
  const shopping=cleanShopping(value,recipes),items=buildShoppingList(recipes,shopping);
  // Old saved check keys contain the previous spelling and the purchased total.
  // Sum checked contributions only: a partially bought merged need stays unchecked.
  const checked=new Map();
  for(const key of new Set(shopping.checked))try{
    const [identity,total]=JSON.parse(key),[name,family,mode]=JSON.parse(identity);
    if(typeof name!=='string'||typeof family!=='string'||typeof mode!=='string')continue;
    const normalizedFamily=family.startsWith('unit:')?'unit:'+ingredientKey(family.slice(5)):family;
    const normalized=JSON.stringify([ingredientKey(name),normalizedFamily,mode]);
    if(mode==='numeric'&&Number.isFinite(total)&&total>=0)checked.set(normalized,(checked.get(normalized)??0)+total);
    else if(mode!=='numeric')checked.set(normalized,total);
  }catch{}
  shopping.checked=items.filter(item=>checked.has(item.identity)&&(item.numeric?shopRound(checked.get(item.identity))===item.total:checked.get(item.identity)===item.raw)).map(item=>item.key);
  return shopping;
}
export function shoppingLine(item){return [item.quantity,item.unit,item.name].filter(Boolean).join(' ');}
export function shoppingText(recipes,value){
  const shopping=cleanShopping(value,recipes),items=buildShoppingList(recipes,shopping);
  const lines=['MES COURSES — POPOTE','',...shopping.selections.map(s=>{
    const r=recipes.find(r=>r.id===s.id);return `${r.title} — ${r.servings?s.servings+' pers.':'quantités de la fiche'}${s.excluded?.length?' (ingrédients manquants seulement)':''}`;
  })];
  let category=null;
  for(const item of items){
    if(item.category!==category){category=item.category;lines.push('',category.toLocaleUpperCase('fr-FR'));}
    lines.push(`${shopping.checked.includes(item.key)?'[x]':'[ ]'} ${shoppingLine(item)}`);
    const notes=[...new Set(item.sources.map(s=>s.detail).filter(Boolean))];
    lines.push(...notes.map(n=>'    '+n));
    if(!item.numeric&&item.raw)lines.push(...item.sources.map(s=>`    ${s.title} : ${s.servings??'référence non précisée'}${s.servings?' pers.':''} ; quantité à adapter.`));
  }
  return lines.join('\n');
}

function shoppingRows(items,shopping){
  let category=null;
  return items.map(item=>{
    const heading=item.category!==category?`<h3 class="shopping-category">${esc(item.category)}</h3>`:'';
    category=item.category;
    const count=new Set(item.sources.map(s=>s.recipeId)).size;
    return heading+`<div class="shopping-item"><label class="check-row"><input type="checkbox" data-shop-check="${esc(item.key)}" ${shopping.checked.includes(item.key)?'checked':''}><span class="ingredient-text">${esc(shoppingLine(item))}</span></label><details class="shopping-sources"><summary>${count} recette${count>1?'s':''}${!item.numeric&&item.raw?' · quantité à adapter':''}</summary>${item.sources.map(s=>`<p>${esc(s.title)}${s.servings?' · '+s.servings+' pers.':''}${s.group?' · '+esc(s.group):''}${s.detail?' — '+esc(s.detail):''}${!item.numeric&&item.raw?' — '+esc([s.quantity,s.unit].filter(Boolean).join(' '))+' : à adapter pour les portions choisies.':''}</p>`).join('')}</details></div>`;
  }).join('');
}


export function shoppingRecipeGroups(recipes){
  const groups=new Map();
  for(const recipe of recipes){
    const category=recipe.category?.trim()||'Autre';
    if(!groups.has(category))groups.set(category,[]);
    groups.get(category).push(recipe);
  }
  const rank=c=>CATEGORIES.includes(c)?CATEGORIES.indexOf(c):CATEGORIES.length;
  return [...groups].sort(([a],[b])=>rank(a)-rank(b)||a.localeCompare(b,'fr')).map(([category,rows])=>({category,recipes:[...rows].sort((a,b)=>a.title.localeCompare(b.title,'fr'))}));
}
function shoppingRecipeRow(r,s){
  return `<div class="shopping-recipe" data-shop-filter="${esc(fold(r.title+' '+r.ingredients.map(i=>i.name).join(' ')))}"><label class="check-row"><input type="checkbox" data-shop-recipe="${esc(r.id)}" ${s?'checked':''}><span>${esc(r.title)}${s?.excluded?.length?'<small>Ingrédients manquants seulement · choix conservé depuis Mon frigo.</small>':''}${!r.servings?'<small>Quantités de la fiche : portions de référence non précisées.</small>':''}</span></label>${r.servings?`<label class="shop-portions"><input type="number" min="1" max="1000" step="1" data-shop-servings="${esc(r.id)}" aria-label="Personnes pour ${esc(r.title)}" value="${s?.servings??r.servings}" ${s?'':'disabled'}><span>pers.</span></label>`:''}${s?.excluded?.length?`<button class="text-button small" data-action="shopping-full" data-id="${esc(r.id)}">Inclure tous les ingrédients</button>`:''}</div>`;
}

export function shoppingPage(recipes,value,icon,pickerOpen=false,query='',openGroups=new Set()){
  const shopping=cleanShopping(value,recipes),selected=new Map(shopping.selections.map(s=>[s.id,s])),items=buildShoppingList(recipes,shopping),done=items.filter(i=>shopping.checked.includes(i.key)).length;
  return `<main id="main" class="shopping-page"><a class="back" href="#home" data-nav>${icon('back')}Revenir au carnet</a><span class="eyebrow">De bonnes choses à prévoir</span><h1>Mes courses</h1><p class="prose">Choisissez vos recettes et les portions pour préparer une seule liste à emporter.</p><button type="button" class="button ghost small" data-action="shopping-reset">Réinitialiser la liste</button>
    <details class="recipe-section shopping-picker" id="shopping-picker" ${pickerOpen||!selected.size?'open':''}><summary>Choisir les recettes <span class="count">${selected.size} sélectionnée${selected.size>1?'s':''}</span></summary><label class="field shop-search">Rechercher une recette<input id="shopping-search" type="search" placeholder="Nom ou ingrédient" autocomplete="off" value="${esc(query)}"></label>
    <div class="shopping-recipes">${shoppingRecipeGroups(recipes).map(group=>`<details class="shop-group" data-shop-group="${esc(group.category)}" ${openGroups.has(group.category)||query?'open':''}><summary>${esc(group.category)} <span class="count">${group.recipes.length} recette${group.recipes.length>1?'s':''} · ${group.recipes.filter(r=>selected.has(r.id)).length} sélectionnée${group.recipes.filter(r=>selected.has(r.id)).length>1?'s':''}</span></summary>${group.recipes.map(r=>shoppingRecipeRow(r,selected.get(r.id))).join('')}</details>`).join('')}</div><button class="button secondary" data-action="shopping-ready">${icon('check')}Voir ma liste</button></details>
    <section class="recipe-section"><div class="section-title"><div><h2>À mettre dans le panier</h2><p>${selected.size} recette${selected.size>1?'s':''} · ${done} / ${items.length} achat${items.length>1?'s':''} coché${items.length>1?'s':''}</p></div></div>${selected.size?`<p class="mini-note">Liste rangée par rayons, sans l’eau de cuisson. Les achats en pièces sont arrondis à l’unité supérieure après regroupement. Les poids et volumes gardent leurs unités.</p><div class="shopping-tools">${items.some(i=>!shopping.checked.includes(i.key))?`<button class="button small" data-action="shopping-ai">${icon('share')}Préparer avec une IA</button>`:''}<button class="button secondary small" data-action="shopping-copy">${icon('copy')}Copier la liste</button><button class="button secondary small" data-action="shopping-share">${icon('share')}Partager la liste</button><button class="button ghost small" data-action="shopping-download">${icon('download')}Télécharger</button>${done?'<button class="text-button" data-action="shopping-uncheck">Tout décocher</button>':''}</div><div class="shopping-items">${shoppingRows(items,shopping)||'<p class="prose">Ces recettes ne contiennent pas encore d’ingrédients.</p>'}</div>`:'<p class="prose">Cochez quelques recettes ci-dessus : leurs ingrédients apparaîtront ici.</p>'}</section><p class="footnote">${icon('check')}Votre sélection et vos achats cochés restent sur cet appareil.</p></main>`;
}

