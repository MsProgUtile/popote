import fs from 'node:fs/promises';
import { validateRecipe } from '../src/core.js';
const additions=[];
function add(slug,title,category,servings,prep,cook,rest,equipment,notes,ingredients,steps){
  const id='famille-'+slug;
  additions.push(validateRecipe({id,title,category,servings,prep,cook,rest,difficulty:'Facile',equipment,notes,source:'Carnet familial — recette validée et corrigée pour Popote',photo:'dish-'+slug+'.jpg',photoCredit:'Illustration photographique générée pour Popote',ingredients:ingredients.map(([quantity,unit,name,detail='',group=''],n)=>({id:id+'-i'+n,quantity:String(quantity),unit,name,detail,group})),steps:steps.map(([title,text,minutes=''],n)=>({id:id+'-s'+n,title,text,minutes:String(minutes),group:'',photos:[]})),originalText:'',importWarning:'',catalogRevision:7,introducedIn:7,updatedAt:'2026-12-22T19:40:00.000Z'}));
}

const tartifletteSteps=halal=>[
  ['Cuire les pommes de terre','Laver les pommes de terre. Les cuire avec leur peau dans une grande casserole d’eau salée pendant 20 à 25 minutes : elles doivent rester suffisamment fermes pour être coupées. Égoutter, laisser tiédir, puis éplucher et couper en rondelles.',25],
  ['Préparer les oignons et la garniture',halal?'Émincer les oignons. Chauffer l’huile et les faire fondre environ 10 minutes sans les brûler. Ajouter les dés de poulet fumé certifié halal et faire revenir 3 minutes.':'Émincer les oignons. Faire revenir les lardons dans une grande poêle, puis ajouter les oignons. Laisser fondre environ 10 minutes en remuant.',13],
  ['Réduire le liquide',halal?'Verser le bouillon de légumes sans alcool et laisser réduire 3 à 5 minutes. Ajouter les pommes de terre, mélanger délicatement et poivrer. La préparation doit être moelleuse sans baigner dans le liquide. Goûter avant de saler.':'Verser le vin blanc et laisser réduire 3 à 5 minutes. Ajouter les pommes de terre et mélanger délicatement. Poivrer et goûter avant de saler : les fromages et les lardons apportent déjà du sel.',5],
  ['Monter les deux couches',halal?'Préchauffer le four à 200 °C. Frotter un grand plat à gratin avec l’ail. Répartir la moitié des pommes de terre au poulet et aux oignons au fond. Recouvrir cette première couche avec les 400 g de fromage à raclette adapté aux exigences halal des convives. Ajouter ensuite le reste des pommes de terre.':'Préchauffer le four à 200 °C. Frotter un grand plat à gratin avec l’ail. Répartir la moitié des pommes de terre aux lardons et aux oignons au fond. Recouvrir cette première couche avec les 400 g de fromage à raclette en tranches. Ajouter ensuite le reste des pommes de terre.'],
  ['Ajouter le fromage du dessus',halal?'Répartir le fromage à tartiflette conforme aux exigences halal des convives sur le dessus, coupé dans l’épaisseur si son format le permet, croûte vers le haut. Ce fromage s’ajoute à la raclette placée au milieu.':'Couper le reblochon dans l’épaisseur. Poser les morceaux sur les pommes de terre, croûte vers le haut. Le reblochon reste sur le dessus et la raclette entre les deux couches.'],
  ['Gratiner','Enfourner 20 à 25 minutes à 200 °C jusqu’à ce que les fromages soient bien fondus et le dessus gratiné. Servir chaud.',25]
];
add('tartiflette-traditionnelle','Tartiflette traditionnelle à la raclette','Plat principal',4,'25 min','55 min','',
  'Grande casserole\nGrande poêle\nGrand plat à gratin\nFour',
  'Variante familiale de la tartiflette traditionnelle : ajout de 400 g de fromage à raclette pour 4 personnes au-dessus de la première couche de pommes de terre, avant la seconde couche. Les 750 g de reblochon restent sur le dessus. Version généreuse, sans crème ajoutée.',
  [[1500,'g','pommes de terre à chair ferme'],[750,'g','reblochon','pour le dessus'],[400,'g','fromage à raclette','en tranches, entre les deux couches'],[300,'g','lardons fumés'],[300,'g','oignons'],[15,'cl','vin blanc sec'],[1,'','gousse d’ail'],['','','poivre'],['','','sel','seulement si nécessaire']],tartifletteSteps(false));
add('tartiflette-halal','Tartiflette halal au poulet fumé et à la raclette','Plat principal',4,'25 min','1 h','',
  'Grande casserole\nGrande poêle\nGrand plat à gratin\nFour',
  'Version sans porc ni vin : poulet fumé certifié halal et bouillon de légumes sans alcool. Choisir les deux fromages conformes aux exigences halal des convives, notamment pour la présure ou la certification. Les 400 g de raclette se placent au-dessus de la première couche de pommes de terre ; les 750 g de fromage à tartiflette couvrent la seconde couche.',
  [[1500,'g','pommes de terre à chair ferme'],[750,'g','fromage à tartiflette','certifié halal ou conforme aux exigences des convives, pour le dessus'],[400,'g','fromage à raclette','adapté aux exigences halal des convives, entre les deux couches'],[300,'g','poulet fumé','certifié halal, en dés'],[300,'g','oignons'],[15,'cl','bouillon de légumes','sans alcool, reconstitué'],[1,'c. à soupe','huile d’olive'],[1,'','gousse d’ail'],['','','poivre'],['','','sel','seulement si nécessaire']],tartifletteSteps(true));

add('crepes-maison','Crêpes maison au beurre','Dessert',4,'15 min','30 min','1 h',
  'Grand saladier\nFouet\nLouche\nPoêle à crêpes\nSpatule',
  'La référence pour 4 personnes donne environ 16 grandes crêpes, selon le diamètre de la poêle et l’épaisseur. Correction validée : 100 g de beurre fondu, incorporés à la fin de la préparation de la pâte, après le lait et avant le repos. Les garnitures restent au choix et ne sont pas incluses dans les courses.',
  [[300,'g','farine'],[4,'','œufs'],[75,'cl','lait'],[100,'g','beurre','fondu et tiédi, ajouté à la fin'],[30,'g','sucre'],[8,'g','sucre vanillé','environ 1 sachet'],[1,'pincée','sel'],[1,'c. à soupe','huile neutre','pour graisser légèrement la poêle']],
  [['Mélanger les ingrédients secs','Dans un grand saladier, mélanger la farine, le sucre, le sucre vanillé et la pincée de sel.'],
   ['Ajouter les œufs et le lait','Creuser un puits et ajouter les œufs. Fouetter en incorporant progressivement le lait, d’abord en petites quantités, pour éviter les grumeaux. La pâte doit être fluide. La mixer brièvement si nécessaire.'],
   ['Ajouter le beurre à la fin','Faire fondre les 100 g de beurre puis les laisser tiédir. Lorsque la pâte aux œufs et au lait est homogène, incorporer le beurre fondu en dernier, en fouettant.'],
   ['Laisser reposer','Couvrir et laisser reposer la pâte 1 heure au réfrigérateur. La remuer doucement avant de cuire les crêpes.',60],
   ['Chauffer la poêle','Chauffer une poêle à crêpes et la graisser très légèrement avec un peu de l’huile prévue, à l’aide d’un papier absorbant. Verser une petite louche et incliner la poêle pour répartir la pâte finement.'],
   ['Cuire les crêpes','Cuire environ 1 minute sur la première face, jusqu’à ce que les bords se détachent, puis retourner et cuire 20 à 30 secondes sur l’autre face. Répéter jusqu’à épuisement de la pâte, en graissant seulement si nécessaire. Empiler les crêpes et les couvrir pour les garder souples.']]);

add('quiche-lorraine','Quiche lorraine traditionnelle','Plat principal',4,'20 min','50 min','10 min',
  'Moule à tarte de 26 à 28 cm\nFour\nPapier cuisson et poids de cuisson\nPoêle\nSaladier\nFouet',
  'Version traditionnelle sans fromage râpé. Variante halal : remplacer les 250 g de lardons fumés de porc par 250 g de lardons de dinde certifiés halal, en conservant le reste de la recette. Vérifier également que la pâte brisée convient aux convives. Cette alternative figure uniquement dans les notes pour éviter de compter deux charcuteries dans la liste de courses. Moule de 26 à 28 cm avec un bord assez haut pour contenir l’appareil.',
  [[250,'g','pâte brisée'],[250,'g','lardons fumés'],[4,'','œufs'],[30,'cl','crème fraîche entière'],[10,'cl','lait entier'],[1,'pincée','muscade'],['','','poivre'],['','','sel','uniquement si nécessaire']],
  [['Foncer le moule','Préchauffer le four à 180 °C. Étaler la pâte dans le moule et piquer le fond. Couvrir de papier cuisson puis de poids de cuisson.'],
   ['Précuire la pâte','Enfourner 10 minutes, retirer les poids et le papier, puis poursuivre 5 minutes pour sécher légèrement le fond.',15],
   ['Dorer les lardons','Faire revenir les lardons dans une poêle, puis les égoutter sur du papier absorbant. Pour la variante halal indiquée dans les notes, utiliser les lardons de dinde certifiés halal.'],
   ['Faire l’appareil','Battre les œufs avec la crème, le lait, la muscade et le poivre. Saler très peu, uniquement si nécessaire, selon les lardons. Ne pas ajouter de fromage râpé.'],
   ['Garnir et cuire','Répartir les lardons sur le fond précuit, puis verser l’appareil sans dépasser le bord. Cuire à 180 °C pendant 30 à 40 minutes : le dessus doit être doré et le centre pris.',35],
   ['Laisser reposer','Sortir du four et attendre 10 minutes avant de découper, pour que les parts se tiennent. Servir chaud ou tiède.',10]]);

const tomatoBase=[[4,'','très grosses tomates à farcir','environ 1,2 à 1,5 kg au total'],[150,'g','oignon'],[2,'','gousses d’ail'],[60,'g','pain de mie'],[8,'cl','lait'],[1,'','œuf'],[15,'g','persil'],[3,'c. à soupe','huile d’olive'],[2,'branches','thym'],['','','sel'],['','','poivre'],[300,'g','riz','poids cru, cuit séparément','Accompagnement']];
const tomatoSteps=halal=>[
  ['Préparer les tomates','Laver les tomates et couper un chapeau. Les évider sans percer la peau, réserver leur chair et les laisser égoutter à l’envers pendant la préparation de la farce.'],
  ['Faire fondre l’oignon','Faire tremper le pain de mie dans le lait. Émincer l’oignon et le faire fondre dans une cuillère à soupe d’huile pendant 5 à 8 minutes. Laisser tiédir.',8],
  ['Mélanger la farce',halal?'Dans un saladier, mélanger les 400 g de veau et les 200 g de haut de cuisse de poulet hachés certifiés halal, avec l’oignon tiédi, l’ail haché, le pain imbibé, l’œuf et le persil ciselé. Saler et poivrer.':'Dans un saladier, mélanger les 400 g de chair à saucisse de porc et les 200 g de veau haché avec l’oignon tiédi, l’ail haché, le pain imbibé, l’œuf et le persil ciselé. Poivrer et saler modérément, la chair à saucisse étant déjà assaisonnée.'],
  ['Farcir et mettre au four','Préchauffer le four à 180 °C. Garnir les tomates sans trop tasser et les placer dans un plat. Répartir autour la chair de tomate concassée et le thym. Remettre les chapeaux, arroser avec les deux cuillères d’huile restantes et enfourner.'],
  ['Cuire à cœur','Cuire 45 à 60 minutes à 180 °C, selon la taille des tomates. La farce doit être entièrement cuite à cœur. Prolonger si nécessaire en protégeant les chapeaux s’ils colorent trop. Arroser avec le jus du plat en cours de cuisson.',60],
  ['Cuire le riz et servir','Pendant la fin de cuisson des tomates, cuire les 300 g de riz séparément selon les indications du paquet. Égoutter et servir avec les tomates et leur jus de cuisson.']
];
add('tomates-farcies-traditionnelles','Tomates farcies traditionnelles','Plat principal',4,'25 min','1 h','',
  'Grand plat à four\nSaladier\nPoêle\nCasserole\nCouteau',
  'Référence généreuse : une très grosse tomate et 150 g de farce de viande par personne, avec 75 g de riz cru en accompagnement. Si les tomates sont plus petites, en prévoir deux par personne en conservant le même poids total. La chair à saucisse contient du porc. Le riz est cuit séparément pour garder une cuisson maîtrisée.',
  [[400,'g','chair à saucisse de porc'],[200,'g','veau haché'],...tomatoBase],tomatoSteps(false));
add('tomates-farcies-halal','Tomates farcies halal au veau et au poulet','Plat principal',4,'25 min','1 h','',
  'Grand plat à four\nSaladier\nPoêle\nCasserole\nCouteau',
  'Version halal sans bœuf ni dinde : veau et haut de cuisse de poulet hachés certifiés halal. Le haut de cuisse garde la farce moelleuse. Référence : une très grosse tomate par personne, ou deux plus petites à poids total équivalent. Le riz est cuit séparément ; vérifier la cuisson complète de la farce à cœur.',
  [[400,'g','veau haché','certifié halal'],[200,'g','haut de cuisse de poulet','désossé, haché, certifié halal'],...tomatoBase],tomatoSteps(true));

add('parmentier-canard','Parmentier de canard confit aux oignons','Plat principal',4,'25 min','55 min','',
  'Grande casserole\nPresse-purée\nGrande poêle\nPlat à gratin\nFour',
  'Correction validée : un oignon par personne, soit 4 oignons pour la référence de 4 personnes, à la place des échalotes. Choisir 4 grosses cuisses de canard confites pour obtenir environ 700 à 800 g de chair désossée. Prélever la graisse de cuisson sur les cuisses confites. La purée contient 50 g de beurre et la finition les 10 g restants.',
  [[4,'','grosses cuisses de canard confites','environ 700 à 800 g de chair après désossage'],[1200,'g','pommes de terre à purée'],[25,'cl','lait entier'],[60,'g','beurre'],[4,'','oignons','un par personne'],[2,'','gousses d’ail'],[15,'g','persil'],[40,'g','chapelure'],[2,'c. à soupe','graisse de canard','à prélever sur les cuisses confites'],[1,'pincée','muscade'],['','','sel','selon le confit'],['','','poivre']],
  [['Effilocher le canard','Réchauffer doucement les cuisses pour dégager la graisse. Prélever les deux cuillères de graisse nécessaires. Retirer la peau et les os, puis effilocher la chair. Vérifier soigneusement l’absence de petits os.'],
   ['Cuire les pommes de terre','Éplucher et couper les pommes de terre en morceaux réguliers. Les cuire à l’eau salée pendant 20 à 25 minutes, jusqu’à ce qu’elles soient tendres. Bien les égoutter.',25],
   ['Préparer la purée','Écraser les pommes de terre au presse-purée. Incorporer progressivement le lait chaud, les 50 g de beurre prévus pour la purée et la muscade. Goûter et ajuster l’assaisonnement.'],
   ['Fondre les oignons et ajouter le canard','Éplucher et émincer les 4 oignons. Les faire fondre dans les deux cuillères de graisse de canard à feu doux à moyen pendant 15 à 20 minutes, jusqu’à ce qu’ils soient tendres. Remuer régulièrement. Ajouter l’ail haché, puis le canard et le persil ciselé. Réchauffer quelques minutes et poivrer.',20],
   ['Monter le parmentier','Préchauffer le four à 200 °C. Répartir le canard et les oignons au fond d’un plat à gratin. Couvrir de purée et tracer des sillons à la fourchette. Saupoudrer de chapelure et répartir les 10 g de beurre restants en petits morceaux.'],
   ['Faire gratiner','Enfourner 20 à 25 minutes à 200 °C, jusqu’à ce que le dessus soit bien doré et le plat chaud à cœur. Servir dès la sortie du four.',25]]);

const existing=JSON.parse(await fs.readFile('public/seeds.json','utf8')),ids=new Set(additions.map(r=>r.id));
const catalog=[...existing.filter(r=>!ids.has(r.id)),...additions];
await fs.writeFile('public/seeds.json',JSON.stringify(catalog,null,2)+'\n');
console.log(`${additions.length} recettes ajoutées, ${catalog.length} au total.`);
