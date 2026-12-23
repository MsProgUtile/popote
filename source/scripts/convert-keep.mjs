import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { blankRecipe, parseIngredient, fold } from '../src/core.js';
const directory=process.argv[2];
if(!directory){console.error('Usage : npm run keep:convert -- "C:\\chemin\\Takeout\\Keep"');process.exit(1);}
const names=await fs.readdir(directory);
const allowed=/tarte normande|riz au lait|wok asiatique|pains au chocolat|couscous|velout|gratin dauphinois|blanquette de veau|filet mignon|^fraisier\.|maf.|pot aux feux|poulet aux pommes|rougail saucisse|saucisses au chou|tacos crevettes|tchoutchouka|^tiramisu/i;
const selected=names.filter(name=>name.endsWith('.json')&&allowed.test(fold(name)));
const recipes=[],details=[];
const clean=line=>line.replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D☐☑✓✔•▪🛒]+/gu,'').trim();
const heading=line=>clean(line).replace(/^[\s#*-]+/,'').trim();
const originalId=(file,suffix='')=>'keep-'+createHash('sha256').update(file+suffix).digest('hex').slice(0,20);
for(const filename of selected){
  const note=JSON.parse(await fs.readFile(path.join(directory,filename),'utf8'));
  if(note.isTrashed)continue;
  let list=(note.listContent??[]).map(item=>item.text??'');
  const title=clean(note.title??filename.replace(/\.json$/,''));
  const warnings=[];
  // Keep places unchecked items before checked items. This recipe had its end unchecked.
  if(/wok asiatique/i.test(title)&&list[0]?.includes('Quatrième étape')){
    const tail=list.splice(0,list.findIndex(s=>/liste des courses/i.test(s)));
    const tips=list.findIndex(s=>/astuces/i.test(s));list.splice(tips<0?list.length:tips,0,...tail);
    warnings.push('Ordre des éléments cochés et décochés rétabli ; numérotation source incomplète.');
  }
  let original=note.textContent??list.join('\n');
  // This tail contains personal health context and is unrelated to the public recipe.
  if(/velout/i.test(title)) original=original.split(/[^\n]*PETITE ATTENTION POUR MA FEMME/i)[0].trim();
  original=original.replace(/Si tu veux que je te cr[ée]e un joli PDF[\s\S]*$/i,'').trim();
  const r=blankRecipe();r.id=originalId(filename);r.title=title;r.source='Carnet familial — Google Keep';r.originalText=original;r.servings=null;
  r.category=/tarte|riz au lait|pains au chocolat|fraisier|tiramisu/i.test(title)?'Dessert':/velout/i.test(title)?'Soupe':/gratin/i.test(title)?'Accompagnement':'Plat principal';
  const serving=(`${title}\n${original}`).match(/pour\s+(\d+)\s+(personnes?|convives?)/i);
  if(serving)r.servings=Number(serving[1]);
  if(!r.servings) warnings.push('Nombre de personnes non précisé ou exprimé sous forme de fourchette : recalcul désactivé jusqu’à vérification.');
  for(const [field,label] of [['prep','pr[ée]paration'],['cook','cuisson'],['rest','repos']]){
    const match=original.match(new RegExp(`(?:^|\\n)[ \\t]*(?:[^\\p{L}\\d\\n]*)${label}[ \\t]*:[ \\t]*([^\\n]+)`,'iu'));
    if(match&&/^\d/.test(match[1]))r[field]=match[1].trim();
  }
  const lines=original.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  let mode='ingredients',group='',current=null,hasIngredientHeading=false;
  for(let n=0;n<lines.length;n++){
    const line=lines[n],h=heading(line),normalized=fold(h);
    if(/^[-—_\s]+$/.test(line)||/^Quantit[ée] obtenue/i.test(h))continue;
    if(/^(?:la )?(?:liste des courses|ingr[ée]dients|fiche des ingr[ée]dients|quantit[ée]s)/i.test(h)) { mode='ingredients';group='';current=null;hasIngredientHeading=true;continue; }
    if(/^(?:la recette(?:\s*\([^)]*\))?|(?:fiche de recette).*|pr[ée]paration\s*:?(?:\s*\([^)]*\))?|[ée]tapes de la recette|cuisson, [ée]tape par [ée]tape|instructions\s*:?)$/i.test(h)){mode='steps';group='';current=null;continue;}
    if(/^(secrets|les secrets|mes petits secrets|astuce|conservation|r[ée]sultat|option moins sucr[ée]e)/i.test(h)&&mode!=='notes'&&!(/pains au chocolat/i.test(title)&&/^astuce/i.test(h))){mode='notes';current=null;}
    if(mode==='notes'){r.notes+=(r.notes?'\n':'')+clean(line);continue;}
    if(/^(pour\s+\d|moule\s*:|four\s*:|temp[ée]rature\s*:|difficult[ée]\s*:|temps total|pr[ée]paration\s*:\s*\d|cuisson\s*:\s*\d|repos\s*:\s*\d)/i.test(h))continue;
    if(/^mat[ée]riel/i.test(h)){mode='equipment';continue;}
    const step=h.match(/^(\d+)[.)]\s+(.+)/);
    const bareStep=/^\d+$/.test(h);
    if(/pains au chocolat/i.test(title)&&mode==='steps'&&step&&!/^Pr[ée]parer (la cr[èe]me|le sirop|les pains)|^Garnir (g[ée]n[ée]reusement|le dessus)|^Cuisson$|^Finition$/i.test(step[2])){current.text+='\n'+h;continue;}
    if((step||bareStep)&&(!hasIngredientHeading||mode!=='ingredients'||/pr[ée]parer|cuisson|dressage|blanchir|bouillon|liaison|montage|lardons|oignon|carotte|chou|finition|ajout/i.test(step?.[2]??''))){
      mode='steps';current={id:originalId(filename,`step${r.steps.length}`),group:'',title:step?.[2]??`Étape ${h}`,text:'',minutes:'',photos:[]};r.steps.push(current);continue;
    }
    if(mode==='equipment'){r.equipment+=(r.equipment?'\n':'')+clean(line);continue;}
    if(mode==='steps'){
      if(!current){current={id:originalId(filename,`step${r.steps.length}`),group:'',title:'Préparation',text:'',minutes:'',photos:[]};r.steps.push(current);}
      current.text+=(current.text?'\n':'')+clean(line);continue;
    }
    if(mode==='ingredients'){
      if(/^(les pains au chocolat|la cr[èe]me d'amande.*|le sirop d'imbibage|pour la sauce|la viande|les l[ée]gumes.*|la cr[ée]merie.*|viandes\s*:?|l[ée]gumes\s*:?|semoule\s*:?|[ée]pices et autres\s*:?|cr[èe]me mousseline|g[ée]noise|montage|creme patissi[èe]re\s*:?)$/i.test(h)&&!/^[-•☐]/.test(line)){group=h.replace(/:$/,'').trim();continue;}
      let raw=clean(line).replace(/^[-•]\s*/,'');
      if(raw.includes('\t')){const [name,...parts]=raw.split('\t');raw=parts.join(' ').trim()+' '+name.trim();}
      else {const named=raw.match(/^([^:]+):\s*(\d.+)$/);if(named)raw=named[2]+' '+named[1].trim();}
      if(raw){const i=parseIngredient(raw,group);i.id=originalId(filename,`ingredient${r.ingredients.length}`);r.ingredients.push(i);}
    }
  }
  if(/^fraisier$/i.test(title)){
    r.ingredients=[['Crème pâtissière','80 g de jaunes d’œufs'],['Crème pâtissière','90 g de sucre'],['Crème pâtissière','60 g de Maïzena'],['Crème pâtissière','1 gousse de vanille'],['Crème pâtissière','50 cl de lait'],['Génoise','200 g d’œufs'],['Génoise','125 g de sucre'],['Génoise','125 g de farine'],['Crème mousseline','25 cl de crème liquide'],['Montage','500 g de fraises'],['Montage','Sirop de fraise et eau, quantités non précisées']].map(([g,s],i)=>({...parseIngredient(s,g),id:originalId(filename,'fixed'+i)}));
    r.steps=[['Crème pâtissière',original.split('Génoise')[0]],['Génoise',original.split('Génoise')[1]?.split('crème mousseline')[0]??''],['Crème et montage',original.split('crème mousseline')[1]??'']].map(([title,text],i)=>({id:originalId(filename,'fixedstep'+i),group:'',title,text:text.trim(),minutes:'',photos:[]}));
  }
  if(/maf[ée]/i.test(title)){
    const tail=original.indexOf('500g Boeuf');if(tail>=0){for(const [i,line] of original.slice(tail).trim().split('\n').entries())r.ingredients.push({...parseIngredient(line),id:originalId(filename,'tail'+i)});if(r.steps.length)r.steps.at(-1).text=r.steps.at(-1).text.split('500g Boeuf')[0].trim();}
  }
  if(/filet mignon/i.test(title)){for(const s of r.steps)if(s.text.trim()==='7.'){s.text=s.title;s.title='';}}
  // If a line only names a numbered step, keep its content visible as a step.
  for(const s of r.steps) if(!s.text){s.text=s.title;s.title='';}
  if(!r.steps.length)warnings.push('La note ne contient pas d’étapes structurées ; consulter la note d’origine avant de cuisiner.');
  if(/fraisier|maf[ée]|tiramisu/i.test(title))warnings.push('Note partielle : vérifier le déroulement et les ingrédients dans la note d’origine.');
  if(/blanquette/i.test(title))warnings.push('La source contient des quantités différentes entre la liste et les étapes (œufs, beurre, farine). À vérifier.');
  if(/gratin/i.test(title))warnings.push('La source comporte une coquille dans l’assaisonnement. Vérifier la note d’origine.');
  if(/tarte normande/i.test(title))warnings.push('Recette indiquée pour 6 à 8 personnes : choisir une référence avant de recalculer.');
  if(!r.ingredients.length)warnings.push('Liste des ingrédients à compléter.');
  r.importWarning=warnings.join('\n');r.updatedAt=new Date(Number(note.userEditedTimestampUsec??0)/1000||Date.now()).toISOString();
  if(recipes.some(existing=>fold(existing.title)===fold(r.title)))r.title+=' — autre fiche';
  recipes.push(r);details.push({title:r.title,ingredients:r.ingredients.length,steps:r.steps.length,images:0,warnings});
}
await fs.mkdir('public',{recursive:true});
await fs.writeFile('public/seeds.json',JSON.stringify(recipes,null,2));
const report={examinedRecipeNotes:selected.length,imported:recipes.length,images:0,otherNotesExcluded:names.filter(n=>n.endsWith('.json')).length-selected.length,cocotteFound:recipes.some(r=>/cocotte de la mer/i.test(r.title)),details};
await fs.mkdir('docs',{recursive:true});await fs.writeFile('docs/keep-report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({imported:recipes.length,images:0,otherNotesExcluded:report.otherNotesExcluded,cocotteFound:report.cocotteFound,recipes:details.map(r=>({title:r.title,ingredients:r.ingredients,steps:r.steps}))},null,2));
