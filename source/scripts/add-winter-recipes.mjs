import fs from 'node:fs/promises';
import { validateRecipe } from '../src/core.js';
const additions=[];
function add(slug,title,category,servings,prep,cook,equipment,notes,ingredients,steps,originalText=''){
  const id='famille-'+slug;
  additions.push(validateRecipe({id,title,category,servings,prep,cook,rest:'',difficulty:'Facile',equipment,notes,source:'Carnet familial — recette et quantités validées pour Popote',photo:'dish-'+slug+'.jpg',photoCredit:'Illustration photographique générée pour Popote',ingredients:ingredients.map(([quantity,unit,name,detail='',group=''],n)=>({id:id+'-i'+n,quantity:String(quantity),unit,name,detail,group})),steps:steps.map(([title,text,minutes=''],n)=>({id:id+'-s'+n,title,text,minutes:String(minutes),group:'',photos:[]})),originalText,importWarning:'',catalogRevision:6,introducedIn:6,updatedAt:'2026-12-22T19:00:00.000Z'}));
}

add('veloute-esau-lard','Velouté Ésaü au lard','Soupe',8,'20 min','50 min',
  'Grande casserole\nMixeur plongeant\nLouche\nPoêle',
  'Recette fournie pour 8 personnes : 300 g de lentilles vertes du Berry, 50 cl de crème et 6 tranches de lard fumé. Le trempage mentionné dans la recette est à prévoir en amont selon les indications des lentilles utilisées. Mesurer les lentilles sèches avant trempage pour calculer les 5 volumes d’eau ; 2 litres sont un repère à ajuster. Les lentilles cuisent généralement 25 à 30 minutes, à prolonger jusqu’à ce qu’elles soient tendres. La durée annoncée dans la recette d’origine est de 1 h 10, dont 50 minutes de cuisson. Le prix indicatif de 2,50 € par personne appartient à cette note d’origine et n’est pas un tarif actualisé.',
  [[300,'g','lentilles vertes du Berry','poids sec'],[1,'','gros oignon rouge'],[2,'','gousses d’ail'],[1,'c. à soupe','cumin moulu','bombée'],[1,'bouquet','persil'],[50,'cl','crème fraîche épaisse'],[6,'tranches','lard fumé'],[1,'','cube de bouillon de poule'],[1,'c. à soupe','huile d’olive'],[200,'cl','eau','environ : mesurer 5 fois le volume des lentilles sèches'],['','','sel','à ajuster selon le bouillon et le lard'],['','','poivre']],
  [['Faire revenir l’oignon','Découper grossièrement l’oignon rouge. Chauffer l’huile d’olive dans une grande casserole et y faire revenir l’oignon quelques minutes, en remuant.'],
   ['Ajouter les lentilles et les aromates','Égoutter les lentilles préalablement trempées. Retirer momentanément la casserole du feu et ajouter les lentilles. Ajouter les gousses d’ail débarrassées de leur germe, la moitié du persil et la cuillère bombée de cumin. Saler en tenant compte du bouillon et du lard, puis poivrer généreusement.'],
   ['Faire revenir une minute','Remuer, remettre sur le feu et faire revenir le tout pendant une minute.',1],
   ['Cuire les lentilles','Verser 5 fois le volume des lentilles sèches en eau, puis ajouter le cube de bouillon de poule. Couvrir et cuire à feu moyen, à petits bouillons, pendant 25 à 30 minutes. Vérifier la tendreté des lentilles et prolonger si nécessaire.',30],
   ['Mixer et régler la consistance','Quand les lentilles sont tendres, réserver une ou deux louches de bouillon de cuisson. Mixer finement le contenu de la casserole. Réincorporer seulement le bouillon réservé nécessaire pour obtenir la consistance souhaitée. Garder à feu très doux.'],
   ['Griller le lard','Couper les tranches de lard fumé en fines lamelles. Les faire griller quelques minutes dans une poêle chaude, ou sous le gril du four, jusqu’à ce qu’elles soient bien dorées.',5],
   ['Dresser les bols','Répartir le velouté chaud dans les bols. Ajouter au centre deux cuillères généreuses de crème fraîche, en répartissant la crème prévue entre les convives. Ajouter le lard grillé et le reste de persil ciselé. Servir immédiatement.']],
  'Velouté Ésaü au lard — recette fournie pour 8. Ingrédients : 300 g de lentilles vertes du Berry ; 1 gros oignon rouge ; 2 gousses d’ail ; 1 cuillère à soupe de cumin moulu ; 1 bouquet de persil ; 50 cl de crème fraîche épaisse ; 6 tranches de lard fumé ; 1 bouillon de poule. Préparation : 1 h 10 dont 50 minutes de cuisson. Coût annoncé : 2,50 € par personne. Faire revenir l’oignon dans une cuillère à soupe d’huile d’olive. Ajouter les lentilles trempées et égouttées hors du feu, puis l’ail, la moitié du persil et le cumin. Saler, poivrer, faire revenir une minute. Ajouter 5 fois le volume de lentilles en eau et le bouillon. Cuire à couvert 25 à 30 minutes. Réserver du bouillon, mixer et ajuster la consistance. Griller le lard en lamelles. Servir avec deux cuillères de crème, le lard et le persil.');

add('creme-dubarry','Crème Dubarry','Soupe',4,'20 min','30 min',
  'Grande casserole\nFouet\nMixeur plongeant',
  'Version onctueuse au chou-fleur, poireau et crème, avec liaison à la farine. Le poids du chou-fleur est donné après nettoyage. Réserver quelques petits bouquets cuits pour la présentation. Le bouillon de légumes est reconstitué selon son emballage ; ne pas ajouter d’eau en plus du litre indiqué.',
  [[1000,'g','chou-fleur','poids nettoyé'],[150,'g','blanc de poireau'],[40,'g','beurre'],[40,'g','farine'],[100,'cl','bouillon de légumes','reconstitué'],[25,'cl','lait'],[20,'cl','crème entière'],[5,'g','cerfeuil','facultatif'],['','','sel'],['','','poivre'],[1,'pincée','muscade']],
  [['Préparer les légumes','Laver le poireau et l’émincer finement. Nettoyer le chou-fleur et peser les bouquets. Garder quelques petits bouquets pour la finition si souhaité.'],
   ['Faire la liaison','Faire fondre le beurre et y faire suer le poireau 5 minutes sans coloration. Ajouter la farine et remuer 2 minutes à feu doux.',7],
   ['Ajouter les liquides','Verser progressivement le bouillon chaud en fouettant pour éviter les grumeaux, puis ajouter le lait. Incorporer le chou-fleur. Saler modérément, poivrer et ajouter la muscade.'],
   ['Cuire doucement','Porter au frémissement et laisser cuire 25 à 30 minutes, en remuant régulièrement pour éviter que le fond attache. Le chou-fleur doit devenir très tendre. Prélever quelques petits bouquets cuits pour la présentation.',30],
   ['Mixer et crémer','Mixer très finement. Ajouter la crème, réchauffer doucement et rectifier l’assaisonnement. Si nécessaire, détendre avec un peu d’eau chaude. Servir avec les petits bouquets réservés et le cerfeuil.']]);

add('pates-thon-aneth','Pâtes au thon, ail et aneth','Plat principal',4,'10 min','15 min',
  'Grande casserole\nGrande poêle\nPassoire\nLouche',
  'Composition validée sans tomate ni crème. Le thon est pesé après égouttage et les pâtes avant cuisson. Prélever l’eau dans la casserole des pâtes : ce n’est pas un achat supplémentaire. Ajouter l’aneth à la fin pour garder son parfum.',
  [[500,'g','pâtes','poids sec'],[400,'g','thon en boîte','poids égoutté'],[6,'cl','huile d’olive'],[4,'','gousses d’ail'],[15,'g','aneth frais'],[20,'cl','eau de cuisson','des pâtes, environ, à ajuster'],['','','sel'],['','','poivre']],
  [['Préparer le thon et les aromates','Égoutter le thon et l’émietter grossièrement. Éplucher et émincer l’ail. Laver, sécher et ciseler l’aneth.'],
   ['Cuire les pâtes','Porter une grande casserole d’eau salée à ébullition. Cuire les pâtes selon les indications du paquet pour les garder al dente. Prélever environ 20 cl d’eau de cuisson avant d’égoutter.',12],
   ['Parfumer l’huile','Pendant la cuisson des pâtes, chauffer doucement l’huile d’olive dans une grande poêle. Ajouter l’ail et le laisser parfumer l’huile 2 à 3 minutes, sans le faire brunir.',3],
   ['Lier les pâtes au thon','Ajouter le thon dans la poêle et un peu de l’eau réservée. Réchauffer doucement puis ajouter les pâtes égouttées. Mélanger 1 à 2 minutes en ajoutant progressivement juste assez d’eau de cuisson pour enrober les pâtes.',2],
   ['Terminer à l’aneth','Retirer du feu, incorporer l’aneth, poivrer et goûter avant de saler. Servir aussitôt.']]);

const racletteBase=[[1200,'g','fromage à raclette'],[1600,'g','pommes de terre à chair ferme'],[200,'g','cornichons'],[100,'g','petits oignons au vinaigre'],[150,'g','salade verte']];
const racletteSteps=(halal)=>[
  ['Cuire les pommes de terre','Laver les pommes de terre et les mettre dans une casserole d’eau froide salée. Porter à ébullition et cuire 25 à 35 minutes selon leur taille, jusqu’à ce qu’une lame les traverse facilement. Égoutter et garder au chaud avec leur peau.',35],
  ['Préparer les plateaux',halal?'Disposer séparément le jambon de poulet, le saucisson de poulet et le poulet fumé certifiés halal. Présenter le fromage adapté aux exigences halal des convives, les cornichons et les petits oignons égouttés.':'Disposer le jambon blanc, le jambon cru, la rosette et la coppa sur un plateau. Préparer les tranches de fromage, les cornichons et les petits oignons égouttés.'],
  ['Assaisonner la salade',halal?'Laver et essorer la salade. Mélanger l’huile d’olive avec le jus de citron, poivrer et assaisonner juste avant le service.':'Laver et essorer la salade. Mélanger l’huile de noix avec le vinaigre de vin, poivrer et assaisonner juste avant le service.'],
  ['Faire fondre et servir','Préchauffer l’appareil à raclette selon sa notice. Chacun fait fondre le fromage dans son poêlon, puis le verse sur les pommes de terre. Servir avec les charcuteries, les condiments et la salade.']
];
add('raclette-halal','Raclette halal','Plat principal',4,'15 min','35 min',
  'Appareil à raclette\nCasserole\nPlateaux\nSaladier',
  'Portions généreuses : 300 g de fromage, 400 g de pommes de terre et 180 g de charcuterie par personne. Choisir des charcuteries certifiées halal et un fromage conforme aux exigences halal des convives, en vérifiant notamment la présure ou la certification. La base utilise uniquement de la charcuterie de poulet.',
  racletteBase.map(i=>i[2]==='fromage à raclette'?[...i,'adapté aux exigences halal des convives']:i).concat([[300,'g','jambon de poulet','certifié halal'],[240,'g','saucisson de poulet','certifié halal'],[180,'g','poulet fumé','certifié halal'],[3,'cl','huile d’olive'],[1,'cl','jus de citron'],['','','poivre']]),racletteSteps(true));
add('raclette-traditionnelle','Raclette traditionnelle à la charcuterie','Plat principal',4,'15 min','35 min',
  'Appareil à raclette\nCasserole\nPlateaux\nSaladier',
  'Version conviviale avec charcuterie de porc : jambon blanc, jambon cru, rosette et coppa. Portions généreuses par personne : 300 g de fromage, 400 g de pommes de terre et 180 g de charcuterie. La salade est assaisonnée à l’huile de noix et au vinaigre de vin.',
  racletteBase.concat([[240,'g','jambon blanc'],[240,'g','jambon cru'],[120,'g','rosette'],[120,'g','coppa'],[3,'cl','huile de noix'],[1,'cl','vinaigre de vin'],['','','poivre']]),racletteSteps(false));

add('bruschettas-charcuterie','Bruschettas à la charcuterie, tomates cerises et basilic','Plat principal',4,'20 min','5 min',
  'Grille-pain ou four\nCouteau\nSaladier\nBol',
  'Quantités validées : 4 grandes tartines au total pour 4 personnes, soit une par personne. Utiliser de grandes tranches de pain de campagne d’environ 100 g chacune. Prévoir 4 à 6 gousses d’ail selon leur taille et le goût ; la liste est calculée sur 5 gousses. Les 16 cl d’huile sont répartis entre tomates, pain et salade. Variante : remplacer le jambon cru par le même poids de charcuterie de poulet certifiée halal, sans cumuler les deux dans les courses.',
  [[400,'g','pain de campagne','4 grandes tranches'],[600,'g','tomates cerises'],[400,'g','jambon cru'],[16,'cl','huile d’olive'],[5,'','gousses d’ail','4 à 6 selon le goût'],[30,'g','basilic frais'],[200,'g','mesclun'],[2,'cl','vinaigre balsamique'],['','','sel'],['','','poivre']],
  [['Préparer la garniture','Laver et couper les tomates cerises en deux ou en quartiers. Ciseler ou déchirer le basilic. Mélanger les tomates avec 8 cl d’huile d’olive et le basilic. Poivrer et saler légèrement, le jambon étant déjà salé.'],
   ['Préparer l’ail et le mesclun','Éplucher les gousses d’ail. En réserver pour frotter le pain et hacher finement le reste à incorporer aux tomates, selon le goût. Laver et essorer le mesclun.'],
   ['Griller le pain','Faire griller les quatre grandes tranches au grille-pain ou sous le gril du four en les surveillant. Frotter le pain encore chaud avec l’ail réservé puis répartir 4 cl d’huile sur les tartines.',5],
   ['Assaisonner la salade','Fouetter les 4 cl d’huile restants avec le vinaigre balsamique, un peu de sel et du poivre. Mélanger avec le mesclun juste avant de servir.'],
   ['Garnir et servir','Répartir les tomates et leur jus sur le pain grillé. Ajouter le jambon cru en chiffonnade. Servir immédiatement les quatre grandes bruschettas avec le mesclun pour garder le pain croustillant.']]);

const existing=JSON.parse(await fs.readFile('public/seeds.json','utf8')),ids=new Set(additions.map(r=>r.id));
const catalog=[...existing.filter(r=>!ids.has(r.id)),...additions];
await fs.writeFile('public/seeds.json',JSON.stringify(catalog,null,2)+'\n');
console.log(`${additions.length} recettes ajoutées, ${catalog.length} au total.`);
