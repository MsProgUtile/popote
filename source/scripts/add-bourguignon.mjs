import fs from 'node:fs/promises';
import { validateRecipe } from '../src/core.js';
const recipes=JSON.parse(await fs.readFile('public/seeds.json','utf8'));
for(const r of recipes){if(r.introducedIn===3){r.photo=`dish-${r.id.replace(/^famille-/,'')}.jpg`;r.photoCredit='Illustration photographique générée pour Popote';}}
const id='famille-boeuf-bourguignon';
const ingredients=[
  ['Viande et sauce',1200,'g','bœuf à mijoter','paleron, macreuse ou joue, en gros cubes'],
  ['Viande et sauce',200,'g','lardons','fumés ou nature'],
  ['Viande et sauce',400,'g','carottes','épluchées'],
  ['Viande et sauce',1,'','oignon'],
  ['Viande et sauce',2,'','gousses d’ail'],
  ['Viande et sauce',75,'cl','vin rouge','Bourgogne ou vin rouge de cuisine de bonne qualité'],
  ['Viande et sauce',25,'cl','fond de bœuf','préparé, peu salé ; un peu plus si nécessaire'],
  ['Viande et sauce',30,'g','farine'],
  ['Viande et sauce',2,'c. à soupe','huile neutre'],
  ['Viande et sauce',1,'','bouquet garni','thym, laurier et persil'],
  ['Garniture',400,'g','champignons de Paris'],
  ['Garniture',200,'g','oignons grelots','épluchés'],
  ['Garniture',30,'g','beurre'],
  ['Garniture',1,'c. à café','sucre'],
  ['Accompagnement',1000,'g','pommes de terre','à cuire à l’eau ou à la vapeur'],
  ['Assaisonnement','','','sel','goûter avant de saler, les lardons et le fond le sont déjà'],
  ['Assaisonnement','','','poivre']
];
const steps=[
  ['Préparer les ingrédients','Couper la viande en cubes de 4 à 5 cm et bien l’éponger avec du papier absorbant. Couper les carottes en rondelles épaisses, émincer l’oignon et écraser l’ail. Nettoyer les champignons et les couper en deux ou en quatre selon leur taille.'],
  ['Dorer les lardons et la viande','Chauffer la cocotte et faire dorer les lardons 4 à 5 minutes, puis les réserver. Ajouter l’huile. Faire colorer la viande en plusieurs fournées, sur toutes les faces : ne pas remplir la cocotte d’un coup, sinon la viande rend de l’eau. Réserver au fur et à mesure.',15],
  ['Faire la base de sauce','Dans la même cocotte, faire revenir l’oignon et les carottes 5 minutes. Ajouter l’ail, remettre la viande et saupoudrer de farine. Mélanger et cuire 2 minutes à feu moyen sans brûler la farine.',7],
  ['Mouiller et laisser mijoter','Verser le vin rouge en grattant doucement le fond pour décoller les sucs. Ajouter le fond de bœuf et le bouquet garni. Le liquide doit arriver presque à hauteur de la viande ; compléter avec un peu d’eau si nécessaire. Porter au frémissement, couvrir et cuire à feu très doux environ 2 h 30 à 3 h, jusqu’à ce que la viande se défasse facilement à la fourchette. Remuer de temps en temps et vérifier qu’il reste du liquide. Prolonger la cuisson si la viande résiste.',150],
  ['Glacer les petits oignons','Pendant la cuisson, mettre les oignons grelots dans une petite casserole avec 15 g de beurre, le sucre et de l’eau à mi-hauteur. Couvrir et cuire doucement 15 à 20 minutes. Retirer le couvercle et laisser évaporer l’eau en remuant pour les faire légèrement blondir.',20],
  ['Poêler les champignons','Chauffer les 15 g de beurre restants dans une poêle. Faire sauter les champignons à feu assez vif 8 à 10 minutes, jusqu’à évaporation de leur eau et légère coloration. Poivrer.',10],
  ['Réunir la garniture','Quand la viande est presque fondante, ajouter lardons, champignons et petits oignons dans la cocotte. Poursuivre doucement 15 à 20 minutes. Si la sauce est trop liquide, retirer le couvercle pour la faire réduire en surveillant ; si elle est trop épaisse, ajouter un peu d’eau ou de fond.',20],
  ['Préparer l’accompagnement','Pendant la fin de cuisson, éplucher les pommes de terre, les couper en morceaux réguliers et les cuire à l’eau frémissante ou à la vapeur 20 à 25 minutes, jusqu’à ce qu’elles soient tendres. Égoutter.',25],
  ['Goûter et servir','Retirer le bouquet garni. Goûter, ajuster le sel et le poivre, puis servir bien chaud avec les pommes de terre et une belle louche de sauce.']
];
const recipe=validateRecipe({id,title:'Bœuf bourguignon traditionnel',category:'Plat principal',servings:4,prep:'35 min',cook:'3 h à 3 h 30',rest:'',difficulty:'Facile',equipment:'Grande cocotte à fond épais\nPoêle\nPetite casserole\nCasserole pour les pommes de terre',notes:'Quatre portions généreuses, avec 300 g de viande crue par personne et l’accompagnement inclus. La cuisson se juge à la tendreté de la viande : prolonger à feu doux si nécessaire. Encore meilleur préparé la veille ; refroidir rapidement, conserver au réfrigérateur et réchauffer doucement le lendemain. Pour une marinade facultative, garder la viande dans le vin avec l’oignon, les carottes et le bouquet garni 8 à 12 h au réfrigérateur. Égoutter et bien sécher la viande avant de la saisir ; filtrer et réserver le vin pour la cuisson, et faire revenir les légumes égouttés.',source:'Recette familiale traditionnelle — fiche Popote pour 4 portions généreuses',photo:'dish-boeuf-bourguignon.jpg',photoCredit:'Illustration photographique générée pour Popote',ingredients:ingredients.map(([group,quantity,unit,name,detail=''],n)=>({id:`${id}-i${n}`,group,quantity:String(quantity),unit,name,detail})),steps:steps.map(([title,text,minutes=''],n)=>({id:`${id}-s${n}`,group:'',title,text,minutes:String(minutes),photos:[]})),updatedAt:'2026-12-21T21:15:00.000Z',originalText:'',importWarning:'',catalogRevision:4,introducedIn:4});
await fs.writeFile('public/seeds.json',JSON.stringify([...recipes.filter(r=>r.id!==id),recipe],null,2)+'\n');
console.log('28 recettes, toutes illustrées.');
