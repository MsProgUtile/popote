import { ingredientLine } from './core.js';
import { winePairingText } from './wine.js';
import { exportFilename } from './export-filenames.js';

export function recipeSharePayload(recipe, people = recipe.servings) {
  const lines = [recipe.title, recipe.category];
  lines.push(people ? `Pour ${people} personne${Number(people) > 1 ? 's' : ''}` : 'Portions à préciser');
  for (const [label, value] of [['Préparation', recipe.prep], ['Cuisson', recipe.cook], ['Repos', recipe.rest], ['Difficulté', recipe.difficulty]]) {
    if (value) lines.push(`${label} : ${value}`);
  }
  lines.push('', 'INGRÉDIENTS');
  let group;
  for (const item of recipe.ingredients || []) {
    if (item.group !== group) { group = item.group; if (group) lines.push('', group); }
    lines.push(`• ${ingredientLine(item, recipe.servings, people, recipe.category)}`);
  }
  if (recipe.equipment) lines.push('', 'MATÉRIEL', recipe.equipment);
  lines.push('', 'PRÉPARATION');
  group = undefined;
  (recipe.steps || []).forEach((step, index) => {
    if (step.group !== group) { group = step.group; if (group) lines.push('', group); }
    lines.push('', `${index + 1}. ${step.title ? step.title + '\n' : ''}${step.text || ''}`);
  });
  lines.push('', 'ACCORD METS ET VIN', winePairingText(recipe));
  if (recipe.notes) lines.push('', 'LES PETITS SECRETS', recipe.notes);
  if (recipe.originalText) lines.push('', "NOTE D’ORIGINE", recipe.originalText);
  if (recipe.source) lines.push('', `Source : ${recipe.source}`);
  lines.push('', 'Partagé depuis Popote');
  return { title: recipe.title, text: lines.filter(line => line != null).join('\n') };
}

// Invoke immediately inside the click gesture: preparing an archive first can
// consume transient activation. ZIP files are also rejected by some browsers.
export function invokeRecipeShare(payload, platform = globalThis.navigator) {
  if (typeof platform?.share !== 'function') return Promise.resolve('unavailable');
  try {
    return Promise.resolve(platform.share(payload)).then(() => 'shared', error => error?.name === 'AbortError' ? 'cancelled' : 'unavailable');
  } catch (error) {
    return Promise.resolve(error?.name === 'AbortError' ? 'cancelled' : 'unavailable');
  }
}

export function recipeTextFile(recipe, people = recipe.servings, now = new Date()) {
  const payload = recipeSharePayload(recipe, people);
  return new File([payload.text], exportFilename('recette',[recipe],'txt',now), { type: 'text/plain' });
}

export function supportsFileShare(file, platform = globalThis.navigator) {
  try { return typeof platform?.share === 'function' && platform.canShare?.({files:[file]}) === true; }
  catch { return false; }
}

export function invokeFileShare(file, platform = globalThis.navigator) {
  // Pass the complete document as an attachment, never as a long message that
  // Android or the receiving app might truncate. No archive generation here.
  if (!supportsFileShare(file, platform)) return Promise.resolve('unavailable');
  return invokeRecipeShare({files:[file]}, platform);
}

export function shareFileOrFallback(file, fallback, platform = globalThis.navigator) {
  // Keep the native call inside the original tap. Never await generation,
  // download the file, or open a dialog before requesting the share sheet.
  return invokeFileShare(file, platform).then(result => {
    if (result === 'unavailable') fallback(file);
    return result;
  });
}

