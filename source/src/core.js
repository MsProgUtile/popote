export const BRAND = { name: 'Popote', tagline: 'Les bonnes recettes se partagent' };
export const CATEGORIES = ['Apéro', 'Entrée', 'Plat principal', 'Dessert', 'Soupe', 'Accompagnement', 'Sauce', 'Autre'];
export const uid = () => crypto.randomUUID();
export const fold = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const clone = value => structuredClone(value);
export function numberOf(value) {
  const text = String(value).trim().replace(',', '.').replace('½', '0.5').replace('¼', '0.25').replace('¾', '0.75');
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
  const fraction = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (fraction && Number(fraction[2])) return Number(fraction[1]) / Number(fraction[2]);
  return NaN;
}
export function quantity(value, base, people) {
  if (!String(value).trim() || !base || !people) return String(value ?? '');
  const ratio = people / base;
  const format = n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n * ratio);
  const parsed = numberOf(value);
  if (Number.isFinite(parsed)) return format(parsed);
  const range = String(value).match(/^(\d+(?:[.,]\d+)?)\s*(?:à|[-–])\s*(\d+(?:[.,]\d+)?)$/);
  if (range) return `${format(numberOf(range[1]))} à ${format(numberOf(range[2]))}`;
  return String(value);
}
function kitchenNumber(value, fractions=false) {
  if(fractions && Math.abs(value*8-Math.round(value*8))<1e-8){
    let eighths=Math.round(value*8),whole=Math.floor(eighths/8),part=eighths%8;
    return (whole?String(whole):'')+['','⅛','¼','⅜','½','⅝','¾','⅞'][part]||(value===0?'0':'');
  }
  return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:value>0&&value<0.01?6:2}).format(value);
}
const nearest=(value,step)=>Math.round((value+Number.EPSILON)/step)*step;
export function cookingQuantity(item,base,people,category='') {
  if(!base||!people)return String(item.quantity??'');
  const ratio=people/base,unit=fold(item.unit).trim(),name=fold(item.name),pastry=category==='Dessert';
  const spoon=/^(?:c\.?\s*a\s*(?:soupe|cafe)|cuilleres?(?:\s+a\s+(?:soupe|cafe))?|cas|cac)$/.test(unit);
  const count=!unit||/^(?:pieces?|unites?|bottes?|bouquets?|gousses?|branches?|pincees?)$/.test(unit);
  const mass=/^(g|kg|mg)(?:\s|$)/.exec(unit);
  const volume=/^(ml|cl|dl|l|litres?)$/.exec(unit);
  const eggs=/(?:^|[^a-zœ])(?:œufs?|oeufs?)(?:[^a-z]|$)/.test(name);
  const precise=eggs||/gelatine|levure|fecule|equivalent|edulcorant/.test(name+' '+unit);
  function format(original){
    let value=original*ratio,fragments=spoon||count;
    if(ratio!==1 && value>0){
      if(spoon){if(value>=0.375)value=nearest(value,0.5);else if(value>=0.1875)value=0.25;else if(value>=0.125)value=0.125;}
      else if(mass){
        const factor=mass[1]==='kg'?1000:mass[1]==='mg'?0.001:1,g=value*factor;
        const step=precise?(g<10?0.1:1):pastry?(g<10?0.1:g<100?1:5):(g<10?0.1:g<100?1:10);
        value=(g<step?g:nearest(g,step))/factor;
      }else if(volume){
        const factor=unit==='ml'?1:unit==='cl'?10:unit==='dl'?100:1000,ml=value*factor;
        const step=pastry?(ml<10?0.5:ml<100?1:5):(ml<10?0.5:ml<100?5:ml<1000?10:50);
        value=(ml<step?ml:nearest(ml,step))/factor;
      }else if(count){
        if(pastry&&eggs){if(value>=0.125)value=Math.max(0.125,nearest(value,0.25));}
        else if(value>=1)value=Math.max(1,Math.round(value));
        else if(value>=0.375)value=0.5;
        else if(value>=0.1875)value=0.25;
        else if(value>=0.125)value=0.125;
      }
    }
    // Whole produce and pieces use whole units, including fractional reference quantities.
    // Keep simple fractions for baking eggs and small aromatic measures.
    if(count&&value>0&&!(pastry&&eggs)&&!/(bouquet|branche|pincee|botte|feuille|vanille)/.test(name+' '+unit))value=Math.max(1,Math.round(value));
    return kitchenNumber(value,fragments);
  }
  const parsed=numberOf(item.quantity);if(Number.isFinite(parsed))return format(parsed);
  const range=String(item.quantity??'').match(/^(\d+(?:[.,]\d+)?)\s*(?:à|[-–])\s*(\d+(?:[.,]\d+)?)$/);
  if(range){const low=format(numberOf(range[1])),high=format(numberOf(range[2]));return low===high?low:`${low} à ${high}`;}
  return String(item.quantity??'');
}
export function ingredientLine(item, base, people, category='') {
  return [cookingQuantity(item,base,people,category), item.unit, item.name, item.detail].filter(Boolean).join(' ');
}
export function parseIngredient(raw, group = '') {
  const line = String(raw).replace(/^\s*[-•▪✓]\s*/, '').trim();
  // Keep uncertain prose intact rather than guessing quantities from the middle of a sentence.
  const prefix = line.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?(?:\s*(?:à|[-–])\s*\d+(?:[.,]\d+)?)?|[½¼¾])\s*(.*)$/);
  if (!prefix) return { id: uid(), group, quantity: '', unit: '', name: line, detail: '' };
  const unit = prefix[2].match(/^(kg|mg|g|cl|ml|litres?|liters?|l|c\.\s*à\s*(?:soupe|café)|cuillères?\s+à\s+(?:soupe|café))(?=\s|d['’]|$)\s*(?:d['’]|de\s+)?\s*(.*)$/i);
  return { id: uid(), group, quantity: prefix[1].trim(), unit: unit ? unit[1] : '', name: (unit ? unit[2] : prefix[2]).trim(), detail: '' };
}
export function blankRecipe() {
  return { id: uid(), title: '', category: 'Plat principal', servings: 4, prep: '', cook: '', rest: '', difficulty: '', equipment: '', notes: '', winePairing: '', source: '', photo: '', ingredients: [], steps: [], updatedAt: new Date().toISOString() };
}
export function newProgress() { return { ingredients: [], steps: [], servings: null }; }
export function matches(recipe, search, category = '', onlyFavorites = false, favorites = []) {
  return (!category || recipe.category === category) && (!onlyFavorites || favorites.includes(recipe.id)) && fold(`${recipe.title} ${recipe.ingredients.map(i => i.name).join(' ')}`).includes(fold(search));
}
export function move(items, index, direction) {
  const result = [...items], target = index + direction;
  if (target >= 0 && target < items.length) [result[index], result[target]] = [result[target], result[index]];
  return result;
}
export function clock(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
export function validateRecipe(r) {
  if(r?.winePairing!==undefined&&(typeof r.winePairing!=='string'||r.winePairing.length>2000))throw new Error('Accord mets et vin invalide.');
  if(r?.caloriesPerPerson!==undefined&&r.caloriesPerPerson!==null&&String(r.caloriesPerPerson).trim()!==''){
    const kcal=Number(r.caloriesPerPerson);if(!Number.isFinite(kcal)||kcal<0||kcal>100000)throw new Error('Calories par personne invalides.');
  }
  if (!r || typeof r !== 'object' || !r.id || typeof r.id !== 'string' || typeof r.title !== 'string' || !r.title.trim()) throw new Error('Une recette doit avoir un titre et un identifiant.');
  const validId = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(id) && !['__proto__','constructor','prototype'].includes(id);
  if (!validId(r.id) || r.title.length > 300 || !Array.isArray(r.ingredients) || !Array.isArray(r.steps) || r.ingredients.length > 500 || r.steps.length > 300) throw new Error('Recette trop volumineuse ou mal formée.');
  if (r.servings !== null && (!Number.isFinite(r.servings) || r.servings <= 0 || r.servings > 1000)) throw new Error('Nombre de personnes invalide.');
  for (const [items, field] of [[r.ingredients, 'name'], [r.steps, 'text']]) {
    const ids = new Set();
    for (const item of items) {
      if (!validId(item.id) || ids.has(item.id) || typeof item[field] !== 'string') throw new Error('Ingrédient ou étape invalide.');
      ids.add(item.id);
    }
  }
  return r;
}

