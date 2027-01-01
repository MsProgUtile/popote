// Popote — bundle généré depuis les modules sources.

// ----- version.js -----
const APP_VERSION="0.18.1";


// ----- core.js -----
const BRAND = { name: 'Popote', tagline: 'Les bonnes recettes se partagent' };
const CATEGORIES = ['Apéro', 'Entrée', 'Plat principal', 'Dessert', 'Soupe', 'Accompagnement', 'Sauce', 'Autre'];
const uid = () => crypto.randomUUID();
const fold = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = value => structuredClone(value);
function numberOf(value) {
  const text = String(value).trim().replace(',', '.').replace('½', '0.5').replace('¼', '0.25').replace('¾', '0.75');
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
  const fraction = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (fraction && Number(fraction[2])) return Number(fraction[1]) / Number(fraction[2]);
  return NaN;
}
function quantity(value, base, people) {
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
function cookingQuantity(item,base,people,category='') {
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
function ingredientLine(item, base, people, category='') {
  return [cookingQuantity(item,base,people,category), item.unit, item.name, item.detail].filter(Boolean).join(' ');
}
function parseIngredient(raw, group = '') {
  const line = String(raw).replace(/^\s*[-•▪✓]\s*/, '').trim();
  // Keep uncertain prose intact rather than guessing quantities from the middle of a sentence.
  const prefix = line.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?(?:\s*(?:à|[-–])\s*\d+(?:[.,]\d+)?)?|[½¼¾])\s*(.*)$/);
  if (!prefix) return { id: uid(), group, quantity: '', unit: '', name: line, detail: '' };
  const unit = prefix[2].match(/^(kg|mg|g|cl|ml|litres?|liters?|l|c\.\s*à\s*(?:soupe|café)|cuillères?\s+à\s+(?:soupe|café))(?=\s|d['’]|$)\s*(?:d['’]|de\s+)?\s*(.*)$/i);
  return { id: uid(), group, quantity: prefix[1].trim(), unit: unit ? unit[1] : '', name: (unit ? unit[2] : prefix[2]).trim(), detail: '' };
}
function blankRecipe() {
  return { id: uid(), title: '', category: 'Plat principal', servings: 4, prep: '', cook: '', rest: '', difficulty: '', equipment: '', notes: '', winePairing: '', source: '', photo: '', ingredients: [], steps: [], updatedAt: new Date().toISOString() };
}
function newProgress() { return { ingredients: [], steps: [], servings: null }; }
function matches(recipe, search, category = '', onlyFavorites = false, favorites = []) {
  return (!category || recipe.category === category) && (!onlyFavorites || favorites.includes(recipe.id)) && fold(`${recipe.title} ${recipe.ingredients.map(i => i.name).join(' ')}`).includes(fold(search));
}
function move(items, index, direction) {
  const result = [...items], target = index + direction;
  if (target >= 0 && target < items.length) [result[index], result[target]] = [result[target], result[index]];
  return result;
}
function clock(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
function validateRecipe(r) {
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



// ----- wine.js -----
function automaticWinePairing(recipe) {
  const title=fold(recipe?.title),category=fold(recipe?.category);
  const ingredients=fold((recipe?.ingredients??[]).map(item=>item.name).join(' '));
  const has=pattern=>pattern.test(title);
  if(recipe?.id==='menu-festif-fruits-de-mer')return "Un Riesling d’Alsace sec pour les bouchées de la mer, le saumon fumé et le plateau. Pour le plateau de fromages, un Pinot Gris sec plus ample peut prendre le relais.";
  if(has(/gigot.*7|gigot.*sept/))return "Un Côtes du Rhône Villages rouge aux tanins assouplis, ou un Gigondas avec quelques années : ses notes épicées répondent à l’agneau confit, à l’ail et au jus, sans durcir le gratin crémeux.";
  if(has(/pulled pork|porc effiloche/))return "Un Juliénas ou un Brouilly rouge, fruité et peu boisé : la fraîcheur du gamay équilibre le porc fondant et la sauce barbecue légèrement sucrée, sans accentuer les épices.";

  if(category==='dessert'){
    if(has(/galette des rois.*poire.*chocolat/))return "Un Maury grenat doux, aux notes de fruits noirs et de cacao, pour le chocolat, ou un Muscat de Rivesaltes doux si la poire domine. Le vin doit être au moins aussi doux que la galette.";
    if(has(/galette des rois.*banane.*chocolat/))return "Un Banyuls traditionnel doux, aux notes de cacao, de fruits confits et de noisette, qui accompagne le chocolat noir et la banane fondante.";
    if(has(/galette des rois.*pomme/))return "Un Coteaux du Layon moelleux, au chenin fruité et à l’acidité vive, pour les pommes et le feuilletage beurré. Un cidre doux est une autre possibilité.";
    if(has(/galette des rois.*frangipane/))return "Un Vouvray demi-sec effervescent ou un Crémant de Loire demi-sec : les bulles allègent le feuilletage et la douceur accompagne la crème d’amande. Un Vouvray moelleux convient aussi.";

    if(has(/chocolat|marbre|tiramisu/))return "Un Banyuls rouge ou un Maury grenat doux, aux notes de fruits mûrs et de cacao. Choisir un vin au moins aussi doux que le dessert pour éviter une finale amère.";
    if(has(/citron/))return "Un Riesling Vendanges Tardives : sa douceur accompagne le sucre et sa fraîcheur répond à l’acidité du citron.";
    if(has(/fraisier|fraise|framboise|fruits rouges/))return "Un Crémant d’Alsace rosé demi-sec ou un Cerdon : les notes de fruits rouges accompagnent les fruits et la crème sans les dominer.";
    if(has(/pomme|normande|poire/))return "Un Vouvray moelleux, aux notes de fruits mûrs. Un cidre doux constitue aussi un accord régional avec les pommes et le beurre.";
    if(has(/vanille|creme|brulee|riz au lait|iles flottantes/))return "Un Pinot Gris Vendanges Tardives, souple et moelleux : il prolonge la vanille et le caramel tout en équilibrant la texture crémeuse.";
    return "Un Vouvray moelleux ou un Crémant demi-sec : leur fruit et leur douceur accompagnent les gâteaux, les amandes et les notes beurrées. Éviter un effervescent très sec avec un dessert sucré.";
  }
  if(category==='sauce'){
    let pairing;
    if(has(/vin rouge|bordelaise|marchand de vin|poivre|chasseur|robert|charcutiere/))pairing="Un Chinon ou un Côtes du Rhône rouge aux tanins souples, surtout avec une viande rôtie ou mijotée.";
    else if(has(/roquefort|gorgonzola|maroilles|trois fromages|camembert/))pairing="Un Jurançon sec ou un Pinot Gris sec, suffisamment ample pour le fromage et la crème.";
    else if(has(/tomate|provencale|arrabbiata|pesto rouge/))pairing="Un Beaujolais-Villages rouge souple ou un rosé de Provence sec pour accompagner la tomate et les herbes.";
    else if(has(/pesto vert|vierge/))pairing="Un Vermentino de Corse ou un Sauvignon de Touraine, secs et frais, pour les herbes et l’huile d’olive.";
    else if(has(/americaine.*crustaces|beurre blanc|beurre citron|vin blanc/))pairing="Un Muscadet sur lie ou un Mâcon-Villages blanc, selon que le plat est léger et iodé ou plus crémeux.";
    else pairing="Un Mâcon-Villages blanc ou un Pinot Blanc d’Alsace sec, dont la fraîcheur équilibre les sauces crémeuses, les œufs et les herbes.";
    return pairing+" Pour une sauce, ajuster également l’accord au poisson, à la viande ou aux légumes servis avec elle.";
  }
  if(has(/bourguignon/))return "Un Bourgogne rouge ou un Hautes-Côtes de Beaune, au pinot noir fruité : il accompagne le bœuf mijoté et la sauce au vin sans ajouter trop de puissance.";
  if(has(/raclette|tartiflette|tarte aux fromages|trois fromages/))return "Un Apremont ou une Roussette de Savoie, blancs secs et frais : leur vivacité équilibre le fromage fondu et les pommes de terre. En rouge, choisir un gamay léger plutôt qu’un vin très tannique.";
  if(has(/blanquette/))return "Un Montagny ou un Mâcon-Villages blanc : un chardonnay souple, peu boisé, accompagne la sauce crémeuse et la finesse du veau.";
  if(has(/filet mignon.*pomme|porc.*cidre/))return "Un Saumur blanc sec au chenin, fruité et frais, pour le porc, les pommes et la sauce au cidre. Un cidre brut est également cohérent avec ce plat.";
  if(has(/magret|canard/))return "Un Côtes du Rhône Villages rouge ou un Cahors aux tanins déjà assouplis : leur matière accompagne le canard, les oignons et les garnitures généreuses.";
  if(has(/boeuf|pot-au-feu|bolognaise|chili con carne/))return "Un Côtes du Rhône Villages rouge, fruité et épicé, ou un Saumur-Champigny. Avec une préparation relevée, privilégier un vin souple et modérément alcoolisé.";
  if(has(/agneau|couscous/))return "Un Côtes du Rhône rouge ou un rosé de Tavel : leur fruit et leurs notes d’épices accompagnent l’agneau et les aromates. Avec beaucoup de piment, préférer le rosé servi frais.";
  if(has(/hu[iî]tre|plateau.*mer|rillettes de thon|avocats? aux crevettes|rouleaux de printemps/))return "Un Muscadet Sèvre-et-Maine sur lie ou un Riesling sec : la fraîcheur et les notes citronnées respectent les produits de la mer et les sauces acidulées.";
  if(has(/saumon fume|roules de saumon|bruschettas? saumon/))return "Un Riesling d’Alsace sec ou un Chablis, vifs et peu boisés : ils équilibrent le gras et le fumé du saumon, ainsi que le fromage frais ou le citron.";
  if(has(/cocotte de la mer|saumon au four|dubarry|veloute.*normande|soupe.*poisson|creme.*chou-fleur/))return "Un Mâcon-Villages blanc ou un Côtes du Rhône blanc : un vin sec mais rond, pour accompagner la crème, le poisson et la texture veloutée.";
  if(has(/curry|coco|dahl|mafe|thieboudiene|thai|tom kha|pho|harira|samoussa/))return "Un Gewurztraminer d’Alsace peu sucré ou un Pinot Gris demi-sec : leurs arômes accompagnent les épices et une légère douceur adoucit le piquant. Éviter les rouges très tanniques.";
  if(has(/chili sin|chakchouka|rougail|basquaise|merguez/))return "Un rosé de Provence sec ou un Côtes du Rhône rouge souple, fruité et peu boisé. Si le plat est très pimenté, privilégier le rosé servi frais.";
  if(has(/quiche|cake.*(?:jambon|courgette|poulet)|gratin.*(?:fromage|ravioles)|gougeres/))return "Un Pinot Blanc d’Alsace sec ou un Mâcon-Villages blanc : la fraîcheur allège la pâte, les œufs et le fromage tout en respectant la garniture.";
  if(has(/salade|poireaux vinaigrette|tomate.*mozzarella|tartines burrata/))return "Un Sauvignon de Touraine ou un rosé de Provence sec, frais et fruité. Garder la vinaigrette mesurée pour qu’elle ne masque pas le vin.";
  if(has(/champignon|parmentier.*lentilles/))return "Un Pinot Noir de Bourgogne ou d’Alsace, léger et souple : ses notes de fruits rouges et de sous-bois accompagnent les champignons et les lentilles.";
  if(has(/jambon|charcuterie|saucisson|chorizo|saucisse|lard|poulet/))return "Un Beaujolais-Villages rouge ou un Brouilly, fruité et souple. Pour une volaille en sauce crémeuse, préférer un chardonnay blanc peu boisé.";
  if(category==='apero'){
    if(/saumon|crevette|thon/.test(ingredients))return "Un Riesling sec ou un Muscadet sur lie, frais et peu boisé : ils accompagnent les petites bouchées de poisson, les crustacés et le citron.";
    if(has(/houmous|tzatziki|guacamole|concombre|tapenade/))return "Un Muscat d’Alsace sec ou un Sauvignon de Touraine : leurs arômes frais accompagnent les herbes, les crudités et les tartinades.";
    return "Un Crémant d’Alsace brut ou un Pinot Blanc sec : la fraîcheur et les bulles conviennent aux petites bouchées, aux fruits secs et aux feuilletés.";
  }
  if(category==='soupe')return "Un Pinot Blanc d’Alsace sec ou un Mâcon blanc léger, pour accompagner la texture veloutée sans couvrir les légumes. Avec un bouillon relevé, préférer un blanc aromatique peu tannique.";
  if(category==='accompagnement')return "Un Mâcon-Villages blanc pour une garniture crémeuse, ou un Beaujolais-Villages rouge léger pour des légumes rôtis. Choisir surtout en fonction du plat principal servi avec cet accompagnement.";
  if(/poisson|saumon|crevette|thon|cabillaud|haddock/.test(ingredients))return "Un Mâcon-Villages blanc ou un Riesling sec : choisir un blanc rond pour une sauce crémeuse, et plus vif pour une préparation citronnée ou fumée.";
  if(category==='entree')return "Un Pinot Blanc d’Alsace sec ou un Sauvignon de Touraine, frais et peu boisé : ils laissent la place aux œufs, aux herbes et aux garnitures délicates.";
  if(category==='plat principal')return "Un Beaujolais-Villages rouge souple pour une viande ou des légumes mijotés, ou un Mâcon-Villages blanc pour une sauce crémeuse. Adapter cette suggestion aux ingrédients dominants.";
  return "Un Pinot Blanc d’Alsace sec pour un plat délicat, ou un Beaujolais-Villages rouge souple pour une préparation plus savoureuse. Cette proposition peut être précisée dans Modifier.";
}

function suggestedWinePairing(recipe) {
  const suggestion=automaticWinePairing(recipe);
  return /halal/.test(fold(recipe?.title))
    ? "Pour les convives qui choisissent un accompagnement sans alcool : eau pétillante citronnée ou jus de raisin pétillant sans alcool. Si du vin est servi séparément aux autres convives : "+suggestion
    : suggestion;
}
function winePairingText(recipe) {
  return typeof recipe?.winePairing==='string' && recipe.winePairing.trim() ? recipe.winePairing.trim() : suggestedWinePairing(recipe);
}
function winePairingSection(recipe) {
  return '<section class="recipe-section wine-pairing" aria-label="Accord mets et vin"><h2>Accord mets et vin</h2><p class="prose">'+esc(winePairingText(recipe))+'</p><p class="mini-note">Suggestion à adapter à vos goûts, personnalisable dans Modifier.</p></section>';
}


// ----- nutrition.js -----
// Indicative generic values, kcal per 100 g of edible ingredient.
// These are rounded working estimates, not brand-specific Ciqual measurements.
// Piece weights and liquid densities are explicit assumptions; raw starches are dry.
const foods=[
 [/pains?.*chocolat/,430,90],
 [/citronnelle|combava|badiane|cannelle/,0,0,1],
 [/cube.*bouillon/,200,10],
 [/bouillon|fond de|fumet/,7,5,1],
 [/bisque|soupe.*poisson/,50,null,1],
 [/os a moelle/,750,15],[/moelle/,750],
 [/beurre de cacahu|pate d.arachide/,600,15,1],
 [/pate de curry/,180,null,1],
 [/graisse de canard|huile/,900,null,.92],
 [/beurre/,750,null,.96],
 [/mayonnaise|rouille/,700,null,.95],
 [/chocolat.*lait/,550],[/chocolat/,570],[/grue de cacao|cacao/,400],
 [/sucre|cassonade/,400,null,.85],[/miel|sirop/,310,null,1.4],
 [/amande|cacahuete|pignon|sesame/,600,1,.65],
 [/mascarpone/,420],[/parmesan/,420],[/emmental|comte|gruyere/,390],
 [/raclette|reblochon|tartiflette|maroilles/,350],[/roquefort|gorgonzola|\bbleu\b/,350],
 [/camembert/,290],[/chevre/,300],[/burrata|feta|halloumi/,270],[/ricotta/,175],
 [/kiri|fromage frais/,240],[/yaourt grec/,120],[/yaourt/,65],
 [/creme/,300,null,1],[/lait de coco/,190,null,1],[/lait.*demi/,46,null,1.03],[/lait/,64,null,1.03],
 [/blanc.*oeuf/,46,33],[/jaune.*oeuf/,320,17],[/oeuf/,145,50],
 [/pains?.*chocolat/,430,90],[/biscuit.*cuillere/,385],[/biscuit/,430],
 [/pate.*(?:sablee|brisee|feuilletee)/,410],
 [/tortilla/,310,30],[/feuille.*riz/,350,9],
 [/ravioles/,260],[/cro[uû]ton|chapelure/,400],
 [/pain/,265,35],[/farine|fecule/,360,null,.6],
 [/riz|pate|lasagne|vermicelle|tagliatelle|nouille|semoule/,355],
 [/haricot mungo/,30],[/pois chiche.*cuit|haricot.*cuit/,130],[/edamame/,125],
 [/lentille.*cuit/,115],[/lentille/,340],
 [/chataigne/,180],[/pomme.*terre|patate douce/,80,180],[/manioc/,160],
 [/tomate.*sechee/,250],[/concentre.*tomate/,90,null,1.05],[/tomate/,20,150],
 [/avocat/,160,150],[/pasteque/,30],[/mangue/,65,300],
 [/pamplemousse/,40,250],[/peche/,45,130],[/fraise/,35],
 [/pomme/,52,150],[/poire/,57,160],[/banane/,89,120],[/jus.*citron/,25,null,1],[/citron/,30,45],
 [/olive/,150,4],[/mais|mini-epis/,90],
 [/carotte/,40,100],[/oignon/,40,100],[/echalote/,70,30],[/ail/,130,5],
 [/aubergine/,25,250],[/courgette/,20,200],[/poivron/,30,150],
 [/concombre/,15,300],[/poireau/,30,150],[/navet/,30,120],
 [/chou|brocoli|pak-choi|courge|potimarron|epinard/,30,500],
 [/champignon/,25,30],[/celeri/,20,40],
 [/laitue|salade|mesclun|romaine|roquette/,15,150],[/radis/,15,10],
 [/gingembre|galanga/,80,5],[/piment|jalapeno/,30,5],
 [/cornichon|capre/,25,5],[/persil|ciboulette|basilic|aneth|menthe|coriandre|estragon|cerfeuil/,35,15],
 [/cuiss.*canard.*confit/,340,200],
 [/rosette|coppa|saucisson/,420],
 [/lardon|lard fume|bacon/,320,25],
 [/merguez|saucisse|chair a saucisse/,300,60],
 [/jambon cru/,240],[/jambon.*poulet/,115],[/jambon/,125],
 [/poulet fume/,170],[/pilon.*poulet/,170,100],
 [/cuiss.*poulet/,170,180],[/poulet/,120],
 [/boulette.*boeuf/,220,40],[/boeuf/,200],[/veau/,165],[/agneau/,240],[/porc/,150],
 [/os a moelle/,750,15],[/moelle/,750],
 [/saumon fume/,180],[/saumon/,210],[/thon/,120],
 [/anchois/,170,4],[/haddock/,90],
 [/crevette/,95,10],[/poisson|colin|cabillaud|merlu/,90],
 [/bisque|soupe.*poisson/,50,null,1],
 [/bouillon|fond de|fumet/,7,5,1],
 [/sauce.*(?:arrabbiata|tomate)/,60,null,1],
 [/sauce.*soja|nuoc|worcestershire/,60,null,1.1],[/tabasco|sriracha|harissa/,80,null,1],
 [/ketchup/,100,null,1],[/moutarde/,150,null,1],
 [/vin|amaretto|marsala/,85,null,1],[/cidre|biere/,40,null,1],
 [/rhum|cognac|calvados/,230,null,.95],[/vinaigre/,20,null,1],
 [/gelatine/,350],[/levure/,100],
 [/^(?:(?:(?:petite )?pincee de |gros |fleur de )?sel(?: et poivre(?: blanc)?)?|poivre et sel|eau(?: chaude| tiede| de cuisson)?|cafe(?: fort)?|(?:extrait de |gousses? de )?vanille|(?:branches? de )?thym|feuilles? de laurier|laurier|bouquet garni|herbes? de provence)$/,0,0,1],
 [/^(?:safran|(?:noix de |(?:petite )?pincee de )?muscade|poivre(?: vert| blanc)?|cumin(?: moulu)?|curry(?: doux| en poudre)?|curcuma|paprika(?: doux)?|massale|colombo|ras el-hanout|clous? de girofle)$/,300,.2,.4]
];
const compiledFoods=foods.map(([pattern,...values])=>[new RegExp('(?:^|[^a-z])(?:'+pattern.source+')(?:s)?(?=$|[^a-z])'),...values]);
const normalize=value=>fold(value).replace(/œ/g,'oe').replace(/[’‘]/g,"'");
function ingredientEnergy(item){
  const name=normalize(item.name),unit=normalize(item.unit).trim();
  // Gross shell-on weights cannot be counted as edible flesh.
  if(/\b(?:entier|entiere)s?\b/.test(name)&&/crevette|crustace|crabe|tourteau|homard/.test(name))return null;
  if(/edulcorant|carcasse|avec os/.test(name))return null;
  const row=compiledFoods.find(([pattern])=>pattern.test(name));if(!row)return null;
  const [,kcal,piece,density=1]=row;
  if(kcal===0)return 0;
  const quantity=numberOf(item.quantity);if(!Number.isFinite(quantity)||quantity<0)return null;
  let grams;
  if(unit==='g')grams=quantity;
  else if(unit==='kg')grams=quantity*1000;
  else if(unit==='mg')grams=quantity/1000;
  else if(/^(ml|cl|dl|l)$/.test(unit))grams=quantity*({ml:1,cl:10,dl:100,l:1000}[unit])*density;
  else if(/c\.? a soupe|cuillere.*soupe/.test(unit))grams=quantity*15*density;
  else if(/c\.? a cafe|cuillere.*cafe/.test(unit))grams=quantity*5*density;
  else if(unit==='gouttes')grams=quantity*.05*density;
  else if(unit==='pincee')grams=quantity*.3;
  else if(/bouquet/.test(unit))grams=quantity*15;
  else if(/tranche/.test(unit))grams=quantity*(/lard/.test(name)?25:35);
  else if((!unit||/^(?:piece|gousse|filet|branche|tige|feuille)s?$/.test(unit))&&piece!=null)grams=quantity*piece;
  else return null;
  return grams*kcal/100;
}
function recipeEnergy(recipe,people=recipe.servings){
  const portions=Number(recipe.servings),count=Number(people);
  const manual=recipe.caloriesPerPerson;
  if(manual!==undefined&&manual!==null&&String(manual).trim()!==''){
    const value=Number(manual);if(Number.isFinite(value)&&value>=0&&value<=100000)return {perPerson:value,total:Number.isFinite(count)&&count>0?value*count:null,missing:[],manual:true};
  }
  const missing=[];let total=0;
  for(const item of recipe.ingredients){const kcal=ingredientEnergy(item);if(kcal===null)missing.push(item.name);else total+=kcal;}
  if(!recipe.ingredients.length||!Number.isFinite(portions)||portions<=0||(!total&&missing.length))return {perPerson:null,total:null,missing,manual:false};
  return {perPerson:total/portions,total:Number.isFinite(count)&&count>0?total*count/portions:null,missing,manual:false};
}
const rounded=(value,precise=false)=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(precise?value:Math.round(value/10)*10);
function energyBadge(recipe){const energy=recipeEnergy(recipe);return energy.perPerson===null?'':`<span class="energy-badge">${energy.manual?'':'≈ '}${rounded(energy.perPerson,energy.manual)} kcal / pers.${energy.missing.length?' (partiel)':''}</span>`;}
function energySection(recipe,people){
  const energy=recipeEnergy(recipe,people);
  const missing=energy.missing.length?`<p class="mini-note">Estimation partielle : ${energy.missing.map(esc).join(', ')} non compté(s), valeur ou quantité à préciser. Vous pouvez renseigner les kcal par personne dans Modifier.</p>`:'';
  return `<section class="recipe-section nutrition" aria-label="Calories de la recette"><h2>Calories par personne</h2>${energy.perPerson===null?`<p>Calcul à compléter.</p><p class="mini-note">Précisez le nombre de personnes et les ingrédients, ou renseignez les kcal par personne dans Modifier.</p>`:`<p class="nutrition-value">${energy.manual?'':'≈ '}${rounded(energy.perPerson,energy.manual)} kcal / personne${energy.missing.length?' (partiel)':''}</p>${energy.total===null?'':`<p>Total pour ${esc(people)} personne${Number(people)>1?'s':''} : ${energy.manual?'':'≈ '}${rounded(energy.total,energy.manual)} kcal${energy.missing.length?' (partiel)':''}.</p>`}<p class="mini-note">${energy.manual?'Valeur renseignée dans la recette.':'Estimation indicative à partir des quantités et de valeurs génériques par aliment. Les pièces et les cuillères utilisent des poids moyens ; les féculents sont comptés secs sauf mention contraire. Marques, cuisson, pertes et restes peuvent modifier le résultat.'}</p>`}${missing}</section>`;
}


// ----- db.js -----
let database;
async function openDB() {
  if (database) return database;
  database = await new Promise((resolve, reject) => {
    const req = indexedDB.open('popote-carnet', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('state')) db.createObjectStore('state');
      if (!db.objectStoreNames.contains('images')) db.createObjectStore('images');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('Fermez les autres fenêtres de Popote puis réessayez.'));
  });
  return database;
}
async function readAll() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['state', 'images'], 'readonly');
    const state = tx.objectStore('state').get('main');
    const keys = tx.objectStore('images').getAllKeys();
    const images = tx.objectStore('images').getAll();
    tx.oncomplete = () => resolve({ state: state.result, images: new Map(keys.result.map((key, index) => [key, images.result[index]])) });
    tx.onerror = () => reject(tx.error);
  });
}
async function write(state, additions = new Map(), remove = []) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['state', 'images'], 'readwrite');
    tx.objectStore('state').put(structuredClone(state), 'main');
    for (const [id, blob] of additions) tx.objectStore('images').put(blob, id);
    for (const id of remove) tx.objectStore('images').delete(id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error ?? new Error('Enregistrement impossible.'));
    tx.onabort = () => reject(tx.error ?? new Error('Enregistrement annulé.'));
  });
}


// ----- images.js -----
async function preparePhoto(file) {
  if (!file || !/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type)) throw new Error('Choisissez une photo JPEG, PNG, WebP, HEIC ou AVIF.');
  if (file.size > 25 * 1024 * 1024) throw new Error('Cette photo dépasse 25 Mo.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = url;
    await image.decode().catch(() => { throw new Error('Photo non lisible sur cet appareil. Essayez le format JPEG.'); });
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1500 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.84));
    if (!blob) throw new Error('Conversion de la photo impossible.');
    return { id: `${uid()}.jpg`, blob };
  } finally { URL.revokeObjectURL(url); }
}
function referencedImages(recipes) {
  return new Set(recipes.flatMap(r => [r.photo, ...r.steps.flatMap(s => s.photos ?? [])]).filter(Boolean));
}
function builtinImageIds(recipes, images) {
  return [...referencedImages(recipes)].filter(id=>/^dish-[a-z0-9-]+\.jpg$/.test(id)&&!images.has(id));
}



// ----- zip.js -----
// ZIP standard, sans dépendance. STORE à l'export : photos déjà compressées.
// Lecture STORE et DEFLATE, CRC vérifié ; pas de chiffrement ni ZIP64.
const encoder = new TextEncoder(), decoder = new TextDecoder('utf-8', { fatal: true });
const table = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let n = 0; n < 8; n++) value = (value & 1) ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});
function crc32(bytes) { let crc = 0xffffffff; for (const byte of bytes) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; }
function safePath(name) {
  return name && name.length < 240 && !name.startsWith('/') && !name.includes('\\') && !name.includes(':') && !name.split('/').some(s => s === '..' || s === '.') && !/[\x00-\x1f]/.test(name);
}
async function makeZip(files) {
  if (files.size > 1000) throw new Error('Trop de fichiers dans cette sauvegarde.');
  const parts=[], central=[]; let offset=0, size=0;
  for (const [name, content] of files) {
    if (!safePath(name)) throw new Error('Nom de fichier invalide.');
    const bytes=typeof content==='string'?encoder.encode(content):content instanceof Blob?new Uint8Array(await content.arrayBuffer()):content;
    size+=bytes.length; if (size>120*1024*1024) throw new Error('La sauvegarde dépasse 120 Mo. Exportez moins de recettes à la fois.');
    const filename=encoder.encode(name), crc=crc32(bytes);
    const header=new Uint8Array(30+filename.length), h=new DataView(header.buffer);
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x800,true); h.setUint16(12,33,true); h.setUint32(14,crc,true); h.setUint32(18,bytes.length,true); h.setUint32(22,bytes.length,true); h.setUint16(26,filename.length,true); header.set(filename,30);
    const entry=new Uint8Array(46+filename.length), c=new DataView(entry.buffer);
    c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,0x800,true); c.setUint16(14,33,true); c.setUint32(16,crc,true); c.setUint32(20,bytes.length,true); c.setUint32(24,bytes.length,true); c.setUint16(28,filename.length,true); c.setUint32(42,offset,true); entry.set(filename,46);
    parts.push(header,bytes); central.push(entry); offset+=header.length+bytes.length;
  }
  const centralSize=central.reduce((sum,c)=>sum+c.length,0), end=new Uint8Array(22), e=new DataView(end.buffer);
  e.setUint32(0,0x06054b50,true); e.setUint16(8,files.size,true); e.setUint16(10,files.size,true); e.setUint32(12,centralSize,true); e.setUint32(16,offset,true);
  return new Blob([...parts,...central,end],{type:'application/zip'});
}
async function readZip(file) {
  if (file.size>125*1024*1024) throw new Error('Archive trop volumineuse (125 Mo maximum).');
  const bytes=new Uint8Array(await file.arrayBuffer()), v=new DataView(bytes.buffer);
  function ensure(offset,length) { if(offset<0||length<0||offset+length>bytes.length) throw new Error('Archive ZIP tronquée.'); }
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--) if(v.getUint32(i,true)===0x06054b50 && i+22+v.getUint16(i+20,true)===bytes.length){end=i;break;}
  if(end<0) throw new Error('Ce fichier n’est pas une archive ZIP valide.');
  const count=v.getUint16(end+10,true), centralOffset=v.getUint32(end+16,true), centralSize=v.getUint32(end+12,true);
  if(v.getUint16(end+4,true)||v.getUint16(end+6,true)||count!==v.getUint16(end+8,true)||count>1000||centralOffset===0xffffffff) throw new Error('ZIP multi-volume, ZIP64 ou trop volumineux non pris en charge.');
  ensure(centralOffset,centralSize); if(centralOffset+centralSize>end) throw new Error('Table ZIP invalide.');
  let cursor=centralOffset,total=0; const result=new Map();
  for(let i=0;i<count;i++) {
    ensure(cursor,46); if(v.getUint32(cursor,true)!==0x02014b50) throw new Error('Table ZIP invalide.');
    const flags=v.getUint16(cursor+8,true),method=v.getUint16(cursor+10,true),crc=v.getUint32(cursor+16,true),packed=v.getUint32(cursor+20,true),unpacked=v.getUint32(cursor+24,true),n=v.getUint16(cursor+28,true),extra=v.getUint16(cursor+30,true),comment=v.getUint16(cursor+32,true),local=v.getUint32(cursor+42,true);
    ensure(cursor+46,n+extra+comment); const name=decoder.decode(bytes.slice(cursor+46,cursor+46+n)); cursor+=46+n+extra+comment;
    if(!safePath(name)||result.has(name)||flags&1||![0,8].includes(method)) throw new Error('Contenu ZIP non autorisé.');
    total+=unpacked; if(unpacked>12*1024*1024||total>120*1024*1024) throw new Error('Contenu décompressé trop volumineux.');
    ensure(local,30); if(v.getUint32(local,true)!==0x04034b50||v.getUint16(local+8,true)!==method) throw new Error('En-tête ZIP invalide.');
    const ln=v.getUint16(local+26,true),le=v.getUint16(local+28,true); ensure(local+30,ln+le);
    if(decoder.decode(bytes.slice(local+30,local+30+ln))!==name) throw new Error('Noms ZIP incohérents.');
    const start=local+30+ln+le; ensure(start,packed); if(start+packed>centralOffset) throw new Error('Données ZIP invalides.');
    let data=bytes.slice(start,start+packed);
    if(method===8){
      let stream; try { stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); } catch { throw new Error('Ce navigateur ne lit pas ce ZIP compressé. Utilisez un ZIP exporté par Popote ou un navigateur récent.'); }
      const reader=stream.getReader(), chunks=[]; let actual=0;
      try { for(;;){const part=await reader.read();if(part.done)break;actual+=part.value.length;if(actual>unpacked||actual>12*1024*1024){await reader.cancel();throw new Error('Décompression ZIP excessive.');}chunks.push(part.value);} } finally {reader.releaseLock();}
      data=new Uint8Array(actual); let offset=0; for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}
    }
    if(data.length!==unpacked||crc32(data)!==crc) throw new Error('Le ZIP est endommagé : contrôle d’intégrité incorrect.');
    result.set(name,data);
  }
  if(cursor!==centralOffset+centralSize) throw new Error('Table ZIP incohérente.');
  return result;
}


// ----- shopping-categories.js -----
const SHOPPING_CATEGORIES=[
  'Viandes et charcuterie',
  'Poissons et fruits de mer',
  'Légumes et herbes',
  'Fruits',
  'Crèmerie et œufs',
  'Féculents et légumineuses',
  'Épicerie salée et condiments',
  'Épicerie sucrée et pâtisserie',
  'Boulangerie',
  'Boissons et vins',
  'Autres'
];
function groceryWords(value){return fold(value).replace(/\u0153/g,'oe').replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ').trim();}

function isCookingWater(name){
  const text=groceryWords(name).replace(/\([^)]*\)/g,'').trim();
  return /^eau(?:\s+(?:chaude|froide|tiede|bouillante|fremissante|potable|filtree|du robinet|de cuisson|a temperature ambiante|plate|minerale|gazeuse|pour\b.*|selon\b.*|si besoin\b.*))*$/.test(text);
}

function shoppingCategory(name){
  const text=groceryWords(name);
  const has=pattern=>pattern.test(text);
  if(has(/\bfruits? de mer\b/))return SHOPPING_CATEGORIES[1];
  if(has(/\bpont.l.eveque\b/))return SHOPPING_CATEGORIES[4];
  if(has(/\b(?:tourteaux?|huitres?|langoustines?|bulots?|bigorneaux?|tarama)\b/))return SHOPPING_CATEGORIES[1];
  if(has(/\b(?:mini-)?blinis?\b/))return SHOPPING_CATEGORIES[8];
  if(has(/\bcheddar\b/))return SHOPPING_CATEGORIES[4];
  if(has(/\b(?:tahini|tabasco|noix de cajou|cerneaux? de noix)\b/))return SHOPPING_CATEGORIES[6];
  if(has(/\b(?:romarin|petits? pois)\b/))return SHOPPING_CATEGORIES[2];
  if(has(/\bfeuilles? de brick\b/))return SHOPPING_CATEGORIES[7];
  if(has(/\b(?:camembert|gorgonzola|gruyere|maroilles)\b/))return SHOPPING_CATEGORIES[4];
  if(has(/\b(?:badiane|cannelle|capres?|pignon de pin|rouille)\b/))return SHOPPING_CATEGORIES[6];
  if(has(/\b(?:estragon|galanga|combava|potimarron|chataigne)\b/))return SHOPPING_CATEGORIES[2];
  if(has(/\bcrustaces?\b/))return SHOPPING_CATEGORIES[1];
  if(has(/\b(?:haricot blanc|petite pate)\b/))return SHOPPING_CATEGORIES[5];
  if(has(/\bcognac\b/))return SHOPPING_CATEGORIES[9];
  if(has(/\bcroutons?\b/))return SHOPPING_CATEGORIES[8];
  // Prepared products are classified before their meat, vegetable or fruit names.
  if(has(/\b(?:beurre de cacahuete|cacahuetes?|graines? de sesame|sriracha|chapelure|olives?)\b/))return SHOPPING_CATEGORIES[6];
  if(has(/\b(?:burrata|halloumi|feta|ricotta|kiri|comte|chevre|bleu|roquefort|reblochon)\b/))return SHOPPING_CATEGORIES[4];
  if(has(/\b(?:romaine|roquette|laitue|concombre|menthe|basilic|courge|epinards?|manioc|radis|aneth|cerfeuil|mesclun|thym)\b/))return SHOPPING_CATEGORIES[2];
  if(has(/\bpasteque\b/))return SHOPPING_CATEGORIES[3];
  if(has(/\banchois\b/))return SHOPPING_CATEGORIES[1];
  if(has(/\bedamame\b/))return SHOPPING_CATEGORIES[5];
  if(has(/\b(?:pate (?:sablee|brisee|feuilletee)|sirop|confiture)\b/))return SHOPPING_CATEGORIES[7];
  if(has(/\b(?:bouillon|fond de|bisque|soupe de|sauce|ketchup|vinaigre|moutarde|cornichons?|harissa|concentre de tomates?|tomates? (?:concassees?|pelees?)|huile|mayonnaise|pate de curry|pate d'arachide)\b/))return SHOPPING_CATEGORIES[6];
  if(has(/\b(?:lait|creme) de coco\b/))return SHOPPING_CATEGORIES[6];
  if(has(/\b(?:pain|pains|baguette|brioche|croissant|tortillas?)\b/))return SHOPPING_CATEGORIES[8];
  if(has(/\bos a moelle\b/))return SHOPPING_CATEGORIES[0];
  if(has(/\bjalapenos?\b/))return SHOPPING_CATEGORIES[6];
  if(has(/\b(?:boeuf|veau|porc|agneau|poulet|dinde|canard|lapin|lard|lardon|lardons|rosette|coppa|saucisson|saucisse|saucisses|merguez|jambon|bacon|chorizo)\b/))return SHOPPING_CATEGORIES[0];
  if(has(/\b(?:poisson|colin|saumon|haddock|thon|cabillaud|merlu|crevette|crevettes|moule|moules|saint-jacques|homard|crabe|sardine|sardines|truite)\b/))return SHOPPING_CATEGORIES[1];
  if(has(/\b(?:pomme[s]? de terre|patate douce|carotte|carottes|courgette|courgettes|aubergine|aubergines|navet|navets|poireau|poireaux|oignon|oignons|ail|echalote|champignon|champignons|chou|choux|brocoli|salade|tomate|tomates|poivron|poivrons|celeri|pak-choi|haricot mungo|mini-epis|coriandre|persil|ciboulette|gingembre|citronnelle|bouquet garni|branche[s]? de thym)\b/))return SHOPPING_CATEGORIES[2];
  if(has(/\b(?:pomme|pommes|poire|poires|citron|citrons|pamplemousse|pamplemousses|orange|oranges|fraise|fraises|framboise|banane|mangue|peche|peches|abricot|kiwi|ananas|avocat|avocats)\b/))return SHOPPING_CATEGORIES[3];
  if(has(/\b(?:chocolat|cacao)\b/))return SHOPPING_CATEGORIES[7];
  if(has(/\b(?:lait|creme|beurre|fromage|mascarpone|emmental|parmesan|mozzarella|yaourt|oeuf|oeufs)\b/))return SHOPPING_CATEGORIES[4];
  if(has(/\b(?:riz|semoule|lentille|lentilles|pois chiches?|pates|lasagne|lasagnes|vermicelle|vermicelles|tagliatelles?|quinoa|boulgour|haricots? rouges?|mais|ravioles?)\b/))return SHOPPING_CATEGORIES[5];
  if(has(/\b(?:sucre|cassonade|chocolat|cacao|vanille|farine|fecule|gelatine|levure|miel|edulcorant|amande|amandes|biscuit|biscuits|pate sablee|pate brisee|sirop)\b/))return SHOPPING_CATEGORIES[7];
  if(has(/\b(?:vin|cidre|biere|rhum|calvados|amaretto|marsala|cafe|jus|eau-de-vie)\b/))return SHOPPING_CATEGORIES[9];
  if(has(/\b(?:sel|poivre|piment|paprika|safran|curry|cumin|curcuma|colombo|massale|muscade|herbes?|girofle|laurier|epice|epices|ras el-hanout)\b/))return SHOPPING_CATEGORIES[6];
  return SHOPPING_CATEGORIES[10];
}




// ----- ingredient-names.js -----
// Explicit French inflections only: never remove a trailing s blindly (riz,
// maïs, radis, pois, noix, jus, anis and Paris must keep their spelling).
const ingredientInflections=new Map(Object.entries({
 chocolats:'chocolat',beurres:'beurre',laits:'lait',cremes:'crème',farines:'farine',sucres:'sucre',huiles:'huile',vinaigres:'vinaigre',bouillons:'bouillon',fonds:'fond',legumes:'légume',fruits:'fruit',poissons:'poisson',viandes:'viande',cacahuetes:'cacahuète',pistaches:'pistache',epaisse:'épaisse',epaisses:'épaisse',liquides:'liquide',douces:'douce',patates:'patate',nouvelles:'nouvelle',aulx:'ail',oeuf:'œuf',oeufs:'œuf',oignons:'oignon',echalotes:'échalote',brocolis:'brocoli',choux:'chou',fleurs:'fleur',courges:'courge',concombres:'concombre',artichauts:'artichaut',asperges:'asperge',betteraves:'betterave',endives:'endive',fenouils:'fenouil',epices:'épice',noisettes:'noisette',raisins:'raisin',pruneaux:'pruneau',prunes:'prune',dattes:'datte',figues:'figue',truites:'truite',sardines:'sardine',anchois:'anchois',moules:'moule',saintjacques:'saintjacques',coquilles:'coquille',homards:'homard',crabes:'crabe',yaourts:'yaourt',fromages:'fromage',saucissons:'saucisson',pommes:'pomme',carottes:'carotte',courgettes:'courgette',aubergines:'aubergine',tomates:'tomate',citrons:'citron',oranges:'orange',pamplemousses:'pamplemousse',roses:'rose',poires:'poire',peches:'pêche',fraises:'fraise',framboises:'framboise',bananes:'banane',abricots:'abricot',kiwis:'kiwi',mangues:'mangue',avocats:'avocat',poivrons:'poivron',gousses:'gousse',branches:'branche',clous:'clou',feuilles:'feuille',tiges:'tige',champignons:'champignon',navets:'navet',poireaux:'poireau',filets:'filet',crevettes:'crevette',lentilles:'lentille',saucisses:'saucisse',lardons:'lardon',amandes:'amande',haricots:'haricot',chiches:'chiche',epinards:'épinard',olives:'olive',cornichons:'cornichon',boulettes:'boulette',bouquets:'bouquet',pousses:'pousse',graines:'graine',biscuits:'biscuit',jaunes:'jaune',blancs:'blanc',cuisses:'cuisse',pilons:'pilon',tranches:'tranche',pains:'pain',tortillas:'tortilla',pincees:'pincée',bottes:'botte',cubes:'cube',grelots:'grelot',cerises:'cerise',coeurs:'cœur',ravioles:'raviole',lasagnes:'lasagne',vermicelles:'vermicelle',nouilles:'nouille',tagliatelles:'tagliatelle',spaghettis:'spaghetti',herbes:'herbe',murs:'mûr',mures:'mûre',verts:'vert',vertes:'verte',rouges:'rouge',noirs:'noir',noires:'noire',crus:'cru',crues:'crue',cuits:'cuit',cuites:'cuite',decortiques:'décortiqué',decortiquees:'décortiquée',fumes:'fumé',fumees:'fumée',concassees:'concassée',pelees:'pelée',sechees:'séchée',denoyautees:'dénoyautée',effilees:'effilée',battus:'battu',battues:'battue',entiers:'entier',entieres:'entière',rapes:'râpé',rapees:'râpée',ciselees:'ciselée',petits:'petit',petites:'petite',grosses:'grosse',grands:'grand',grandes:'grande',fraiches:'fraîche',seches:'sec'
}));
function ingredientName(value){
 return String(value??'').normalize('NFC').trim().toLocaleLowerCase('fr-FR').replace(/[’‘']/g,'’').replace(/\s+/g,' ').replace(/[\p{L}]+/gu,word=>ingredientInflections.get(fold(word).replace(/œ/g,'oe'))??word);
}
function ingredientKey(value){return fold(ingredientName(value)).replace(/œ/g,'oe').replace(/’/g,"'");}


// ----- shopping.js -----
function shopWords(value){return fold(value).replace(/œ/g,'oe').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();}
const shopName=ingredientKey;
function shopUnit(value){
  const unit=shopWords(value).replace(/\./g,'').trim();
  const metric={mg:['mass',0.001],g:['mass',1],kg:['mass',1000],ml:['volume',1],cl:['volume',10],dl:['volume',100],l:['volume',1000],litre:['volume',1000],litres:['volume',1000]};
  if(Object.hasOwn(metric,unit))return {family:metric[unit][0],factor:metric[unit][1],label:unit};
  if(/^(?:c a soupe|cuilleres? a soupe|cuillerees? a soupe|cas)$/.test(unit))return {family:'spoon-soup',factor:1,label:'c. à soupe'};
  if(/^(?:c a cafe|cuilleres? a cafe|cuillerees? a cafe|cac)$/.test(unit))return {family:'spoon-tea',factor:1,label:'c. à café'};
  if(!unit||/^(?:pieces?|unites?)$/.test(unit))return {family:'count',factor:1,label:''};
  return {family:'unit:'+shopName(unit),factor:1,label:String(value).trim()};
}
function shopNumber(value){
  const text=String(value??'').trim();
  const mixed=text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mixed&&Number(mixed[3]))return Number(mixed[1])+Number(mixed[2])/Number(mixed[3]);
  const unicode=text.match(/^(\d+)?\s*([½¼¾⅛⅜⅝⅞])$/);
  if(unicode)return Number(unicode[1]??0)+({'½':0.5,'¼':0.25,'¾':0.75,'⅛':0.125,'⅜':0.375,'⅝':0.625,'⅞':0.875}[unicode[2]]);
  return numberOf(text);
}
const shopRound=value=>Number(value.toPrecision(12));
function shopFormat(value){return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:Math.abs(value)>0&&Math.abs(value)<0.000001?12:6}).format(shopRound(value));}

function cleanShopping(value,recipes){
  const byId=new Map(recipes.map(r=>[r.id,r])),seen=new Set(),selections=[];
  if(Array.isArray(value?.selections))for(const item of value.selections){
    const r=byId.get(item?.id);if(!r||seen.has(r.id))continue;
    seen.add(r.id);
    const servings=Number.isInteger(item.servings)&&item.servings>=1&&item.servings<=1000?item.servings:r.servings??1;
    const excluded=[...new Set((Array.isArray(item.excluded)?item.excluded:[]).filter(id=>r.ingredients.some(i=>i.id===id)))];
    selections.push({id:r.id,servings,...(excluded.length?{excluded}: {})});
  }
  return {selections,checked:Array.isArray(value?.checked)?value.checked.filter(k=>typeof k==='string'):[]};
}

function buildShoppingList(recipes,shopping){
  const selected=cleanShopping(shopping,recipes).selections,byId=new Map(recipes.map(r=>[r.id,r])),groups=new Map();
  for(const selection of selected){
    const recipe=byId.get(selection.id),ratio=recipe.servings?selection.servings/recipe.servings:1;
    for(const ingredient of recipe.ingredients){
      if(!ingredient.name?.trim()||isCookingWater(ingredient.name)||selection.excluded?.includes(ingredient.id))continue;
      const name=shopName(ingredient.name),unit=shopUnit(ingredient.unit),quantity=shopNumber(ingredient.quantity);
      const numeric=Number.isFinite(quantity)&&quantity>=0;
      const unspecified=!String(ingredient.quantity??'').trim();
      // Unknown quantities and ranges are kept verbatim, separately for each contribution.
      const mode=numeric?'numeric':unspecified?'unspecified':`raw:${recipe.id}:${ingredient.id}`;
      const identity=JSON.stringify([name,unit.family,mode]);
      if(!groups.has(identity))groups.set(identity,{identity,name:ingredientName(ingredient.name),family:unit.family,unit:unit.label,total:0,numeric,raw:unspecified?'':String(ingredient.quantity),sources:[]});
      const group=groups.get(identity);
      if(numeric)group.total+=quantity*ratio*unit.factor;
      group.sources.push({recipeId:recipe.id,title:recipe.title,servings:recipe.servings?selection.servings:null,detail:ingredient.detail??'',group:ingredient.group??'',quantity:String(ingredient.quantity??''),unit:ingredient.unit??'',ratio});
    }
  }
  return [...groups.values()].map(item=>{
    item.total=shopRound(item.total);
    let amount=item.total;
    const whole=item.family==='count'||/^unit:(?:piece|unite|gousse|botte|bouquet|branche|feuille|pincee)s?$/.test(item.family);
    if(item.numeric&&whole&&amount>0)amount=Math.max(1,Math.ceil(amount-1e-10));
    if(item.family==='mass'){item.unit=amount>=1000?'kg':'g';if(amount>=1000)amount/=1000;}
    if(item.family==='volume'){item.unit=amount>=1000?'l':amount>=10?'cl':'ml';if(amount>=1000)amount/=1000;else if(amount>=10)amount/=10;}
    item.quantity=item.numeric?shopFormat(amount):item.raw;
    item.category=shoppingCategory(item.name);
    // Changed quantities are unchecked; an unchanged shopping need retains its check.
    item.key=JSON.stringify([item.identity,item.numeric?item.total:item.raw]);
    return item;
  }).sort((a,b)=>SHOPPING_CATEGORIES.indexOf(a.category)-SHOPPING_CATEGORIES.indexOf(b.category)||a.name.localeCompare(b.name,'fr')||a.unit.localeCompare(b.unit,'fr'));
}

function reconcileShopping(value,recipes){
  const shopping=cleanShopping(value,recipes),items=buildShoppingList(recipes,shopping);
  // Old saved check keys contain the previous spelling and the purchased total.
  // Sum checked contributions only: a partially bought merged need stays unchecked.
  const checked=new Map();
  for(const key of new Set(shopping.checked))try{
    const [identity,total]=JSON.parse(key),[name,family,mode]=JSON.parse(identity);
    if(typeof name!=='string'||typeof family!=='string'||typeof mode!=='string')continue;
    const normalizedFamily=family.startsWith('unit:')?'unit:'+ingredientKey(family.slice(5)):family;
    const normalized=JSON.stringify([ingredientKey(name),normalizedFamily,mode]);
    if(mode==='numeric'&&Number.isFinite(total)&&total>=0)checked.set(normalized,(checked.get(normalized)??0)+total);
    else if(mode!=='numeric')checked.set(normalized,total);
  }catch{}
  shopping.checked=items.filter(item=>checked.has(item.identity)&&(item.numeric?shopRound(checked.get(item.identity))===item.total:checked.get(item.identity)===item.raw)).map(item=>item.key);
  return shopping;
}
function shoppingLine(item){return [item.quantity,item.unit,item.name].filter(Boolean).join(' ');}
function shoppingText(recipes,value){
  const shopping=cleanShopping(value,recipes),items=buildShoppingList(recipes,shopping);
  const lines=['MES COURSES — POPOTE','',...shopping.selections.map(s=>{
    const r=recipes.find(r=>r.id===s.id);return `${r.title} — ${r.servings?s.servings+' pers.':'quantités de la fiche'}${s.excluded?.length?' (ingrédients manquants seulement)':''}`;
  })];
  let category=null;
  for(const item of items){
    if(item.category!==category){category=item.category;lines.push('',category.toLocaleUpperCase('fr-FR'));}
    lines.push(`${shopping.checked.includes(item.key)?'[x]':'[ ]'} ${shoppingLine(item)}`);
    const notes=[...new Set(item.sources.map(s=>s.detail).filter(Boolean))];
    lines.push(...notes.map(n=>'    '+n));
    if(!item.numeric&&item.raw)lines.push(...item.sources.map(s=>`    ${s.title} : ${s.servings??'référence non précisée'}${s.servings?' pers.':''} ; quantité à adapter.`));
  }
  return lines.join('\n');
}

function shoppingRows(items,shopping){
  let category=null;
  return items.map(item=>{
    const heading=item.category!==category?`<h3 class="shopping-category">${esc(item.category)}</h3>`:'';
    category=item.category;
    const count=new Set(item.sources.map(s=>s.recipeId)).size;
    return heading+`<div class="shopping-item"><label class="check-row"><input type="checkbox" data-shop-check="${esc(item.key)}" ${shopping.checked.includes(item.key)?'checked':''}><span class="ingredient-text">${esc(shoppingLine(item))}</span></label><details class="shopping-sources"><summary>${count} recette${count>1?'s':''}${!item.numeric&&item.raw?' · quantité à adapter':''}</summary>${item.sources.map(s=>`<p>${esc(s.title)}${s.servings?' · '+s.servings+' pers.':''}${s.group?' · '+esc(s.group):''}${s.detail?' — '+esc(s.detail):''}${!item.numeric&&item.raw?' — '+esc([s.quantity,s.unit].filter(Boolean).join(' '))+' : à adapter pour les portions choisies.':''}</p>`).join('')}</details></div>`;
  }).join('');
}


function shoppingRecipeGroups(recipes){
  const groups=new Map();
  for(const recipe of recipes){
    const category=recipe.category?.trim()||'Autre';
    if(!groups.has(category))groups.set(category,[]);
    groups.get(category).push(recipe);
  }
  const rank=c=>CATEGORIES.includes(c)?CATEGORIES.indexOf(c):CATEGORIES.length;
  return [...groups].sort(([a],[b])=>rank(a)-rank(b)||a.localeCompare(b,'fr')).map(([category,rows])=>({category,recipes:[...rows].sort((a,b)=>a.title.localeCompare(b.title,'fr'))}));
}
function shoppingRecipeRow(r,s){
  return `<div class="shopping-recipe" data-shop-filter="${esc(fold(r.title+' '+r.ingredients.map(i=>i.name).join(' ')))}"><label class="check-row"><input type="checkbox" data-shop-recipe="${esc(r.id)}" ${s?'checked':''}><span>${esc(r.title)}${s?.excluded?.length?'<small>Ingrédients manquants seulement · choix conservé depuis Mon frigo.</small>':''}${!r.servings?'<small>Quantités de la fiche : portions de référence non précisées.</small>':''}</span></label>${r.servings?`<label class="shop-portions"><input type="number" min="1" max="1000" step="1" data-shop-servings="${esc(r.id)}" aria-label="Personnes pour ${esc(r.title)}" value="${s?.servings??r.servings}" ${s?'':'disabled'}><span>pers.</span></label>`:''}${s?.excluded?.length?`<button class="text-button small" data-action="shopping-full" data-id="${esc(r.id)}">Inclure tous les ingrédients</button>`:''}</div>`;
}

function shoppingPage(recipes,value,icon,pickerOpen=false,query='',openGroups=new Set()){
  const shopping=cleanShopping(value,recipes),selected=new Map(shopping.selections.map(s=>[s.id,s])),items=buildShoppingList(recipes,shopping),done=items.filter(i=>shopping.checked.includes(i.key)).length;
  return `<main id="main" class="shopping-page"><a class="back" href="#home" data-nav>${icon('back')}Revenir au carnet</a><span class="eyebrow">De bonnes choses à prévoir</span><h1>Mes courses</h1><p class="prose">Choisissez vos recettes et les portions pour préparer une seule liste à emporter.</p><button type="button" class="button ghost small" data-action="shopping-reset">Réinitialiser la liste</button>
    <details class="recipe-section shopping-picker" id="shopping-picker" ${pickerOpen||!selected.size?'open':''}><summary>Choisir les recettes <span class="count">${selected.size} sélectionnée${selected.size>1?'s':''}</span></summary><label class="field shop-search">Rechercher une recette<input id="shopping-search" type="search" placeholder="Nom ou ingrédient" autocomplete="off" value="${esc(query)}"></label>
    <div class="shopping-recipes">${shoppingRecipeGroups(recipes).map(group=>`<details class="shop-group" data-shop-group="${esc(group.category)}" ${openGroups.has(group.category)||query?'open':''}><summary>${esc(group.category)} <span class="count">${group.recipes.length} recette${group.recipes.length>1?'s':''} · ${group.recipes.filter(r=>selected.has(r.id)).length} sélectionnée${group.recipes.filter(r=>selected.has(r.id)).length>1?'s':''}</span></summary>${group.recipes.map(r=>shoppingRecipeRow(r,selected.get(r.id))).join('')}</details>`).join('')}</div><button class="button secondary" data-action="shopping-ready">${icon('check')}Voir ma liste</button></details>
    <section class="recipe-section"><div class="section-title"><div><h2>À mettre dans le panier</h2><p>${selected.size} recette${selected.size>1?'s':''} · ${done} / ${items.length} achat${items.length>1?'s':''} coché${items.length>1?'s':''}</p></div></div>${selected.size?`<p class="mini-note">Liste rangée par rayons, sans l’eau de cuisson. Les achats en pièces sont arrondis à l’unité supérieure après regroupement. Les poids et volumes gardent leurs unités.</p><div class="shopping-tools">${items.some(i=>!shopping.checked.includes(i.key))?`<button class="button small" data-action="shopping-ai">${icon('share')}Préparer avec une IA</button>`:''}<button class="button secondary small" data-action="shopping-copy">${icon('copy')}Copier la liste</button><button class="button secondary small" data-action="shopping-share">${icon('share')}Partager la liste</button><button class="button ghost small" data-action="shopping-download">${icon('download')}Télécharger</button>${done?'<button class="text-button" data-action="shopping-uncheck">Tout décocher</button>':''}</div><div class="shopping-items">${shoppingRows(items,shopping)||'<p class="prose">Ces recettes ne contiennent pas encore d’ingrédients.</p>'}</div>`:'<p class="prose">Cochez quelques recettes ci-dessus : leurs ingrédients apparaîtront ici.</p>'}</section><p class="footnote">${icon('check')}Votre sélection et vos achats cochés restent sur cet appareil.</p></main>`;
}



// ----- shopping-assistant.js -----
const SHOPPING_STORES=['Comparer les enseignes','E.Leclerc','Carrefour','Auchan','Amazon (courses alimentaires)'];
function shoppingAssistantText(recipes,value,store=SHOPPING_STORES[0]){
  const target=SHOPPING_STORES.includes(store)?store:SHOPPING_STORES[0];
  const shopping=cleanShopping(value,recipes);
  const items=buildShoppingList(recipes,shopping).filter(item=>!shopping.checked.includes(item.key));
  if(!items.length)return '';
  const lines=[
    'PRÉPARER MON PANIER DE COURSES — POPOTE',
    '',
    'Je souhaite le meilleur rapport qualité/prix pour les courses ci-dessous.',
    'Enseigne(s) : '+(target===SHOPPING_STORES[0]?'E.Leclerc, Carrefour, Auchan et Amazon (courses alimentaires, si disponible)':target)+'.',
    '',
    'CONSIGNES',
    '1. Demande-moi le magasin ou drive, le code postal de livraison/retrait et mes contraintes alimentaires ou de marques si ces informations manquent. Vérifie que le service existe à cette adresse.',
    '2. Compare des produits de qualité comparable en priorité au prix au kilo, au litre ou à l’unité, et indique aussi le prix du paquet et sa quantité. Distingue prix normal, promotion, lot et avantage fidélité soumis à condition.',
    '3. Adapte les conditionnements aux quantités nécessaires en limitant le surplus. Indique les quantités achetées, le nombre de paquets, le surplus et le coût réel du panier ; précise les frais de livraison/retrait et le minimum de commande.',
    '4. Vérifie les prix, stocks et offres dans le magasin choisi au moment de la préparation. Donne les liens des produits. Ne présente aucun prix ou stock inventé comme vérifié. Signale les données inaccessibles et les produits non comparables.',
    '5. Si tu peux utiliser le site marchand avec mon autorisation, prépare le panier et présente un récapitulatif pour validation. Sinon, fournis un tableau de produits et liens pour que je remplisse le panier. Je me connecte moi-même sur le site marchand ; ne demande pas mon mot de passe dans le chat.',
    '6. Ne valide aucune commande et ne réalise aucun paiement. Demande mon accord avant une substitution importante. Pour les quantités non chiffrées ou ambiguës, demande une précision avant de choisir le conditionnement.',
    '',
    'RECETTES ET PORTIONS',
    ...shopping.selections.map(s=>{const r=recipes.find(r=>r.id===s.id);return '• '+r.title+' — '+(r.servings?s.servings+' personne(s)':'quantités de la fiche')+(s.excluded?.length?' (ingrédients manquants seulement)':'');}),
    '',
    'À ACHETER — les achats déjà cochés sont exclus ; les quantités ci-dessous sont déjà regroupées et adaptées aux portions. Ne les multiplie pas à nouveau.'
  ];
  let category;
  for(const item of items){
    if(category!==item.category){category=item.category;lines.push('',category.toLocaleUpperCase('fr-FR'));}
    lines.push('• '+shoppingLine(item));
    for(const detail of new Set(item.sources.map(s=>s.detail).filter(Boolean)))lines.push('  Précision : '+detail);
    if(!item.numeric)lines.push('  Quantité à confirmer avant achat'+(item.raw?' ; valeur d’origine à adapter aux portions.':'.'));
  }
  return lines.join('\n');
}


// ----- export-filenames.js -----
const filenameStopwords = new Set(['a','au','aux','de','des','du','d','la','le','les','l']);
function filenameSlug(value, limit) {
  const words = fold(value).replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,'-').split('-').filter(Boolean);
  const useful = words.filter(word => !filenameStopwords.has(word));
  const slug = (useful.length ? useful : words).join('-');
  if (slug.length <= limit) return slug;
  const clipped = slug.slice(0,limit);
  return clipped.replace(/-[^-]*$/,'') || clipped;
}

function exportFilename(prefix, recipes = [], extension = 'html', now = new Date()) {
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

function shoppingFilename(recipes, value, extension = 'html', now = new Date(), prefix = 'courses') {
  const shopping = cleanShopping(value,recipes);
  const byId = new Map(recipes.map(recipe => [recipe.id,recipe]));
  return exportFilename(prefix,shopping.selections.map(selection => byId.get(selection.id)),extension,now);
}


// ----- fridge.js -----
function fridgeKey(value){
  let key=fold(ingredientName(value)).replace(/œ/g,'oe').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
  key=key.replace(/^(?:(?:tres )?(?:petit|petite|petits|petites|gros|grosse|grosses|grand|grande|grandes)\s+)+/,'');
  if(/^(?:gousse d'|d')?ail$/.test(key))return 'ail';
  if(/^oeuf(?: battus?| entier)?$/.test(key))return 'oeuf';
  if(/^pomme de terre\b/.test(key))return 'pomme de terre';
  if(/^(?:blanc|filet) de poulet$/.test(key))return 'filet de poulet';
  if(/^beurre(?: doux)?(?: mou)?$/.test(key))return 'beurre';
  if(/^farine(?: de ble)?$/.test(key))return 'farine';
  if(/^lait(?: entier)?$/.test(key))return 'lait';
  if(/^tomate(?: a farcir)?$/.test(key))return 'tomate';
  if(/^avocat(?: mur)?$/.test(key))return 'avocat';
  if(/^thon (?:au naturel|en boite)$/.test(key))return 'thon en boite';
  if(/^creme fraiche(?: entiere| normande| de normandie)?$/.test(key))return 'creme fraiche';
  if(/^creme fraiche epaisse(?: de normandie)?$/.test(key))return 'creme fraiche epaisse';
  if(/^(?:bouquet de )?coriandre$/.test(key))return 'coriandre';
  if(/^(?:branche de )?thym$/.test(key))return 'thym';
  if(/^(?:bouquets? de )?chou-fleur$/.test(key))return 'chou-fleur';
  if(/^blanc de poireau$/.test(key))return 'blanc de poireau';
  if(/^(?:pincee de )?(?:sel|muscade)$/.test(key))return key.replace('pincee de ','');
  if(/^(?:basilic|aneth|persil|menthe|coriandre|gingembre)(?: frais| fraiche)?$/.test(key))return key.replace(/ (?:frais|fraiche)$/,'');
  if(/^ciboulette(?: ciselee)?$/.test(key))return 'ciboulette';
  if(/^parmesan (?:rape|en copeaux)$/.test(key))return 'parmesan';
  return key;
}
const fridgeLabels=new Map(Object.entries({'oeuf':'Œufs','ail':'Ail','oignon':'Oignons','pomme de terre':'Pommes de terre','filet de poulet':'Filets de poulet','beurre':'Beurre','lait':'Lait','farine':'Farine','tomate':'Tomates','avocat':'Avocats','thon en boite':'Thon en boîte','creme fraiche':'Crème fraîche','creme fraiche epaisse':'Crème fraîche épaisse','coriandre':'Coriandre fraîche','thym':'Thym frais','chou-fleur':'Chou-fleur','basilic':'Basilic frais','aneth':'Aneth frais','parmesan':'Parmesan','persil':'Persil frais','menthe':'Menthe fraîche'}));
function fridgeMatchesSearch(text,query){
  const terms=fridgeKey(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const words=fold(String(text??'')).replace(/œ/g,'oe').split(/[^\p{L}\p{N}]+/u);
  return terms.every(term=>words.some(word=>word.startsWith(term)));
}
function isFridgeCondiment(ingredient){
  const key=fridgeKey(typeof ingredient==='string'?ingredient:ingredient.name);
  return /^(?:(?:gros )?sel(?: et poivre(?: blanc)?)?|fleur de sel|poivre(?: et sel)?|muscade|cumin(?: moulu)?|curcuma|curry(?: doux| en poudre)?|paprika(?: doux)?|safran|colombo|massale|ras el-hanout|herbe de provence|clou de girofle|(?:feuille de )?laurier|huile(?: d'olive| neutre| de noix)?|vinaigre(?: balsamique| de cidre| de vin)?|.+ seche(?:e|es|s)?|piment(?: en poudre| d'espelette))$/.test(key);
}
function cleanFridge(value){
  return {checked:[...new Set((Array.isArray(value?.checked)?value.checked:[]).filter(v=>typeof v==='string'&&v.trim()&&v.length<=300).slice(0,10000).map(fridgeKey))],includeCondiments:value?.includeCondiments===true};
}
function fridgeCatalog(recipes){
  const groups=new Map();
  for(const recipe of recipes)for(const ingredient of recipe.ingredients){
    if(!ingredient.name?.trim()||isCookingWater(ingredient.name))continue;
    const key=fridgeKey(ingredient.name);if(!key)continue;
    if(!groups.has(key))groups.set(key,{key,name:ingredientName(fridgeLabels.get(key)??ingredient.name),condiment:isFridgeCondiment(ingredient),category:shoppingCategory(ingredient.name)});
  }
  return [...groups.values()].sort((a,b)=>SHOPPING_CATEGORIES.indexOf(a.category)-SHOPPING_CATEGORIES.indexOf(b.category)||a.name.localeCompare(b.name,'fr'));
}
function matchFridgeRecipe(recipe,value){
  const fridge=cleanFridge(value),checked=new Set(fridge.checked),groups=new Map();
  for(const ingredient of recipe.ingredients){
    if(!ingredient.name?.trim()||isCookingWater(ingredient.name)||(!fridge.includeCondiments&&isFridgeCondiment(ingredient)))continue;
    const key=fridgeKey(ingredient.name);
    if(!groups.has(key))groups.set(key,{key,name:ingredientName(fridgeLabels.get(key)??ingredient.name),ids:[]});
    groups.get(key).ids.push(ingredient.id);
  }
  const items=[...groups.values()],present=items.filter(i=>checked.has(i.key)),missing=items.filter(i=>!checked.has(i.key));
  return {recipe,total:items.length,present,missing,ratio:items.length?present.length/items.length:0};
}
function rankFridgeRecipes(recipes,value,category=''){
  return recipes.filter(r=>!category||r.category===category).map(r=>matchFridgeRecipe(r,value)).sort((a,b)=>b.ratio-a.ratio||Number(b.total>0)-Number(a.total>0)||a.missing.length-b.missing.length||a.recipe.title.localeCompare(b.recipe.title,'fr'));
}
function addFridgeMissing(shopping,recipes,recipeId,value,servings){
  const recipe=recipes.find(r=>r.id===recipeId);if(!recipe)return reconcileShopping(shopping,recipes);
  const match=matchFridgeRecipe(recipe,value),missingIds=new Set(match.missing.flatMap(i=>i.ids)),next=cleanShopping(shopping,recipes);
  if(!missingIds.size)return next;
  const excluded=recipe.ingredients.filter(i=>!missingIds.has(i.id)).map(i=>i.id),existing=next.selections.find(s=>s.id===recipeId);
  if(existing){if(existing.excluded?.length){existing.excluded=existing.excluded.filter(id=>excluded.includes(id));if(!existing.excluded.length)delete existing.excluded;}}
  else next.selections.push({id:recipeId,servings:Number.isInteger(servings)&&servings>0&&servings<=1000?servings:recipe.servings??1,...(excluded.length?{excluded}: {})});
  return reconcileShopping(next,recipes);
}
function fridgeResults(recipes,value,card,recipeCategory=''){
  const rows=rankFridgeRecipes(recipes,value,recipeCategory),available=rows.filter(r=>r.total>0&&!r.missing.length).length;
  return `<div class="section-heading"><h2>Les recettes de mon frigo <span class="count" role="status">${available} avec tous les ingrédients</span></h2></div><p class="mini-note">Tri par pourcentage d’ingrédients présents, puis par nombre d’ingrédients manquants. Vérifiez les quantités et les précisions des ingrédients dans chaque recette (variété, halal, cuisson…).</p><div class="fridge-results">${rows.map(m=>`<div class="fridge-result"><div class="fridge-score ${m.total&&!m.missing.length?'complete':''}"><strong>${m.total?(m.missing.length?Math.min(99,Math.round(m.ratio*100)):100)+' %':'À compléter'}</strong><span>${m.present.length} / ${m.total} ingrédient${m.total>1?'s':''} présent${m.present.length>1?'s':''}</span></div>${card(m.recipe)}<div class="fridge-missing">${m.total?(m.missing.length?`<p><strong>Il manque :</strong> ${m.missing.map(i=>esc(i.name)).join(', ')}.</p><button class="button secondary small" data-action="fridge-missing" data-id="${esc(m.recipe.id)}">Ajouter les manquants aux courses</button>`:'<p class="fridge-ready">Tous les ingrédients sont présents. Vérifiez les quantités avant de cuisiner.</p>'):'<p>Cette recette ne contient pas d’ingrédient à comparer.</p>'}</div></div>`).join('')||(recipeCategory?'<p class="prose">Aucune recette dans cette catégorie.</p>':'<p class="prose">Ajoutez une recette pour retrouver ses ingrédients ici.</p>')}</div>`;
}
function fridgePage(recipes,value,icon,card,query='',pickerOpen=true,recipeCategory=''){
  const fridge=cleanFridge(value),checked=new Set(fridge.checked),items=fridgeCatalog(recipes).filter(i=>fridge.includeCondiments||!i.condiment);
  const categories=[...new Set([...CATEGORIES,...recipes.map(r=>r.category).filter(Boolean)])];
  let category=null;
  return `<main id="main" class="fridge-page"><a class="back" href="#home" data-nav>${icon('back')}Revenir au carnet</a><span class="eyebrow">Cuisiner avec ce que j’ai</span><h1>Mon frigo</h1><p class="prose">Cochez les ingrédients que vous avez au frigo ou dans les placards. Retrouvez les recettes les plus proches, sans saisir de quantités.</p><button type="button" class="button ghost small" data-action="fridge-reset">Réinitialiser mon frigo</button><label class="check-row fridge-condiments"><input type="checkbox" id="fridge-condiments" ${fridge.includeCondiments?'checked':''}><span>Vérifier aussi les condiments</span></label><p class="mini-note">Par défaut : sel, poivre, épices sèches, huiles et vinaigres courants ignorés. La crème, le beurre, le bouillon, l’ail, les sauces et les herbes fraîches restent à vérifier.</p><label class="field fridge-recipe-filter">Type de recette<select id="fridge-recipe-category"><option value="">Toutes les recettes</option>${categories.map(c=>`<option value="${esc(c)}" ${c===recipeCategory?'selected':''}>${esc(c)}</option>`).join('')}</select></label><div class="fridge-layout"><details id="fridge-picker" class="recipe-section" ${pickerOpen?'open':''}><summary>Ce que j’ai chez moi <span id="fridge-count" class="count">${items.filter(i=>checked.has(i.key)).length} / ${items.length} cochés</span></summary><label class="field">Rechercher un ingrédient<input type="search" id="fridge-search" value="${esc(query)}" placeholder="Ex. œufs, lait, oignons" autocomplete="off"></label><div class="fridge-inventory">${items.map(item=>{const heading=item.category!==category?`<h3 class="fridge-category" data-fridge-category="${esc(item.category)}">${esc(item.category)}</h3>`:'';category=item.category;return heading+`<label class="check-row" data-fridge-filter="${esc(fold(item.name+' '+item.key))}" data-fridge-row-category="${esc(item.category)}"><input type="checkbox" data-fridge-key="${esc(item.key)}" ${checked.has(item.key)?'checked':''}><span>${esc(item.name)}</span></label>`;}).join('')}</div><p id="fridge-no-match" class="mini-note" hidden>Aucun ingrédient ne correspond.</p><button class="button secondary small" data-action="fridge-ready">Voir les recettes</button><p class="mini-note">Vos cases sont mémorisées sur cet appareil et incluses dans les sauvegardes complètes. Aucune quantité n’est déduite automatiquement.</p></details><section id="fridge-results" aria-label="Recettes classées par ingrédients présents">${fridgeResults(recipes,fridge,card,recipeCategory)}</section></div></main>`;
}



// ----- archive.js -----
const textFields=['title','category','prep','cook','rest','difficulty','equipment','notes','source','photo','photoCredit','originalText','importWarning','caloriesPerPerson','winePairing'];
const tag=(name,value)=>`<${name}>${esc(value)}</${name}>`;
function recipesXML(recipes) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<popote version="1">${recipes.map(r=>`<recipe id="${esc(r.id)}" servings="${r.servings??''}">${textFields.map(f=>tag(f,f==='winePairing'?winePairingText(r):r[f]??'')).join('')}<ingredients>${r.ingredients.map(i=>`<ingredient id="${esc(i.id)}">${['group','quantity','unit','name','detail'].map(f=>tag(f,i[f])).join('')}</ingredient>`).join('')}</ingredients><steps>${r.steps.map(s=>`<step id="${esc(s.id)}">${['group','title','text','minutes'].map(f=>tag(f,s[f]??'')).join('')}<photos>${(s.photos??[]).map(p=>tag('photo',p)).join('')}</photos></step>`).join('')}</steps></recipe>`).join('')}</popote>`;
}
function parseXML(xml) {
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
async function exportArchive(recipes, images, personal=null) {
  const files=new Map([['manifest.json',JSON.stringify({format:'popote',version:1,kind:personal?'backup':'recipes',createdAt:new Date().toISOString(),count:recipes.length},null,2)],['recipes.xml',recipesXML(recipes)]]);
  for(const id of referencedImages(recipes)){
    if(!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(id)) throw new Error('Identifiant photo invalide.');
    const blob=images.get(id);if(!blob) throw new Error('Une photo est manquante.'); files.set(`images/${id}`,blob);
  }
  if(personal) files.set('personal.json',JSON.stringify(personal));
  return makeZip(files);
}
async function importArchive(file) {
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



// ----- catalog.js -----
const CATALOG_REVISION=21;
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
function sameRecipeContent(a,b){return Boolean(a&&b)&&same(recipeContent(a),recipeContent(b));}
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

function updateCatalog(current,legacy,revised){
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




// ----- updates.js -----
// Coalesce simultaneous focus/online/manual checks; avoid repeated mobile radio wakeups.
function hasUnfinishedTimers(timers,now=Date.now()){
  return timers.some(timer=>timer.end===null||Number(timer.end)>now);
}
function createUpdateChecks({getRegistration,isOnline,now=()=>Date.now(),cooldown=15000}){
  let last=-Infinity,pending=null;
  return function check(force=false){
    if(pending)return pending;
    const registration=getRegistration();
    if(!registration||!isOnline()||(!force&&now()-last<cooldown))return Promise.resolve(false);
    last=now();
    pending=Promise.resolve().then(()=>registration.update()).then(()=>true,()=>false).finally(()=>{pending=null;});
    return pending;
  };
}
// Activate a downloaded update only when the page can safely pause its work.
function createAutoUpdates({canApply,settle,reload,schedule=callback=>setTimeout(callback,1000)}){
  let waiting=null,changed=false,running=false,reloaded=false,retry=null;
  const requested=new WeakSet();
  function later(){if(retry===null&&!reloaded)retry=schedule(()=>{retry=null;void run();});}
  async function run(){
    if(running||reloaded||(!waiting&&!changed))return;
    if(!canApply()){later();return;}
    running=true;
    try{
      await settle();
      // An edit may have started while an IndexedDB write was completing.
      if(!canApply()){later();return;}
      if(changed){reloaded=true;reload();return;}
      if(waiting?.state==='redundant'){waiting=null;return;}
      if(waiting&&!requested.has(waiting)){
        waiting.postMessage('SKIP_WAITING');requested.add(waiting);
      }
    }catch{later();}finally{running=false;if(changed&&!reloaded)later();}
  }
  return {
    available(worker){if(worker){waiting=worker;void run();}},
    controllerChanged(){changed=true;void run();},
    reconsider(){void run();}
  };
}



// ----- sharing.js -----
function recipeSharePayload(recipe, people = recipe.servings) {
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
function invokeRecipeShare(payload, platform = globalThis.navigator) {
  if (typeof platform?.share !== 'function') return Promise.resolve('unavailable');
  try {
    return Promise.resolve(platform.share(payload)).then(() => 'shared', error => error?.name === 'AbortError' ? 'cancelled' : 'unavailable');
  } catch (error) {
    return Promise.resolve(error?.name === 'AbortError' ? 'cancelled' : 'unavailable');
  }
}

function recipeTextFile(recipe, people = recipe.servings, now = new Date()) {
  const payload = recipeSharePayload(recipe, people);
  return new File([payload.text], exportFilename('recette',[recipe],'txt',now), { type: 'text/plain' });
}

function supportsFileShare(file, platform = globalThis.navigator) {
  try { return typeof platform?.share === 'function' && platform.canShare?.({files:[file]}) === true; }
  catch { return false; }
}

function invokeFileShare(file, platform = globalThis.navigator) {
  // Pass the complete document as an attachment, never as a long message that
  // Android or the receiving app might truncate. No archive generation here.
  if (!supportsFileShare(file, platform)) return Promise.resolve('unavailable');
  return invokeRecipeShare({files:[file]}, platform);
}

function shareFileOrFallback(file, fallback, platform = globalThis.navigator) {
  // Keep the native call inside the original tap. Never await generation,
  // download the file, or open a dialog before requesting the share sheet.
  return invokeFileShare(file, platform).then(result => {
    if (result === 'unavailable') fallback(file);
    return result;
  });
}



// ----- checklist-export.js -----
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

function shoppingChecklistHtml(recipes, value, filename) {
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

function recipeChecklistHtml(recipe, people = recipe.servings, progress = {}, filename) {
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

function shoppingChecklistFile(recipes,value,now = new Date()) {
  const filename = shoppingFilename(recipes,value,'html',now);
  return new File([shoppingChecklistHtml(recipes,value,filename)],filename,{type:'text/html'});
}

function recipeChecklistFile(recipe,people = recipe.servings,progress = {},now = new Date()) {
  const filename = exportFilename('recette',[recipe],'html',now);
  return new File([recipeChecklistHtml(recipe,people,progress,filename)],filename,{type:'text/html'});
}


// ----- layout.js -----
const layoutChoices=['auto','mobile','wide'];
function createLayoutPreference(root,storage){
  let current='auto';
  const backend=()=>storage===undefined?globalThis.localStorage:storage;
  function set(value){
    current=layoutChoices.includes(value)?value:'auto';
    root.dataset.layout=current;
    try{backend()?.setItem('popote-layout',current);}catch{}
    return current;
  }
  let saved='auto';try{saved=backend()?.getItem('popote-layout')||'auto';}catch{}
  set(saved);
  return {get:()=>current,set};
}


// ----- app.js -----
let fridgeSearch='',fridgePickerOpen=true,fridgeRecipeCategory='';
let shoppingPickerOpen=false,shoppingSearch='';
const shoppingOpenGroups=new Set();
const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./styles.css',import.meta.url).href;document.head.append(style);
const base=new URL('./',import.meta.url);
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




export { readAll, exportArchive, importArchive, parseXML };
