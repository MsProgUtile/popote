import fs from 'node:fs/promises';
import {validateRecipe} from '../src/core.js';
const additions=[];
function add(slug,title,category,servings,prep,cook,rest,equipment,notes,ingredients,steps,adapted=false){
  const id='famille-'+slug;
  additions.push(validateRecipe({id,title,category,servings,prep,cook,rest,difficulty:'Facile',equipment,notes,source:adapted?'Idée du carnet familial — adaptation détaillée créée pour Popote':'Carnet familial — recette retrouvée, reconstituée et complétée pour Popote',photo:'dish-'+slug+'.jpg',photoCredit:'Illustration photographique générée pour Popote',ingredients:ingredients.map(([quantity,unit,name,detail='',group=''],n)=>({id:id+'-i'+n,quantity:String(quantity),unit,name,detail,group})),steps:steps.map(([title,text,minutes=''],n)=>({id:id+'-s'+n,title,text,minutes:String(minutes),group:'',photos:[]})),originalText:'',importWarning:'',catalogRevision:5,introducedIn:5,updatedAt:'2026-12-22T18:00:00.000Z'}));
}

add('salade-cesar','Salade César originale','Entrée',4,'25 min','10 min','',
  'Saladier\nPlaque de four\nFouet\nBol',
  'Version du carnet sans poulet ni bacon : romaine, croûtons à l’ail, parmesan et sauce émulsionnée. Les quantités de pain et les étapes ont été précisées pour Popote. La moutarde reste facultative. Sauce au jaune cru : utiliser un œuf très frais ou un jaune pasteurisé, préparer au dernier moment, conserver au froid et consommer dans la journée.',
  [[2,'','cœurs de romaine'],[100,'g','parmesan en copeaux'],[200,'g','pain de campagne','de la veille','Croûtons'],[2,'c. à soupe','huile d’olive','','Croûtons'],[1,'','gousse d’ail','','Croûtons'],[1,'','jaune d’œuf','très frais ou pasteurisé','Sauce'],[2,'','gousses d’ail','','Sauce'],[3,'','filets d’anchois','égouttés','Sauce'],[1,'c. à café','moutarde de Dijon','facultative','Sauce'],[1,'c. à soupe','sauce Worcestershire','','Sauce'],[1,'c. à soupe','jus de citron','','Sauce'],[9,'cl','huile d’olive','','Sauce'],[30,'g','parmesan râpé','','Sauce'],['','','sel','très peu : anchois et parmesan déjà salés'],['','','poivre']],
  [['Dorer les croûtons','Préchauffer le four à 180 °C. Couper le pain en dés, mélanger avec les 2 cuillères d’huile prévues pour les croûtons et la gousse d’ail écrasée. Étaler sur une plaque et dorer environ 10 minutes en remuant à mi-cuisson. Laisser tiédir.',10],
   ['Préparer la romaine','Séparer les feuilles, les laver puis les essorer soigneusement. Couper les grandes feuilles en morceaux et garder au frais. Préparer les copeaux de parmesan.'],
   ['Commencer la sauce','Écraser très finement les anchois avec l’ail de la sauce. Dans un bol, fouetter le jaune avec cette pâte, le jus de citron, la Worcestershire et, si souhaité, la moutarde.'],
   ['Émulsionner','Verser progressivement les 9 cl d’huile en filet tout en fouettant, comme pour une mayonnaise souple. Ajouter les 30 g de parmesan râpé, poivrer et goûter avant de saler. Détendre avec une petite cuillère d’eau si nécessaire.'],
   ['Assembler au dernier moment','Mélanger la romaine avec la sauce juste avant de servir. Répartir les croûtons et les copeaux de parmesan. Servir immédiatement pour conserver le croquant.']]);

add('tortillas-ble','Tortillas de blé maison pour tacos','Accompagnement',4,'25 min','12 min','30 min',
  'Saladier\nRouleau à pâtisserie\nPoêle épaisse\nTorchon propre',
  'La référence pour 4 personnes donne environ 8 galettes, soit 2 par personne. Adapter le nombre de pâtons à la quantité préparée. Verser l’eau progressivement selon l’absorption de la farine. La pâte doit rester souple ; les galettes ne doivent pas sécher à la cuisson.',
  [[400,'g','farine de blé'],[1,'c. à café','sel'],[1,'c. à café','levure chimique'],[6,'cl','huile neutre'],[22,'cl','eau tiède','environ, à ajuster'],[20,'g','farine de blé','pour étaler, selon besoin']],
  [['Mélanger','Réunir les 400 g de farine, le sel et la levure chimique. Ajouter l’huile, puis l’eau tiède progressivement en mélangeant jusqu’à rassembler la pâte.'],
   ['Pétrir et laisser reposer','Pétrir environ 5 minutes : la pâte doit devenir souple et peu collante. Couvrir d’un torchon propre et laisser reposer 30 minutes à température ambiante.',30],
   ['Diviser et étaler','Pour la quantité de référence, former 8 boules de taille égale. Fariner légèrement le plan avec la farine prévue pour le façonnage et étaler très finement chaque boule, autour de 25 cm ou selon la taille de la poêle. Garder les autres boules couvertes.'],
   ['Cuire à sec','Chauffer une poêle sans matière grasse. Cuire chaque galette 30 à 45 secondes par face environ. Elle doit gonfler par endroits et porter quelques taches brunes, tout en restant souple. Réduire le feu si elle brûle avant de gonfler.'],
   ['Garder moelleux','Empiler les galettes au fur et à mesure sous un torchon propre. Les garnir rapidement, ou les réchauffer brièvement à la poêle avant utilisation.']]);

add('tartines-burrata-peche','Tartines burrata-pêche et poulet','Plat principal',2,'20 min','15 min','',
  'Poêle\nGrille-pain ou four\nPlanche',
  'La référence pour 2 personnes donne 4 grandes tartines. Variante halloumi : remplacer les 250 g de burrata par 150 à 200 g de halloumi, le couper en tranches et le dorer 1 min 30 à 2 minutes par face. Choisir un seul fromage ; la liste de courses utilise la burrata par défaut. Les poids de roquette et les assaisonnements ont été précisés pour Popote.',
  [[4,'','grandes tranches de pain de campagne'],[250,'g','filet de poulet'],[250,'g','burrata','ou variante halloumi indiquée dans les notes'],[2,'','pêches','ou nectarines'],[60,'g','roquette'],[10,'g','basilic'],[2,'c. à soupe','huile d’olive'],[1,'c. à soupe','vinaigre balsamique'],['','','sel'],['','','poivre']],
  [['Préparer les garnitures','Laver la roquette, le basilic et les pêches. Couper les fruits en quartiers. Égoutter la burrata et la sortir du réfrigérateur pendant la courte préparation.'],
   ['Cuire le poulet','Assaisonner le poulet. Chauffer une cuillère d’huile et cuire le filet environ 4 à 5 minutes par face, davantage s’il est épais. Vérifier la cuisson complète à cœur, puis laisser reposer quelques minutes et couper en fines tranches.',10],
   ['Griller le pain et les pêches','Griller les tranches de pain 2 à 3 minutes selon leur épaisseur. Garder les pêches crues ou les saisir dans la poêle chaude 1 à 2 minutes par face pour les marquer légèrement.',3],
   ['Assembler','Répartir la roquette sur le pain, puis le poulet et les pêches. Déchirer la burrata dessus, ajouter le basilic, le reste d’huile et le vinaigre balsamique. Poivrer et servir aussitôt. Pour la variante, utiliser les tranches de halloumi dorées à la place de la burrata.']]);

add('rouleaux-printemps','Rouleaux de printemps vietnamiens et sauce cacahuète','Entrée',4,'35 min','5 min','',
  'Grand plat d’eau tiède\nPlanche\nCasserole\nBol',
  'La référence donne 8 rouleaux, soit 2 par personne en entrée. Les crevettes sont déjà cuites. Les poids de laitue, concombre et herbes ont été précisés pour Popote. La coriandre et le piment restent facultatifs. Garder les rouleaux au frais, couverts, jusqu’au service.',
  [[8,'','feuilles de riz'],[150,'g','vermicelles de riz'],[16,'','crevettes cuites','décortiquées'],[80,'g','laitue'],[1,'','carotte'],[200,'g','concombre','environ un demi-concombre'],[10,'g','menthe'],[10,'g','coriandre','facultative'],[2,'c. à soupe','beurre de cacahuète','','Sauce'],[1,'c. à soupe','sauce soja','','Sauce'],[1,'c. à soupe','eau','puis un peu plus selon la texture','Sauce'],[1,'c. à café','miel','ou sucre','Sauce'],[1,'c. à café','jus de citron vert','','Sauce'],['','','sriracha','facultative, quelques gouttes','Sauce']],
  [['Cuire les vermicelles','Préparer les vermicelles selon le paquet, puis les rincer à l’eau froide et les égoutter très soigneusement. Laver et sécher laitue et herbes.',5],
   ['Couper les garnitures','Râper la carotte, détailler le concombre en fins bâtonnets et couper les crevettes cuites en deux dans la longueur. Répartir les garnitures pour obtenir des rouleaux de taille régulière.'],
   ['Préparer la sauce','Mélanger beurre de cacahuète, sauce soja, eau, miel et jus de citron vert jusqu’à obtenir une sauce lisse. Ajouter un peu d’eau si elle est trop épaisse et, si souhaité, quelques gouttes de sriracha.'],
   ['Assouplir une feuille','Tremper une feuille de riz 10 à 15 secondes environ dans l’eau tiède, puis la poser sur une planche légèrement humide. Elle continue à s’assouplir : ne pas attendre qu’elle soit très molle dans le bain.'],
   ['Garnir et rouler','Déposer laitue, un peu de vermicelles, carotte, concombre et herbes sur le tiers inférieur. Ajouter l’équivalent de 2 crevettes par rouleau. Rabattre les côtés, puis rouler fermement sans déchirer la feuille. Répéter avec le reste.'],
   ['Réserver et servir','Espacer les rouleaux pour éviter qu’ils collent. Les couvrir et les réfrigérer si le service attend. Servir avec la sauce cacahuète.']]);

add('tarte-fromages-sans-pate','Tarte aux fromages sans pâte','Plat principal',8,'20 min','40 à 45 min','10 min',
  'Moule de 28 à 30 cm\nSaladier\nFouet\nFour',
  'Version retrouvée pour 8 personnes, conservée comme référence. Mélange retenu : comté ou emmental, chèvre et bleu. Variante proposée : ajouter 2 oignons revenus dans un peu de matière grasse ; ils ne sont pas inclus dans les courses de la version de base. Saler très peu, les fromages le sont déjà.',
  [[6,'','œufs'],[110,'g','farine'],[50,'cl','lait'],[25,'cl','crème liquide entière'],[150,'g','comté','ou emmental'],[125,'g','fromage de chèvre'],[125,'g','bleu','ou roquefort ou reblochon'],[10,'g','beurre','pour le moule'],[1,'pincée','muscade'],['','','poivre'],['','','sel','très peu, seulement si nécessaire']],
  [['Préparer le four et les fromages','Préchauffer le four à 180 °C en chaleur tournante. Beurrer un moule de 28 à 30 cm. Râper ou couper finement les fromages. Prélever environ un quart du mélange pour le dessus.'],
   ['Faire l’appareil','Battre les œufs avec la farine jusqu’à obtenir un mélange sans grumeaux. Incorporer progressivement le lait, puis la crème. Ajouter poivre et muscade ; saler très légèrement si nécessaire.'],
   ['Garnir le moule','Ajouter les trois quarts des fromages dans l’appareil, mélanger et verser dans le moule. Répartir le fromage réservé sur le dessus. Le moule doit garder un bord libre pour la cuisson.'],
   ['Cuire','Enfourner 40 à 45 minutes environ. Le dessus doit être doré et le centre pris ; prolonger quelques minutes si nécessaire. Protéger le dessus si la coloration devient trop forte.',45],
   ['Laisser se tenir','Attendre 10 minutes avant de découper. Servir chaud ou tiède, avec une salade si souhaité, à prévoir en plus.',10]]);

add('thieboudiene-poisson','Thiéboudiène rouge au poisson','Plat principal',6,'40 min','1 h à 1 h 15','10 min',
  'Grande cocotte\nMortier ou petit mixeur\nÉcumoire\nPassoire',
  'Référence retrouvée pour 6 personnes avec 600 g de riz brisé et environ 1,3 kg de poisson. Poivre, ail, persil, piment et laurier sont conservés ; sans curry, curcuma, cumin ni ras-el-hanout. Les poids des légumes, l’eau et le déroulement ont été précisés pour Popote. Manioc et cube de bouillon restent facultatifs. Adapter le volume de bouillon au riz utilisé, selon les indications du paquet.',
  [[1300,'g','poisson blanc à chair ferme','en gros tronçons sans arêtes gênantes'],[600,'g','riz brisé','rincé'],[3,'','carottes'],[400,'g','chou blanc','en gros quartiers'],[1,'','aubergine'],[1,'','patate douce'],[1,'','navet'],[300,'g','courge'],[200,'g','manioc','épluché, facultatif'],[2,'','oignons'],[4,'c. à soupe','concentré de tomates'],[200,'g','tomates concassées'],[5,'c. à soupe','huile neutre'],[150,'cl','eau','environ, à ajuster pour les légumes puis le riz'],[1,'','cube de bouillon','facultatif'],[2,'','feuilles de laurier'],[1,'','piment','entier pour une chaleur douce'],[20,'g','persil','','Rof'],[3,'','gousses d’ail','','Rof'],[75,'g','oignon','environ un demi-oignon','Rof'],['','','poivre'],['','','sel']],
  [['Préparer le rof et les légumes','Écraser le persil avec l’ail, les 75 g d’oignon du rof, du poivre et un peu de sel. Éplucher et couper les légumes en gros morceaux. Si le manioc est utilisé, enlever soigneusement son écorce et sa partie centrale fibreuse. Rincer le riz.'],
   ['Parfumer le poisson','Vérifier et retirer les arêtes accessibles. Pratiquer de petites incisions dans les tronçons et y glisser une partie du rof. Garder le poisson au frais pendant le début de préparation.'],
   ['Faire la base rouge','Chauffer l’huile dans une grande cocotte. Faire revenir les 2 oignons émincés, ajouter le concentré et cuire 5 à 8 minutes en remuant sans brûler. Ajouter les tomates, le reste du rof, le laurier, le piment entier, l’eau et éventuellement le cube de bouillon.',8],
   ['Cuire les légumes','Porter au frémissement. Ajouter d’abord carottes, navet et manioc éventuel, puis après environ 10 minutes patate douce, chou, courge et aubergine. Cuire jusqu’à ce que les morceaux soient tendres, en les retirant au fur et à mesure pour ne pas les défaire. Le manioc doit être entièrement cuit.',30],
   ['Pocher le poisson','Déposer le poisson dans le bouillon et cuire doucement 15 à 20 minutes selon la taille des tronçons, jusqu’à cuisson à cœur. Sortir délicatement poisson, légumes, piment et laurier. Garder poisson et légumes couverts au chaud pendant la cuisson du riz.',20],
   ['Cuire le riz dans le bouillon','Mesurer le bouillon restant et ajuster au volume de liquide conseillé pour les 600 g de riz brisé utilisés, en complétant avec de l’eau chaude si nécessaire. Ajouter le riz et cuire à couvert, à feu doux, environ 20 à 25 minutes, en surveillant l’absorption. Ajouter un peu de bouillon ou d’eau chaude si le riz reste ferme et sec.',25],
   ['Reposer et dresser','Couper le feu et laisser le riz reposer 5 à 10 minutes couvert. L’égrener délicatement, le dresser dans un grand plat et ajouter poisson et légumes. Réchauffer la garniture si nécessaire avant le service.',10]]);

add('bowl-saumon-avocat','Bowl saumon-avocat','Plat principal',4,'25 min','25 min','',
  'Casserole\nPoêle\nPlanche\nQuatre grands bols',
  'Adaptation détaillée d’une idée précédemment évoquée, avec saumon cuit et sauce soja-sésame. Les quantités et les étapes sont nouvelles. Le riz peut être servi tiède ; s’il est préparé à l’avance, le refroidir rapidement et le conserver au réfrigérateur jusqu’au service.',
  [[300,'g','riz'],[600,'g','saumon','sans peau ni arêtes'],[2,'','avocats'],[1,'','concombre'],[200,'g','edamame','écossés, surgelés'],[150,'g','radis'],[1,'c. à soupe','huile neutre'],[4,'c. à soupe','sauce soja réduite en sel','','Sauce'],[2,'c. à soupe','jus de citron vert','','Sauce'],[1,'c. à soupe','huile de sésame','','Sauce'],[1,'c. à café','miel','','Sauce'],[1,'c. à soupe','graines de sésame','','Sauce'],['','','poivre']],
  [['Cuire le riz et les edamame','Rincer et cuire le riz selon le paquet. Cuire les edamame dans l’eau frémissante selon leur emballage, puis égoutter. Garder le riz tiède, ou le refroidir rapidement si le repas attend.',15],
   ['Cuire le saumon','Couper le saumon en gros cubes ou en portions. Chauffer l’huile neutre et cuire doucement à la poêle environ 8 à 10 minutes selon l’épaisseur, jusqu’à cuisson complète au cœur. Poivrer, puis séparer en gros morceaux.',10],
   ['Préparer les légumes','Laver le concombre et les radis, puis les couper finement. Couper les avocats en lamelles au dernier moment.'],
   ['Faire la sauce','Mélanger sauce soja, jus de citron vert, huile de sésame et miel. Garder les graines de sésame pour la finition.'],
   ['Monter les bols','Répartir le riz dans quatre grands bols. Disposer saumon, avocat, concombre, edamame et radis. Arroser de sauce, parsemer de sésame et servir.']],true);

add('salade-thaie','Salade thaïe au poulet et aux nouilles de riz','Plat principal',4,'30 min','15 min','',
  'Casserole\nPoêle\nGrand saladier\nRâpe',
  'Adaptation détaillée de l’idée estivale retrouvée : nouilles de riz, légumes croquants, coriandre, cacahuètes et sauce citron vert-soja-gingembre. La base utilise du poulet ; variante possible avec le même poids de tofu ferme doré. Les quantités et les étapes ont été complétées pour Popote.',
  [[250,'g','nouilles de riz'],[500,'g','filets de poulet'],[2,'','carottes'],[1,'','concombre'],[250,'g','chou rouge'],[20,'g','coriandre'],[60,'g','cacahuètes','non salées'],[1,'c. à soupe','huile neutre'],[6,'c. à soupe','jus de citron vert','','Sauce'],[4,'c. à soupe','sauce soja réduite en sel','','Sauce'],[15,'g','gingembre frais','râpé','Sauce'],[1,'c. à soupe','miel','','Sauce'],[1,'c. à soupe','huile de sésame','','Sauce'],['','','piment','facultatif, selon le goût']],
  [['Cuire les nouilles','Préparer les nouilles de riz selon les instructions du paquet. Rincer à l’eau froide, bien égoutter et démêler.'],
   ['Cuire le poulet','Émincer le poulet. Chauffer l’huile neutre et faire sauter les morceaux environ 8 à 10 minutes, jusqu’à cuisson complète à cœur. Laisser tiédir.',10],
   ['Préparer les crudités','Râper les carottes, couper le concombre en fins bâtonnets et émincer très finement le chou rouge. Laver, sécher et ciseler la coriandre. Concasser grossièrement les cacahuètes.'],
   ['Mélanger la sauce','Fouetter jus de citron vert, sauce soja, gingembre, miel et huile de sésame. Ajouter éventuellement un peu de piment.'],
   ['Assembler','Réunir nouilles, poulet tiède ou refroidi et légumes dans un grand saladier. Ajouter la sauce et mélanger. Parsemer de coriandre et de cacahuètes au dernier moment pour conserver leur croquant.']],true);

add('salade-pasteque-feta','Salade pastèque-feta-menthe','Entrée',4,'20 min','','10 min',
  'Grand saladier\nCouteau\nBol',
  'Adaptation détaillée d’une idée estivale retrouvée. Les quantités et les étapes sont nouvelles. Peser la pastèque après retrait de l’écorce et des gros pépins. Les pois chiches autrefois suggérés pour compléter ne font pas partie de cette version d’entrée.',
  [[1200,'g','pastèque','poids de chair nette'],[300,'g','feta'],[1,'','concombre'],[1,'','petit oignon rouge'],[15,'g','menthe'],[3,'c. à soupe','jus de citron vert'],[3,'c. à soupe','huile d’olive'],['','','poivre'],['','','sel','seulement si nécessaire, la feta est salée']],
  [['Découper la pastèque','Retirer l’écorce et les gros pépins, peser la chair nette puis la couper en cubes. La laisser égoutter quelques minutes si elle rend beaucoup de jus.'],
   ['Préparer les autres ingrédients','Laver le concombre et la menthe. Couper le concombre en demi-rondelles, émincer très finement le petit oignon rouge et émietter grossièrement la feta.'],
   ['Faire l’assaisonnement','Mélanger le jus de citron vert et l’huile d’olive, puis poivrer. Goûter avant de saler : la feta apporte déjà du sel.'],
   ['Assembler et rafraîchir','Réunir pastèque, concombre et oignon dans le saladier. Ajouter la sauce et mélanger très délicatement. Ajouter la feta et les feuilles de menthe. Garder au frais une dizaine de minutes et servir rapidement.',10]],true);

const existing=JSON.parse(await fs.readFile('public/seeds.json','utf8')),ids=new Set(additions.map(r=>r.id));
await fs.writeFile('public/seeds.json',JSON.stringify([...existing.filter(r=>!ids.has(r.id)),...additions],null,2)+'\n');
console.log(`${additions.length} recettes ajoutées, 37 au total.`);
