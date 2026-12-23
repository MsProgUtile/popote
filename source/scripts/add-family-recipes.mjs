import fs from 'node:fs/promises';
import { validateRecipe } from '../src/core.js';

const recipes=[];
function add(slug,title,category,prep,cook,rest,equipment,notes,ingredients,steps){
  const id=`famille-${slug}`;
  recipes.push(validateRecipe({id,title,category,servings:4,prep,cook,rest,difficulty:'Facile',equipment,notes,
    source:'Recette familiale proposée et validée pour le carnet Popote',photo:'',photoCredit:'',
    ingredients:ingredients.map(([quantity,unit,name,detail='',group=''],i)=>({id:`${id}-i${i}`,quantity:String(quantity),unit,name,detail,group})),
    steps:steps.map(([title,text,minutes=''],i)=>({id:`${id}-s${i}`,group:'',title,text,minutes:String(minutes),photos:[]})),
    updatedAt:'2026-12-21T21:00:00.000Z',originalText:'',importWarning:'',catalogRevision:3,introducedIn:3}));
}

add('cocotte-mer','Cocotte de la mer au safran et à la crème fraîche normande','Plat principal','25 min','35 à 40 min','',
  'Grande cocotte\nCasserole\nPassoire\nÉconome',
  'Portions très généreuses. Base pour 1 personne : colin 100 g, saumon 100 g, haddock 75 g, crevettes décortiquées 100 g, pommes de terre 250 g, carottes 100 g, soupe de poisson 25 cl, bisque 15 cl, crème fraîche normande 60 g, safran 0,05 g. Sans oignon, sans poireau et sans vin blanc ajoutés. Vérifier aussi la composition de la soupe et de la bisque si ces exclusions concernent les produits préparés. Le haddock, la soupe et la bisque sont déjà salés : goûter avant de saler.',
  [[400,'g','colin','sans peau ni arêtes'],[400,'g','saumon','sans peau ni arêtes'],[300,'g','haddock','fumé'],[400,'g','crevettes','décortiquées, crues ou cuites'],[1000,'g','pommes de terre','à chair ferme'],[400,'g','carottes'],[100,'cl','soupe de poisson'],[60,'cl','bisque de homard'],[240,'g','crème fraîche épaisse de Normandie'],[0.2,'g','safran'],[50,'cl','lait','pour pocher le haddock ; compléter avec de l’eau si besoin'],[20,'g','beurre'],['','','poivre'],['','','sel','seulement si nécessaire']],
  [['Infuser le safran','Prélever une petite tasse de soupe de poisson, la tiédir et y laisser infuser le safran pendant la préparation.',15],
   ['Préparer les légumes et les poissons','Éplucher les pommes de terre et les carottes. Couper les pommes de terre en morceaux de 2 à 3 cm et les carottes en rondelles fines. Vérifier les arêtes et couper colin et saumon en gros cubes. Garder les poissons au frais.'],
   ['Adoucir le haddock','Mettre le haddock dans une casserole, verser le lait et compléter d’eau pour le couvrir juste. Porter doucement au frémissement, couper le feu et laisser 5 minutes. Égoutter, retirer peau et arêtes et séparer en gros morceaux. Jeter le liquide de pochage.',5],
   ['Cuire les légumes','Faire fondre le beurre dans la cocotte. Y remuer les carottes 3 minutes, puis ajouter les pommes de terre, la soupe, la bisque et l’infusion de safran. Porter au frémissement, couvrir partiellement et cuire environ 20 minutes, jusqu’à ce qu’une lame traverse les pommes de terre facilement. Remuer doucement de temps en temps.',20],
   ['Cuire les poissons','Baisser le feu. Ajouter colin et saumon, puis les crevettes si elles sont crues. Faire frémir très doucement 6 à 8 minutes selon l’épaisseur, sans bouillir vivement. Les poissons doivent être opaques au cœur et les crevettes crues devenues roses et opaques.',8],
   ['Finir à la crème','Incorporer doucement la crème et le haddock. Ajouter les crevettes ici si elles sont déjà cuites. Réchauffer à feu doux 2 à 3 minutes sans faire bouillir. Poivrer, goûter et saler uniquement si nécessaire. Servir très chaud dans des assiettes creuses.',3]]);

add('soupe-coco-crevettes','Soupe asiatique coco, crevettes et citronnelle','Soupe','20 min','20 min','',
  'Grande casserole\nPlanche\nPassoire fine',
  'Soupe repas généreuse pour 4. Retirer citronnelle et gros morceaux de gingembre avant de servir. Ajouter le citron vert hors du feu et doser la pâte de curry selon sa force.',
  [[600,'g','crevettes crues','décortiquées'],[80,'cl','lait de coco'],[80,'cl','bouillon de légumes'],[250,'g','vermicelles de riz'],[300,'g','champignons'],[200,'g','carottes'],[2,'','tiges de citronnelle'],[30,'g','gingembre frais'],[2,'','gousses d’ail'],[1,'c. à soupe','huile neutre'],[1,'c. à soupe','pâte de curry rouge','à doser'],[2,'c. à soupe','sauce nuoc-mâm'],[2,'','citrons verts'],[1,'','petit bouquet de coriandre']],
  [['Préparer les parfums','Écraser les tiges de citronnelle et les couper en gros tronçons. Couper le gingembre en fines tranches. Hacher l’ail. Émincer les champignons et couper les carottes en fins bâtonnets.'],
   ['Infuser le bouillon','Chauffer l’huile, remuer ail et pâte de curry 30 secondes. Verser le bouillon, ajouter citronnelle, gingembre et carottes. Faire frémir 10 minutes.',10],
   ['Ajouter le lait de coco','Retirer citronnelle et gingembre avec une écumoire. Ajouter lait de coco, champignons et nuoc-mâm. Faire frémir doucement 5 minutes.',5],
   ['Préparer les vermicelles','Cuire ou réhydrater les vermicelles à part selon les indications du paquet, puis égoutter. Les répartir dans quatre grands bols.'],
   ['Pocher les crevettes','Ajouter les crevettes crues à la soupe et laisser frémir environ 3 à 5 minutes selon leur taille, jusqu’à ce qu’elles soient roses et opaques à cœur.',4],
   ['Servir','Couper le feu, ajouter le jus d’un citron vert et goûter. Verser sur les vermicelles, parsemer de coriandre et servir avec le deuxième citron en quartiers.']]);

add('mousse-chocolat','Mousse au chocolat noir 70 %','Dessert','20 min','5 min','4 h minimum',
  'Deux saladiers\nBatteur\nSpatule\nCasserole pour bain-marie',
  'Quatre grandes coupes. Pour retrouver la version à 6 œufs, sélectionner 6 personnes. Les œufs restent crus : utiliser des œufs très frais, réfrigérer aussitôt et consommer dans les 24 heures. Utiliser des œufs pasteurisés si nécessaire.',
  [[140,'g','chocolat noir 70 %'],[4,'','œufs','très frais, à température ambiante'],[20,'g','beurre doux'],[20,'g','sucre','à ajuster selon le chocolat'],[1,'pincée','sel']],
  [['Faire fondre','Casser le chocolat et le faire fondre doucement au bain-marie, sans que le saladier touche l’eau. Ajouter le beurre, mélanger et laisser tiédir.'],
   ['Séparer les œufs','Séparer les blancs des jaunes dans deux récipients propres. Incorporer les jaunes un à un au chocolat tiède, jamais brûlant.'],
   ['Monter les blancs','Battre les blancs avec la pincée de sel. Quand ils moussent, ajouter le sucre progressivement et fouetter jusqu’à obtenir des blancs fermes mais souples.'],
   ['Incorporer','Mélanger un tiers des blancs au chocolat pour l’assouplir. Incorporer délicatement le reste à la spatule, en soulevant du fond vers le haut.'],
   ['Réfrigérer','Répartir dans quatre grandes coupes. Couvrir et placer immédiatement au réfrigérateur pendant au moins 4 heures.',240]]);

add('saumon-poireaux','Saumon au four, poireaux et pommes de terre','Plat principal','20 min','45 à 55 min','',
  'Grand plat à four\nCasserole\nSauteuse',
  'Les pommes de terre sont précuites avant le passage au four pour que le saumon reste moelleux. Prévoir un grand plat ou deux plats pour éviter de superposer les pavés.',
  [[800,'g','saumon','4 pavés'],[1000,'g','pommes de terre','à chair ferme'],[800,'g','poireaux','poids net, lavés'],[30,'cl','crème liquide entière'],[20,'g','beurre'],[1,'c. à soupe','huile d’olive'],[1,'','citron'],[1,'c. à soupe','moutarde douce'],['','','sel'],['','','poivre']],
  [['Précuire les pommes de terre','Préchauffer le four à 180 °C. Éplucher et couper les pommes de terre en rondelles de 5 mm. Les cuire à l’eau frémissante salée 10 à 12 minutes : elles doivent être presque tendres. Égoutter.',12],
   ['Fondre les poireaux','Émincer les poireaux et les laver soigneusement. Les faire fondre dans le beurre et l’huile 15 minutes à couvert, avec deux cuillères d’eau si nécessaire. Saler légèrement et poivrer.',15],
   ['Préparer la sauce','Mélanger la crème, la moutarde et le zeste finement râpé du citron. Réserver le jus pour le service.'],
   ['Assembler','Répartir pommes de terre et poireaux dans le plat, verser la sauce et mélanger doucement. Poser les pavés de saumon dessus et les assaisonner.'],
   ['Enfourner','Cuire environ 18 à 22 minutes selon l’épaisseur des pavés. Vérifier que les pommes de terre sont fondantes et le saumon cuit à cœur. Prolonger si nécessaire. Servir avec les quartiers de citron.',20]]);

add('lasagnes-poulet','Lasagnes au poulet et aux légumes','Plat principal','35 min','50 min','10 min',
  'Grand plat à gratin\nSauteuse\nCasserole\nFouet',
  'Quatre portions généreuses. Utiliser des feuilles sans précuisson, ou suivre les indications du paquet. Une sauce suffisamment fluide permet aux pâtes de cuire sans sécher.',
  [[600,'g','filets de poulet'],[250,'g','feuilles de lasagnes'],[400,'g','courgettes'],[200,'g','carottes'],[1,'','oignon'],[2,'','gousses d’ail'],[600,'g','tomates concassées'],[2,'c. à soupe','huile d’olive'],[1,'c. à café','herbes de Provence'],[60,'g','beurre'],[60,'g','farine'],[80,'cl','lait'],[150,'g','emmental râpé'],[1,'pincée','muscade'],['','','sel'],['','','poivre']],
  [['Préparer','Couper le poulet en très petits dés. Émincer oignon et ail ; râper grossièrement carottes et courgettes. Préchauffer le four à 180 °C.'],
   ['Cuire la garniture','Chauffer l’huile et faire revenir le poulet 5 minutes. Ajouter oignon, ail et légumes, puis cuire 8 minutes en remuant. Ajouter tomates, herbes, sel et poivre. Laisser mijoter 10 minutes en gardant une sauce souple ; ajouter un peu d’eau si elle réduit trop.',10],
   ['Faire la béchamel','Faire fondre le beurre. Ajouter la farine et remuer au fouet 1 minute. Verser le lait progressivement en fouettant, puis laisser épaissir à petit feu 5 à 7 minutes. Ajouter muscade, sel et poivre. La sauce doit rester nappante et assez fluide.',6],
   ['Monter les lasagnes','Étaler de la béchamel au fond du plat. Alterner feuilles de lasagnes, garniture au poulet et béchamel. Finir par des feuilles entièrement couvertes de béchamel et répartir le fromage.'],
   ['Cuire et reposer','Enfourner environ 35 à 40 minutes, jusqu’à ce que les pâtes soient tendres et le dessus doré. Couvrir en cours de cuisson si le dessus colore trop. Attendre 10 minutes avant de découper.',40]]);

add('dahl-coco','Dahl de lentilles corail au lait de coco','Plat principal','15 min','25 min','',
  'Grande casserole\nCasserole pour le riz\nPassoire fine',
  'Servir avec le riz prévu dans les ingrédients. Ajuster l’eau en fin de cuisson : les lentilles continuent d’épaissir en reposant.',
  [[350,'g','lentilles corail'],[40,'cl','lait de coco'],[400,'g','tomates concassées'],[50,'cl','eau','puis un peu plus si nécessaire'],[250,'g','riz basmati'],[1,'','oignon'],[2,'','gousses d’ail'],[20,'g','gingembre frais'],[2,'c. à soupe','huile neutre'],[2,'c. à café','curry doux'],[1,'c. à café','cumin moulu'],[1,'','citron vert'],[1,'','petit bouquet de coriandre'],['','','sel']],
  [['Préparer','Rincer les lentilles à l’eau froide et égoutter. Émincer l’oignon, hacher l’ail et râper le gingembre.'],
   ['Faire revenir les épices','Chauffer l’huile. Faire fondre l’oignon 5 minutes. Ajouter ail, gingembre, curry et cumin, et remuer 1 minute sans laisser brûler.',5],
   ['Mijoter','Ajouter lentilles, tomates, lait de coco et eau. Porter à petit frémissement et cuire 20 à 25 minutes en remuant souvent pour éviter que le fond attache. Ajouter de l’eau si nécessaire. Les lentilles doivent être fondantes.',25],
   ['Cuire le riz','Pendant ce temps, rincer le riz et le cuire selon les instructions du paquet. Égoutter ou laisser absorber selon la méthode utilisée.'],
   ['Assaisonner','Saler en fin de cuisson, ajouter le jus du citron vert et la coriandre ciselée. Servir le dahl bien chaud avec le riz.']]);

add('rillettes-thon','Rillettes de thon au citron','Apéro','15 min','','1 h',
  'Saladier\nFourchette\nRâpe fine',
  'Pour 4 à l’apéritif. Poids du thon indiqué après égouttage. Garder au frais jusqu’au service.',
  [[280,'g','thon au naturel','poids égoutté'],[150,'g','fromage frais nature'],[60,'g','crème fraîche épaisse'],[1,'','citron','zeste et jus à doser'],[1,'c. à café','moutarde douce'],[10,'g','ciboulette'],['','','poivre'],[200,'g','pain','pour servir']],
  [['Égoutter','Égoutter soigneusement le thon, puis l’émietter à la fourchette dans un saladier.'],
   ['Mélanger','Ajouter le fromage frais, la crème et la moutarde. Écraser à la fourchette pour obtenir une texture souple en gardant quelques petits morceaux.'],
   ['Parfumer','Ajouter la ciboulette ciselée et un peu de zeste de citron lavé. Ajouter le jus progressivement, en goûtant, puis poivrer. Le thon et le fromage étant déjà salés, goûter avant de saler.'],
   ['Réserver','Couvrir et placer au réfrigérateur 1 heure. Servir avec le pain coupé en tranches, éventuellement grillé.',60]]);

add('oeufs-mimosa','Œufs mimosa','Entrée','20 min','10 min','30 min',
  'Casserole\nBol\nFourchette\nPetite passoire',
  'Deux œufs par personne pour une entrée généreuse. Refroidir les œufs dans l’eau froide après cuisson. Réserver au réfrigérateur jusqu’au service.',
  [[8,'','œufs'],[100,'g','mayonnaise'],[1,'c. à café','moutarde douce'],[10,'g','ciboulette'],[100,'g','salade verte','pour servir'],['','','poivre'],[1,'pincée','paprika doux','facultatif']],
  [['Cuire les œufs','Plonger doucement les œufs dans une casserole d’eau frémissante. Cuire environ 10 minutes pour obtenir des jaunes durs. Refroidir immédiatement dans un grand volume d’eau froide.',10],
   ['Préparer les jaunes','Écaler les œufs et les couper en deux dans la longueur. Retirer délicatement les jaunes. Réserver deux jaunes pour la décoration et écraser les autres à la fourchette.'],
   ['Faire la farce','Mélanger les jaunes écrasés avec mayonnaise, moutarde et la moitié de la ciboulette ciselée. Poivrer, goûter et ajuster.'],
   ['Garnir','Répartir la farce dans les demi-blancs. Passer les jaunes réservés à travers une petite passoire au-dessus des œufs. Parsemer du reste de ciboulette et, éventuellement, d’un peu de paprika.'],
   ['Servir frais','Réfrigérer 30 minutes. Disposer sur la salade lavée et essorée au moment de servir.',30]]);

const existing=JSON.parse(await fs.readFile('public/seeds.json','utf8'));
const ids=new Set(recipes.map(r=>r.id));
await fs.writeFile('public/seeds.json',JSON.stringify([...existing.filter(r=>!ids.has(r.id)),...recipes],null,2)+'\n');
console.log(`${recipes.length} nouvelles recettes, ${existing.filter(r=>!ids.has(r.id)).length+recipes.length} au total.`);
