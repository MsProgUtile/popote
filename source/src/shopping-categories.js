import { fold } from './core.js';

export const SHOPPING_CATEGORIES=[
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

export function isCookingWater(name){
  const text=groceryWords(name).replace(/\([^)]*\)/g,'').trim();
  return /^eau(?:\s+(?:chaude|froide|tiede|bouillante|fremissante|potable|filtree|du robinet|de cuisson|a temperature ambiante|plate|minerale|gazeuse|pour\b.*|selon\b.*|si besoin\b.*))*$/.test(text);
}

export function shoppingCategory(name){
  const text=groceryWords(name);
  const has=pattern=>pattern.test(text);
  if(has(/\b(?:fruits de mer|pont.l.eveque)\b/))return text.includes('pont')?SHOPPING_CATEGORIES[4]:SHOPPING_CATEGORIES[1];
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


