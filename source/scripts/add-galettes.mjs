import fs from 'node:fs/promises';
import {validateRecipe} from '../src/core.js';
import {increaseGaletteCreams} from './galette-cream-quantities.mjs';

const path=new URL('../public/seeds.json',import.meta.url);
const recipes=JSON.parse(await fs.readFile(path,'utf8'));
const additions=[];
const pastry='Montage et dorure',custard='Crème pâtissière',almond='Crème d’amande';
const pastryIngredients=[
 [460,'g','pâte feuilletée','pur beurre, 2 disques de 26 à 28 cm',pastry],
 [1,'','œuf','battu, pour la dorure',pastry]
];
function frangipaneIngredients(fruit=false){
 return [
  [fruit?100:125,'ml','lait entier','',custard],
  [1,'','jaune d’œuf','',custard],
  [20,'g','sucre','',custard],
  [10,'g','fécule','de maïs',custard],
  [1,'c. à café','extrait de vanille','',custard],
  [fruit?80:100,'g','beurre doux','mou, non fondu',almond],
  [fruit?80:100,'g','poudre d’amandes','',almond],
  [fruit?55:80,'g','sucre','',almond],
  [fruit?1:2,'','œuf','',almond]
 ];
}
const makeCustard=[
 'Préparer la crème pâtissière',
 'Chauffer le lait avec la vanille. Fouetter le jaune d’œuf avec le sucre du groupe Crème pâtissière, puis la fécule. Verser progressivement le lait chaud, remettre le tout dans la casserole et fouetter sur feu moyen jusqu’à épaississement. Maintenir une petite ébullition pendant une minute en remuant. Transvaser dans un récipient peu profond, filmer au contact et laisser tiédir avant de réfrigérer jusqu’à refroidissement complet.',
 10,custard
];
const makeFrangipane=[
 'Réaliser la frangipane',
 'Travailler le beurre mou avec le sucre du groupe Crème d’amande à la spatule, sans incorporer trop d’air. Ajouter la poudre d’amandes puis les œufs de ce groupe. Lisser la crème pâtissière bien froide et l’incorporer à la crème d’amande. Garder au frais jusqu’au montage.',
 7,almond
];
function assemble(filling){
 return ['Monter la galette',
 'Dérouler le premier disque de pâte bien froid sur une plaque couverte de papier cuisson. '+filling+' Laisser une bordure libre de 2 à 3 cm. Glisser une fève adaptée à la cuisson près du bord si souhaité. Humidifier très légèrement la bordure à l’eau, couvrir du second disque et souder délicatement tout le pourtour sans écraser les couches de pâte. Ne pas mettre de dorure sur la tranche.',10,pastry];
}
const chill=[
 'Dorer et laisser reposer',
 'Battre l’œuf de dorure, en badigeonner finement le dessus sans faire couler sur les bords. Réfrigérer 30 minutes. Dorer une seconde fois, dessiner des motifs superficiels au dos d’une lame sans percer la pâte, puis faire une petite cheminée au centre pour laisser s’échapper la vapeur. Préchauffer le four à 190 °C en chaleur traditionnelle (180 °C en chaleur tournante).',30,pastry
];
const bake=[
 'Cuire et servir',
 'Enfourner sur la grille au tiers inférieur du four préchauffé. Compter 35 à 45 minutes : le feuilletage doit être bien levé, le dessous cuit et le dessus uniformément doré. Si la surface colore trop vite, la couvrir légèrement de papier cuisson en fin de cuisson. Laisser tiédir au moins 20 minutes sur une grille avant de découper.',40,pastry
];
const commonNotes='Une galette de 26 à 28 cm pour 8 parts généreuses. Utiliser deux disques de pâte feuilletée pur beurre bien froids. La fève est facultative (non alimentaire) : prévenir les convives, surtout les enfants. Pour changer le nombre de parts, adapter le diamètre ou préparer plusieurs galettes ; conserver un feuilletage fin et une garniture régulière. ';
function add(slug,title,ingredients,steps,notes,prep,rest,equipment){
 const id='famille-galette-rois-'+slug;
 additions.push(validateRecipe({id,title,category:'Dessert',servings:8,prep,cook:'35 à 45 min au four',rest,difficulty:'Facile',equipment,notes:commonNotes+notes,source:'Création originale Popote — recette familiale',photo:'dish-galette-rois-'+slug+'.jpg',photoCredit:'Illustration photographique générée pour Popote',ingredients:ingredients.map(([quantity,unit,name,detail='',group=''],n)=>({id:id+'-i'+n,quantity:String(quantity),unit,name,detail,group})),steps:steps.map(([title,text,minutes='',group=''],n)=>({id:id+'-s'+n,title,text,minutes:String(minutes),group,photos:[]})),originalText:'',importWarning:'',introducedIn:21,catalogRevision:21,updatedAt:'2027-01-01T10:00:00.000Z'}));
}
const equipment='Four\nPlaque et papier cuisson\nCasserole\nSaladier, fouet et spatule\nPinceau de cuisine\nCouteau';
add('frangipane','Galette des rois à la frangipane traditionnelle',
 [...pastryIngredients,...frangipaneIngredients()],
 [makeCustard,makeFrangipane,assemble('Répartir la frangipane froide en une couche régulière.'),chill,bake],
 'La véritable frangipane est un mélange de crème d’amande et de crème pâtissière, plus fondant qu’une crème d’amande seule. Laisser la crème pâtissière refroidir complètement avant de faire le mélange. Il n’est pas nécessaire d’ajouter de rhum.',
 '35 min','1 h de refroidissement + 30 min au réfrigérateur',equipment);
add('poire-chocolat','Galette des rois frangipane, poire et chocolat',
 [...pastryIngredients,...frangipaneIngredients(true),
 [300,'g','poires','poids épluché et épépiné, fermes et mûres','Garniture'],
 [90,'g','chocolat noir','60 à 70 %, haché','Garniture'],
 [10,'g','beurre doux','pour les poires','Garniture']],
 [makeCustard,makeFrangipane,
 ['Préparer les poires et le chocolat','Peler, épépiner et couper les poires en fines lamelles. Les faire revenir 5 à 7 minutes dans le beurre de la garniture, à feu moyen, jusqu’à ce qu’elles soient légèrement tendres et que l’excès de jus se soit évaporé. Étaler sur une assiette, laisser refroidir puis égoutter si nécessaire. Hacher le chocolat en petits morceaux.',10,'Garniture'],
 assemble('Étaler la frangipane froide, disposer les lamelles de poire bien égouttées en une couche et parsemer de chocolat noir.'),
 chill,bake],
 'La poire doit être froide et bien égouttée pour éviter de détremper le dessous. Le chocolat noir équilibre la douceur du fruit. Éviter les poires trop mûres ou au sirop non égouttées.',
 '45 min','1 h de refroidissement + 30 min au réfrigérateur',equipment+'\nPoêle');
add('pomme','Galette des rois aux pommes',
 [...pastryIngredients,
 [650,'g','pommes','poids épluché et épépiné, idéalement Golden et Boskoop','Garniture'],
 [25,'g','beurre doux','','Garniture'],
 [35,'g','cassonade','à ajuster selon les pommes','Garniture'],
 [1,'c. à soupe','jus de citron','','Garniture'],
 [0.5,'c. à café','cannelle moulue','facultative','Garniture']],
 [
 ['Préparer les pommes','Peler et épépiner les pommes. Couper la moitié en petits dés et l’autre moitié en fines lamelles. Mélanger avec le jus de citron.',8,'Garniture'],
 ['Cuire la garniture','Faire fondre le beurre à feu moyen. Ajouter les dés de pomme, la cassonade et la cannelle. Cuire environ 10 minutes en remuant, jusqu’à obtenir une compote épaisse avec quelques morceaux. Ajouter les lamelles et poursuivre 4 à 6 minutes pour les attendrir sans les réduire en purée. Faire évaporer le jus restant, puis refroidir complètement la garniture dans un plat.',16,'Garniture'],
 assemble('Répartir les pommes refroidies et leur compote épaisse en une couche régulière. Ne pas ajouter de jus liquide.'),
 chill,bake],
 'Variante sans frangipane pour ceux qui préfèrent les fruits : pommes fondantes et légèrement acidulées, avec quelques lamelles encore intactes. La douceur des pommes permet de réduire la cassonade selon le goût. Bien refroidir la compote avant de garnir.',
 '30 min','30 min de refroidissement + 30 min au réfrigérateur',equipment+'\nGrande poêle');
add('banane-chocolat','Galette des rois frangipane, banane et chocolat',
 [...pastryIngredients,...frangipaneIngredients(true),
 [220,'g','banane','poids épluché, environ 2 bananes mûres mais fermes','Garniture'],
 [80,'g','chocolat noir','60 à 70 %, haché','Garniture'],
 [1,'c. à café','jus de citron','','Garniture']],
 [makeCustard,makeFrangipane,
 ['Préparer les bananes et le chocolat','Juste avant d’assembler la galette, éplucher les bananes, les couper en rondelles fines et les mélanger délicatement avec le jus de citron. Hacher le chocolat en petits morceaux. Ne pas précuire les bananes : elles fondront au four.',5,'Garniture'],
 assemble('Répartir la frangipane froide, disposer les rondelles de banane en une seule couche, puis répartir le chocolat noir.'),
 chill,bake],
 'Choisir des bananes mûres mais encore fermes pour garder un peu de texture. La crème d’amande est moins sucrée que celle de la galette traditionnelle : la banane apporte naturellement sa douceur.',
 '40 min','1 h de refroidissement + 30 min au réfrigérateur',equipment);
const existing=new Set(recipes.map(r=>r.id));
const newRecipes=additions.filter(r=>!existing.has(r.id)).map(increaseGaletteCreams);
if(newRecipes.length!==0&&newRecipes.length!==4)throw Error('Ajout partiel inattendu');
if(newRecipes.length)await fs.writeFile(path,JSON.stringify([...recipes,...newRecipes],null,2)+'\n');
console.log(newRecipes.length+' galettes ajoutées');
