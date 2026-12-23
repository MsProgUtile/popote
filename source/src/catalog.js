import { clone, uid, newProgress } from './core.js';
export const CATALOG_REVISION=13;
function canonical(value){
  if(Array.isArray(value))return value.map(canonical);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
  return value;
}
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function updateCatalog(current,legacy,revised){
  const next=clone(current);let replaced=0,preserved=0,added=0;
  const previous=current.catalogRevision??1;
  if(previous>=CATALOG_REVISION)return {state:next,replaced,preserved,added};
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
    if(same(next.recipes[index],latest))continue;
    const old=legacy.find(r=>r.id===latest.id);
    if(old&&same(next.recipes[index],old)){
      const previousServings=next.recipes[index].servings;
      next.recipes[index]=clone(latest);replaced++;
      const progress=next.progress[latest.id];
      if(progress){progress.ingredients=progress.ingredients.filter(id=>latest.ingredients.some(i=>i.id===id));progress.steps=progress.steps.filter(id=>latest.steps.some(s=>s.id===id));if(previousServings!==latest.servings)progress.servings=null;}
    }else if(!next.recipes.some(r=>r.catalogOriginalId===latest.id&&r.catalogRevision===latest.catalogRevision)){
      // Keep the user's edited version, and add the revised recipe alongside it.
      const fresh=clone(latest);fresh.id=uid();fresh.catalogOriginalId=latest.id;next.recipes.push(fresh);next.progress[fresh.id]=newProgress();preserved++;
    }
  }
  next.catalogRevision=CATALOG_REVISION;
  return {state:next,replaced,preserved,added};
}

