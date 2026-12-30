import { makeZip, readZip } from './zip.js';
import { winePairingText } from './wine.js';
import { esc, validateRecipe } from './core.js';
import { referencedImages } from './images.js';
import { cleanShopping } from './shopping.js';
import { cleanFridge } from './fridge.js';
const textFields=['title','category','prep','cook','rest','difficulty','equipment','notes','source','photo','photoCredit','originalText','importWarning','caloriesPerPerson','winePairing'];
const tag=(name,value)=>`<${name}>${esc(value)}</${name}>`;
export function recipesXML(recipes) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<popote version="1">${recipes.map(r=>`<recipe id="${esc(r.id)}" servings="${r.servings??''}">${textFields.map(f=>tag(f,f==='winePairing'?winePairingText(r):r[f]??'')).join('')}<ingredients>${r.ingredients.map(i=>`<ingredient id="${esc(i.id)}">${['group','quantity','unit','name','detail'].map(f=>tag(f,i[f])).join('')}</ingredient>`).join('')}</ingredients><steps>${r.steps.map(s=>`<step id="${esc(s.id)}">${['group','title','text','minutes'].map(f=>tag(f,s[f]??'')).join('')}<photos>${(s.photos??[]).map(p=>tag('photo',p)).join('')}</photos></step>`).join('')}</steps></recipe>`).join('')}</popote>`;
}
export function parseXML(xml) {
  if(xml.length>6*1024*1024||/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Document XML non autorisé ou trop volumineux.');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.querySelector('parsererror')||doc.documentElement.tagName!=='popote'||doc.documentElement.getAttribute('version')!=='1') throw new Error('Format XML Popote invalide ou version non prise en charge.');
  const child=(el,name)=>Array.from(el.children).find(c=>c.tagName===name);
  const value=(el,name)=>child(el,name)?.textContent??'';
  const result=Array.from(doc.documentElement.children).map(el=>{
    if(el.tagName!=='recipe') throw new Error('Élément XML inconnu.');
    const r={id:el.getAttribute('id'),servings:el.getAttribute('servings')?Number(el.getAttribute('servings')):null};
    for(const f of textFields) r[f]=value(el,f);
    r.ingredients=Array.from(child(el,'ingredients')?.children??[]).map(i=>Object.fromEntries([['id',i.getAttribute('id')],...['group','quantity','unit','name','detail'].map(f=>[f,value(i,f)])]));
    r.steps=Array.from(child(el,'steps')?.children??[]).map(s=>({id:s.getAttribute('id'),group:value(s,'group'),title:value(s,'title'),text:value(s,'text'),minutes:value(s,'minutes'),photos:Array.from(child(s,'photos')?.children??[]).map(p=>p.textContent)}));
    return validateRecipe(r);
  });
  if(result.length>500||new Set(result.map(r=>r.id)).size!==result.length) throw new Error('Trop de recettes ou identifiants en double.');
  return result;
}
export async function exportArchive(recipes, images, personal=null) {
  const files=new Map([['manifest.json',JSON.stringify({format:'popote',version:1,kind:personal?'backup':'recipes',createdAt:new Date().toISOString(),count:recipes.length},null,2)],['recipes.xml',recipesXML(recipes)]]);
  for(const id of referencedImages(recipes)){
    if(!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(id)) throw new Error('Identifiant photo invalide.');
    const blob=images.get(id);if(!blob) throw new Error('Une photo est manquante.'); files.set(`images/${id}`,blob);
  }
  if(personal) files.set('personal.json',JSON.stringify(personal));
  return makeZip(files);
}
export async function importArchive(file) {
  const files=await readZip(file), decode=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(!files.has('manifest.json')||!files.has('recipes.xml')) throw new Error('Ce ZIP ne contient pas une archive Popote.');
  const manifest=JSON.parse(decode(files.get('manifest.json')));
  if(manifest.format!=='popote'||manifest.version!==1||!['backup','recipes'].includes(manifest.kind)) throw new Error('Version de sauvegarde non reconnue.');
  const recipes=parseXML(decode(files.get('recipes.xml')));
  if(manifest.count!==recipes.length) throw new Error('Le nombre de recettes ne correspond pas au manifeste.');
  const images=new Map();
  for(const id of referencedImages(recipes)) {
    if(!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(id)||!files.has(`images/${id}`)) throw new Error('Photo manquante ou chemin non autorisé.');
    const bytes=files.get(`images/${id}`); if(bytes.length>8*1024*1024) throw new Error('Photo trop volumineuse.');
    const jpeg=bytes[0]===255&&bytes[1]===216, png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71, webp=String.fromCharCode(...bytes.slice(8,12))==='WEBP'&&String.fromCharCode(...bytes.slice(0,4))==='RIFF';
    if(!jpeg&&!png&&!webp) throw new Error('Format de photo non reconnu.');
    images.set(id,new Blob([bytes],{type:jpeg?'image/jpeg':png?'image/png':'image/webp'}));
  }
  let personal=null;
  if(manifest.kind==='backup'&&files.has('personal.json')){
    const p=JSON.parse(decode(files.get('personal.json')));
    // Whitelist only local preferences; never merge arbitrary imported object keys.
    personal={favorites:Array.isArray(p.favorites)?p.favorites.filter(v=>typeof v==='string'):[],categories:Array.isArray(p.categories)?p.categories.filter(v=>typeof v==='string'&&v.length<=80):[],progress:[]};
    if(Array.isArray(p.progress)) for(const item of p.progress) if(item&&typeof item.id==='string') personal.progress.push({id:item.id,ingredients:Array.isArray(item.ingredients)?item.ingredients.filter(v=>typeof v==='string'):[],steps:Array.isArray(item.steps)?item.steps.filter(v=>typeof v==='string'):[],servings:Number.isFinite(item.servings)&&item.servings>0&&item.servings<=1000?item.servings:null});
    if(p.fridge)personal.fridge=cleanFridge(p.fridge);
    if(p.shopping)personal.shopping=cleanShopping(p.shopping,recipes);
  }
  return {recipes,images,personal,manifest};
}

