# Popote

Les bonnes recettes se partagent.

Application web installable, sans compte, avec 50 recettes familiales et 50 illustrations photographiques générées. Les portions de référence sont indiquées et ajustables dans chaque fiche. Catégories Apéro, Entrée, Plat principal, Dessert et catégories personnelles. Courses à cocher, photos par étape, quantités ajustables, favoris, minuteurs et partage ZIP/XML.

## Neuf nouvelles recettes — version 0.7.0

Salade César, tortillas de blé, tartines burrata-pêche et poulet avec variante halloumi, rouleaux de printemps, tarte aux fromages sans pâte, thiéboudiène rouge au poisson, bowl saumon-avocat, salade thaïe et salade pastèque-feta-menthe. Les ajouts conservent les variantes personnelles et la liste de courses ; les adaptations et étapes complétées sont signalées dans les fiches.

## Courses par rayons — version 0.6.0

Les courses sont triées par rayons, à l’écran comme dans la liste copiée ou téléchargée. L’eau ordinaire est retirée des achats. Les quantités en pièces sont arrondies à l’unité supérieure après regroupement ; les poids et volumes gardent leurs unités. La préparation conserve les quantités d’eau nécessaires.

## Courses communes

Utiliser Préparer mes courses ou le panier en haut de page. Choisir plusieurs recettes, ajuster les portions de chacune puis ouvrir la liste : les ingrédients de même nom sont regroupés et les unités compatibles converties. Les variantes et mesures en pièces restent distinctes des poids. Cocher les achats, copier ou télécharger la liste. La sélection est conservée sur cet appareil et incluse dans les sauvegardes complètes.

## Ouvrir et installer

Utiliser l’adresse affichée dans Settings → Pages, puis Ajouter à l’écran d’accueil sur le téléphone.

## Mettre à jour

Le projet complet se trouve dans [Popote-sources-v0.9.0.zip](./Popote-sources-v0.9.0.zip). Décompresser ce fichier, modifier les sources, puis exécuter npm test et npm run build. Remplacer les fichiers du site par le contenu du dossier dist, notamment app.js et sw.js. Aucun paquet à télécharger.

Le site est publié depuis main, dossier racine. Il ne nécessite ni serveur applicatif ni inscription des utilisateurs. Les données personnelles restent dans leur navigateur. Faire des sauvegardes ZIP régulières.

Le premier chargement prépare les prochaines visites hors connexion. Les minuteurs ne garantissent pas de sonnerie lorsque le navigateur est fermé. La note d’origine reste disponible ; les compléments et adaptations sont expliqués dans les recettes. Une mise à jour conserve les variantes personnelles à côté des fiches familiales révisées.
