# Popote — suivi

## Version 0.7.0 — neuf ajouts validés

- César sans poulet ni bacon ; tortillas de blé ; tartines burrata-pêche-poulet avec variante halloumi ; rouleaux de printemps ; tarte aux fromages sans pâte ; thiéboudiène rouge ; bowl saumon-avocat ; salade thaïe ; salade pastèque-feta-menthe.
- Neuf illustrations générées ; 37 fiches au total.
- Quantités et étapes reconstituées signalées ; trois idées estivales transformées en adaptations détaillées.
- Portions originales préservées : tarte 8, thiéboudiène 6, tartines 2 ; tortillas et rouleaux exprimés pour 4 personnes avec 8 pièces.
- Migration de catalogue 5 : préservation des fiches personnelles, des photos, des suppressions, des favoris et des courses.
- Rayons étendus aux nouveaux ingrédients ; 37 tests Node réussis.

## Version 0.6.0 — correction des quantités et rayons

- Pièces entières pour les légumes dans les fiches ; courses arrondies à l’unité supérieure après regroupement.
- Eau ordinaire exclue des achats, sans supprimer les quantités d’eau des recettes.
- Rayons automatiques identiques à l’écran, dans la copie et dans le fichier texte.
- Noms inconnus dans « Autres » ; tous les ingrédients du catalogue actuel ont un rayon reconnu.
- Cases et portions conservées : le changement d’ordre ne change pas les identifiants des achats.
- 35 tests Node réussis ; validation syntaxique du bundle et du service worker.

## Version 0.5.0 — illustrations et bourguignon

Correctif 0.5.1 : l’installation du cache hors connexion recharge les ressources depuis le réseau (cache HTTP ignoré) et chaque worker ne lit que son propre cache. Le contrôle réel a montré que l’installation pouvait sinon conserver app.js de la version précédente malgré un déploiement réussi.

- Neuf illustrations générées, extraites sans retouche : huit couvertures manquantes et bourguignon.
- Catalogue de 28 recettes illustrées ; bourguignon pour quatre portions généreuses, accompagnement inclus.
- Migration de catalogue 4 : couvertures absentes complétées, photos personnelles et variantes conservées, aucune recette supprimée réintroduite.
- Numéro de version visible en bas de chaque page et dans les réglages, synchronisé avec package.json à la compilation.

## Version 0.4.0 — courses communes

- Sélection de plusieurs recettes, recherche et portions indépendantes par recette.
- Addition des ingrédients de même nom, normalisation des pluriels usuels et conversion g/kg et ml/cl/l.
- Conservation des variantes, mesures incompatibles et quantités textuelles distinctes, avec détail des sources.
- Cases indépendantes de celles des recettes ; sélection persistante et sauvegarde ZIP complète.
- Copie et téléchargement texte de la liste ; présentation mobile et accès depuis chaque recette.
- Tests des calculs, portions, sauvegarde des sélections et conservation des cases ; compilation sans dépendance.

Objectif : application web installable de recettes, échange ZIP/XML. L’utilisateur a explicitement retiré le besoin d’APK Android.

- [x] Cadrage fonctionnel avec l’utilisateur.
- [x] Vérification : dossier initial vide, Node et Git disponibles.
- [x] Catalogue, fiches, éditeur et stockage local.
- [x] Échange ZIP/XML, sauvegarde et restauration.
- [x] Mode cuisine et minuteurs.
- [x] PWA et configuration de déploiement GitHub Pages.
- [x] Six tests Node et parcours mobile du navigateur intégré, documentation.
- [x] Conversion Keep : 19 recettes, 0 photo jointe, 35 autres notes exclues. Cocotte de la mer absente.
- [x] Dépôt distant créé : https://github.com/MsProgUtile/popote
- [x] Fichiers web et ZIP des sources déposés par l’interface GitHub ; commit distant d66f5ba4c0d74d79602ca815887d215a921e0d55.
- [x] GitHub Pages activé depuis main, dossier racine.
- [x] Site public vérifié : https://msprogutile.github.io/popote/
- [x] Premier déploiement GitHub Pages réussi, exécution 50881789379 ; 19 recettes, catégories et fiche du riz au lait contrôlées dans le navigateur, sans erreur JavaScript.

Le nom Popote est provisoire et centralisé. Le dépôt local contient les sources de développement ; le main distant contient le site compilé. L’envoi Git sortant est bloqué dans cet environnement (proxy 127.0.0.1:9), l’interface GitHub fonctionne. Pour mettre à jour : node scripts/build.mjs, puis node scripts/prepare-publication.mjs ; envoyer les fichiers de private/publication via l’interface GitHub. Ne pas publier l’archive Takeout ni les autres fichiers de private/.

## Révision 0.2.0 demandée par l’utilisateur

- [x] 19 recettes corrigées et complétées, toutes pour 4 portions généreuses ; notes originales conservées.
- [x] 19 illustrations photographiques générées, créditées et intégrées aux ZIP.
- [x] Migration comparée au catalogue initial : favoris et versions personnelles préservés.
- [x] 10 tests Node et migration réelle dans le navigateur ; 19 photos et 19 références à 4 personnes vérifiées.
- [x] Publication de la révision 0.2.0 : commit distant c55305d7c8e790bed792386bfd002601d947e49b ; déploiement 50886000821 réussi.
- [x] Ancien carnet public réellement mis à jour : 19 fiches, 19 photos et 19 références à 4 personnes, sans doublon ni erreur JavaScript.


## Version 0.3.0

- Huit recettes validées ajoutées : 27 au total.
- Cocotte généreuse conforme aux ingrédients retenus, sans oignon, poireau ou vin blanc ajoutés.
- Révision 3 : ajout aux carnets existants, conservation des recettes modifiées, favoris, progression et suppressions antérieures.
- Les 19 illustrations existantes sont conservées ; les nouvelles fiches acceptent des photos personnelles.
- Sources récupérées du dépôt distant au commit 43031642438f435d709cac8329a5f0f1e080512c.

Publication 0.3.0 confirmée : commit ab435756a58dad172379ef8946a142ca4c8b6c5f ; déploiement GitHub Pages 50895955894 réussi. 17 tests et contrôle syntaxique réussis. Vérification visuelle locale refusée par le contrôle d’autorisation du navigateur.

Publication 0.4.0 confirmée sur GitHub Pages (50897175633). Publication 0.5.0 : d5259bcdda40b60be6c31d5d8aa37c464d61297b, déploiement 50899978631 réussi. Correctif 0.5.1 : c1d72fcda4900f26b9402b922372202998c0ddf2, déploiement 50900523034. Courses réelles vérifiées : 2 recettes = 2 kg de pommes de terre ; une portion réduite donne 1,5 kg et décoche le total changé ; la sélection et les cases survivent au rechargement. Nettoyage de la sélection de test à faire après contrôle de la migration 0.5.1.

0.5.1 vérifiée en ligne : déploiement 50900523034 réussi, 28 cartes et 28 photos, aucun visuel manquant, pied de page Popote version 0.5.1 et fiche du bourguignon contrôlés visuellement. La sélection de deux recettes et la case pommes de terre ont survécu à la migration ; sélection de test ensuite remise à vide par l’interface. Aucun avertissement ou erreur JavaScript. Le correctif de rechargement du cache a résolu le maintien des anciens fichiers.

Publication 0.6.0 : commit 89d61c2e40e7a06a23c5852ab4a82554cf198926 ; déploiement GitHub Pages 51122057042. Cas réel reproduit avant migration : blanquette 3 personnes + dahl 4 + tarte 4 donne 2,25 carottes et 1,625 l d’eau dans les courses. Case 225 g tendron de veau cochée pour contrôler la conservation. Sélection de test à remettre à vide après contrôle.

0.6.0 vérifiée en ligne : déploiement 51122057042 réussi. Après mise à jour, les 2,25 carottes de l’ancienne liste deviennent 3 carottes, l’eau a disparu et huit rayons sont affichés pour le cas choisi. La case 225 g tendron de veau est restée cochée. Aucun avertissement ou erreur JavaScript. Les trois recettes de test ont été décochées pour retrouver la sélection initiale vide. Version 0.6.0 affichée.

Publication 0.7.0 : commit d476249fcb690cd014afb33ca97f50260f53bf4d ; déploiement GitHub Pages 51128377146. Les 14 fichiers attendus ont été envoyés : app, catalogue, service worker, documentation, ZIP des sources et neuf illustrations. Compilation 579e6bf8c4a4, 37 tests Node et validations syntaxiques réussis. Contrôle du carnet public existant : 28 fiches en version 0.6.0 avant migration.

0.7.0 vérifiée en ligne : déploiement 51128377146 réussi. Mise à jour depuis le carnet existant 0.6.0 : 37 fiches, 37 images référencées, version 0.7.0 affichée. Les neuf nouveaux titres et les portions 2/6/8 sont présents. Fiche du thiéboudiène et illustration chargée contrôlées visuellement. Après rechargement : toujours 37 fiches, aucun doublon. Aucun avertissement ou erreur JavaScript. Aucun favori, ingrédient ou choix de courses modifié pour ces vérifications.

Version 0.8.0 : six recettes validées (Ésaü au lard 8 personnes ; Dubarry, pâtes au thon, raclettes halal et traditionnelle, bruschettas 4 personnes). Bruschettas interprétées comme quatre grandes tartines au total, une par personne, annonce faite avant travail ; quantités pain400g, jambon400g, huile16cl, ail5 (4à6), basilic30g. Ésaü conserve lentilles300g, crème50cl, lard6tranches, cube poule, cumin et persil ; huile et eau des étapes intégrées aux ingrédients. Six illustrations générées, extraites sans retouche. Photos agrandissables via boutons accessibles dans carnet/fiches/étapes/éditeur, boîte native avec Échap/croix/fond et retour du focus. Migration révision6 conserve les anciennes fiches et les données personnelles. 39 tests passent ; compilation et syntaxe vérifiées. Publication et contrôles navigateur à terminer.

Correction utilisateur pendant préparation : fromage et charcuterie des DEUX raclettes augmentés de 20 %. Référence 4 personnes : fromage1200g, charcuterie720g. Halal jambon poulet300g+saucisson poulet240g+poulet fumé180g ; traditionnelle jambon blanc240g+jambon cru240g+rosette120g+coppa120g. Pommes de terre1600g inchangées. Tests des deux totaux ajoutés et réussis.

0.8.0 publiée et vérifiée : commit8066492f1e8a65a4e3d7dd5174bb52e49d811e5c, déploiement51135469986 réussi (35s), compilationf2355051a93d. Douze fichiers envoyés, dont styles et six photos. Migration réelle depuis0.7.0 :43fiches et43photos, toujours43 après rechargement. Photo bruschetta agrandie contrôlée visuellement, Échap referme et rend le focus à la vignette ; ouverture clavier Entrée sur la couverture raclette halal et fermeture croix fonctionnelles. Liens de titre ouvrent les fiches. Quantités Ésaü8, bruschettas4 et les deux raclettes (+20%) contrôlées dans l’interface. Aucun avertissement ou erreur JavaScript. Aucun achat, favori ou ingrédient modifié pour les vérifications.

Version 0.9.0 : sept ajouts validés,50recettes. Tartiflettes traditionnelle/halal avec400g raclette entre première et seconde couche,750g fromage dessus conservé ; crêpes100g beurre incorporé en dernier avant repos ; quiche note variante halal250g lardons de dinde (absents des courses par défaut) ; tomates farcies traditionnelles/halal ; parmentier4oignons pour4personnes sans échalotes. Sept illustrations extraites sans retouche depuis grille générée. Migration révision7 conserve variantes, photos, suppressions, favoris, progrès et courses.41tests réussis après adaptation d’une assertion ancienne à la révision actuelle. Compilation108ef7227f0b et syntaxe validées. Publication à terminer.

0.10.0 : Mon frigo avec inventaire issu de toutes les recettes, normalisation prudente, tri taux puis manquants/titre, recherche et rayons, condiments réintégrables, sauvegarde locale et ZIP complet. Courses partielles conservées comme exclusions par recette, sans toucher aux autres achats. 50 tests passent. Catalogue inchangé à 50 recettes. Compilation, publication et vérifications visuelles à terminer.

Publication GitHub : commit 7ca7146a76fb75fd1ed96a0f1045ea88aa6986f3, workflow 51296846281. Vérifications navigateur en cours.

0.10.0 publiée avec le connecteur GitHub : commit7ca7146a76fb75fd1ed96a0f1045ea88aa6986f3, workflow51296846281. Vérifiée dans le navigateur : passage0.9.0→0.10.0 conserve le riz au lait sélectionné et les95g de riz cochés. Quiche avec pâte, crème, lait et œufs :80%, lardons seuls manquants ; ajout aux courses produit250g lardons seulement, autres7achats et case riz conservés. Condiments activés : quiche50% avec muscade/poivre/sel manquants. Cases du frigo conservées après rechargement ; lardons cochés→quiche100% en tête. Capture visuelle contrôlée. Stock et sélection de test à remettre à vide après dernier contrôle.
Correctif recherche 0.10.1 publié : commit9f8aa25e9594195121eae231f39b2545b7d215f0. Recherche par préfixe de mot pour distinguer œufs et bœuf.51tests passent, compilation665787540fd9. Attente du déploiement et contrôle final.

Contrôle additionnel0.10.0 : Inclure tous les ingrédients restaure la quiche complète (14achats, lait90cl) sans perdre le riz coché. Stock et sélection de tests ensuite remis à vide.

Déploiement 0.10.1 réussi : workflow51297618984, commit9f8aa25e9594195121eae231f39b2545b7d215f0. Vérification HTTP publique : app.js contientAPP_VERSION0.10.1 et sw.js cache665787540fd9. Le navigateur de contrôle conserve encore0.10.0 sans bouton de mise à jour malgré rechargement ; aucun avertissement/erreur applicatif (erreurs extension Chrome exclues). Recherche corrigée validée par testNode, vérification visuelle de ce correctif différée à l’actualisation du cache. Les principaux parcours Mon frigo ont été vérifiés dans0.10.0. Demande de diagnosticchrome://serviceworker-internals bloquée par politique navigateur ; aucune tentative de contournement. Dernier état navigateur :50recettes classées,0ingrédient coché,condiments ignorés,0recette sélectionnée aux courses. Sources et dépôt compilé synchronisés avecmain, aucun changement non enregistré dans le dépôt publié.

0.11.0 : mises à jour automatiques en attente du moment sûr. Retrait du bouton et du message renvoyant du bas vers le haut. Protection de tout éditeur de recette, saisie, dialogue, photo agrandie, import, action ou écriture en cours, minuteurs et mode cuisine. Attente fin de file des écritures et second contrôle avant activation/rechargement ; changement de contrôleur depuis un autre onglet différé également. Vérification SW sans cache HTTP, au démarrage, au retour et toutes les15minutes.58tests réussis. Catalogue inchangé, propositions de nouvelles recettes attendent validation ; cakes salés et sucrés demandés. Compilationda413222281e.


## 0.12.0 — catalogue familial étendu
27 ajouts, révision 8, 77 fiches au total. Source de la tarte au chocolat vérifiée dans le PDF Maison Philippe Conticini. Quantités et préparation : docs/recettes-v0.12.0.md. Les 27 couvertures restent à illustrer. Rayons supplémentaires pour ricotta, Kiri, épinards, olives, légumineuses, maïs et ravioles.


## 0.13.0 — salades, couvertures et noms de produits
Deux salades ajoutées, révision 9, 79 recettes. Dictionnaire partagé de flexions françaises pour les courses et Mon frigo, noms affichés au singulier, migration des clés de cases cochées. Produits crus/cuits et variétés conservés séparément. 29 couvertures photographiques générées intégrées et vérifiées ; migration remplit les couvertures absentes de la révision 8 sans toucher aux photos personnelles.


## 0.14.0 — remise à zéro indépendante
Bouton de réinitialisation dans les courses et dans Mon frigo, confirmation et annulation. Courses : sélection et coches vidées. Frigo : ingrédients décochés, préférence sur les condiments conservée. Recherches vidées et sélecteurs rouverts après confirmation. Aucun changement de catalogue.


## 0.14.1 — correction des tagliatelles aux crevettes
Révision de catalogue 10 : catégorie Entrée, deux avocats, retrait mesclun/fromage blanc, Tabasco et paprika dans la sauce, cognac facultatif en notes. Baseline de la fiche précédente conservée pour remplacer la recette officielle sur les appareils existants sans perdre les variantes personnelles. Identifiants existants conservés, nouveaux identifiants distincts pour les ajouts. Illustration actualisée.
