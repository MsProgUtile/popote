import fs from 'node:fs/promises';
import path from 'node:path';
import { makeZip,readZip } from '../src/zip.js';
const destination=path.resolve('private/publication');
if(destination!==path.join(process.cwd(),'private','publication'))throw new Error('Dossier de publication invalide');
await fs.rm(destination,{recursive:true,force:true});await fs.mkdir(destination,{recursive:true});
const {version}=JSON.parse(await fs.readFile('package.json','utf8'));
await fs.cp('dist',destination,{recursive:true});
const source=new Map();
async function add(dir,prefix=''){
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
    if(['.git','private','dist','node_modules','.npm-cache','test-results','playwright-report'].includes(entry.name))continue;
    const full=path.join(dir,entry.name),rel=prefix+entry.name;
    if(entry.isDirectory())await add(full,rel+'/');else source.set(rel,new Uint8Array(await fs.readFile(full)));
  }
}
await add('.');const zip=await makeZip(source);await readZip(zip);
await fs.writeFile(path.join(destination,`Popote-sources-v${version}.zip`),new Uint8Array(await zip.arrayBuffer()));
await fs.writeFile(path.join(destination,'README.md'),[
  '# Popote',
  'Les bonnes recettes se partagent.',
  'Application web installable, sans compte, avec 79 recettes familiales et 79 illustrations photographiques générées. Les portions de référence sont indiquées et ajustables dans chaque fiche. Catégories Apéro, Entrée, Plat principal, Dessert et catégories personnelles. Courses à cocher, photos par étape, quantités ajustables, favoris, minuteurs et partage ZIP/XML.',
  '## Salade familiale corrigée — version 0.14.1',
  'Entrée aux tagliatelles, crevettes, deux avocats bien mûrs et pamplemousse. Sauce cocktail mayonnaise, ketchup, sauce anglaise Worcestershire, Tabasco et paprika. Cognac facultatif indiqué dans les notes. Illustration actualisée et correction appliquée aux fiches déjà installées, en préservant les variantes personnelles.',
  '## Réinitialiser les courses et le frigo — version 0.14.0',
  'Chaque page possède son bouton de réinitialisation avec confirmation. La liste de courses efface ses recettes sélectionnées et ses achats cochés. Mon frigo décoche tous ses ingrédients en conservant la préférence sur les condiments. Les deux opérations sont indépendantes, les recherches sont vidées et les choix sont à nouveau affichés.',
  '## Deux salades et courses harmonisées — version 0.13.0',
  'Salade riz–thon–tomates–œufs aux herbes fraîches et salade tagliatelles–crevettes–pamplemousse, sauce cocktail à la Worcestershire. Les 29 dernières fiches possèdent chacune leur illustration. Les formes usuelles au singulier et au pluriel sont regroupées dans les courses et Mon frigo ; les produits différents restent distincts et les achats cochés sont conservés si le total reste couvert.',
  '## 27 nouvelles recettes — version 0.12.0',
  'Plats familiaux, cakes salés et sucrés, entrées, plats végétariens et desserts. Quantités et étapes détaillées dans les fiches ; la tarte au chocolat du PDF est attribuée à Philippe Conticini. Les anciennes fiches, variantes et courses sont conservées. Les nouveaux ingrédients sont rangés par rayon et intégrés à Mon frigo.',
  '## Mises à jour automatiques — version 0.11.0',
  'Les nouvelles versions s’appliquent automatiquement, sans clic. Les modifications de recettes, saisies, imports, dialogues, minuteurs et mode cuisine reportent le rechargement. Les écritures locales sont terminées avant de changer de version. Depuis une ancienne version, une dernière validation manuelle peut être nécessaire ; les suivantes seront automatiques.',
  '## Mon frigo — version 0.10.1',
  'Cochez les ingrédients présents chez vous depuis la liste des recettes, rangée par rayons et sans doublons usuels. Les recettes sont classées par pourcentage d’ingrédients présents puis par nombre de manquants. Condiments courants ignorés par défaut, option pour les inclure. Ajout des seuls ingrédients manquants aux courses, avec conservation des achats existants. Cases enregistrées localement et incluses dans les sauvegardes complètes. Les quantités et précisions restent à vérifier dans la fiche.',
  '## Neuf nouvelles recettes — version 0.7.0',
  'Salade César, tortillas de blé, tartines burrata-pêche et poulet avec variante halloumi, rouleaux de printemps, tarte aux fromages sans pâte, thiéboudiène rouge au poisson, bowl saumon-avocat, salade thaïe et salade pastèque-feta-menthe. Les ajouts conservent les variantes personnelles et la liste de courses ; les adaptations et étapes complétées sont signalées dans les fiches.',
  '## Courses par rayons — version 0.6.0',
  'Les courses sont triées par rayons, à l’écran comme dans la liste copiée ou téléchargée. L’eau ordinaire est retirée des achats. Les quantités en pièces sont arrondies à l’unité supérieure après regroupement ; les poids et volumes gardent leurs unités. La préparation conserve les quantités d’eau nécessaires.',
  '## Courses communes',
  'Utiliser Préparer mes courses ou le panier en haut de page. Choisir plusieurs recettes, ajuster les portions de chacune puis ouvrir la liste : les ingrédients de même nom sont regroupés et les unités compatibles converties. Les variantes et mesures en pièces restent distinctes des poids. Cocher les achats, copier ou télécharger la liste. La sélection est conservée sur cet appareil et incluse dans les sauvegardes complètes.',
  '## Ouvrir et installer',
  'Utiliser l’adresse affichée dans Settings → Pages, puis Ajouter à l’écran d’accueil sur le téléphone.',
  '## Mettre à jour',
  'Le projet complet se trouve dans [source/](./source/), avec les images, les tests et les outils de compilation. Depuis ce dossier, exécuter npm test puis npm run build. Remplacer les fichiers du site par le contenu de dist, notamment app.js, sw.js, seeds.json et les nouvelles images. Aucun paquet à télécharger. Une archive complète peut être créée localement avec node scripts/prepare-publication.mjs.',
  'Le site est publié depuis main, dossier racine. Il ne nécessite ni serveur applicatif ni inscription des utilisateurs. Les données personnelles restent dans leur navigateur. Faire des sauvegardes ZIP régulières.',
  'Le premier chargement prépare les prochaines visites hors connexion. Les minuteurs ne garantissent pas de sonnerie lorsque le navigateur est fermé. La note d’origine reste disponible ; les compléments et adaptations sont expliqués dans les recettes. Une mise à jour conserve les variantes personnelles à côté des fiches familiales révisées.'
].join('\n\n')+'\n');
console.log(JSON.stringify({directory:destination,files:await fs.readdir(destination)}));
