import fs from 'node:fs/promises';
import { fold, validateRecipe } from '../src/core.js';
const originals=JSON.parse(await fs.readFile('public/catalog-legacy.json','utf8'));
const revised=[];
function recipe(index,{title,photo,prep,cook,rest='',difficulty='Facile',equipment,ingredients,steps,notes='',changes}){
  const old=originals[index],r=structuredClone(old);
  Object.assign(r,{title,servings:4,photo:`dish-${photo}.jpg`,photoCredit:'Illustration photographique générée pour Popote',prep,cook,rest,difficulty,equipment,notes:notes+(changes?'\n\nRévision : '+changes:''),importWarning:'',source:'Carnet familial — version révisée et complétée pour 4 personnes',catalogRevision:2,updatedAt:new Date().toISOString()});
  const used=new Set();
  r.ingredients=ingredients.trim().split('\n').map((line,i)=>{const [group,quantity,unit,name,detail='']=line.trim().split('|');if(name===undefined)throw new Error('Ligne ingrédient invalide : '+line);const prior=old.ingredients.find(item=>fold(item.name)===fold(name)&&!used.has(item.id));if(prior)used.add(prior.id);return {id:prior?.id??`${old.id}-i${i}`,group,quantity,unit,name,detail};});
  r.steps=steps.map(([title,text,minutes=''],i)=>{const prior=old.steps.find(step=>fold(step.title)===fold(title));return {id:prior?.id??`${old.id}-s${i}`,group:'',title,text,minutes:String(minutes),photos:[]};});
  validateRecipe(r);revised.push(r);
}
recipe(0,{
title:'Blanquette de veau à l’ancienne',photo:'blanquette',prep:'30 min',cook:'2 h à 2 h 15',equipment:'Grande cocotte\nDeux casseroles\nPassoire fine\nFouet',
ingredients:`Viande|400|g|épaule de veau|en gros cubes
Viande|300|g|tendron de veau|en morceaux
Viande|300|g|flanchet de veau|en morceaux
Bouillon|3||carottes
Bouillon|1||blanc de poireau
Bouillon|0.5||branche de céleri
Bouillon|1||oignon
Bouillon|2||clous de girofle
Bouillon|1||gousse d’ail
Bouillon|1||bouquet garni
Bouillon|12.5|cl|vin blanc sec
Bouillon|1.5|l|eau|environ, à ajuster pour couvrir la viande
Garniture|250|g|champignons de Paris
Garniture|150|g|oignons grelots|épluchés
Garniture|20|g|beurre
Garniture|1|c. à café|sucre
Sauce|40|g|beurre
Sauce|40|g|farine
Sauce|200|g|crème fraîche épaisse
Sauce|2||jaunes d’œufs
Sauce|1||citron
Assaisonnement|||Sel et poivre blanc`,
steps:[
['Blanchir le veau','Placer le veau dans la cocotte et couvrir d’eau froide. Porter à ébullition, laisser frémir 2 minutes puis égoutter. Rincer brièvement la viande et nettoyer la cocotte.',2],
['Préparer le bouillon','Remettre le veau dans la cocotte. Ajouter les carottes en tronçons, le poireau, le céleri, l’oignon piqué des clous de girofle, l’ail et le bouquet garni. Verser le vin et l’eau juste à hauteur. Saler modérément.'],
['Laisser mijoter','Porter au frémissement, écumer puis couvrir partiellement. Cuire doucement 1 h 45 à 2 h, jusqu’à ce que la viande soit tendre. Ajouter un peu d’eau chaude si nécessaire ; éviter les gros bouillons.',105],
['Cuire la garniture','Faire revenir les champignons émincés avec la moitié du beurre de garniture et quelques gouttes de citron. Dans une petite casserole, mettre les grelots, le reste de ce beurre, le sucre et un fond d’eau. Couvrir et cuire doucement, puis découvrir pour faire évaporer l’eau.',15],
['Réaliser la sauce','Retirer la viande et les carottes. Filtrer le bouillon et en réserver environ 75 cl. Faire fondre le beurre de sauce, ajouter la farine et remuer 2 minutes sans colorer. Verser progressivement le bouillon chaud en fouettant, puis laisser épaissir 5 minutes.',5],
['Lier et servir','Mélanger la crème et les jaunes. Détendre avec une louche de sauce chaude puis incorporer hors du feu. Ajouter un peu de jus de citron. Remettre le veau, les carottes et les garnitures ; réchauffer à feu très doux sans faire bouillir. Rectifier l’assaisonnement.']],
notes:'Servir avec du riz ou des pommes de terre, à prévoir en plus selon l’appétit. La sauce ne doit plus bouillir après l’ajout des jaunes.',changes:'Quantités ramenées à 4 personnes ; total de viande non compté deux fois ; beurre, farine et jaunes harmonisés entre les courses et la préparation.'});
recipe(1,{
title:'Filet mignon aux pommes et au cidre',photo:'filet-mignon',prep:'20 min',cook:'35 à 40 min',rest:'5 min',equipment:'Cocotte\nPlanche à découper\nCouteau',
ingredients:`|700|g|filet mignon de porc
|3||pommes|fermes, légèrement acidulées
|1||oignon
|25|cl|cidre brut
|15|cl|crème fraîche
|1|c. à soupe|moutarde à l’ancienne
|20|g|beurre
|1|c. à soupe|huile d’olive
|2||branches de thym
|||Sel et poivre`,
steps:[['Préparer les ingrédients','Sortir la viande quelques minutes avant de la cuire. Émincer l’oignon. Éplucher les pommes et les couper en quartiers épais.'],['Dorer la viande','Chauffer l’huile avec la moitié du beurre. Faire colorer le filet sur toutes ses faces pendant 6 à 8 minutes, sans le brûler, puis le réserver.',7],['Cuire les pommes','Faire revenir l’oignon dans la cocotte 3 minutes. Ajouter le reste du beurre et les pommes ; les faire dorer 3 minutes, puis réserver une partie des quartiers pour éviter qu’ils se défassent.',6],['Mijoter au cidre','Remettre le filet, verser le cidre et ajouter le thym. Saler et poivrer. Couvrir et cuire à feu doux 20 à 25 minutes, en retournant la viande à mi-cuisson. Adapter à son épaisseur et vérifier la cuisson à cœur.',25],['Terminer la sauce','Retirer la viande et la laisser reposer couverte. Ajouter la crème, la moutarde et les pommes réservées. Faire réduire doucement 5 minutes. Trancher le filet et le napper de sauce.',5]],
notes:'Accompagner d’une purée ou de pommes de terre sautées, à ajouter aux courses si souhaité.',changes:'Référence de 4 portions généreuses proposée pour cette note sans nombre de convives ; pommes réservées en cours de cuisson pour garder des morceaux.'});
recipe(2,{
title:'Fraisier à la crème diplomate',photo:'fraisier',prep:'1 h',cook:'25 min',rest:'4 h minimum au réfrigérateur',difficulty:'Intermédiaire',equipment:'Cercle de 16 à 18 cm\nBatteur électrique\nCasserole\nMaryse\nBande de rhodoïd ou papier cuisson',
ingredients:`Génoise|2||œufs
Génoise|60|g|sucre
Génoise|60|g|farine
Crème diplomate|25|cl|lait entier
Crème diplomate|40|g|jaunes d’œufs|environ 2 gros jaunes, à peser
Crème diplomate|45|g|sucre
Crème diplomate|25|g|fécule de maïs
Crème diplomate|0.5||gousse de vanille
Crème diplomate|2|g|gélatine en feuilles|environ 200 Bloom, à peser
Crème diplomate|12.5|cl|crème liquide entière|30 à 35 % MG, très froide
Montage|400|g|fraises
Sirop|3|cl|sirop de fraise
Sirop|3|cl|eau
Moule|5|g|beurre`,
steps:[['Cuire la génoise','Préchauffer le four à 180 °C. Fouetter les œufs avec le sucre 8 à 10 minutes pour obtenir une mousse épaisse. Incorporer la farine tamisée délicatement. Verser dans le cercle beurré et cuire 18 à 22 minutes. Démouler et laisser refroidir.',20],['Préparer la pâtissière','Faire tremper la gélatine dans l’eau froide. Chauffer le lait et la vanille. Fouetter les jaunes avec le sucre puis la fécule. Verser une partie du lait chaud en fouettant, reverser dans la casserole et porter à ébullition sans cesser de remuer. Cuire encore 1 minute pour épaissir.',1],['Refroidir la crème','Hors du feu, ajouter la gélatine bien essorée. Étaler la crème dans un plat propre et filmer au contact. La refroidir rapidement jusqu’à ce qu’elle soit fraîche mais encore souple. Ne pas la laisser des heures à température ambiante.'],['Monter la diplomate','Fouetter la crème liquide froide jusqu’à obtenir une chantilly souple. Lisser la pâtissière au fouet, puis incorporer délicatement la chantilly en deux fois. La pâtissière ne doit pas être chaude.'],['Préparer le montage','Laver puis sécher les fraises avant de les équeuter. Mélanger le sirop de fraise et l’eau. Couper la génoise en deux disques. Placer un disque au fond du cercle chemisé, puis l’imbiber légèrement.'],['Garnir le fraisier','Disposer des demi-fraises contre la paroi, face coupée vers l’extérieur. Répartir de la crème entre elles, puis une partie sur le biscuit. Ajouter des morceaux de fraises et le reste de crème. Poser le second disque légèrement imbibé, puis lisser.'],['Faire prendre et décorer','Réfrigérer au moins 4 heures. Retirer le cercle délicatement et décorer avec les fraises restantes juste avant de servir.',240]],
notes:'Les quantités correspondent à un petit fraisier généreux de 4 parts. Garder au réfrigérateur et consommer de préférence dans les 24 à 48 heures.',changes:'La crème pâtissière mélangée à de la crème fouettée est une diplomate, et non une mousseline. Montage, proportions, sirop et tenue de la crème complétés pour un petit cercle.'});
recipe(3,{
title:'Mafé de bœuf aux légumes',photo:'mafe',prep:'25 min',cook:'1 h 45 environ',equipment:'Grande cocotte\nBol\nCuillère en bois',
ingredients:`|700|g|bœuf à mijoter|paleron ou macreuse
|100|g|pâte d’arachide|sans sucre ajouté
|2||oignons
|2||tomates
|40|g|concentré de tomates
|3||carottes
|300|g|pommes de terre
|250|g|patate douce
|250|g|aubergine|ou diakhato
|80|cl|bouillon de légumes|peu salé, à ajuster en cuisson
|2|c. à soupe|huile
|1||feuille de laurier
|0.25||piment|facultatif, selon sa force
|||Sel et poivre
Accompagnement|300|g|riz|poids cru`,
steps:[['Préparer','Couper la viande en gros cubes. Émincer les oignons et couper les tomates en dés. Éplucher les légumes et les couper en morceaux assez gros pour tenir à la cuisson.'],['Dorer','Chauffer l’huile dans la cocotte. Colorer la viande en plusieurs fois. Ajouter les oignons et cuire 5 minutes. Incorporer les tomates puis le concentré ; remuer 2 minutes.',7],['Commencer à mijoter','Ajouter le bouillon, le laurier et éventuellement le piment. Couvrir partiellement et laisser frémir doucement 45 minutes. Ne pas saler fortement : le bouillon est déjà assaisonné.',45],['Ajouter l’arachide et les légumes','Délayer la pâte d’arachide avec une louche de bouillon chaud. La verser dans la cocotte avec les carottes. Poursuivre 15 minutes, puis ajouter les pommes de terre, la patate douce et l’aubergine.',15],['Finir la cuisson','Laisser mijoter encore 30 à 40 minutes, en remuant le fond régulièrement. Ajouter un peu d’eau chaude si la sauce épaissit trop. La viande doit être très tendre ; prolonger au besoin.',35],['Cuire le riz et servir','Cuire le riz selon son emballage. Goûter la sauce, rectifier sel et poivre et servir bien chaud avec le riz.']],
changes:'Ingrédients remis dans la liste des courses ; étape d’incorporation de l’arachide précisée et durée adaptée à du bœuf à mijoter. Proportions proposées pour 4 personnes.'});
recipe(4,{
title:'Pot-au-feu familial',photo:'pot-au-feu',prep:'30 min',cook:'3 h à 3 h 30',equipment:'Grande marmite\nÉcumoire\nCasserole pour les pommes de terre',
ingredients:`Viande|400|g|paleron de bœuf
Viande|350|g|macreuse de bœuf
Viande|250|g|joue de bœuf
Viande|4||os à moelle
Légumes|4||carottes
Légumes|3||poireaux
Légumes|3||navets
Légumes|800|g|pommes de terre|à chair ferme
Bouillon|1||oignon
Bouillon|2||clous de girofle
Bouillon|2||gousses d’ail
Bouillon|1||bouquet garni
Bouillon|2.5|l|eau|environ, selon la marmite
|||Gros sel et poivre
Service|||Moutarde et cornichons|facultatifs`,
steps:[['Préparer le bouillon','Mettre les viandes dans la marmite et couvrir d’eau froide. Porter doucement à ébullition et retirer l’écume qui remonte. Ajouter l’oignon piqué de girofle, l’ail, le bouquet garni et un peu de gros sel.'],['Cuire la viande','Maintenir un frémissement très doux à couvert pendant 2 h 15 environ. Écumer au besoin et ajouter de l’eau chaude si les viandes ne sont plus couvertes.',135],['Ajouter les légumes','Éplucher les carottes et les navets ; nettoyer les poireaux. Les ajouter en gros morceaux et poursuivre 45 à 60 minutes. La viande doit être fondante : prolonger si nécessaire.',50],['Cuire les os et les pommes de terre','Ajouter les os à moelle dans la marmite pour les 25 à 30 dernières minutes. Cuire les pommes de terre épluchées à part dans du bouillon prélevé, jusqu’à ce qu’elles soient tendres.',25],['Servir','Égoutter délicatement les viandes et les légumes. Servir avec un peu de bouillon chaud, les pommes de terre, la moelle et, si souhaité, moutarde et cornichons. Garder le reste du bouillon pour une soupe.']],
notes:'Le pot-au-feu est encore meilleur réchauffé doucement. Réfrigérer rapidement les restes dans des récipients peu profonds.',changes:'La note d’origine ne donnait que les courses. Préparation et aromates ajoutés, viandes détaillées et ensemble dimensionné pour 4 personnes.'});
recipe(5,{
title:'Poulet aux pommes et au curry',photo:'poulet-curry',prep:'20 min',cook:'25 min',equipment:'Grande sauteuse\nCasserole à riz',
ingredients:`|700|g|blancs de poulet
|3||pommes|fermes
|1||oignon
|30|cl|lait de coco
|1|c. à soupe|curry en poudre
|0.5|c. à café|curcuma
|1|c. à soupe|huile
|0.5||bouquet de coriandre|facultatif
|||Sel et poivre
Accompagnement|300|g|riz basmati|poids cru`,
steps:[['Préparer','Émincer l’oignon. Couper le poulet en morceaux réguliers et les pommes épluchées en cubes. Mettre le riz à cuire selon les indications du paquet.'],['Dorer','Chauffer l’huile dans la sauteuse. Faire revenir l’oignon 3 minutes, puis ajouter le poulet. Le laisser colorer 5 minutes en remuant.',8],['Parfumer','Ajouter les pommes et cuire 3 minutes. Saupoudrer de curry et de curcuma, puis mélanger 30 secondes sans brûler les épices.',3],['Mijoter','Verser le lait de coco. Saler et poivrer modérément. Laisser frémir 10 à 15 minutes, jusqu’à ce que le poulet soit cuit à cœur et les pommes tendres. Ajouter un peu d’eau si nécessaire.',12],['Servir','Goûter et ajuster l’assaisonnement. Parsemer de coriandre hachée si souhaité et servir avec le riz.']],
changes:'Référence fixée à 4 portions ; quantités de poulet et de sauce précisées, accompagnement inclus dans les courses.'});
recipe(6,{
title:'Rougail saucisse, version familiale',photo:'rougail',prep:'20 min',cook:'40 à 50 min',equipment:'Cocotte\nCasserole\nPoêle',
ingredients:`|600|g|saucisses fumées|environ 4 grosses, suivre les indications de cuisson
|800|g|tomates pelées|avec leur jus
|3||oignons
|3||gousses d’ail
|20|g|concentré de tomates
|1|c. à soupe|huile
|1|c. à café|massalé
|0.5|c. à café|colombo|facultatif
|||Piment|facultatif, selon le goût
|||Sel et poivre
Accompagnement|300|g|riz|poids cru`,
steps:[['Préparer les saucisses','Vérifier sur l’emballage si les saucisses doivent être précuites ou dessalées ; réaliser cette étape si nécessaire. Les couper en rondelles épaisses. Émincer les oignons et hacher l’ail.'],['Faire revenir','Faire dorer les rondelles dans la cocotte avec l’huile pendant 5 minutes. Les réserver, puis cuire les oignons dans le même récipient pendant 8 minutes à feu moyen.',8],['Ajouter les aromates','Ajouter l’ail, le concentré, le massalé et éventuellement le colombo et le piment. Remuer une minute. Ajouter les tomates et les écraser grossièrement.'],['Laisser compoter','Remettre les saucisses. Cuire à petits frémissements 25 à 30 minutes, en remuant de temps en temps, jusqu’à ce que les saucisses soient cuites à cœur et la sauce épaisse. Ajouter un fond d’eau si elle accroche.',30],['Servir','Cuire le riz à part. Goûter avant de saler, les saucisses pouvant être très salées. Servir bien chaud.']],
notes:'Cette version conserve le massalé et le colombo de la note familiale ; les variantes traditionnelles réunionnaises n’emploient pas nécessairement ces mélanges.',changes:'Étapes ajoutées et proportions rééquilibrées pour 4 personnes ; poids des saucisses et des tomates précisés.'});
recipe(7,{
title:'Saucisses de Montbéliard au chou',photo:'saucisses-chou',prep:'20 min',cook:'50 à 60 min',equipment:'Grande cocotte avec couvercle',
ingredients:`|1|kg|chou blanc|poids préparé
|300|g|carottes
|600|g|saucisses de Montbéliard|environ 4, cuisson selon l’emballage
|150|g|lardons
|1||oignon
|25|cl|bouillon de volaille ou de légumes|peu salé
|1|c. à soupe|moutarde
|1||feuille de laurier
|2||branches de thym
|1|c. à café|vinaigre de cidre|facultatif
|||Poivre et sel|saler seulement après avoir goûté`,
steps:[['Préparer','Retirer les feuilles abîmées et le cœur dur du chou, puis l’émincer. Couper les carottes en rondelles et émincer l’oignon.'],['Faire revenir','Dorer les lardons dans la cocotte sans ajout de matière grasse pendant 3 à 4 minutes. Ajouter l’oignon, cuire 3 minutes, puis les carottes pendant 3 minutes.',10],['Faire tomber le chou','Ajouter le chou en plusieurs fois. Mélanger et cuire à découvert 8 à 10 minutes : son volume doit diminuer.',8],['Mijoter avec les saucisses','Délayer la moutarde dans le bouillon et verser dans la cocotte. Ajouter thym, laurier et poivre. Poser les saucisses entières sur le chou. Couvrir et cuire doucement 30 à 35 minutes, ou selon leur emballage. Mélanger à mi-cuisson et ajouter un petit fond d’eau si le fond sèche.',35],['Terminer','Vérifier que les saucisses sont cuites à cœur. Les couper en grosses rondelles et les remettre dans le chou. Découvrir 5 minutes pour faire évaporer l’excès de jus. Ajouter éventuellement le vinaigre et rectifier l’assaisonnement.',5]],
changes:'Quantité de saucisses précisée pour 4 portions généreuses ; le liquide doit faire un fond de cuisson, pas recouvrir le chou.'});
recipe(8,{
title:'Tacos de crevettes, mangue et pêche',photo:'tacos',prep:'30 min',cook:'10 min',equipment:'Grande poêle\nTrois bols\nPresse-agrumes',
ingredients:`|12||petites tortillas|maïs ou blé
|700|g|crevettes crues décortiquées
Guacamole|2||avocats mûrs
Guacamole|1||citron vert
Salsa|1||mangue
Salsa|2||pêches
Salsa|1||poivron
Salsa|1||oignon rouge
Salsa|1||citron vert
Salsa|0.5||bouquet de coriandre
Salsa|10|g|jalapeños|facultatifs
Cuisson|2||gousses d’ail
Cuisson|2|c. à soupe|huile
Cuisson|1|c. à café|paprika
Cuisson|0.5|c. à café|cumin
|||Sel et poivre`,
steps:[['Préparer la salsa','Couper la mangue, les pêches et le poivron en petits dés. Émincer finement l’oignon rouge et la coriandre. Mélanger avec le jus d’un citron vert et éventuellement les jalapeños. Saler légèrement.'],['Préparer le guacamole','Écraser la chair des avocats avec le jus de l’autre citron vert. Saler et poivrer. Couvrir au contact jusqu’au montage.'],['Assaisonner les crevettes','Sécher les crevettes avec du papier absorbant. Les mélanger avec l’huile, l’ail haché, le paprika et le cumin. Saler légèrement.'],['Cuire','Chauffer la poêle et cuire les crevettes en deux fois, environ 2 minutes par face selon leur taille, jusqu’à ce qu’elles soient opaques et cuites à cœur. Avec des crevettes déjà cuites, les réchauffer seulement en fin de préparation.',4],['Monter les tacos','Réchauffer les tortillas selon l’emballage. Garnir chacune de guacamole, de crevettes et de salsa. Servir immédiatement ; compter 3 petits tacos par personne.']],
notes:'Le poivron est servi cru dans cette salsa. Pour une texture plus tendre, le faire revenir quelques minutes avant de l’ajouter refroidi.',changes:'Les tortillas, absentes de la note, ont été ajoutées. Quantités et préparation complète proposées pour 4 personnes, en gardant l’association crevettes–mangue–pêche.'});
recipe(9,{
title:'Chakchouka aux merguez',photo:'chakchouka',prep:'20 min',cook:'40 min',equipment:'Grande sauteuse avec couvercle\nPoêle',
ingredients:`|4||merguez
|4||œufs
|2||poivrons rouges
|2||oignons
|3||gousses d’ail
|800|g|tomates pelées
|200|g|sauce arrabbiata
|2|c. à soupe|huile d’olive
|1|c. à soupe|cumin
|1|c. à café|paprika
|0.5||bouquet de coriandre|facultatif
|||Sel et poivre
Accompagnement|300|g|pain|facultatif`,
steps:[['Préparer','Émincer les oignons, couper les poivrons en petits morceaux et hacher l’ail.'],['Cuire les merguez','Faire cuire les merguez dans une poêle, jusqu’à ce qu’elles soient bien cuites à cœur. Les réserver ; elles seront réchauffées dans la sauce.'],['Compoter les légumes','Chauffer l’huile dans la sauteuse. Cuire oignons et poivrons 10 minutes à feu moyen. Ajouter l’ail, le cumin et le paprika ; remuer une minute.',10],['Réduire la sauce','Ajouter les tomates écrasées et l’arrabbiata. Poivrer et saler légèrement. Laisser compoter 20 minutes à découvert ou partiellement couvert, jusqu’à ce que les poivrons soient tendres et la sauce épaisse.',20],['Cuire les œufs','Remettre les merguez. Former quatre creux dans la sauce et y casser les œufs. Couvrir et cuire doucement 6 à 10 minutes, jusqu’à ce que les blancs soient pris ; prolonger si l’on préfère des jaunes fermes.',8],['Servir','Parsemer de coriandre et servir bien chaud avec le pain. Pour les personnes qui doivent éviter les œufs peu cuits, poursuivre jusqu’à une cuisson complète.']],
changes:'Passage de 6 à 4 personnes avec arrondis culinaires ; ordre de cuisson rétabli et volumes de tomates exprimés en poids plutôt qu’en boîtes imprécises.'});

// La seconde partie conserve l’ordre et les identifiants des 19 fiches du carnet.
recipe(10,{
title:'Tiramisu classique au café',photo:'tiramisu',prep:'25 min',cook:'Sans cuisson',rest:'4 h minimum au réfrigérateur',equipment:'Petit plat d’environ 18 × 18 cm\nBatteur\nDeux saladiers',
ingredients:`|300|g|mascarpone
|3||œufs|très frais, ou ovoproduits pasteurisés adaptés
|70|g|sucre
|160|g|biscuits à la cuillère
|20|cl|café fort|refroidi
|15|g|cacao non sucré
|0.5|c. à café|extrait de vanille
|1|c. à soupe|amaretto ou marsala|facultatif`,
steps:[['Préparer le café','Faire le café et le laisser refroidir complètement. Ajouter l’alcool si souhaité. Préparer un plat pouvant contenir deux couches de biscuits et de crème.'],['Préparer la crème','Séparer les blancs des jaunes. Fouetter les jaunes avec le sucre jusqu’à ce que le mélange pâlisse. Incorporer le mascarpone et la vanille sans battre inutilement longtemps.'],['Incorporer les blancs','Monter les blancs en neige avec un matériel parfaitement propre. Incorporer d’abord une petite partie au mascarpone pour l’assouplir, puis le reste délicatement à la maryse.'],['Monter le tiramisu','Tremper très brièvement les biscuits dans le café froid, sans les détremper. En disposer une couche dans le plat, couvrir de crème, puis recommencer en terminant par la crème.'],['Réfrigérer et servir','Couvrir et mettre immédiatement au réfrigérateur pendant au moins 4 heures. Saupoudrer de cacao juste avant de servir.',240]],
notes:'Cette recette contient des œufs crus. La garder à 4 °C au maximum et la consommer dans les 24 heures suivant sa préparation. Pour les personnes qui doivent éviter les œufs crus, employer des ovoproduits pasteurisés adaptés ou choisir une recette entièrement cuite.',changes:'Sucre et étapes, absents de la note courte, ajoutés. Quantités proposées pour un plat de 4 parts généreuses.'});
recipe(11,{
title:'Tiramisu en grandes verrines',photo:'tiramisu-verrines',prep:'25 min',cook:'Sans cuisson',rest:'4 h minimum au réfrigérateur',equipment:'Quatre grandes verrines\nBatteur\nDeux saladiers',
ingredients:`|250|g|mascarpone
|2||œufs|très frais, ou ovoproduits pasteurisés adaptés
|60|g|sucre
|140|g|biscuits à la cuillère
|15|cl|café fort|refroidi
|10|g|cacao non sucré
|0.5|c. à café|extrait de vanille
|1|c. à soupe|amaretto ou marsala|facultatif`,
steps:[['Préparer le café','Faire le café et le laisser refroidir. Ajouter éventuellement l’alcool. Couper les biscuits à la taille des verrines.'],['Préparer la crème','Fouetter les jaunes avec le sucre, puis ajouter le mascarpone et la vanille. Monter les blancs en neige et les incorporer délicatement, sans faire retomber le mélange.'],['Garnir les verrines','Tremper très brièvement les biscuits dans le café froid. Répartir biscuits et crème en couches dans quatre grandes verrines, en terminant par la crème.'],['Faire prendre','Couvrir et réfrigérer immédiatement pendant au moins 4 heures. Ajouter le cacao juste avant le service.',240]],
notes:'Conserver à 4 °C au maximum et consommer dans les 24 heures à cause des œufs crus. Prévoir des ovoproduits pasteurisés adaptés pour les personnes qui doivent éviter les œufs crus.',changes:'La seconde note de tiramisu est conservée comme variante en 4 grandes verrines. Montage et refroidissement complétés ; quantités initialement indiquées pour 6 à 8 personnes réajustées.'});
recipe(12,{
title:'Tarte normande aux pommes et aux amandes',photo:'tarte-normande',prep:'25 min',cook:'35 à 45 min',rest:'20 min',equipment:'Moule à tarte de 20 cm\nSaladier\nFouet',
ingredients:`|200|g|pâte sablée ou brisée pur beurre|environ un petit fond de tarte
|3||pommes|environ 450 g
|2||œufs
|15|cl|crème liquide entière
|45|g|sucre
|65|g|poudre d’amandes
|0.5|c. à café|extrait de vanille
|1|c. à soupe|calvados|facultatif
|1||pincée de sel
|5|g|beurre|pour le moule`,
steps:[['Préparer le fond','Préchauffer le four à 180 °C en chaleur traditionnelle. Beurrer le moule, le garnir de pâte et piquer légèrement le fond. Réserver au frais.'],['Préparer les pommes','Éplucher les pommes, retirer le cœur et les couper en lamelles assez épaisses pour conserver leur fondant.'],['Préparer la crème','Fouetter les œufs avec le sucre, sans chercher à faire mousser. Incorporer la poudre d’amandes, la crème, la vanille, le sel et éventuellement le calvados.'],['Garnir','Disposer les pommes en rosace dans le moule. Répartir l’appareil entre les lamelles en laissant une petite marge sous le bord.'],['Cuire','Cuire 35 à 45 minutes sur une grille dans la partie basse du four. La pâte doit être cuite et la crème prise au centre. Si le dessus colore trop, le protéger légèrement en fin de cuisson.',40],['Laisser tiédir','Attendre environ 20 minutes avant de démouler ou de couper. Servir tiède ou à température ambiante.',20]],
notes:'Pour une version moins sucrée, une partie du sucre peut être remplacée par un édulcorant compatible avec la cuisson, en suivant son emballage. Cette petite tarte donne 4 belles parts.',changes:'Proportions arrondies pour un moule de 20 cm, plutôt que de conserver le grand moule de 26 à 28 cm de la note pour 6 à 8 personnes.'});
recipe(13,{
title:'Riz au lait crémeux à la vanille',photo:'riz-au-lait',prep:'10 min',cook:'45 à 60 min',rest:'20 min',equipment:'Casserole à fond épais\nSpatule\nQuatre bols',
ingredients:`|95|g|riz rond à dessert
|80|cl|lait entier
|10|cl|crème liquide entière
|20|g|sucre
|26.5|g équivalent-sucre|édulcorant en poudre|quantité de produit à calculer selon l’emballage ; facultatif
|1||gousse de vanille
|1||petite pincée de sel`,
steps:[['Infuser la vanille','Fendre la vanille et gratter les graines. Mettre graines et gousse dans la casserole avec le lait et la crème. Chauffer doucement 5 minutes sans faire déborder.',5],['Ajouter le riz','Verser le riz sans le rincer, afin de garder son amidon. Ajouter le sucre et le sel, puis mélanger.'],['Cuire doucement','Maintenir un très léger frémissement à découvert pendant 45 à 60 minutes. Remuer souvent, surtout en fin de cuisson. Le riz doit être très tendre et le mélange encore souple : il épaissira au repos.',50],['Sucrer et laisser reposer','Retirer la gousse de vanille. Hors du feu, ajouter l’édulcorant en suivant l’équivalence indiquée dans la liste et les indications du fabricant. Laisser reposer 20 minutes et ajuster la texture avec un petit trait de lait si nécessaire.',20],['Servir ou refroidir','Répartir dans quatre bols. Servir tiède, ou refroidir rapidement puis réfrigérer pour une dégustation froide.']],
notes:'Les 26,5 g indiqués pour l’édulcorant sont une équivalence en sucre, pas la masse de poudre à verser. Sans édulcorant, ajouter environ 25 à 30 g de sucre à la place, selon le goût. Conserver au réfrigérateur après refroidissement rapide.',changes:'Toutes les quantités de la recette pour 8 personnes ont été divisées par deux, y compris l’équivalence de l’édulcorant ; la vanille est arrondie à une gousse.'});
recipe(14,{
title:'Wok de crevettes et légumes croquants',photo:'wok',prep:'30 min',cook:'20 min',equipment:'Grand wok ou sauteuse\nBol\nCasserole pour le riz',
ingredients:`Wok|600|g|crevettes crues décortiquées
Wok|400|g|pak-choï
Wok|300|g|brocoli
Wok|2||carottes
Wok|1||poivron rouge
Wok|250|g|champignons de Paris
Wok|1||oignon
Wok|150|g|mini-épis de maïs|égouttés
Wok|150|g|pousses de haricot mungo
Wok|3||gousses d’ail
Wok|20|g|gingembre frais
Wok|2|c. à soupe|huile neutre
Sauce|4|c. à soupe|sauce soja réduite en sel
Sauce|10|cl|eau
Sauce|1||citron vert
Sauce|1|c. à café|miel|facultatif
Sauce|1|c. à café|fécule de maïs|facultatif, pour lier
Sauce|1|c. à café|huile de sésame|facultatif
Accompagnement|250|g|riz complet ou basmati|poids cru, facultatif`,
steps:[['Préparer les légumes','Laver le pak-choï et séparer tiges blanches et feuilles. Couper les tiges en petits morceaux. Tailler le brocoli en petits bouquets, les carottes finement, le poivron en lanières et les champignons en lamelles. Émincer l’oignon, hacher l’ail et râper le gingembre. Rincer les pousses.'],['Préparer la sauce','Mélanger la sauce soja, l’eau, le jus du citron, le miel et la fécule si utilisés. Réserver. Cuire le riz à part si souhaité.'],['Saisir les crevettes','Sécher les crevettes. Chauffer une partie de l’huile dans le wok. Les saisir en deux fois, environ 2 minutes par face selon leur taille, jusqu’à cuisson à cœur. Les réserver. Avec des crevettes déjà cuites, ne les ajouter qu’à la fin.',4],['Cuire les légumes fermes','Ajouter le reste d’huile, l’oignon, les carottes et le brocoli. Faire sauter 4 minutes ; verser un petit fond d’eau si le brocoli reste trop ferme. Ajouter poivron, champignons et tiges de pak-choï, puis cuire 3 minutes.',7],['Ajouter les légumes délicats','Ajouter mini-maïs, ail et gingembre ; remuer 2 minutes. Incorporer ensuite les feuilles du pak-choï et les pousses de mungo, et poursuivre 1 à 2 minutes.',3],['Terminer','Remettre les crevettes. Remélanger la sauce avant de la verser. Faire sauter 1 à 2 minutes pour enrober le tout, puis ajouter éventuellement l’huile de sésame. Goûter avant de saler ; servir sans attendre.',2]],
changes:'Numérotation réparée, ingrédients de sauce non comptés deux fois et proportions fixées pour 4 portions généreuses. Les pousses et le pak-choï gardent une cuisson courte.'});
recipe(15,{
title:'Pains au chocolat aux amandes',photo:'pains-chocolat',prep:'30 min',cook:'18 à 23 min',rest:'10 min',equipment:'Batteur ou spatule\nPinceau\nPlaque de cuisson',
ingredients:`Viennoiseries|4||gros pains au chocolat|pur beurre, idéalement de la veille
Viennoiseries|60|g|amandes effilées
Viennoiseries|50|g|chocolat noir ou au lait
Viennoiseries|10|g|sucre glace|pour la finition
Crème d’amande|90|g|poudre d’amandes
Crème d’amande|90|g|beurre doux mou
Crème d’amande|75|g|sucre
Crème d’amande|75|g|œufs battus|battre des œufs puis peser la quantité
Crème d’amande|10|g|fécule de maïs
Crème d’amande|0.5|c. à café|extrait de vanille
Crème d’amande|1||pincée de sel
Crème d’amande|1|c. à café|rhum|facultatif
Sirop|6|cl|eau
Sirop|40|g|sucre
Sirop|0.5|c. à café|extrait de vanille
Sirop|1|c. à café|rhum|facultatif`,
steps:[['Préparer la crème d’amande','Travailler le beurre mou avec le sucre. Incorporer progressivement les œufs battus pesés, puis la poudre d’amandes, la fécule, la vanille, le sel et éventuellement le rhum. Si la crème est trop souple, la placer quelques minutes au frais.'],['Faire le sirop','Porter l’eau et le sucre à frémissement pendant une minute. Retirer du feu, ajouter la vanille et éventuellement le rhum, puis laisser tiédir.',1],['Ouvrir et imbiber','Préchauffer le four à 170 °C en chaleur tournante. Ouvrir les pains au chocolat horizontalement. Badigeonner légèrement l’intérieur de sirop : la mie doit être humectée, pas détrempée.'],['Garnir','Répartir environ les deux tiers de la crème à l’intérieur des pains avec le chocolat en morceaux. Refermer. Étaler le reste de crème sur le dessus et couvrir d’amandes effilées.'],['Cuire','Disposer sur une plaque et enfourner 18 à 23 minutes. Les amandes doivent être dorées et la crème cuite, y compris à l’intérieur. Protéger légèrement le dessus s’il colore trop vite.',20],['Terminer','Laisser tiédir 10 minutes, saupoudrer de sucre glace et servir. Réfrigérer les restes refroidis ; les réchauffer brièvement au four pour retrouver du croustillant.',10]],
notes:'Cette recette donne 4 gros pains très généreusement garnis, soit un par personne. Les œufs sont pesés pour éviter un arrondi qui détremperait la crème.',changes:'Recette pour 10 pains ramenée à 4 ; sucre et œufs arrondis à 75 g, quantités et répartition de la crème harmonisées.'});
recipe(16,{
title:'Couscous royal',photo:'couscous',prep:'35 min',cook:'1 h 15 environ',equipment:'Grande marmite\nPoêle\nGrand saladier avec couvercle',
ingredients:`Viandes|4||pilons de poulet
Viandes|4||merguez
Viandes|400|g|épaule ou collier d’agneau|en morceaux
Viandes|4||boulettes de bœuf|environ 200 g au total
Légumes|3||carottes
Légumes|2||courgettes
Légumes|1||aubergine
Légumes|2||navets
Légumes|1||oignon
Légumes|250|g|pois chiches cuits|poids égoutté
Bouillon|40|g|concentré de tomates
Bouillon|1|c. à soupe|ras el-hanout
Bouillon|0.5|c. à café|cumin
Bouillon|1|c. à café|paprika
Bouillon|2|c. à soupe|huile d’olive
Bouillon|1.5|l|eau|environ, à ajuster
Bouillon|||Sel et poivre
Semoule|350|g|semoule de couscous moyenne
Semoule|35|cl|eau chaude|adapter au mode d’emploi de la semoule
Semoule|20|g|beurre
Service|||Harissa|facultative, à délayer dans un peu de bouillon`,
steps:[['Dorer l’agneau','Émincer l’oignon. Chauffer l’huile dans la marmite et colorer l’agneau. Ajouter l’oignon et faire revenir quelques minutes. Incorporer le concentré et les épices, puis remuer une minute.'],['Commencer le bouillon','Ajouter les carottes et les navets en gros morceaux, puis l’eau. Saler modérément, porter à frémissement et cuire doucement 30 minutes.',30],['Ajouter le poulet et les autres légumes','Ajouter les pilons, l’aubergine et les courgettes en gros morceaux. Poursuivre 30 à 40 minutes à petits frémissements. Ajouter les pois chiches pendant les 10 dernières minutes. Vérifier la tendreté de l’agneau et la cuisson à cœur du poulet.',35],['Cuire merguez et boulettes','Pendant ce temps, faire cuire les merguez à part. Dorer et cuire les boulettes de bœuf dans une autre poêle, jusqu’à cuisson complète au centre. Les ajouter en fin de cuisson au bouillon, ou les garder au chaud.'],['Préparer la semoule','Mettre la semoule dans le saladier avec un peu de sel. Verser la quantité d’eau bouillante indiquée sur son emballage. Couvrir, laisser gonfler puis ajouter le beurre et égrainer délicatement à la fourchette.',5],['Dresser','Répartir la semoule, les viandes et les légumes. Servir le bouillon à part pour ajuster chaque assiette. Proposer la harissa séparément.']],
changes:'Cuisson des boulettes et de l’aubergine ajoutée, car elles figuraient dans les courses mais pas dans la préparation. Pois chiches exprimés en poids égoutté et hydratation de la semoule précisée.'});
recipe(17,{
title:'Velouté de chou-fleur à la normande',photo:'veloute',prep:'15 min',cook:'25 à 30 min',equipment:'Grande casserole\nMixeur plongeant',
ingredients:`|600|g|bouquets de chou-fleur
|200|g|pommes de terre
|1||petite carotte
|1||petit blanc de poireau|facultatif
|1|l|bouillon de légumes|peu salé
|10|cl|crème fraîche normande
|1||petite pincée de muscade
|1|c. à soupe|ciboulette ciselée|facultative
|||Sel et poivre blanc`,
steps:[['Préparer les légumes','Laver le chou-fleur. Éplucher pommes de terre et carotte, puis couper tous les légumes en petits morceaux. Nettoyer et émincer le poireau si utilisé.'],['Cuire doucement','Mettre les légumes dans la casserole. Verser environ les trois quarts du bouillon, juste assez pour presque les couvrir. Porter à ébullition, couvrir et laisser frémir 20 à 25 minutes, jusqu’à ce que les légumes soient très tendres.',25],['Mixer','Mixer longuement pour obtenir une texture fine. Ajouter progressivement le bouillon réservé jusqu’à la consistance souhaitée. Pour un résultat particulièrement lisse, passer au chinois fin.'],['Ajouter la crème','Remettre à feu très doux et incorporer la crème. Ajouter la muscade, puis ajuster sel et poivre. Réchauffer sans laisser bouillir fortement.'],['Servir','Verser dans quatre bols et parsemer éventuellement de ciboulette. Servir chaud, à une température agréable.']],
changes:'Quantités précisées pour 4 grands bols ; toute la crème prévue dans les courses est prise en compte et le bouillon est ajouté progressivement pour maîtriser la texture.'});
recipe(18,{
title:'Gratin dauphinois fondant',photo:'gratin',prep:'25 min',cook:'1 h 30 à 1 h 45',rest:'10 min',equipment:'Plat à gratin d’environ 24 × 18 cm\nCasserole\nMandoline ou couteau bien aiguisé',
ingredients:`|1|kg|pommes de terre|Agria, Monalisa ou autre variété adaptée au gratin
|50|cl|crème liquide entière
|25|cl|lait entier
|2||gousses d’ail
|20|g|beurre|pour le plat
|1||pincée de muscade
|||Sel et poivre
Parfum facultatif|1||branche de thym|ou une feuille de laurier
Variante facultative|30|g|parmesan râpé|la version traditionnelle se prépare sans fromage`,
steps:[['Préparer le plat','Préchauffer le four à 160 °C en chaleur traditionnelle. Frotter le plat avec une gousse d’ail coupée, puis le beurrer. Éplucher les pommes de terre et les couper en rondelles fines d’environ 2 mm. Ne pas les rincer : leur amidon lie le gratin.'],['Parfumer la crème','Chauffer le lait et la crème avec le reste de l’ail, la muscade, sel et poivre. Ajouter éventuellement thym ou laurier. Laisser infuser à feu doux 5 minutes, puis retirer la branche ou la feuille.',5],['Monter','Ranger les pommes de terre dans le plat, sans trop les tasser. Verser le mélange chaud : il doit arriver presque à hauteur, sans déborder. Répartir éventuellement le parmesan uniquement pour la variante au fromage.'],['Cuire lentement','Enfourner 1 h 20 à 1 h 35 environ, selon l’épaisseur du gratin et le four. Protéger le dessus s’il colore trop vite. Une lame doit traverser les pommes de terre sans résistance. Si nécessaire, prolonger ; gratiner brièvement en fin de cuisson seulement si le dessus reste pâle.',85],['Laisser reposer','Attendre 10 minutes avant de servir pour que la crème se stabilise. Le gratin reste généreux : il peut accompagner une viande ou constituer un plat avec une salade.',10]],
notes:'Le gratin dauphinois traditionnel ne contient pas de fromage. La possibilité d’ajouter du parmesan est conservée comme variante de la note familiale.',changes:'Coquille d’assaisonnement supprimée ; ail, beurre, parmesan facultatif et cuisson clarifiés pour un plat de 4 portions généreuses.'});
if(revised.length!==19||new Set(revised.map(r=>r.id)).size!==19)throw new Error('Catalogue incomplet.');
await fs.writeFile('public/seeds.json',JSON.stringify(revised,null,2));
await fs.writeFile('docs/recipe-review.json',JSON.stringify({revision:2,servings:4,count:revised.length,changes:revised.map(r=>({id:r.id,title:r.title,revision:r.notes.split('Révision : ').at(-1)}))},null,2));
console.log(`19 recettes révisées pour 4 personnes, ${revised.reduce((n,r)=>n+r.steps.length,0)} étapes.`);
