import { esc, ingredientLine } from './core.js';
import { winePairingSection } from './wine.js';
import { cleanShopping, buildShoppingList } from './shopping.js';
import { exportFilename, shoppingFilename } from './export-filenames.js';

const flowingText = value => String(value ?? '').replace(/\s+/g, ' ').trim();
const htmlText = value => esc(flowingText(value));

function checklistItem(text, checked = false) {
  return `<label class="item"><input type="checkbox"${checked ? ' checked' : ''}><span class="item-text">${text}</span></label>`;
}

function checklistDocument(title, introduction, content, filename) {
  // No remote resources or embedded personal state: this is an independent copy.
  // CSS alone provides the check/strike interaction, even if a reader blocks JS.
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${htmlText(title)} — Popote</title>
<style>
:root{font:18px/1.6 system-ui,-apple-system,Segoe UI,sans-serif;color:#253b34;background:#faf7f0;color-scheme:light;-webkit-text-size-adjust:100%;text-size-adjust:100%}*{box-sizing:border-box}body{max-width:850px;margin:auto;padding:24px 18px 40px}h1{font:normal clamp(1.7rem,6vw,2.4rem)/1.2 Georgia,serif;color:#244d42;margin:.3em 0 .7em}h2{font-size:1rem;margin:1.6em 0 .5em;background:#e8eee4;padding:10px 12px;border-radius:10px}p{margin:.6em 0}.brand{font-weight:700;color:#244d42}.intro{color:#536359}.intro p{margin:.25em 0}.items{background:white;border:1px solid #e4e6dc;border-radius:12px;padding:0 12px}.item{display:flex;align-items:flex-start;gap:12px;padding:13px 0;border-bottom:1px solid #edf0e9;cursor:pointer}.item:last-child{border-bottom:0}.item input{flex:0 0 auto;width:25px;height:25px;margin:2px 0 0;accent-color:#244d42}.item input:focus-visible,button:focus-visible{outline:3px solid #ba592f;outline-offset:3px}.item-text{min-width:0;white-space:normal;word-break:normal;overflow-wrap:break-word;hyphens:none}.amount{white-space:nowrap}.item input:checked+.item-text{color:#99a29c;text-decoration:line-through;text-decoration-thickness:1.5px}.detail{font-size:.92em}.note{font-size:.85rem;color:#59685f}.actions{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}button{font:inherit;font-weight:600;line-height:1.4;border:0;border-radius:12px;padding:12px 16px;min-height:48px;max-width:100%;background:#244d42;color:white;cursor:pointer;white-space:normal;word-break:normal}button.secondary{color:#244d42;background:#e8eee4}[hidden]{display:none!important}footer{margin-top:24px;color:#59685f;font-size:.85rem}@media(max-width:400px){.actions button{width:100%}}@media print{body{padding:0;background:white}.actions,.save-help,noscript{display:none!important}.item{break-inside:avoid}h2{break-after:avoid}}
</style></head>
<body data-filename="${esc(filename)}"><header><p class="brand">Popote · à emporter</p><h1>${htmlText(title)}</h1><div class="intro">${introduction}</div></header>
<p class="note">Touchez une case ou son texte pour barrer l’élément.</p>
<p class="note" id="check-status" role="status" aria-live="polite"></p>
${content || '<p>Aucun élément dans cette liste.</p>'}
<div class="actions" id="file-actions" hidden><button type="button" id="save-copy">Enregistrer une copie cochée</button><button type="button" id="share-copy" class="secondary" hidden>Partager ma copie cochée</button></div>
<p class="note save-help">Ce fichier fonctionne hors connexion, dans un navigateur ou un lecteur HTML compatible. Pour conserver ou transmettre vos cases, enregistrez une copie après vos modifications. Le fichier d’origine et la liste dans Popote ne sont pas modifiés.</p>
<noscript><p class="note">Ce lecteur ne permet pas l’enregistrement des cases. Ouvrez le fichier dans un navigateur autorisant son fonctionnement pour enregistrer une copie cochée.</p></noscript>
<footer>Une copie indépendante, créée avec Popote.</footer>
<script>
(() => {
  const inputs = [...document.querySelectorAll('.item input[type="checkbox"]')];
  const status = document.getElementById('check-status');
  const filename = document.body.dataset.filename;
  const update = () => { status.textContent = inputs.filter(input => input.checked).length + ' / ' + inputs.length + ' éléments cochés'; };
  const snapshotFile = () => {
    const copy = document.documentElement.cloneNode(true);
    const savedInputs = copy.querySelectorAll('.item input[type="checkbox"]');
    inputs.forEach((input,index) => { if(input.checked) savedInputs[index].setAttribute('checked',''); else savedInputs[index].removeAttribute('checked'); });
    return new File(['<!doctype html>\\n' + copy.outerHTML],filename,{type:'text/html'});
  };
  document.getElementById('file-actions').hidden = false;
  inputs.forEach(input => input.addEventListener('change',update));
  document.getElementById('save-copy').addEventListener('click',() => {
    const url = URL.createObjectURL(snapshotFile());
    const link = document.createElement('a'); link.href = url; link.download = filename;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url),60000);
    status.textContent = 'Copie préparée avec vos cases actuelles. Conservez le nouveau fichier téléchargé.';
  });
  const share = document.getElementById('share-copy');
  try { share.hidden = !(typeof navigator.share === 'function' && navigator.canShare?.({files:[snapshotFile()]})); } catch { share.hidden = true; }
  share.addEventListener('click',async () => {
    try { await navigator.share({files:[snapshotFile()]}); }
    catch(error) { if(error.name !== 'AbortError') status.textContent = 'Enregistrez une copie cochée, puis joignez ce fichier à votre message.'; }
  });
  update();
})();
</script></body></html>`;
}

export function shoppingChecklistHtml(recipes, value, filename) {
  const shopping = cleanShopping(value, recipes);
  const items = buildShoppingList(recipes, shopping);
  const introduction = shopping.selections.map(selection => {
    const recipe = recipes.find(r => r.id === selection.id);
    return `<p>${htmlText(recipe.title)} — ${recipe.servings ? selection.servings + ' pers.' : 'quantités de la fiche'}${selection.excluded?.length ? ' · ingrédients manquants seulement' : ''}</p>`;
  }).join('');
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    const amount = [item.quantity,item.unit].filter(Boolean).join(' ');
    const details = [...new Set(item.sources.map(s => flowingText(s.detail)).filter(Boolean))];
    if (!item.numeric && item.raw) details.push('Quantité à adapter aux portions choisies.');
    const text = `${amount ? `<span class="amount">${htmlText(amount)}</span> ` : ''}${htmlText(item.name)}${details.length ? ` <span class="detail">— ${htmlText(details.join(' ; '))}</span>` : ''}`;
    groups.get(item.category).push(checklistItem(text, shopping.checked.includes(item.key)));
  }
  const content = [...groups].map(([category,rows]) => `<section><h2>${htmlText(category)}</h2><div class="items">${rows.join('')}</div></section>`).join('');
  return checklistDocument('Mes courses', introduction, content, filename ?? shoppingFilename(recipes,shopping));
}

export function recipeChecklistHtml(recipe, people = recipe.servings, progress = {}, filename) {
  const checkedIngredients = new Set(progress.ingredients || []), checkedSteps = new Set(progress.steps || []);
  const introduction = `<p>${htmlText(recipe.category)}${people ? ' · ' + htmlText(people) + ' personne(s)' : ''}</p>` + [['Préparation',recipe.prep],['Cuisson',recipe.cook],['Repos',recipe.rest],['Difficulté',recipe.difficulty]].filter(([,v]) => v).map(([label,value]) => `<p>${label} : ${htmlText(value)}</p>`).join('');
  const ingredientGroups = new Map();
  for (const item of recipe.ingredients || []) {
    const group = item.group || 'Ingrédients';
    if (!ingredientGroups.has(group)) ingredientGroups.set(group,[]);
    ingredientGroups.get(group).push(checklistItem(htmlText(ingredientLine(item,recipe.servings,people,recipe.category)),checkedIngredients.has(item.id)));
  }
  let content = [...ingredientGroups].map(([group,rows]) => `<section><h2>${htmlText(group)}</h2><div class="items">${rows.join('')}</div></section>`).join('');
  if(recipe.equipment) content += `<section><h2>Matériel</h2><p>${htmlText(recipe.equipment)}</p></section>`;
  if(recipe.steps?.length) content += `<section><h2>Préparation</h2><div class="items">${recipe.steps.map((step,index) => checklistItem(`${index + 1}. ${step.group ? htmlText(step.group) + ' — ' : ''}${step.title ? '<strong>' + htmlText(step.title) + '</strong> — ' : ''}${htmlText(step.text)}`,checkedSteps.has(step.id))).join('')}</div></section>`;
  content += winePairingSection(recipe);
  for (const [heading,value] of [['Notes et astuces',recipe.notes],["Note d’origine",recipe.originalText],['Source',recipe.source]]) if(value) content += `<section><h2>${heading}</h2><p class="item-text">${htmlText(value)}</p></section>`;
  return checklistDocument(recipe.title,introduction,content,filename ?? exportFilename('recette',[recipe]));
}

export function shoppingChecklistFile(recipes,value,now = new Date()) {
  const filename = shoppingFilename(recipes,value,'html',now);
  return new File([shoppingChecklistHtml(recipes,value,filename)],filename,{type:'text/html'});
}

export function recipeChecklistFile(recipe,people = recipe.servings,progress = {},now = new Date()) {
  const filename = exportFilename('recette',[recipe],'html',now);
  return new File([recipeChecklistHtml(recipe,people,progress,filename)],filename,{type:'text/html'});
}
