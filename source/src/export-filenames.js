import { fold } from './core.js';
import { cleanShopping } from './shopping.js';

const filenameStopwords = new Set(['a','au','aux','de','des','du','d','la','le','les','l']);
function filenameSlug(value, limit) {
  const words = fold(value).replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,'-').split('-').filter(Boolean);
  const useful = words.filter(word => !filenameStopwords.has(word));
  const slug = (useful.length ? useful : words).join('-');
  if (slug.length <= limit) return slug;
  const clipped = slug.slice(0,limit);
  return clipped.replace(/-[^-]*$/,'') || clipped;
}

export function exportFilename(prefix, recipes = [], extension = 'html', now = new Date()) {
  const ext = String(extension).replace(/^\./,'').toLowerCase();
  if (!/^[a-z0-9]{1,6}$/.test(ext) || !Number.isFinite(now.getTime())) throw new Error('Nom de fichier invalide.');
  const titles = recipes.map(recipe => recipe?.title).filter(title => String(title ?? '').trim());
  const suffix = titles.length > 1 ? `-et-${titles.length-1}-autre${titles.length>2?'s':''}` : '';
  const summary = titles.length ? (filenameSlug(titles[0],Math.max(8,28-suffix.length)) || 'recette') + suffix : '';
  const pad = number => String(number).padStart(2,'0');
  // Use the phone's local date/time, including around midnight.
  const stamp = pad(now.getDate()) + pad(now.getMonth()+1) + pad(now.getFullYear()%100) + '-' + pad(now.getHours()) + pad(now.getMinutes());
  return [filenameSlug(prefix,18) || 'export',summary,stamp].filter(Boolean).join('-') + '.' + ext;
}

export function shoppingFilename(recipes, value, extension = 'html', now = new Date(), prefix = 'courses') {
  const shopping = cleanShopping(value,recipes);
  const byId = new Map(recipes.map(recipe => [recipe.id,recipe]));
  return exportFilename(prefix,shopping.selections.map(selection => byId.get(selection.id)),extension,now);
}
