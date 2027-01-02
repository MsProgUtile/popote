import { clone, uid, newProgress } from './core.js';
export const CATALOG_REVISION=22;
function canonical(value){
  if(Array.isArray(value))return value.map(canonical);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
  return value;
}
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));

const recipeFields=['title','category','servings','prep','cook','rest','difficulty','equipment','notes','source','originalText','importWarning','caloriesPerPerson','winePairing'];
function withoutRowId(row){const {id,...rest}=row;return rest;}
function recipeContent(recipe){
  return {...Object.fromEntries(recipeFields.map(key=>[key,recipe[key]??''])),
    ingredients:(recipe.ingredients??[]).map(withoutRowId),
    steps:(recipe.steps??[]).map(step=>({...withoutRowId(step),photos:step.photos??[]}))};
}
export function sameRecipeContent(a,b){return Boolean(a&&b)&&same(recipeContent(a),recipeContent(b));}
function rowMapping(from,to,field){
  return new Map((from[field]??[]).map(row=>[row.id,(to[field]??[]).find(next=>next.id===row.id||same(withoutRowId(row),withoutRowId(next)))?.id]));
}
function transferredProgress(progress,from,to){
  const next={...(progress??newProgress())};
  for(const field of ['ingredients','steps']){
    const ids=rowMapping(from,to,field);
    next[field]=[...new Set((next[field]??[]).map(id=>ids.get(id)).filter(Boolean))];
  }
  if(from.servings!==to.servings)next.servings=null;
  return next;
}
function correctedRecipe(saved,latest){
  return {...clone(latest),id:saved.id,...(saved.photo?{photo:saved.photo,photoCredit:saved.photoCredit??''}:{}),
    ...(saved.catalogOriginalId?{catalogOriginalId:saved.catalogOriginalId}:{})};
}
// Repair only the known 0.16.5 migration duplicate. A manual duplicate or a real
// culinary variant is not a candidate. Different custom covers are kept too.
function repairMousseDuplicate(next,legacy,revised){
  const id='famille-mousse-chocolat',original=next.recipes.find(r=>r.id===id);
  const old=legacy.find(r=>r.id===id),latest=revised.find(r=>r.id===id);
  if(!original||!old||!latest||(!sameRecipeContent(original,old)&&!sameRecipeContent(original,latest)))return 0;
  let removed=0;
  for(const variant of [...next.recipes]){
    if(variant.id===id||variant.catalogOriginalId!==id||variant.catalogRevision!==13||!sameRecipeContent(variant,latest))continue;
    if(variant.photo&&variant.photo!==latest.photo)continue;
    if(variant.photoCredit&&variant.photoCredit!==latest.photoCredit&&variant.photoCredit!==original.photoCredit)continue;
    const originalPeople=next.progress?.[id]?.servings,variantPeople=next.progress?.[variant.id]?.servings;
    if(originalPeople!=null&&variantPeople!=null&&originalPeople!==variantPeople)continue;
    const selections=next.shopping?.selections??[];
    // Keep an ambiguous plan intact instead of guessing how two selections combine.
    if(selections.some(s=>s.id===id)&&selections.some(s=>s.id===variant.id))continue;
    const corrected=correctedRecipe(original,latest);
    const a=transferredProgress(next.progress?.[id],original,corrected);
    const b=transferredProgress(next.progress?.[variant.id],variant,corrected);
    next.progress??={};next.progress[id]={...a,ingredients:[...new Set([...a.ingredients,...b.ingredients])],steps:[...new Set([...a.steps,...b.steps])],servings:a.servings??b.servings??null};
    delete next.progress[variant.id];
    next.favorites=[...new Set((next.favorites??[]).map(key=>key===variant.id?id:key))];
    for(const selection of selections){
      const from=selection.id===variant.id?variant:selection.id===id?original:null;
      if(!from)continue;
      selection.id=id;
      if(selection.excluded){const map=rowMapping(from,corrected,'ingredients');selection.excluded=selection.excluded.map(key=>map.get(key)).filter(Boolean);}
    }
    next.recipeAliases??={};next.recipeAliases[variant.id]=id;
    for(const key of Object.keys(next.recipeAliases))if(next.recipeAliases[key]===variant.id)next.recipeAliases[key]=id;
    next.recipes=next.recipes.filter(r=>r.id!==variant.id);
    next.recipes[next.recipes.findIndex(r=>r.id===id)]=corrected;
    removed++;
  }
  return removed;
}

export function updateCatalog(current,legacy,revised){
  const next=clone(current);let replaced=0,preserved=0,added=0;
  const previous=current.catalogRevision??1;
  if(previous>=CATALOG_REVISION)return {state:next,replaced,preserved,added};
  const repaired=previous<14?repairMousseDuplicate(next,legacy,revised):0;
  replaced+=repaired;
  for(const latest of revised){
    const index=next.recipes.findIndex(r=>r.id===latest.id);
    if((latest.introducedIn??1)>previous){
      if(index<0&&!next.recipes.some(r=>r.catalogOriginalId===latest.id)){
        next.recipes.push(clone(latest));next.progress[latest.id]=newProgress();added++;
      }
      continue;
    }
    // Fill the eight previously empty covers, preserving personal photos and edits.
    if(previous<4&&latest.introducedIn===3&&latest.photo){
      for(const saved of next.recipes.filter(r=>r.id===latest.id||r.catalogOriginalId===latest.id)){
        if(!saved.photo){saved.photo=latest.photo;saved.photoCredit=latest.photoCredit;}
      }
    }
    // Add the new covers without overwriting a personal photo or recipe edit.
    if(previous<9&&latest.introducedIn===8&&latest.photo){
      for(const saved of next.recipes.filter(r=>r.id===latest.id||r.catalogOriginalId===latest.id)){
        if(!saved.photo){saved.photo=latest.photo;saved.photoCredit=latest.photoCredit;}
      }
    }
    // Revision 12 fills missing covers, including personal variants, without replacing edits.
    if(previous<12&&latest.introducedIn===11&&latest.photo){
      for(const saved of next.recipes.filter(r=>r.id===latest.id||r.catalogOriginalId===latest.id)){
        if(!saved.photo){saved.photo=latest.photo;saved.photoCredit=latest.photoCredit;}
      }
    }
    // Revision 3 adds recipes; revision 2 recipes already migrated stay untouched.
    if(previous>=(latest.catalogRevision??2))continue;
    // A deleted recipe stays deleted. Personal additions are never touched.
    if(index<0)continue;
    if(sameRecipeContent(next.recipes[index],latest))continue;
    const old=legacy.find(r=>r.id===latest.id&&sameRecipeContent(next.recipes[index],r));
    if(old){
      const saved=next.recipes[index],corrected=correctedRecipe(saved,latest);
      next.recipes[index]=corrected;replaced++;
      if(next.progress[latest.id])next.progress[latest.id]=transferredProgress(next.progress[latest.id],saved,corrected);
    }else if(!next.recipes.some(r=>r.catalogOriginalId===latest.id&&r.catalogRevision===latest.catalogRevision)){
      // Keep the user's edited version, and add the revised recipe alongside it.
      const fresh=clone(latest);fresh.id=uid();fresh.catalogOriginalId=latest.id;next.recipes.push(fresh);next.progress[fresh.id]=newProgress();preserved++;
    }
  }
  next.catalogRevision=CATALOG_REVISION;
  return {state:next,replaced,preserved,added};
}


