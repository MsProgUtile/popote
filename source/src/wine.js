import { fold, esc } from './core.js';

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

export function suggestedWinePairing(recipe) {
  const suggestion=automaticWinePairing(recipe);
  return /halal/.test(fold(recipe?.title))
    ? "Pour les convives qui choisissent un accompagnement sans alcool : eau pétillante citronnée ou jus de raisin pétillant sans alcool. Si du vin est servi séparément aux autres convives : "+suggestion
    : suggestion;
}
export function winePairingText(recipe) {
  return typeof recipe?.winePairing==='string' && recipe.winePairing.trim() ? recipe.winePairing.trim() : suggestedWinePairing(recipe);
}
export function winePairingSection(recipe) {
  return '<section class="recipe-section wine-pairing" aria-label="Accord mets et vin"><h2>Accord mets et vin</h2><p class="prose">'+esc(winePairingText(recipe))+'</p><p class="mini-note">Suggestion à adapter à vos goûts, personnalisable dans Modifier.</p></section>';
}
