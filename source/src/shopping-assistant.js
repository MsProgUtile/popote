import { cleanShopping, buildShoppingList, shoppingLine } from './shopping.js';
export const SHOPPING_STORES=['Comparer les enseignes','E.Leclerc','Carrefour','Auchan','Amazon (courses alimentaires)'];
export function shoppingAssistantText(recipes,value,store=SHOPPING_STORES[0]){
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
