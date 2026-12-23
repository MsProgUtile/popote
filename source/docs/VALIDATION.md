# Vérifications réalisées

Environnement : Windows, Node.js 26.13.1. Essais de l’interface dans le navigateur intégré Chromium, dont une fenêtre de 390 × 844 pixels. Il s’agit d’un affichage simulé de smartphone, pas d’un essai sur iPhone physique.

## Tests automatiques

Dix tests Node réussis : calcul des quantités et plages, fractions et décimales françaises ; recherche et catégories ; réorganisation et validation des identifiants ; ZIP avec textes UTF-8 et octets d’image ; ZIP corrompus et chemins sortants refusés ; contrôle des 19 recettes, toutes pour 4 personnes et illustrées ; migration du catalogue ; conservation des modifications personnelles et des suppressions ; absence de doublons lors d’une seconde migration.

Compilation statique exécutée sans dépendance ni téléchargement de paquet.

La publication utilise un bundle JavaScript unique généré depuis les modules sources. Ce bundle a été ouvert et contrôlé dans le navigateur intégré sans erreur. Les chemins relatifs ont aussi été vérifiés sous /popote/.

## Parcours réellement vérifié dans le navigateur

- Ouverture des 19 recettes initiales.
- Catégories Apéro et Dessert ; recherche de « creme » sans accent.
- Création d’une recette, 4 personnes par défaut, catégorie Dessert, groupe d’ingrédients et étape.
- Ajout d’une photo principale et d’une photo d’étape depuis un fichier local.
- Enregistrement puis passage de 4 à 7 personnes : 250 g deviennent 437,5 g.
- Ingrédient coché : barré, plus clair et toujours visible.
- Étape terminée et nombre de personnes conservés après rechargement.
- Ajout aux favoris.
- Exportation réelle par téléchargement du ZIP.
- Réimportation réelle par sélection du ZIP : 1 recette et 2 photos reconnues, choix « Conserver les deux versions » et apparition de la copie.
- La copie importée a ses cases décochées et ses 4 personnes de référence.
- Démarrage d’un minuteur court puis affichage « C’est prêt ! ».
- Rechargement après arrêt du serveur local : la fiche, ses photos et le carnet restent accessibles grâce au cache et à IndexedDB.
- Aucune erreur ni alerte JavaScript capturée pendant le premier parcours mobile.

## Limites des vérifications

WhatsApp, la prise de vue réelle, le son sur téléphone, les notifications système, le maintien de l’écran, Safari/iOS et la synchronisation entre plusieurs onglets ne sont pas validés sur un appareil physique. Le minuteur ne promet pas d’alerte lorsque le navigateur est fermé.

Un essai d’automatisation Chrome headless a été bloqué par les restrictions de lancement de processus de l’environnement. Les essais UI ci-dessus ont ensuite été effectués via le navigateur intégré. Le script `scripts/test-browser.mjs` permet de reprendre ce parcours sur un Windows où Chrome headless est autorisé.

Le rapport `keep-report.json` décrit les défauts de l’import initial. La révision 2 complète ces notes à la demande de l’utilisateur, en expliquant les adaptations dans chaque fiche et en conservant le texte d’origine.

## Révision 2

Migration réelle de l’ancien carnet vers 19 fiches révisées vérifiée dans le navigateur : chaque fiche affiche 4 personnes et une photo ; le favori ajouté avant la migration est conservé. Le ZIP du fraisier contient sa photo et le crédit d’illustration générée. Aucune erreur JavaScript capturée pendant ce parcours.
