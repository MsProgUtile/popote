import './core.js';
import { winePairingSection, suggestedWinePairing } from './wine.js';
import { createLayoutPreference } from './layout.js';
import { createAutoUpdates, createUpdateChecks, hasUnfinishedTimers } from './updates.js';
import { APP_VERSION } from './version.js';
import { BRAND, CATEGORIES, uid, fold, esc, clone, blankRecipe, newProgress, ingredientLine, matches, move, clock, validateRecipe } from './core.js';
import { readAll, write } from './db.js';
import { preparePhoto, referencedImages, builtinImageIds } from './images.js';
import { energyBadge, energySection } from './nutrition.js';
import { exportArchive, importArchive } from './archive.js';
import { shoppingChecklistFile, recipeChecklistFile } from './checklist-export.js';
import { exportFilename, shoppingFilename } from './export-filenames.js';
import { supportsFileShare, invokeFileShare, shareFileOrFallback } from './sharing.js';
import { CATALOG_REVISION, updateCatalog } from './catalog.js';
import { cleanShopping, reconcileShopping, buildShoppingList, shoppingPage, shoppingText } from './shopping.js';
import { SHOPPING_STORES, shoppingAssistantText } from './shopping-assistant.js';
import { cleanFridge, fridgePage, fridgeResults, fridgeCatalog, fridgeMatchesSearch, addFridgeMissing } from './fridge.js';
let fridgeSearch='',fridgePickerOpen=true,fridgeRecipeCategory='';
let shoppingPickerOpen=false,shoppingSearch='';
const shoppingOpenGroups=new Set();
const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./styles.css',import.meta.url).href;document.head.append(style);
const base=new URL('../',import.meta.url);
const icons={
  fridge:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M8 5v2m0 7v3"/>',
  cart:'<path d="M3 3h2l3 12h11l3-9H6M9 21h.01M19 21h.01"/>',
  pot:'<path d="M5 10h14v4a7 7 0 0 1-14 0zM3 10h18M2 13h3m14 0h3M10 6c-3-3 3-3 0-6m5 6c-3-3 3-3 0-6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  people:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m3 11v-3a6 6 0 0 0-3-5"/>',
  book:'<path d="M12 6v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2Z"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  back:'<path d="m14 5-7 7 7 7"/>',
  edit:'<path d="m15 4 5 5M3 21l5-1L21 7a3.5 3.5 0 0 0-5-5L3 15Z"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  check:'<path d="m5 12 4 4L20 5"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  leaf:'<path d="M20 3C8 2 3 7 5 14c2 6 13 9 15-11ZM4 21l10-12"/>',
  cake:'<path d="M3 20h18V10H3zM3 14c3 4 5-4 9 0s6-3 9 0M12 10V5m0-4c-4 4 4 4 0 0"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 3 2 3v4l4 1 3 3 3-3 4-1v-4l2-3-2-3-3-1-1-3z"/>',
  up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 8V3H3v12h5"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4v14H3Z"/><circle cx="12" cy="13" r="4"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 18 6-6 4 4 3-3 5 5"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="m7 4 14 8-14 8Z"/>',
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]??icons.pot}</svg>`;
let state,images=new Map(),urls=new Map(),route='',draft=null,dirty=false,search='',category='',favoritesOnly=false,wake=null,kitchen=false,promptInstall=null,registration=null;
let pendingImages=new Map(),queue=Promise.resolve(),audio=null,pendingWrites=0,activeActions=0,lastInteraction=0,updateMessage='',appReady=false;
const app=document.querySelector('#app'),modal=document.querySelector('#modal');
const urlFor=id=>{if(!id)return '';if(!urls.has(id)){const blob=pendingImages.get(id)??images.get(id);if(blob)urls.set(id,URL.createObjectURL(blob));}return urls.get(id)??'';};
function toast(message,error=false){const el=document.createElement('div');el.className='toast'+(error?' error':'');el.textContent=message;document.querySelector('#toasts').append(el);setTimeout(()=>el.remove(),error?8000:4500);}
function commit(mutator,additions=new Map()){
  pendingWrites++;
  const task=queue.then(async()=>{
    const next=clone(state);mutator(next);
    const referenced=referencedImages(next.recipes),removed=[...images.keys()].filter(id=>!referenced.has(id));
    const needed=new Map([...additions].filter(([id])=>referenced.has(id)));
    await write(next,needed,removed);state=next;
    for(const [id,blob] of needed)images.set(id,blob);
    for(const id of removed){images.delete(id);if(urls.has(id))URL.revokeObjectURL(urls.get(id));urls.delete(id);}
  }).finally(()=>{pendingWrites--;});queue=task.catch(()=>{});return task;
}
function resolveRecipeId(id){const seen=new Set();while(state.recipeAliases?.[id]&&!seen.has(id)){seen.add(id);id=state.recipeAliases[id];}return id;}
function getRecipe(){return state.recipes.find(r=>r.id===resolveRecipeId(route.split('/')[1]));}
function progressFor(id){return state.progress[id]??newProgress();}
function allCategories(){return [...new Set([...CATEGORIES,...state.categories,...state.recipes.map(r=>r.category)])].filter(Boolean);}
function placeholder(recipe){return `<div class="placeholder ${recipe.category==='Dessert'?'dessert':recipe.category==='Soupe'?'soup':''}">${icon(recipe.category==='Dessert'?'cake':'pot')}</div>`;}
function photo(recipe,klass=''){
  const src=urlFor(recipe.photo);
  if(!src)return `<div class="${klass}">${placeholder(recipe)}</div>`;
  return `<button type="button" class="${klass} photo-open" data-photo-id="${esc(recipe.photo)}" data-photo-title="${esc(recipe.title)}" data-photo-credit="${esc(recipe.photoCredit??'')}" aria-label="Agrandir la photo : ${esc(recipe.title)}"><img src="${esc(src)}" alt="${esc(recipe.title)}" loading="lazy">${klass==='detail-cover'&&recipe.photoCredit?`<span class="photo-credit">${esc(recipe.photoCredit)}</span>`:''}</button>`;
}
const photoViewer=document.createElement('dialog');
photoViewer.className='photo-viewer';photoViewer.setAttribute('aria-labelledby','photo-viewer-title');
photoViewer.innerHTML=`<div class="photo-viewer-top"><h2 id="photo-viewer-title"></h2><button type="button" class="icon-button" aria-label="Fermer la photo">${icon('close')}</button></div><img class="photo-viewer-image" alt=""><p class="photo-viewer-credit"></p>`;
document.body.append(photoViewer);
let photoOpener=null;
function openPhoto(button){
  const src=urlFor(button.dataset.photoId);if(!src)return;
  photoOpener=button;
  const title=button.dataset.photoTitle||'Photo de la recette',image=photoViewer.querySelector('img');
  photoViewer.querySelector('h2').textContent=title;image.alt=title;image.src=src;
  const credit=photoViewer.querySelector('p');credit.textContent=button.dataset.photoCredit||'';credit.hidden=!credit.textContent;
  document.body.classList.add('photo-viewing');photoViewer.showModal();
}
photoViewer.querySelector('button').addEventListener('click',()=>photoViewer.close());
photoViewer.addEventListener('click',event=>{
  if(event.target!==photoViewer)return;
  const bounds=photoViewer.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)photoViewer.close();
});
photoViewer.addEventListener('close',()=>{
  document.body.classList.remove('photo-viewing');photoViewer.querySelector('img').removeAttribute('src');
  if(photoOpener?.isConnected)photoOpener.focus({preventScroll:true});photoOpener=null;
});
function header(){return `<header class="app-header"><div class="header-inner"><button class="brand" data-action="home" aria-label="Popote, accueil"><img src="${base}icon.svg" alt=""><span class="brand-name">${BRAND.name}</span></button><span class="brand-sub">Le carnet à partager</span><div class="header-actions"><button class="icon-button wide-favorites" data-action="favorites" aria-label="Mes favoris">${icon('heart')}</button><button class="icon-button" data-action="fridge" aria-label="Mon frigo">${icon('fridge')}</button><button class="icon-button" data-action="shopping" aria-label="Ma liste de courses">${icon('cart')}</button><span class="pill ${navigator.onLine?'online':'offline'}" id="network"><span class="dot"></span>${navigator.onLine?'Votre carnet, toujours avec vous':'Hors connexion'}</span><button class="icon-button" data-action="settings" aria-label="Sauvegarde et réglages">${icon('settings')}</button><button class="button" data-action="new">${icon('plus')} Une recette</button></div></div></header><div id="app-update-status" class="update-notice" role="status" aria-live="polite" ${updateMessage?'':'hidden'}>${esc(updateMessage)}</div>`;}
function nav(){return `<nav class="bottom-nav" aria-label="Navigation principale"><button data-action="home" class="${!favoritesOnly&&!draft&&route==='home'?'active':''}">${icon('book')}Mon carnet</button><button data-action="favorites" class="${favoritesOnly?'active':''}">${icon('heart')}Favoris</button><button data-action="new" class="add-nav">${icon('plus')}Créer</button><button data-action="fridge" class="${route==='fridge'?'active':''}">${icon('fridge')}Mon frigo</button><button data-action="settings">${icon('more')}Plus</button></nav>`;}
function card(r){return `<article class="recipe-card"><div class="recipe-link">${photo(r,'recipe-thumb')}<a class="recipe-info" href="#recipe/${esc(r.id)}" data-nav><span class="category-label">${esc(r.category)}</span><h3>${esc(r.title)}</h3><div class="recipe-meta">${r.prep||r.cook?`<span>${icon('clock')}${esc(r.prep||r.cook)}</span>`:''}<span>${icon('people')}${r.servings?`${r.servings} pers.`:'À préciser'}</span>${energyBadge(r)}</div></a></div><button class="favorite ${state.favorites.includes(r.id)?'selected':''}" data-action="favorite" data-id="${esc(r.id)}" aria-label="${state.favorites.includes(r.id)?'Retirer des favoris':'Ajouter aux favoris'} : ${esc(r.title)}" aria-pressed="${state.favorites.includes(r.id)}">${icon('heart')}</button></article>`;}
function filtered(){return state.recipes.filter(r=>matches(r,search,category,favoritesOnly,state.favorites)).sort((a,b)=>a.title.localeCompare(b.title,'fr'));}
function results(){const list=filtered();return list.length?list.map(card).join(''):`<div class="empty">${icon(favoritesOnly?'heart':'search')}<h2>${favoritesOnly?'Vos petits coups de cœur':'Rien dans le carnet… pour l’instant'}</h2><p>${favoritesOnly?'Touchez le cœur d’une recette pour la retrouver ici.':'Essayez un autre mot, ou ajoutez votre recette.'}</p><button class="button secondary" data-action="new">${icon('plus')}Créer une recette</button></div>`;}
function home(){return `<main id="main"><section class="hero"><div><span class="eyebrow">Un peu de vous dans chaque plat</span><h1>${favoritesOnly?'Vos recettes<br><em>coup de cœur.</em>':'Les bonnes recettes<br>font les <em>beaux moments.</em>'}</h1><p>Un carnet à garder près de soi.<br>Et de bonnes choses à partager.</p></div><div class="hero-stamp" aria-hidden="true">${icon('pot')}<span>FAIT AVEC AMOUR</span></div></section><div class="toolbar"><div class="search-wrap">${icon('search')}<label class="sr-only" for="search">Rechercher une recette ou un ingrédient</label><input id="search" type="search" placeholder="Une recette, un ingrédient…" value="${esc(search)}" autocomplete="off"></div><button class="button secondary" data-action="import">${icon('download')}Importer un ZIP</button></div><div class="filters" aria-label="Catégories"><button class="chip ${!category?'active':''}" data-action="category" data-category="" aria-pressed="${!category}">Toutes les recettes</button>${allCategories().map(c=>`<button class="chip ${category===c?'active':''}" data-action="category" data-category="${esc(c)}" aria-pressed="${category===c}">${esc(c)}</button>`).join('')}</div><div class="shopping-invite"><button class="button secondary" data-action="fridge">${icon('fridge')}Mon frigo</button><button class="button secondary" data-action="shopping">${icon('cart')}Préparer mes courses</button></div><div class="section-heading"><h2>${favoritesOnly?'Mes favoris':'Mon carnet'}<span class="count" id="recipe-count">${filtered().length} recette${filtered().length>1?'s':''}</span></h2><button class="text-button" data-action="export-select" style="font-size:12px">Exporter</button></div><div class="recipes-grid" id="recipe-results">${results()}</div><p class="footnote">${icon('leaf')} Vos recettes restent sur cet appareil. Pensez à sauvegarder votre carnet.</p></main>`;}
function detail(r){
  const p=progressFor(r.id),people=p.servings??r.servings,done=r.ingredients.filter(i=>p.ingredients.includes(i.id)).length;let igroup=null,sgroup=null;
  return `<main id="main"><a class="back" href="#home" data-nav>${icon('back')}Revenir au carnet</a><section class="detail-top">${photo(r,'detail-cover')}<div class="detail-title"><span class="eyebrow">${esc(r.category)} · Le carnet familial</span><h1>${esc(r.title)}</h1><div class="detail-tags">${[['Préparation',r.prep],['Cuisson',r.cook],['Repos',r.rest]].filter(([,v])=>v).map(([label,v])=>`<span class="pill">${icon('clock')}${label} : ${esc(v)}</span>`).join('')}${r.difficulty?`<span class="pill">${esc(r.difficulty)}</span>`:''}</div><div class="detail-actions"><button class="button secondary" data-action="shopping-add" data-id="${esc(r.id)}">${icon('cart')}Ajouter aux courses</button><button class="button" data-action="share" data-id="${esc(r.id)}">${icon('share')}Partager la recette</button><button class="button secondary" data-action="export-zip" data-id="${esc(r.id)}">${icon('download')}Télécharger le ZIP</button><button class="button ghost" data-action="edit">${icon('edit')}Modifier</button><button class="icon-button favorite-detail ${state.favorites.includes(r.id)?'selected':''}" data-action="favorite" data-id="${esc(r.id)}" aria-label="${state.favorites.includes(r.id)?'Retirer des favoris':'Ajouter aux favoris'}" aria-pressed="${state.favorites.includes(r.id)}">${icon('heart')}</button><button class="icon-button" data-action="recipe-more" aria-label="Autres actions de la recette">${icon('more')}</button></div><div class="jump-links"><a href="#ingredients" data-scroll="ingredients">La liste de courses</a><a href="#preparation" data-scroll="preparation">La préparation</a></div></div></section><div class="detail-content">${energySection(r,people)}${r.importWarning?`<details class="original-note"><summary>Cette note de famille contient des points à vérifier</summary><p class="prose">${esc(r.importWarning)}</p></details>`:''}<div class="kitchen-bar">${icon('pot')}<div><strong>On passe en cuisine ?</strong><p id="wake-status">${kitchen?(wake?'L’écran reste allumé pendant la préparation.':'Mode cuisine actif ; maintien de l’écran non disponible.'):'Gardez votre recette sous les yeux.'}</p></div><button class="button small" data-action="kitchen" aria-pressed="${kitchen}">${kitchen?'Désactiver':'Mode cuisine'}</button></div><section class="recipe-section" id="ingredients"><div class="section-title"><div><h2>La liste de courses</h2><p id="ingredient-count">${done} / ${r.ingredients.length} ingrédient${r.ingredients.length>1?'s':''} coché${done>1?'s':''}</p></div>${r.servings?`<div class="serving-control" aria-label="Nombre de personnes"><button data-action="servings" data-delta="-1" aria-label="Une personne de moins">−</button><label class="sr-only" for="servings">Personnes</label><input id="servings" inputmode="numeric" type="number" min="1" max="1000" value="${people}"><span class="mini-note">pers.</span><button data-action="servings" data-delta="1" aria-label="Une personne de plus">+</button></div>`:'<span class="pill">Portions à préciser dans Modifier</span>'}</div>${r.servings&&people!==r.servings?'<p class="mini-note">Quantités arrondies pour faciliter la cuisine.</p>':''}<div id="ingredient-list">${r.ingredients.map(i=>{let group='';if(i.group!==igroup){igroup=i.group;if(igroup)group=`<h3 class="group-title">${esc(igroup)}</h3>`;}return group+`<label class="check-row"><input type="checkbox" data-check="ingredient" data-id="${esc(i.id)}" ${p.ingredients.includes(i.id)?'checked':''}><span class="ingredient-text">${esc(ingredientLine(i,r.servings,people,r.category))}</span></label>`;}).join('')||'<p class="mini-note">Ajoutez les ingrédients en modifiant la recette.</p>'}</div><div class="progress-track" aria-hidden="true"><span id="ingredient-progress" style="width:${r.ingredients.length?done/r.ingredients.length*100:0}%"></span></div></section>${r.equipment?`<section class="recipe-section"><h2>À portée de main</h2><p class="prose">${esc(r.equipment)}</p></section>`:''}<section class="recipe-section" id="preparation"><div class="section-title"><div><h2>À vous de jouer</h2><p>Toutes les étapes, à votre rythme.</p></div></div>${r.steps.map((s,index)=>{let group='';if(s.group!==sgroup){sgroup=s.group;if(sgroup)group=`<h3 class="group-title">${esc(sgroup)}</h3>`;}return group+`<article class="step ${p.steps.includes(s.id)?'completed':''}" id="step-${esc(s.id)}"><span class="step-number" aria-hidden="true">${index+1}</span><div>${s.title?`<h3>${esc(s.title)}</h3>`:''}<div class="prose">${esc(s.text)}</div>${s.photos?.length?`<div class="step-photos">${s.photos.map(id=>`<button type="button" class="photo-open" data-photo-id="${esc(id)}" data-photo-title="${esc(r.title)} — étape ${index+1}" aria-label="Agrandir la photo de l’étape ${index+1}"><img src="${esc(urlFor(id))}" alt="Photo de l’étape ${index+1}" loading="lazy"></button>`).join('')}</div>`:''}<div class="step-actions"><label class="check-row"><input type="checkbox" data-check="step" data-id="${esc(s.id)}" ${p.steps.includes(s.id)?'checked':''}><span>Étape terminée</span></label><button class="button ghost small" data-action="timer" data-step="${esc(s.id)}">${icon('clock')}${s.minutes?esc(s.minutes)+' min':'Minuteur'}</button></div></div></article>`;}).join('')||'<p class="prose">Cette note ne contient pas encore d’étapes. Vous pouvez les ajouter avec « Modifier ».</p>'}</section>${winePairingSection(r)}${r.notes?`<section class="recipe-section"><h2>Les petits secrets</h2><p class="prose">${esc(r.notes)}</p></section>`:''}${r.originalText?`<details class="original-note"><summary>Lire la note d’origine</summary><div class="prose">${esc(r.originalText)}</div></details>`:''}${r.source?`<p class="footnote">${icon('book')}${esc(r.source)}</p>`:''}</div></main>`;
}
function field(label,key,value,extra=''){return `<label class="field ${extra.includes('full')?'full':''}">${label}<input data-field="${key}" value="${esc(value)}" ${extra.replace('full','')}></label>`;}
function smallField(label,collection,index,key,value,extra=''){return `<label class="field ${extra.includes('full')?'full':''}">${label}<input data-collection="${collection}" data-index="${index}" data-field="${key}" value="${esc(value)}" ${extra.replace('full','')}></label>`;}
function photoButtons(index=null){return `<div class="photo-actions"><button type="button" class="button secondary small" data-action="add-photo" ${index!==null?`data-step-index="${index}"`:''}>${icon('image')}Galerie</button><button type="button" class="button ghost small" data-action="camera" ${index!==null?`data-step-index="${index}"`:''}>${icon('camera')}Prendre une photo</button>${index===null&&draft.photo?'<button type="button" class="text-button" data-action="remove-cover">Retirer</button>':''}</div>`;}
function rowActions(collection,index,length){return `<div class="row-actions"><button type="button" data-action="move" data-collection="${collection}" data-index="${index}" data-delta="-1" aria-label="Monter ${collection==='ingredients'?'l’ingrédient':'l’étape'} ${index+1}" ${!index?'disabled':''}>${icon('up')}</button><button type="button" data-action="move" data-collection="${collection}" data-index="${index}" data-delta="1" aria-label="Descendre ${collection==='ingredients'?'l’ingrédient':'l’étape'} ${index+1}" ${index===length-1?'disabled':''}>${icon('down')}</button><button type="button" class="remove" data-action="remove-row" data-collection="${collection}" data-index="${index}" aria-label="Supprimer ${collection==='ingredients'?'l’ingrédient':'l’étape'} ${index+1}">${icon('trash')}</button></div>`;}
function editor(){return `<main id="main"><a class="back" href="#home" data-nav>${icon('back')}Revenir au carnet</a><div class="editor-header"><div><span class="eyebrow">À transmettre, à refaire, à savourer</span><h1>${state.recipes.some(r=>r.id===draft.id)?'Votre recette':'Une nouvelle recette'}</h1></div></div><form id="recipe-form"><section class="recipe-section"><div class="section-title"><h2>L’essentiel</h2></div><div class="form-grid">${field('Titre de la recette','title',draft.title,'required maxlength="300" full')}<label class="field">Catégorie<select data-field="category" aria-label="Catégorie">${allCategories().map(c=>`<option ${draft.category===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>${field('Nombre de personnes de référence','servings',draft.servings??'','type="number" min="1" max="1000" placeholder="Non précisé"')}${field('Calories par personne (kcal, facultatif)','caloriesPerPerson',draft.caloriesPerPerson??'','type="number" min="0" max="100000" step="1" placeholder="Calcul automatique"')}${field('Préparation','prep',draft.prep,'placeholder="Ex. 20 min"')}${field('Cuisson','cook',draft.cook,'placeholder="Ex. 45 à 60 min"')}${field('Repos','rest',draft.rest,'placeholder="Ex. 2 h"')}${field('Difficulté (facultatif)','difficulty',draft.difficulty,'placeholder="Ex. Facile"')}<div class="field full"><span>Photo principale</span>${draft.photo?`<button type="button" class="editor-photo photo-open" data-photo-id="${esc(draft.photo)}" data-photo-title="${esc(draft.title||'Photo principale')}" aria-label="Agrandir la photo principale"><img src="${esc(urlFor(draft.photo))}" alt="Photo principale"></button>`:''}${photoButtons()}</div><label class="field full">Matériel nécessaire<textarea data-field="equipment" placeholder="Une cocotte, un fouet…">${esc(draft.equipment)}</textarea></label></div></section><section class="recipe-section"><div class="section-title"><div><h2>Les ingrédients</h2><p>Les quantités seront adaptées au nombre de personnes.</p></div></div><p class="editor-sub">Utilisez le champ « Groupe » pour réunir les ingrédients : pour la sauce, pour la garniture… Laissez-le vide si vous n’en avez pas besoin.</p>${draft.ingredients.map((i,n)=>`<div class="editor-row"><div class="ingredient-fields">${smallField('Quantité','ingredients',n,'quantity',i.quantity,'placeholder="250"')}${smallField('Unité','ingredients',n,'unit',i.unit,'placeholder="g, cl…"')}${smallField('Ingrédient','ingredients',n,'name',i.name,'required placeholder="Crème fraîche"')}${smallField('Groupe (facultatif)','ingredients',n,'group',i.group,'full placeholder="Pour la sauce"')}${smallField('Précisions (facultatif)','ingredients',n,'detail',i.detail,'full placeholder="Entière, coupé en dés…"')}</div>${rowActions('ingredients',n,draft.ingredients.length)}</div>`).join('')}<button type="button" class="button secondary" data-action="add-ingredient">${icon('plus')}Ajouter un ingrédient</button></section><section class="recipe-section"><div class="section-title"><div><h2>La préparation</h2><p>Chaque étape peut avoir ses photos et son minuteur.</p></div></div>${draft.steps.map((s,n)=>`<div class="editor-row"><span class="eyebrow">Étape ${n+1}</span><div class="form-grid" style="margin-top:12px">${smallField('Titre (facultatif)','steps',n,'title',s.title,'full placeholder="Préparer la sauce"')}<label class="field full">Instructions<textarea data-collection="steps" data-index="${n}" data-field="text" required placeholder="Décrivez cette étape…">${esc(s.text)}</textarea></label>${smallField('Groupe (facultatif)','steps',n,'group',s.group,'placeholder="Préparation du poisson"')}${smallField('Minuteur en minutes (facultatif)','steps',n,'minutes',s.minutes,'type="number" min="0.0167" max="1440" step="any"')}<div class="field full"><span>Photos de l’étape</span>${s.photos?.length?`<div class="step-photos">${s.photos.map(id=>`<div class="photo-mini-wrap"><button type="button" class="photo-open" data-photo-id="${esc(id)}" data-photo-title="Photo de l’étape ${n+1}" aria-label="Agrandir la photo de l’étape ${n+1}"><img src="${esc(urlFor(id))}" alt="Photo de l’étape ${n+1}"></button><button type="button" data-action="remove-step-photo" data-step-index="${n}" data-photo="${esc(id)}" aria-label="Retirer la photo">×</button></div>`).join('')}</div>`:''}${photoButtons(n)}</div></div>${rowActions('steps',n,draft.steps.length)}</div>`).join('')}<button type="button" class="button secondary" data-action="add-step">${icon('plus')}Ajouter une étape</button></section><section class="recipe-section"><div class="form-grid"><label class="field full">Notes et astuces<textarea data-field="notes">${esc(draft.notes)}</textarea></label><label class="field full">Accord mets et vin<textarea data-field="winePairing" maxlength="2000" placeholder="${esc(suggestedWinePairing(draft))}">${esc(draft.winePairing??'')}</textarea><span class="mini-note">Laissez vide pour une proposition adaptée automatiquement à la recette.</span></label>${field('Source (facultatif)','source',draft.source,'full placeholder="Recette de famille, livre, site…"')}</div></section><div class="save-bar"><span id="draft-status">${dirty?'Modifications à enregistrer':'Votre recette, à votre façon.'}</span><div class="save-actions"><button type="button" class="button ghost" data-action="cancel-edit">Annuler</button><button type="submit" class="button">${icon('check')}Enregistrer</button></div></div></form></main>`;}

function filterShoppingRecipes(){
  const query=fold(shoppingSearch);
  for(const row of document.querySelectorAll('[data-shop-filter]'))row.hidden=!row.dataset.shopFilter.includes(query);
  for(const group of document.querySelectorAll('[data-shop-group]')){
    group.hidden=![...group.querySelectorAll('[data-shop-filter]')].some(row=>!row.hidden);
    group.open=Boolean(query)||shoppingOpenGroups.has(group.dataset.shopGroup);
  }
}
document.addEventListener('toggle',event=>{
  const group=event.target;
  if(!group.matches?.('[data-shop-group]')||shoppingSearch)return;
  if(group.open)shoppingOpenGroups.add(group.dataset.shopGroup);else shoppingOpenGroups.delete(group.dataset.shopGroup);
},true);

function filterFridgeInventory(){
  const rows=[...document.querySelectorAll('[data-fridge-filter]')];
  for(const row of rows)row.hidden=!fridgeMatchesSearch(row.dataset.fridgeFilter,fridgeSearch);
  for(const heading of document.querySelectorAll('[data-fridge-category]'))heading.hidden=!rows.some(row=>!row.hidden&&row.dataset.fridgeRowCategory===heading.dataset.fridgeCategory);
  const empty=document.querySelector('#fridge-no-match');if(empty)empty.hidden=rows.some(row=>!row.hidden);
}
function refreshFridgeResults(){
  document.querySelector('#fridge-results').innerHTML=fridgeResults(state.recipes,state.fridge,card,fridgeRecipeCategory);
  const f=cleanFridge(state.fridge),items=fridgeCatalog(state.recipes).filter(i=>f.includeCondiments||!i.condiment);
  document.querySelector('#fridge-count').textContent=items.filter(i=>f.checked.includes(i.key)).length+' / '+items.length+' cochés';
}
function render(){
  if(route.startsWith('edit/')||route==='new'){
    if(!draft){const original=state.recipes.find(r=>r.id===resolveRecipeId(route.split('/')[1]));draft=original?clone(original):blankRecipe();pendingImages=new Map();dirty=false;}
    app.innerHTML=header()+editor()+nav();
  } else if(route==='fridge'){
    app.innerHTML=header()+fridgePage(state.recipes,state.fridge,icon,card,fridgeSearch,fridgePickerOpen,fridgeRecipeCategory)+nav();filterFridgeInventory();
  } else if(route==='shopping'){
    app.innerHTML=header()+shoppingPage(state.recipes,state.shopping,icon,shoppingPickerOpen,shoppingSearch,shoppingOpenGroups)+nav();
    filterShoppingRecipes();
  } else if(route.startsWith('recipe/')){
    const r=getRecipe();app.innerHTML=header()+(r?detail(r):'<main id="main"><h1>Recette introuvable</h1><a href="#home" data-nav>Revenir au carnet</a></main>')+nav();
  }else app.innerHTML=header()+home()+nav();
  app.insertAdjacentHTML('beforeend',`<footer class="app-footer">Popote · version ${esc(APP_VERSION)}</footer>`);
}
async function discard(){if(dirty&&!await confirmDialog('Quitter la recette ?','Vos dernières modifications ne sont pas encore enregistrées.','Quitter'))return false;draft=null;dirty=false;for(const id of pendingImages.keys()){if(urls.has(id))URL.revokeObjectURL(urls.get(id));urls.delete(id);}pendingImages.clear();return true;}
async function navigate(hash){if(draft&&!await discard())return;const target=hash.replace(/^#/,'');if(location.hash==='#'+target){route=target;render();}else location.hash=target;window.scrollTo(0,0);}
function dialogForm(title,body,label,handler,{cancel='Annuler',danger=false}={}){
  if(modal.open)modal.close();
  modal.innerHTML=`<form class="dialog-inner"><div class="dialog-top"><h2>${esc(title)}</h2><button type="button" class="icon-button" data-dialog-close aria-label="Fermer">${icon('close')}</button></div><div class="dialog-body">${body}</div><div class="dialog-actions">${cancel?`<button type="button" class="button ghost" data-dialog-close>${esc(cancel)}</button>`:''}${label?`<button type="submit" class="button ${danger?'danger':''}">${esc(label)}</button>`:''}</div></form>`;
  const form=modal.querySelector('form');
  modal.querySelectorAll('[data-dialog-close]').forEach(button=>button.onclick=()=>modal.close());
  form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('button[type=submit]');if(button)button.disabled=true;try{const result=await handler(new FormData(form));if(result!==false&&modal.querySelector('form')===form)modal.close();}catch(error){toast(error.message,true);}finally{if(button)button.disabled=false;}};
  modal.showModal();return form;
}
function confirmDialog(title,message,label='Confirmer'){return new Promise(resolve=>{dialogForm(title,`<p>${esc(message)}</p>`,label,()=>resolve(true));modal.addEventListener('close',()=>resolve(false),{once:true});});}
function markDirty(){dirty=true;const el=document.querySelector('#draft-status');if(el){el.textContent='Modifications à enregistrer';el.classList.add('draft-warning');}}
function saveDraft(){return commit(next=>{
  validateRecipe(draft);draft.updatedAt=new Date().toISOString();const index=next.recipes.findIndex(r=>r.id===draft.id);
  if(index<0)next.recipes.push(clone(draft));else next.recipes[index]=clone(draft);
  const p=next.progress[draft.id];if(p){p.ingredients=p.ingredients.filter(id=>draft.ingredients.some(i=>i.id===id));p.steps=p.steps.filter(id=>draft.steps.some(s=>s.id===id));}
},new Map([...pendingImages].filter(([id])=>referencedImages([draft]).has(id))));}
async function choosePhoto(index,camera=false){
  const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif';if(camera)input.setAttribute('capture','environment');
  input.id='photo-picker';input.hidden=true;document.querySelector('#photo-picker')?.remove();document.body.append(input);input.oncancel=()=>input.remove();
  input.onchange=async()=>{if(!input.files?.[0])return;try{const image=await preparePhoto(input.files[0]);pendingImages.set(image.id,image.blob);if(index===undefined)draft.photo=image.id;else(draft.steps[index].photos??=[]).push(image.id);markDirty();render();}catch(error){toast(error.message,true);}finally{input.remove();}};
  input.click();
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function readyDownload(form,selector,file){
  const link=form.querySelector(selector),url=URL.createObjectURL(file);
  link.href=url;link.download=file.name;
  // Retain links as long as their dialog is open, including after a cancelled
  // share. Ignore a queued close event belonging to the previous dialog.
  const release=()=>{if(modal.open&&modal.contains(form))return;modal.removeEventListener('close',release);setTimeout(()=>URL.revokeObjectURL(url),60000);};
  modal.addEventListener('close',release);
}
function readyFileShare(form,selector,file){
  const button=form.querySelector(selector);if(!button)return;
  button.onclick=async()=>{
    button.disabled=true;
    try{const result=await invokeFileShare(file);if(result==='unavailable')form.querySelector('[data-share-status]').textContent='Ce navigateur refuse le partage de ce fichier. Téléchargez-le ci-dessous, puis ouvrez Mes fichiers → Téléchargements et utilisez Partager.';}
    finally{button.disabled=false;}
  };
}
async function exportRecipes(recipes,personal=false){
  const backup=personal?{favorites:state.favorites,categories:state.categories,progress:Object.entries(state.progress).map(([id,p])=>({id,...p})),shopping:reconcileShopping(state.shopping,state.recipes),fridge:cleanFridge(state.fridge)}:null;
  const blob=await exportArchive(recipes,images,backup),name=exportFilename(personal?'sauvegarde-popote':recipes.length===1?'recette':'recettes',personal?[]:recipes,'zip');
  const file=new File([blob],name,{type:'application/zip'}),canShare=supportsFileShare(file);
  const form=dialogForm(personal?'Votre sauvegarde est prête':'Votre ZIP est prêt',`<p>${recipes.length} recette${recipes.length>1?'s':''}, avec les photos.</p><p class="mini-note">${(blob.size/1024/1024).toLocaleString('fr-FR',{maximumFractionDigits:1})} Mo — Archive complète à importer dans Popote.</p><p data-share-status role="status">${canShare?'Partagez le fichier ou enregistrez-le sur votre appareil.':'Pour envoyer ce ZIP : téléchargez-le, puis ouvrez Mes fichiers → Téléchargements, sélectionnez le ZIP et touchez Partager (WhatsApp, mail…).'} </p><div class="settings-options"><a class="button" id="download-ready">${icon('download')}Enregistrer le ZIP sur mon appareil</a>${canShare?`<button type="button" class="button secondary" id="share-zip-ready">${icon('share')}Partager le ZIP</button>`:''}</div>`,null,null,{cancel:'Fermer'});
  readyDownload(form,'#download-ready',file);
  readyFileShare(form,'#share-zip-ready',file);
}

function shoppingHtmlFile(){
  return shoppingChecklistFile(state.recipes,state.shopping);
}
function shareShopping(){
  return shareFileOrFallback(shoppingHtmlFile(),file=>downloadShopping(file,true));
}
function downloadShopping(file=shoppingHtmlFile(),shareUnavailable=false){
  const canShare=supportsFileShare(file);
  const form=dialogForm('Emporter ma liste de courses',`<p>Le fichier HTML contient de vraies cases à cocher : les produits cochés sont barrés et grisés. Il s’ouvre sans Popote, dans un navigateur ou un lecteur HTML compatible, même hors connexion.</p><p class="mini-note">Pour garder les cases cochées après fermeture, utilisez « Enregistrer une copie cochée » dans le fichier. Chaque destinataire dispose de sa propre copie.</p><p data-share-status role="status">${shareUnavailable?'Le partage direct du fichier HTML n’a pas abouti sur ce navigateur. Vous pouvez le télécharger puis le joindre comme document.':canShare?'Partagez le fichier directement ou téléchargez-le.':'Pour le partager : téléchargez-le, puis joignez le fichier HTML à votre message depuis Téléchargements. Certaines messageries limitent les fichiers HTML.'}</p><div class="settings-options">${canShare?`<button type="button" class="button" id="share-checklist">${icon('share')}Partager la liste à cocher</button>`:''}<a class="button secondary" id="download-checklist">${icon('download')}Télécharger la liste à cocher (.html)</a></div>`,null,null,{cancel:'Fermer'});
  readyDownload(form,'#download-checklist',file);
  readyFileShare(form,'#share-checklist',file);
}

function shoppingAssistantDialog(){
  if(!shoppingAssistantText(state.recipes,state.shopping)){toast('Tous les achats sont déjà cochés.');return;}
  const form=dialogForm('Préparer avec une IA',`<p>Choisissez une enseigne, puis copiez le prompt et la liste dans votre IA, ou joignez le fichier texte complet.</p><label class="field">Enseigne<select id="assistant-store">${SHOPPING_STORES.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></label><p class="mini-note">Les achats déjà cochés sont exclus. Popote ne détecte pas les IA installées : le téléphone propose les applications qui acceptent le partage de fichier. La préparation du panier dépend des capacités de l’IA ; la commande reste à valider par vous.</p><label class="field">Prompt et liste complète<textarea id="assistant-prompt" readonly rows="9"></textarea></label><p data-share-status role="status"></p><div class="settings-options"><button type="button" class="button" id="assistant-share">${icon('share')}Partager le fichier</button><button type="button" class="button secondary" id="assistant-copy">${icon('copy')}Copier le prompt et la liste</button><button type="button" class="button secondary" id="assistant-download">${icon('download')}Télécharger le fichier</button></div>`,null,null,{cancel:'Fermer'});
  let file,text;
  const refresh=()=>{
    text=shoppingAssistantText(state.recipes,state.shopping,form.querySelector('#assistant-store').value);
    file=new File([text],shoppingFilename(state.recipes,state.shopping,'txt',new Date(),'courses-ia'),{type:'text/plain'});
    form.querySelector('#assistant-prompt').value=text;
    form.querySelector('#assistant-share').hidden=!supportsFileShare(file);
    form.querySelector('[data-share-status]').textContent=supportsFileShare(file)?'Choisissez votre IA si elle apparaît dans le menu de partage.':'Copiez le texte dans votre IA, ou téléchargez le fichier pour le joindre.';
  };
  form.querySelector('#assistant-store').onchange=refresh;
  form.querySelector('#assistant-share').onclick=async()=>{
    const result=await invokeFileShare(file);
    if(result==='unavailable')form.querySelector('[data-share-status]').textContent='Partage indisponible. Copiez le texte ou téléchargez le fichier pour le joindre à votre IA.';
  };
  form.querySelector('#assistant-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(text);form.querySelector('[data-share-status]').textContent='Prompt et liste complète copiés. Collez-les dans votre IA.';}
    catch{form.querySelector('#assistant-prompt').focus();form.querySelector('#assistant-prompt').select();form.querySelector('[data-share-status]').textContent='Sélectionnez Copier dans le menu de votre téléphone.';}
  };
  form.querySelector('#assistant-download').onclick=()=>download(file,file.name);
  refresh();
}

function recipeHtmlFile(recipe){
  const progress=progressFor(recipe.id),people=progress.servings??recipe.servings;
  return recipeChecklistFile(recipe,people,progress);
}
function shareRecipe(recipe){
  return shareFileOrFallback(recipeHtmlFile(recipe),file=>recipeExportDialog(recipe,file,true));
}
function recipeExportDialog(recipe,htmlFile=recipeHtmlFile(recipe),shareUnavailable=false){
  const canShareHtml=supportsFileShare(htmlFile);
  const form=dialogForm('Emporter la recette',`<p>La page HTML permet de cocher les ingrédients et les étapes, sans couper les mots. Ouvrez-la dans un navigateur ou un lecteur HTML compatible. Pour conserver vos cases, enregistrez une copie cochée depuis le fichier. Le ZIP contient aussi les photos et permet l’import dans Popote.</p><p data-share-status role="status">${shareUnavailable?'Le partage direct du fichier HTML n’a pas abouti sur ce navigateur. Vous pouvez le télécharger puis le joindre comme document.':canShareHtml?'Partagez le fichier directement ou téléchargez-le.':'Téléchargez le fichier puis joignez-le comme document à votre message.'}</p><div class="settings-options">${canShareHtml?`<button type="button" class="button" id="share-recipe-html">${icon('share')}Partager la recette à cocher</button>`:''}<a class="button secondary" id="download-recipe-html">${icon('download')}Télécharger la recette à cocher (.html)</a><button type="button" class="button secondary" data-action="export-zip" data-id="${esc(recipe.id)}">${icon('download')}Télécharger le ZIP avec les photos</button></div>`,null,null,{cancel:'Fermer'});
  readyDownload(form,'#download-recipe-html',htmlFile);
  readyFileShare(form,'#share-recipe-html',htmlFile);
}

function chooseImport(){const input=document.createElement('input');input.type='file';input.accept='.zip,application/zip,application/x-zip-compressed';input.id='zip-picker';input.hidden=true;document.querySelector('#zip-picker')?.remove();document.body.append(input);input.oncancel=()=>input.remove();input.onchange=async()=>{if(!input.files?.[0])return;try{toast('Lecture du ZIP…');const incoming=await importArchive(input.files[0]);showImport(incoming);}catch(error){toast(error.message,true);}finally{input.remove();}};input.click();}
function showImport(incoming){
  const exists=new Set(state.recipes.map(r=>r.id)),duplicates=incoming.recipes.filter(r=>exists.has(r.id)).length;
  dialogForm('Importer dans mon carnet',`<p>${incoming.recipes.length} recette${incoming.recipes.length>1?'s':''} et ${incoming.images.size} photo${incoming.images.size>1?'s':''} dans ce ZIP.</p>${duplicates?`<p>${duplicates} recette${duplicates>1?'s':''} déjà présente${duplicates>1?'s':''}.</p><label class="field">Pour les doublons<select name="duplicates"><option value="skip">Conserver ma version, ignorer le doublon</option><option value="replace">Remplacer par la version reçue</option><option value="copy">Conserver les deux versions</option></select></label>`:''}<div class="dialog-list">${incoming.recipes.map(r=>`<p style="margin:7px 0">${esc(r.title)}</p>`).join('')}</div>${incoming.personal?'<label class="check-row"><input type="checkbox" name="personal"><span>Restaurer aussi mes favoris, catégories et cases cochées pour les recettes importées.</span></label><p class="mini-note">Les autres recettes de votre carnet sont conservées. Les minuteurs ne sont pas restaurés.</p>':''}`,'Importer',async data=>{
    const mode=data.get('duplicates')||'skip',restoring=data.has('personal');let added=0,replaced=0,skipped=0;
    const additions=new Map(),assetIds=new Map();
    for(const [id,blob] of incoming.images){const nextId=`${uid()}.${id.split('.').at(-1)}`;assetIds.set(id,nextId);additions.set(nextId,blob);}
    await commit(next=>{
      const shoppingIds=new Map();
      for(const source of incoming.recipes){
        const index=next.recipes.findIndex(r=>r.id===source.id);
        if(index>=0&&mode==='skip'){shoppingIds.set(source.id,source.id);skipped++;continue;}
        const r=clone(source),oldId=r.id;
        if(index>=0&&mode==='copy'){r.id=uid();r.title+=' (copie)';}
        shoppingIds.set(oldId,r.id);
        if(r.photo)r.photo=assetIds.get(r.photo);for(const step of r.steps)step.photos=(step.photos??[]).map(id=>assetIds.get(id));
        if(index>=0&&mode==='replace'){next.recipes[index]=r;replaced++;}else{next.recipes.push(r);added++;}
        next.progress[r.id]=newProgress();next.favorites=next.favorites.filter(id=>id!==r.id);
        if(restoring&&incoming.personal){const p=incoming.personal.progress.find(p=>p.id===oldId);if(p)next.progress[r.id]={ingredients:p.ingredients.filter(id=>r.ingredients.some(i=>i.id===id)),steps:p.steps.filter(id=>r.steps.some(s=>s.id===id)),servings:p.servings};if(incoming.personal.favorites.includes(oldId))next.favorites.push(r.id);}
      }
      if(restoring&&incoming.personal){
        next.categories=[...new Set([...next.categories,...incoming.personal.categories])];
        if(incoming.personal.fridge)next.fridge=cleanFridge(incoming.personal.fridge);
        if(incoming.personal.shopping)next.shopping=reconcileShopping({...incoming.personal.shopping,selections:incoming.personal.shopping.selections.map(s=>({...s,id:shoppingIds.get(s.id)??s.id}))},next.recipes);
      }
    },additions);
    toast(`${added} ajoutée${added>1?'s':''}, ${replaced} remplacée${replaced>1?'s':''}, ${skipped} ignorée${skipped>1?'s':''}.`);render();
  });
}
function exportSelection(){dialogForm('Quelles recettes partager ?',`<p>Les photos voyagent avec les recettes dans un seul ZIP.</p><div class="dialog-list">${state.recipes.map(r=>`<label class="check-row"><input type="checkbox" name="recipe" value="${esc(r.id)}"><span>${esc(r.title)}</span></label>`).join('')}</div>`,'Préparer le ZIP',async data=>{const ids=data.getAll('recipe'),recipes=state.recipes.filter(r=>ids.includes(r.id));if(!recipes.length)throw new Error('Choisissez au moins une recette.');await exportRecipes(recipes);return false;});}
const layoutPreference=createLayoutPreference(document.documentElement);
const displaySizes=['normal','large','xlarge'];
function applyDisplaySize(value){
 const size=displaySizes.includes(value)?value:'large';
 document.documentElement.dataset.displaySize=size;
 try{localStorage.setItem('popote-display-size',size);}catch{}
}
let savedDisplaySize='large';
try{savedDisplaySize=localStorage.getItem('popote-display-size')||'large';}catch{}
applyDisplaySize(savedDisplaySize);
function settings(){
  const form=dialogForm('Votre carnet, à votre façon',`<label class="field">Présentation<select id="layout-mode"><option value="auto">Automatique</option><option value="mobile">Mobile — barre du bas</option><option value="wide">Large — commandes en haut</option></select></label><p class="mini-note">Automatique suit la largeur de la fenêtre. Mobile garde la barre du bas et une seule colonne. Large utilise les commandes du haut et une grille quand la place le permet.</p><label class="field">Taille de l’affichage<select id="display-size"><option value="normal">Normal</option><option value="large">Grand (recommandé)</option><option value="xlarge">Très grand</option></select></label><p class="mini-note">Votre choix est appliqué immédiatement et mémorisé sur cet appareil.</p><div class="settings-options"><button type="button" class="button secondary" data-setting="update">Vérifier les mises à jour</button><button type="button" class="button secondary" data-setting="backup">${icon('download')}Sauvegarder tout mon carnet</button><button type="button" class="button ghost" data-setting="import">${icon('upload')}Importer ou restaurer un ZIP</button><button type="button" class="button ghost" data-setting="categories">${icon('book')}Gérer mes catégories</button><button type="button" class="button ghost" data-setting="install">${icon('phone')}Installer sur mon téléphone</button><button type="button" class="button ghost" data-setting="help">${icon('leaf')}Comment ça marche ?</button></div><p class="mini-note" style="margin-top:20px">Sans compte. Vos recettes et vos photos restent dans ce navigateur. Une sauvegarde ZIP permet de changer de téléphone ou de récupérer le carnet si les données du site sont effacées.</p><p class="version">Popote · version ${esc(APP_VERSION)} · Application web</p>`,null,null,{cancel:'Fermer'});
  const layoutSelect=form.querySelector('#layout-mode');
  layoutSelect.value=layoutPreference.get();
  layoutSelect.onchange=()=>layoutPreference.set(layoutSelect.value);
  const displaySelect=form.querySelector('#display-size');
  displaySelect.value=document.documentElement.dataset.displaySize;
  displaySelect.onchange=()=>applyDisplaySize(displaySelect.value);
  form.querySelectorAll('[data-setting]').forEach(button=>button.onclick=async()=>{try{switch(button.dataset.setting){case'update':{
modal.close();const checked=await checkForUpdates(true);
toast(checked?(registration?.installing?'Téléchargement de la mise à jour…':registration?.waiting?'Mise à jour prête. Elle s’appliquera automatiquement.':'Vérification effectuée.'):(navigator.onLine?'La vérification est momentanément indisponible. Réessayez dans quelques instants.':'Vous êtes hors connexion. Votre carnet reste disponible.'));break;
}case'backup':await exportRecipes(state.recipes,true);break;case'import':modal.close();chooseImport();break;case'categories':manageCategories();break;case'install':installHelp();break;case'help':showHelp();break;}}catch(error){toast(error.message,true);}});
}
function manageCategories(){const form=dialogForm('Mes catégories',`<div class="dialog-list">${allCategories().map(c=>`<div class="category-item"><span>${esc(c)}</span>${!CATEGORIES.includes(c)?`<button type="button" data-remove-category="${esc(c)}" aria-label="Supprimer ${esc(c)}">${icon('trash')}</button>`:''}</div>`).join('')}</div><label class="field">Nouvelle catégorie<input name="category" maxlength="80" placeholder="Ex. Brunch" required></label><p class="mini-note">Supprimer une catégorie personnelle range ses recettes dans « Autre ».</p>`,'Ajouter',async data=>{const value=String(data.get('category')).trim();if(!value)return false;await commit(next=>{if(!allCategories().some(c=>fold(c)===fold(value)))next.categories.push(value);});render();manageCategories();return false;});form.querySelectorAll('[data-remove-category]').forEach(button=>button.onclick=async()=>{try{const name=button.dataset.removeCategory;await commit(next=>{next.categories=next.categories.filter(c=>c!==name);for(const r of next.recipes)if(r.category===name)r.category='Autre';});if(category===name)category='';render();manageCategories();}catch(error){toast(error.message,true);}});}
function installHelp(){const form=dialogForm('Popote sur votre écran d’accueil',`<p><strong>Sur iPhone :</strong> ouvrez le lien dans Safari, touchez le bouton de partage, puis « Sur l’écran d’accueil » ou « Ajouter à l’écran d’accueil ».</p><p><strong>Sur Android :</strong> ouvrez le menu du navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>${promptInstall?'<button type="button" class="button" id="install-now">Installer Popote</button>':''}<p class="mini-note">Chargez une première fois le carnet avec Internet pour préparer l’accès hors connexion. Les données de deux navigateurs ou appareils ne se synchronisent pas automatiquement : utilisez les ZIP.</p>`,null,null,{cancel:'Fermer'});if(promptInstall)form.querySelector('#install-now').onclick=async()=>{await promptInstall.prompt();promptInstall=null;modal.close();};}
function showHelp(){dialogForm('Les bonnes habitudes',`<p><strong>Courses :</strong> touchez la case d’un ingrédient. Il reste visible, devient plus clair et barré.</p><p><strong>Quantités :</strong> choisissez le nombre de personnes dans la recette. Les quantités sont calculées depuis la référence d’origine.</p><p><strong>Cuisine :</strong> cochez les étapes terminées, activez le mode cuisine et lancez les minuteurs.</p><p><strong>Minuteurs :</strong> gardez Popote ouverte pour entendre l’alerte. Un navigateur ne garantit pas de sonnerie lorsqu’il est fermé ou suspendu. L’échéance est conservée et recalculée au retour.</p><p><strong>Partage :</strong> préparez le ZIP, puis choisissez WhatsApp. À la réception, enregistrez le fichier et utilisez « Importer » dans Popote.</p><p><strong>Sauvegarde :</strong> exportez régulièrement tout le carnet. Le navigateur peut effacer son stockage local.</p><p><strong>Recettes Keep :</strong> les notes incomplètes sont signalées ; leur texte culinaire d’origine reste disponible dans chaque fiche.</p>`,null,null,{cancel:'J’ai compris'});}
async function kitchenMode(){
  kitchen=!kitchen;
  if(kitchen){try{if(navigator.wakeLock)wake=await navigator.wakeLock.request('screen');else toast('Le maintien de l’écran n’est pas disponible dans ce navigateur.');}catch{toast('Le téléphone n’autorise pas le maintien de l’écran.');}}
  else{await wake?.release();wake=null;}
  render();
}
function unlockAudio(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();g.gain.value=0;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.02);}catch{}}
function beep(){try{if(!audio||audio.state!=='running')return;for(let i=0;i<3;i++){const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(.15,audio.currentTime+i*.35);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+i*.35+.24);o.connect(g).connect(audio.destination);o.start(audio.currentTime+i*.35);o.stop(audio.currentTime+i*.35+.25);}}catch{}}
function timerDialog(stepId){const r=getRecipe(),s=r.steps.find(s=>s.id===stepId);dialogForm('Un petit minuteur',`<p>${esc(s?.title||r.title)}</p><label class="field">Durée en minutes<input name="minutes" type="number" min="0.0167" max="1440" step="any" value="${esc(s?.minutes||5)}" required autofocus></label><label class="field">Nom<input name="name" maxlength="80" value="${esc(s?.title||r.title)}"></label><p class="mini-note">Gardez l’application ouverte pour l’alerte sonore. L’heure de fin sera conservée si vous la quittez.</p>`,'Démarrer',async data=>{const minutes=Number(data.get('minutes'));if(!Number.isFinite(minutes)||minutes<=0||minutes>1440)throw new Error('Choisissez une durée entre 1 seconde et 24 heures.');unlockAudio();await commit(next=>next.timers.push({id:uid(),name:String(data.get('name')||'Minuteur'),end:Date.now()+minutes*60000,remaining:null,notified:false}));renderTimers();});}
let timerTickBusy=false;
async function tick(){if(!state||timerTickBusy)return;timerTickBusy=true;try{const due=state.timers.filter(t=>t.end!==null&&t.end<=Date.now()&&!t.notified);if(due.length){beep();await commit(next=>{for(const t of next.timers)if(due.some(d=>d.id===t.id))t.notified=true;});toast(due.map(t=>t.name+' : terminé !').join(' · '));}renderTimers();}catch(error){console.warn(error); }finally{timerTickBusy=false;}}
function renderTimers(){const dock=document.querySelector('#timer-dock');dock.className='timer-dock';dock.innerHTML=state.timers.map(t=>{const done=t.end!==null&&t.end<=Date.now();return `<div class="timer-item ${done?'done':''}"><div><div class="timer-name">${esc(t.name)}</div><div class="timer-time" role="timer">${done?'C’est prêt !':clock(t.end===null?t.remaining:t.end-Date.now())}</div></div><div class="timer-buttons">${!done?`<button data-action="toggle-timer" data-id="${t.id}" aria-label="${t.end===null?'Reprendre':'Mettre en pause'} ${esc(t.name)}">${icon(t.end===null?'play':'pause')}</button>`:''}<button data-action="cancel-timer" data-id="${t.id}" aria-label="Fermer le minuteur ${esc(t.name)}">${icon('close')}</button></div></div>`;}).join('');}
async function action(button){
  const a=button.dataset.action;
  switch(a){
    case'fridge':await navigate('#fridge');break;
    case'fridge-reset':{
      if(!await confirmDialog('Réinitialiser mon frigo ?','Décocher tous les ingrédients du frigo et des placards ?','Réinitialiser'))break;
      await commit(next=>{next.fridge=cleanFridge(next.fridge);next.fridge.checked=[];});
      fridgeSearch='';fridgePickerOpen=true;render();toast('Tous les ingrédients ont été décochés.');break;
    }
    case'fridge-ready':fridgePickerOpen=false;document.querySelector('#fridge-picker').open=false;document.querySelector('#fridge-results').scrollIntoView({block:'start',behavior:'smooth'});break;
    case'fridge-missing':{
      const id=button.dataset.id;fridgePickerOpen=document.querySelector('#fridge-picker')?.open??fridgePickerOpen;
      await commit(next=>{next.shopping=addFridgeMissing(next.shopping,next.recipes,id,next.fridge,next.progress[id]?.servings);});
      toast('Ingrédients manquants ajoutés à vos courses. Les quantités sont à vérifier.');break;
    }
    case'shopping-full':await commit(next=>{next.shopping=cleanShopping(next.shopping,next.recipes);const selected=next.shopping.selections.find(s=>s.id===button.dataset.id);if(selected)delete selected.excluded;next.shopping=reconcileShopping(next.shopping,next.recipes);});render();break;
    case'shopping':await navigate('#shopping');break;
    case'shopping-reset':{
      if(!await confirmDialog('Réinitialiser la liste de courses ?','Retirer toutes les recettes sélectionnées et tous les achats cochés de cette liste ?','Réinitialiser'))break;
      await commit(next=>{next.shopping={selections:[],checked:[]};});
      shoppingSearch='';shoppingPickerOpen=true;render();toast('Liste de courses réinitialisée.');break;
    }
    case'shopping-add':{
      const id=button.dataset.id;
      await commit(next=>{const shopping=cleanShopping(next.shopping,next.recipes),r=next.recipes.find(r=>r.id===id);if(!r)return;if(!shopping.selections.some(s=>s.id===id))shopping.selections.push({id,servings:progressFor(id).servings??r.servings??1});next.shopping=reconcileShopping(shopping,next.recipes);});
      shoppingPickerOpen=false;await navigate('#shopping');break;
    }
    case'shopping-ready':shoppingPickerOpen=false;document.querySelector('#shopping-picker').open=false;document.querySelector('.shopping-tools')?.scrollIntoView({block:'start',behavior:'smooth'});break;
    case'shopping-uncheck':await commit(next=>{next.shopping=cleanShopping(next.shopping,next.recipes);next.shopping.checked=[];});render();break;
    case'shopping-copy':{const text=shoppingText(state.recipes,state.shopping);try{await navigator.clipboard.writeText(text);toast('Liste copiée : vous pouvez la coller dans un message.');}catch{dialogForm('Votre liste à copier','<label class="field">Sélectionnez le texte pour le copier<textarea readonly rows="12">'+esc(text)+'</textarea></label>',null,null,{cancel:'Fermer'});modal.querySelector('textarea').select();}break;}
    case'shopping-ai':shoppingAssistantDialog();break;
    case'shopping-share':await shareShopping();break;
    case'shopping-download':downloadShopping();break;
    case'home':favoritesOnly=false;await navigate('#home');break;
    case'favorites':favoritesOnly=true;await navigate('#home');break;
    case'new':await navigate('#new');break;
    case'edit':await navigate('#edit/'+getRecipe().id);break;
    case'cancel-edit':await navigate(state.recipes.some(r=>r.id===draft.id)?'#recipe/'+draft.id:'#home');break;
    case'favorite':{const id=button.dataset.id;await commit(next=>{next.favorites=next.favorites.includes(id)?next.favorites.filter(x=>x!==id):[...next.favorites,id];});render();break;}
    case'category':category=button.dataset.category;render();break;
    case'import':chooseImport();break;
    case'export-select':exportSelection();break;
    case'export-zip':await exportRecipes([state.recipes.find(r=>r.id===button.dataset.id)]);break;
    case'share':await shareRecipe(state.recipes.find(r=>r.id===button.dataset.id));break;
    case'settings':settings();break;
    case'kitchen':await kitchenMode();break;
    case'timer':timerDialog(button.dataset.step);break;
    case'toggle-timer':unlockAudio();await commit(next=>{const t=next.timers.find(t=>t.id===button.dataset.id);if(!t)return;if(t.end===null){t.end=Date.now()+t.remaining;t.remaining=null;}else{t.remaining=Math.max(0,t.end-Date.now());t.end=null;}t.notified=false;});renderTimers();break;
    case'cancel-timer':await commit(next=>{next.timers=next.timers.filter(t=>t.id!==button.dataset.id);});renderTimers();break;
    case'servings':{const r=getRecipe(),p=progressFor(r.id),value=Math.min(1000,Math.max(1,(p.servings??r.servings)+Number(button.dataset.delta)));await commit(next=>{(next.progress[r.id]??=newProgress()).servings=value;});render();break;}
    case'add-ingredient':draft.ingredients.push({id:uid(),group:draft.ingredients.at(-1)?.group??'',quantity:'',unit:'',name:'',detail:''});markDirty();render();document.querySelectorAll('[data-collection="ingredients"][data-field="name"]').item(draft.ingredients.length-1)?.focus();break;
    case'add-step':draft.steps.push({id:uid(),group:draft.steps.at(-1)?.group??'',title:'',text:'',minutes:'',photos:[]});markDirty();render();document.querySelectorAll('textarea[data-collection="steps"]').item(draft.steps.length-1)?.focus();break;
    case'move':{const c=button.dataset.collection;draft[c]=move(draft[c],Number(button.dataset.index),Number(button.dataset.delta));markDirty();render();break;}
    case'remove-row':{const c=button.dataset.collection,index=Number(button.dataset.index);if(!await confirmDialog('Supprimer cet élément ?','Vous pourrez encore annuler la modification en quittant la recette sans enregistrer.','Supprimer'))break;draft[c].splice(index,1);markDirty();render();break;}
    case'add-photo':case'camera':choosePhoto(button.hasAttribute('data-step-index')?Number(button.dataset.stepIndex):undefined,a==='camera');break;
    case'remove-cover':draft.photo='';markDirty();render();break;
    case'remove-step-photo':draft.steps[Number(button.dataset.stepIndex)].photos=draft.steps[Number(button.dataset.stepIndex)].photos.filter(id=>id!==button.dataset.photo);markDirty();render();break;
    case'recipe-more':{const r=getRecipe();const form=dialogForm('Cette recette',`<div class="settings-options"><button type="button" class="button secondary" id="export-html">${icon('download')}Télécharger la recette à cocher (HTML)</button><button type="button" class="button secondary" id="export-recipe">${icon('download')}Exporter avec les photos (ZIP)</button><button type="button" class="button secondary" id="duplicate-recipe">${icon('copy')}Dupliquer la recette</button><button type="button" class="button ghost" id="reset-progress">${icon('check')}Recommencer les courses et les étapes</button><button type="button" class="button danger" id="delete-recipe">${icon('trash')}Supprimer la recette</button></div>`,null,null,{cancel:'Fermer'});
      form.querySelector('#export-html').onclick=()=>recipeExportDialog(r);
      form.querySelector('#export-recipe').onclick=()=>exportRecipes([r]).catch(error=>toast(error.message,true));
      form.querySelector('#duplicate-recipe').onclick=async()=>{try{const copy=clone(r);copy.id=uid();copy.title+=' (copie)';copy.updatedAt=new Date().toISOString();await commit(next=>next.recipes.push(copy));modal.close();await navigate('#recipe/'+copy.id);toast('Recette dupliquée.');}catch(error){toast(error.message,true);}};
      form.querySelector('#reset-progress').onclick=async()=>{try{await commit(next=>{next.progress[r.id]=newProgress();});modal.close();render();}catch(error){toast(error.message,true);}};
      form.querySelector('#delete-recipe').onclick=async()=>{if(!await confirmDialog('Supprimer la recette ?',r.title+' sera retirée de ce carnet.','Supprimer'))return;try{await commit(next=>{next.recipes=next.recipes.filter(x=>x.id!==r.id);next.favorites=next.favorites.filter(id=>id!==r.id);delete next.progress[r.id];});await navigate('#home');toast('Recette supprimée.');}catch(error){toast(error.message,true);}};break;}
  }
}
document.addEventListener('click',event=>{
  const image=event.target.closest('[data-photo-id]');if(image){event.preventDefault();openPhoto(image);return;}
  const scroll=event.target.closest('[data-scroll]');if(scroll){event.preventDefault();document.getElementById(scroll.dataset.scroll)?.scrollIntoView({behavior:'smooth'});return;}
  const link=event.target.closest('a[data-nav]');if(link){event.preventDefault();navigate(link.hash);return;}
  const button=event.target.closest('[data-action]');if(button){event.preventDefault();if(button.disabled)return;button.disabled=true;activeActions++;Promise.resolve(action(button)).catch(error=>toast(error.message||'Cette action n’a pas abouti.',true)).finally(()=>{activeActions--;button.disabled=false;});}
});
document.addEventListener('input',event=>{
  const el=event.target;
  if(el.id==='fridge-search'){fridgeSearch=el.value;filterFridgeInventory();return;}
  if(el.id==='shopping-search'){shoppingSearch=el.value;filterShoppingRecipes();return;}
  if(el.id==='search'){search=el.value;document.querySelector('#recipe-results').innerHTML=results();document.querySelector('#recipe-count').textContent=filtered().length+' recette'+(filtered().length>1?'s':'');return;}
  if(draft&&el.dataset.field){const key=el.dataset.field;const value=key==='servings'?(el.value?Number(el.value):null):el.value;if(el.dataset.collection)draft[el.dataset.collection][Number(el.dataset.index)][key]=value;else draft[key]=value;markDirty();}
});
document.addEventListener('change',async event=>{
  const el=event.target;
  try{
    if(el.id==='fridge-recipe-category'){fridgeRecipeCategory=el.value;refreshFridgeResults();return;}
    if(el.hasAttribute('data-fridge-key')||el.id==='fridge-condiments'){
      const key=el.dataset.fridgeKey,checked=el.checked;fridgePickerOpen=document.querySelector('#fridge-picker')?.open??true;
      await commit(next=>{const f=cleanFridge(next.fridge);if(key)f.checked=checked?[...new Set([...f.checked,key])]:f.checked.filter(k=>k!==key);else f.includeCondiments=checked;next.fridge=f;});
      if(key)refreshFridgeResults();else{render();document.querySelector('#fridge-condiments').focus({preventScroll:true});}return;
    }
    if(el.hasAttribute('data-shop-recipe')||el.hasAttribute('data-shop-servings')||el.hasAttribute('data-shop-check')){
      shoppingPickerOpen=document.querySelector('#shopping-picker')?.open??false;
      const recipeId=el.dataset.shopRecipe??el.dataset.shopServings,selected=el.checked,value=Number(el.value),key=el.dataset.shopCheck;
      if(el.hasAttribute('data-shop-servings')&&(!Number.isInteger(value)||value<1||value>1000))throw new Error('Choisissez un nombre entier de 1 à 1 000 personnes.');
      await commit(next=>{
        const shopping=cleanShopping(next.shopping,next.recipes);
        if(el.hasAttribute('data-shop-recipe')){
          shopping.selections=shopping.selections.filter(s=>s.id!==recipeId);
          const r=next.recipes.find(r=>r.id===recipeId);
          if(selected&&r)shopping.selections.push({id:recipeId,servings:next.progress[recipeId]?.servings??r.servings??1});
        }else if(el.hasAttribute('data-shop-servings')){const s=shopping.selections.find(s=>s.id===recipeId);if(s)s.servings=value;}
        else shopping.checked=selected?[...new Set([...shopping.checked,key])]:shopping.checked.filter(k=>k!==key);
        next.shopping=reconcileShopping(shopping,next.recipes);
      });
      const attr=el.hasAttribute('data-shop-recipe')?'data-shop-recipe':el.hasAttribute('data-shop-servings')?'data-shop-servings':'data-shop-check',focus=el.getAttribute(attr);render();
      [...document.querySelectorAll('['+attr+']')].find(input=>input.getAttribute(attr)===focus)?.focus({preventScroll:true});return;
    }
    if(el.id==='servings'){const r=getRecipe(),value=Number(el.value);if(!Number.isFinite(value)||value<1||value>1000)throw new Error('Choisissez entre 1 et 1 000 personnes.');await commit(next=>{(next.progress[r.id]??=newProgress()).servings=value;});render();}
    if(el.dataset.check){const r=getRecipe(),collection=el.dataset.check==='ingredient'?'ingredients':'steps',id=el.dataset.id,checked=el.checked;await commit(next=>{const p=next.progress[r.id]??=newProgress();p[collection]=checked?[...new Set([...p[collection],id])]:p[collection].filter(x=>x!==id);});if(collection==='ingredients'){const count=r.ingredients.filter(i=>progressFor(r.id).ingredients.includes(i.id)).length;document.querySelector('#ingredient-count').textContent=`${count} / ${r.ingredients.length} ingrédients cochés`;document.querySelector('#ingredient-progress').style.width=`${count/r.ingredients.length*100}%`;}else el.closest('.step').classList.toggle('completed',checked);}
  }catch(error){if(el.type==='checkbox')el.checked=!el.checked;toast(error.message,true);}
});
document.addEventListener('submit',async event=>{if(event.target.id!=='recipe-form')return;event.preventDefault();const button=event.target.querySelector('button[type=submit]');button.disabled=true;try{const id=draft.id;await saveDraft();dirty=false;draft=null;pendingImages.clear();await navigate('#recipe/'+id);toast('Recette enregistrée dans votre carnet.');navigator.storage?.persist?.().catch(()=>{});}catch(error){toast(error.name==='QuotaExceededError'?'Le stockage est plein. Sauvegardez le carnet et libérez de la place.':error.message,true);}finally{button.disabled=false;}});
window.addEventListener('hashchange',async()=>{const next=location.hash.slice(1)||'home';if(draft&&next!==route&&!await discard()){history.replaceState(null,'','#'+route);return;}route=next;render();window.scrollTo(0,0);});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptInstall=event;});
window.addEventListener('online',()=>render());window.addEventListener('offline',()=>render());
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'){await tick();if(kitchen&&navigator.wakeLock){try{wake=await navigator.wakeLock.request('screen');}catch{wake=null;}if(route.startsWith('recipe/'))render();}}});
function safeForUpdate(){
  const field=document.activeElement;
  const typing=field?.matches('textarea,select,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])')||field?.isContentEditable;
  return appReady&&Boolean(state)&&!draft&&!dirty&&!modal.open&&!photoViewer.open&&!kitchen&&!hasUnfinishedTimers(state.timers)&&!pendingWrites&&!activeActions&&!typing&&!document.querySelector('#zip-picker,#photo-picker')&&document.visibilityState==='visible'&&Date.now()-lastInteraction>=2000;
}
const autoUpdates=createAutoUpdates({canApply:safeForUpdate,settle:()=>queue,reload:()=>location.reload()});
const updateChecks=createUpdateChecks({getRegistration:()=>registration,isOnline:()=>navigator.onLine});
function showUpdateStatus(message){
  updateMessage=message;
  const notice=document.querySelector('#app-update-status');
  if(notice){notice.textContent=message;notice.hidden=!message;}
}
for(const type of ['pointerdown','keydown','input','change'])document.addEventListener(type,()=>{lastInteraction=Date.now();},{capture:true,passive:true});
modal.addEventListener('close',()=>autoUpdates.reconsider());
photoViewer.addEventListener('close',()=>autoUpdates.reconsider());
async function checkForUpdates(force=false){
  autoUpdates.reconsider();
  if(!force&&document.visibilityState!=='visible')return false;
  return updateChecks(force);
}
window.addEventListener('focus',()=>checkForUpdates());
window.addEventListener('online',()=>checkForUpdates(true));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkForUpdates();});
async function setupSW(){
  if(!('serviceWorker'in navigator))return;
  try{
    let controllerSeen=Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('message',event=>{
      const data=event.data;
      if(data?.type!=='POPOTE_UPDATE_PROGRESS'||!Number.isInteger(data.completed)||!Number.isInteger(data.total)||data.total<1||data.completed<0||data.completed>data.total)return;
      showUpdateStatus(`Mise à jour : ${Math.round(data.completed/data.total*100)} % des fichiers préparés…`);
    });
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(controllerSeen)autoUpdates.controllerChanged();else showUpdateStatus('');
      controllerSeen=true;
    });
    registration=await navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.pathname,updateViaCache:'none'});
    const observe=worker=>{
      if(!worker)return;
      let installedOnce=false;
      const installed=()=>{
        if(worker.state==='redundant'&&!installedOnce)showUpdateStatus('Mise à jour interrompue. Une nouvelle tentative sera faite automatiquement.');
        if(worker.state==='installed'&&navigator.serviceWorker.controller){
          installedOnce=true;
          showUpdateStatus('Mise à jour prête. Elle s’appliquera dès que votre activité en cours sera terminée.');
          autoUpdates.available(registration.waiting??worker);
        }
      };
      worker.addEventListener('statechange',installed);installed();
    };
    registration.addEventListener('updatefound',()=>observe(registration.installing));
    observe(registration.installing);
    if(registration.waiting)autoUpdates.available(registration.waiting);
    await checkForUpdates(true);
    setInterval(()=>checkForUpdates(),60000);
  }catch(error){console.warn('Hors connexion non préparé',error);}
}
async function loadBuiltinImages(recipes){
  const additions=new Map();let missing=0;
  const ids=builtinImageIds(recipes,images);
  await Promise.all(ids.map(async id=>{try{const response=await fetch(new URL(id,base));if(!response.ok)throw new Error('Photo indisponible');const blob=await response.blob();if(!blob.size)throw new Error('Photo vide');additions.set(id,blob);}catch{missing++;}}));
  if(missing)toast('Certaines photos seront chargées à la prochaine connexion.');
  return additions;
}
async function start(){
  try{
    const saved=await readAll();images=saved.images;
    state=saved.state;
    if(!state||(state.catalogRevision??1)<CATALOG_REVISION){
      try{
        const response=await fetch(new URL('seeds.json',base));if(!response.ok)throw new Error('Les recettes de départ sont indisponibles.');
        const recipes=await response.json();recipes.forEach(validateRecipe);
        if(state){const legacyResponse=await fetch(new URL('catalog-legacy.json',base));if(!legacyResponse.ok)throw new Error('La mise à jour des recettes attend une connexion.');const legacy=await legacyResponse.json();const update=updateCatalog(state,legacy,recipes);state=update.state;if(update.added||update.replaced||update.preserved)toast(`${update.added?update.added+' nouvelles recettes ajoutées. ':''}${update.replaced+update.preserved?(update.replaced+update.preserved)+' recettes familiales mises à jour. ':''}${update.preserved?'Vos versions modifiées ont été conservées.':''}`);}
        else state={schema:1,catalogRevision:CATALOG_REVISION,recipes,favorites:[],categories:[],progress:Object.create(null),timers:[]};
      }catch(error){if(!state)throw error;toast('Les nouvelles recettes seront récupérées à la prochaine connexion.');}
    }
    state.shopping=reconcileShopping(state.shopping,state.recipes);
    state.fridge=cleanFridge(state.fridge);
    const additions=await loadBuiltinImages(state.recipes);await write(state,additions);for(const [id,blob] of additions)images.set(id,blob);
    route=location.hash.slice(1)||'home';render();await tick();setInterval(tick,1000);appReady=true;autoUpdates.reconsider();
  }catch(error){console.error(error);app.innerHTML=`<main id="main"><h1>Le carnet n’a pas pu s’ouvrir</h1><p class="prose">${esc(error.message)}</p><p>Vérifiez que le stockage du navigateur est autorisé, puis rechargez la page.</p><button class="button" onclick="location.reload()">Réessayer</button></main>`;}
}
void setupSW();
start();


