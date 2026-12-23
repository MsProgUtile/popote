# Popote

Les bonnes recettes se partagent.

Application web installable, sans compte, avec 77 recettes familiales et 50 illustrations photographiques générées. Les 27 nouvelles couvertures restent à illustrer. Les portions de référence sont indiquées et ajustables dans chaque fiche. Catégories Apéro, Entrée, Plat principal, Dessert et catégories personnelles. Courses à cocher, photos par étape, quantités ajustables, favoris, minuteurs et partage ZIP/XML.

## 27 nouvelles recettes — version 0.12.0

Plats familiaux, cakes salés et sucrés, entrées, plats végétariens et desserts. Quantités et étapes détaillées dans les fiches ; la tarte au chocolat du PDF est attribuée à Philippe Conticini. Les anciennes fiches, variantes et courses sont conservées. Les nouveaux ingrédients sont rangés par rayon et intégrés à Mon frigo.

## Mises à jour automatiques — version 0.11.0

Les nouvelles versions s’appliquent automatiquement, sans clic. Les modifications de recettes, saisies, imports, dialogues, minuteurs et mode cuisine reportent le rechargement. Les écritures locales sont terminées avant de changer de version. Depuis une ancienne version, une dernière validation manuelle peut être nécessaire ; les suivantes seront automatiques.

## Mon frigo — version 0.10.1

Cochez les ingrédients présents chez vous depuis la liste des recettes, rangée par rayons et sans doublons usuels. Les recettes sont classées par pourcentage d’ingrédients présents puis par nombre de manquants. Condiments courants ignorés par défaut, option pour les inclure. Ajout des seuls ingrédients manquants aux courses, avec conservation des achats existants. Cases enregistrées localement et incluses dans les sauvegardes complètes. Les quantités et précisions restent à vérifier dans la fiche.

## Neuf nouvelles recettes — version 0.7.0

Salade César, tortillas de blé, tartines burrata-pêche et poulet avec variante halloumi, rouleaux de printemps, tarte aux fromages sans pâte, thiéboudiène rouge au poisson, bowl saumon-avocat, salade thaïe et salade pastèque-feta-menthe. Les ajouts conservent les variantes personnelles et la liste de courses ; les adaptations et étapes complétées sont signalées dans les fiches.

## Courses par rayons — version 0.6.0

Les courses sont triées par rayons, à l’écran comme dans la liste copiée ou téléchargée. L’eau ordinaire est retirée des achats. Les quantités en pièces sont arrondies à l’unité supérieure après regroupement ; les poids et volumes gardent leurs unités. La préparation conserve les quantités d’eau nécessaires.

## Courses communes

Utiliser Préparer mes courses ou le panier en haut de page. Choisir plusieurs recettes, ajuster les portions de chacune puis ouvrir la liste : les ingrédients de même nom sont regroupés et les unités compatibles converties. Les variantes et mesures en pièces restent distinctes des poids. Cocher les achats, copier ou télécharger la liste. La sélection est conservée sur cet appareil et incluse dans les sauvegardes complètes.

## Ouvrir et installer

Utiliser l’adresse affichée dans Settings → Pages, puis Ajouter à l’écran d’accueil sur le téléphone.

## Mettre à jour

Le projet complet se trouve dans [Popote-sources-v0.12.0.zip](./Popote-sources-v0.12.0.zip). Décompresser ce fichier, modifier les sources, puis exécuter npm test et npm run build. Remplacer les fichiers du site par le contenu du dossier dist, notamment app.js et sw.js. Aucun paquet à télécharger.

Le site est publié depuis main, dossier racine. Il ne nécessite ni serveur applicatif ni inscription des utilisateurs. Les données personnelles restent dans leur navigateur. Faire des sauvegardes ZIP régulières.

Le premier chargement prépare les prochaines visites hors connexion. Les minuteurs ne garantissent pas de sonnerie lorsque le navigateur est fermé. La note d’origine reste disponible ; les compléments et adaptations sont expliqués dans les recettes. Une mise à jour conserve les variantes personnelles à côté des fiches familiales révisées.
