import { ingredientLine } from './core.js';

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
