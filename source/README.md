# Popote

## Version 0.16.6 - Présentation au choix et doublon de mousse

Les réglages proposent Automatique, Mobile (barre du bas, une colonne) et Large (commandes en haut, grille selon la place). Ce choix est indépendant de la taille des caractères, mémorisé sur cet appareil et disponible hors connexion.

Les mises à jour comparent le contenu culinaire en ignorant les identifiants et dates techniques. Une couverture personnelle est conservée. La révision 14 réunit uniquement le doublon de mousse créé par la correction précédente lorsque les deux contenus sont reconnus : les favoris, cases cochées, portions et liens vers la fiche sont transférés. Les vraies variantes, créations manuelles, couvertures différentes et sélections doubles ambiguës restent intactes.


## Version 0.16.5 - Affichage mobile et mousse familiale

Les catégories gardent la largeur de leur texte dans la barre défilante, y compris avec de grandes polices. Le redimensionnement automatique du texte mobile est stabilisé sans désactiver le zoom ou les tailles d’affichage de Popote. Les raccourcis frigo et courses passent à la ligne quand la largeur manque.

La mousse familiale contient uniquement chocolat noir, œufs et eau. La révision de catalogue 13 remplace la fiche standard, conserve les portions choisies, les favoris et les données personnelles. Une version modifiée reste intacte, accompagnée de la fiche corrigée ; une suppression reste respectée. Les calories sont recalculées depuis les ingrédients. Validation : 91 tests et cache hors connexion avec les 134 photos.

## Version 0.16.4 - Fichiers complets et ZIP accessible

Le téléchargement du ZIP avec photos est de nouveau visible directement sur la fiche. Les téléchargements utilisent des liens natifs avec nom de fichier, conservés tant que la fenêtre reste ouverte. Le partage transmet désormais un vrai fichier texte complet (.txt), sans placer la longue recette dans le corps du message susceptible d’être tronqué. Le texte inclut la note d’origine intégrale et les quantités affichées ; le ZIP conserve les données de référence pour l’import.

Le ZIP peut être partagé directement lorsque le navigateur l’autorise. En cas de refus, le lien pour l’enregistrer reste disponible et explique comment le partager depuis les téléchargements du téléphone. Validation : 88 tests, dont un document de plus de 80 000 caractères vérifié intégralement, compilation et cache hors connexion des 134 photos. Catalogue et données personnelles conservés.

## Version 0.16.3 - Partage natif des recettes

Le bouton « Partager la recette » ouvre directement le menu de partage du système avec le texte complet et les quantités affichées. L’appel reste dans le geste utilisateur, sans préparation asynchrone d’archive. Les ZIP ne sont plus envoyés à Web Share, qui peut refuser ce format. Les annulations restent silencieuses ; une solution de copie et de téléchargement du texte est proposée si le partage natif est indisponible.

L’export ZIP avec photos reste disponible dans « Autres actions de la recette », ainsi que dans les exports groupés et les sauvegardes. Aucun changement de catalogue ni de stockage personnel. Validation : 86 tests, compilation et vérification du cache hors connexion avec les 134 photos.

## Version 0.16.2 — Filtre Mon frigo et calories

Mises à jour mobiles accélérées : recherche à l’ouverture et au retour dans l’application, contrôle toutes les minutes au premier plan, réutilisation des images inchangées, progression visible et bouton de vérification manuelle. Les minuteurs terminés ne bloquent plus l’actualisation.

Calories estimées par personne dans les fiches et les listes, total adapté au nombre de convives, omissions signalées et valeur facultative à renseigner dans Modifier. Calcul local, disponible hors connexion. Les valeurs sont indicatives ; voir source/docs/NUTRITION.md.

Le filtre « Type de recette » propose toutes les recettes ou une catégorie (entrée, plat principal, dessert, soupe, sauce, etc.), y compris les catégories personnelles. Le classement et le nombre de recettes réalisables portent sur la catégorie choisie. Les ingrédients cochés et les données du carnet sont conservés.


## Version 0.16.1 — 134 recettes illustrées

55 nouvelles couvertures générées par IA et optimisées en JPEG. La révision de catalogue 12 remplit uniquement les couvertures absentes des fiches et variantes de la révision 11 ; elle conserve les photos personnelles, les modifications et les suppressions. Les 134 images sont incluses dans le cache hors connexion.

Validation : `npm test` (68 tests), `npm run build`, puis `node scripts/verify-offline.mjs` pour vérifier l’installation du cache et les réponses hors connexion de l’application, du catalogue et des 134 images. Le contenu culinaire et les 79 couvertures précédentes sont conservés.

## Version 0.14.1 — salade familiale corrigée

La salade de tagliatelles, crevettes, avocats et pamplemousse est une entrée. Deux avocats bien mûrs remplacent le mesclun et le fromage blanc. La sauce cocktail contient mayonnaise, ketchup, Worcestershire, Tabasco et paprika ; 1 cl de cognac est proposé en option dans les notes, sans achat automatique. Nouvelle illustration avec avocat. La fiche de référence existante est remplacée automatiquement ; les variantes personnelles et les suppressions sont conservées. Les identifiants des ingrédients inchangés restent stables pour les progrès et les courses.

## Version 0.14.0 — réinitialiser les courses et le frigo

Un bouton dédié sur chaque page permet de repartir de zéro après confirmation. Les courses perdent leurs sélections de recettes et leurs achats cochés ; le frigo décoche tous les ingrédients, en conservant la préférence sur les condiments. Les deux opérations sont indépendantes. Les filtres de recherche sont effacés et les choix sont à nouveau affichés. Annuler laisse les données inchangées.

Ce dossier contient le projet source complet. Depuis la racine du dépôt GitHub publié, il correspond au dossier `source/`. Exécuter `npm test` puis `npm run build` depuis ce dossier. Le contenu de `dist` constitue le site à publier.

## Version 0.13.0 — deux salades, visuels et courses harmonisées

79 recettes illustrées : ajout des salades riz–thon–tomates–œufs–herbes fraîches et tagliatelles–crevettes–pamplemousse, sauce cocktail à la Worcestershire. Les 27 fiches de la version 0.12.0 reçoivent leurs couvertures sans écraser une photo personnelle.

Les noms de produits connus sont harmonisés au singulier dans les courses et Mon frigo, y compris les adjectifs. Un dictionnaire explicite préserve les mots invariables (riz, noix, maïs, radis, pois, jus…) et garde les produits différents distincts (cru/cuit, variétés, types de crème). Les cases de frigo sont converties ; les achats cochés restent cochés si le total fusionné a été entièrement couvert. Les recettes personnelles et leurs textes ne sont pas réécrits.

## Version 0.12.0 — 27 nouvelles recettes

77 recettes : quiche brocolis–saumon fumé, chili et bolognaise, tian, six cakes salés et sucrés, trois entrées, poulet basquaise, gratin de ravioles, quatre-quarts, gâteau au yaourt, tarte au chocolat de Philippe Conticini, lasagnes végétariennes, curry de pois chiches, chili sin carne, parmentier de lentilles, soupe courgettes–Kiri, îles flottantes et trois crèmes dessert. Les 27 nouvelles couvertures restent à illustrer ; les 50 images existantes sont conservées. Toutes les quantités et étapes sont reprises dans docs/recettes-v0.12.0.md. Le PDF partagé est bien une recette de la Maison Philippe Conticini, avec pâte cacao et ganache cuite ; attribution et lien présents dans la fiche.

Les ingrédients supplémentaires rejoignent Mon frigo et les rayons de courses. Les ajouts sont appliqués une seule fois sans écraser les recettes personnelles, les favoris ni les courses.

## Version 0.11.0 — mises à jour automatiques

Les nouvelles versions se téléchargent et s’appliquent automatiquement, sans message invitant à cliquer ailleurs et sans dialogue de confirmation. Une mise à jour attend la fin d’une modification de recette, d’une saisie, d’un import, d’un dialogue, du mode cuisine ou des minuteurs. Les écritures IndexedDB sont terminées avant tout rechargement ; une modification commencée entre-temps est à nouveau protégée. Les vérifications reprennent au retour dans l’application et avec la connexion.

Depuis une ancienne version, une dernière validation manuelle peut être nécessaire pour recevoir ce mécanisme. Les mises à jour suivantes sont automatiques.

## Version 0.10.1 — Mon frigo

Cochez les ingrédients que vous possédez, depuis les recettes du carnet, y compris les ajouts personnels. Les équivalences usuelles sont regroupées et la liste est rangée par rayons avec une recherche. Les cases restent enregistrées sur l’appareil et sont incluses dans les sauvegardes complètes.

Les condiments courants sont ignorés par défaut et peuvent être réintégrés. Les recettes sont classées par proportion d’ingrédients présents, puis par nombre d’ingrédients manquants et par titre. Les quantités et précisions des produits restent à vérifier dans la fiche. Le bouton « Ajouter les manquants aux courses » conserve les autres achats et ne retient que les ingrédients absents au moment de l’ajout. Les ingrédients déjà disponibles ne sont pas déduits automatiquement du stock après cuisson.

## Version 0.9.0 - sept recettes familiales illustrées

50 recettes illustrées. Ajouts : deux tartiflettes, crêpes maison, quiche lorraine, deux tomates farcies et parmentier de canard. Quantités validées pour quatre personnes, soit environ seize crêpes pour la pâte. Les tartiflettes comportent 400 g de raclette entre les deux couches de pommes de terre et conservent 750 g de fromage sur le dessus. Les crêpes utilisent 100 g de beurre incorporés à la fin de la pâte. La quiche possède une note de variante halal aux lardons de dinde, et le parmentier quatre oignons pour quatre personnes. Les anciennes fiches et les données personnelles sont conservées ; les sept ajouts sont appliqués une seule fois.

## Version 0.8.0 - photos en grand et six nouvelles recettes

43 recettes illustrées. Ajouts : velouté Ésaü au lard pour 8, crème Dubarry, pâtes au thon et à l’aneth, raclette halal, raclette traditionnelle à la charcuterie et bruschettas pour 4. Les bruschettas donnent quatre grandes tartines au total ; les quantités corrigées sont conservées.

Les photos du carnet, des fiches et des étapes s’agrandissent au clic ou au clavier, y compris les aperçus de l’éditeur. Fermer avec la croix, Échap ou le fond extérieur ; le clavier reste dans la fenêtre et le focus revient à la photo. Les anciennes fiches, variantes, photos personnelles, favoris, progrès et courses sont conservés.

## Version 0.7.0 — neuf recettes retrouvées

37 recettes illustrées : ajout de la salade César, des tortillas de blé, des tartines burrata-pêche et poulet (variante halloumi), des rouleaux de printemps, de la tarte aux fromages sans pâte, du thiéboudiène rouge, du bowl saumon-avocat, de la salade thaïe au poulet et de la salade pastèque-feta-menthe.

Les références des recettes retrouvées sont conservées : tarte pour 8, thiéboudiène pour 6 et tartines pour 2. Les étapes reconstituées et les adaptations nouvelles sont signalées dans les fiches. Les nouvelles recettes s’ajoutent une seule fois aux carnets existants, sans modifier les variantes, les photos personnelles, les favoris ou la liste de courses.

## Version 0.6.0 — quantités et rayons

Les courses sont regroupées par rayons : viandes, poissons, légumes, fruits, crèmerie, féculents, épicerie, boulangerie et boissons. Le même ordre est conservé dans la copie et le téléchargement texte. Les ingrédients inconnus sont rangés dans « Autres ».

L’eau ordinaire, chaude ou tiède est retirée des achats et conservée dans les recettes pour cuisiner. Les bouillons et eaux aromatiques restent des ingrédients à acheter. Après addition, les achats en pièces sont arrondis à l’unité supérieure : 1,65 carotte devient 2 carottes. Les poids et volumes gardent leurs unités. Les recettes affichent aussi des unités entières pour les légumes ; les fractions utiles aux œufs en pâtisserie et aux petits aromates sont conservées.

## Version 0.5.0

Le catalogue comporte 28 recettes pour quatre portions généreuses, toutes illustrées. Ajout du bœuf bourguignon et des huit couvertures manquantes. La mise à jour complète uniquement les couvertures absentes et conserve les photos et variantes personnelles. Le numéro de version est affiché en bas de chaque page ; sa valeur provient de package.json lors de la compilation.

## Courses communes — version 0.4.0

Dans le carnet, utiliser **Préparer mes courses**, ou le panier en haut de page. Sélectionner plusieurs recettes et régler le nombre de personnes pour chacune. **Voir ma liste** affiche les ingrédients regroupés, avec des cases à cocher indépendantes de la préparation des recettes.

Les noms identiques (accents et pluriels usuels compris) et les unités compatibles sont additionnés : 500 g + 1 kg deviennent 1,5 kg. Les variantes d’un produit et les quantités en pièces, poids ou volume restent distinctes. Les quantités textuelles sont conservées et signalées comme à adapter. Chaque ligne indique les recettes concernées et leurs précisions. Copier ou télécharger la liste pour l’emporter ou la coller dans un message.

La sélection et les cases sont enregistrées localement, disponibles hors connexion après mise à jour et incluses dans les sauvegardes complètes. Un total modifié est décoché ; les achats inchangés restent cochés.

Une application web de recettes en français, installable sur Android et iPhone. Pas de compte, pas de serveur de données, pas de dépendance à installer.

## Utilisation

Le catalogue démarre avec 19 recettes issues du carnet Google Keep fourni par l’utilisateur, révisées et complétées pour 4 portions généreuses. Les notes originales restent disponibles pour comparaison. Les notes non culinaires et les informations personnelles ne sont pas publiées. Les 19 recettes Keep possèdent une illustration photographique générée, enregistrée localement et exportable avec elles. Huit nouvelles fiches complètent le catalogue : cocotte de la mer, soupe coco-crevettes, mousse au chocolat, saumon-poireaux, lasagnes au poulet, dahl, rillettes de thon et œufs mimosa. Elles peuvent recevoir une photo personnelle dans l’éditeur.

- Catégories : **Apéro, Entrée, Plat principal, Dessert**, puis Soupe, Accompagnement, Sauce et Autre. Catégories personnelles possibles.
- Favoris et recherche par recette ou ingrédient, sans tenir compte des accents.
- Recettes modifiables, duplicables et supprimables.
- Ingrédients à cocher : toujours visibles, plus clairs et barrés.
- Quantités ajustables au nombre de personnes (4 par défaut pour une nouvelle recette).
- Toutes les étapes sur une même page, progression, photos et minuteurs.
- Photos depuis la galerie ou l’appareil photo lorsque le navigateur le permet.
- Partage de recettes en ZIP contenant XML et images, compatible avec un envoi par WhatsApp.
- Sauvegarde complète avec favoris et progression ; restauration par fusion dans le carnet.
- Stockage IndexedDB et ressources mises en cache pour les visites hors connexion.

Les recettes reçues repartent avec leurs courses et leurs étapes décochées. Le partage n’envoie pas la progression personnelle. Un fichier de sauvegarde peut la conserver.

## Démarrer en local

Installer Node.js 24 ou plus récent depuis le site officiel si nécessaire.

```powershell
npm run build
npm run dev
```

Ouvrir http://127.0.0.1:4173/ . Ne pas ouvrir index.html par double-clic : les modules et le stockage nécessitent un serveur HTTP ou HTTPS.

Aucune commande `npm install` n’est nécessaire : l’application n’a pas de dépendance externe.

## Publier sur GitHub Pages

Le dépôt proposé est `MsProgUtile/popote`.

1. Créer le dépôt, ou utiliser celui préparé pour cette application.
2. Ajouter les fichiers sources, notamment `src`, `public`, `scripts`, `tests`, `package.json`, `index.html` et `.github/workflows/pages.yml`.
3. Dans **Settings → Pages → Build and deployment**, choisir **GitHub Actions** comme source.
4. Le workflow teste, compile et publie le site à chaque push sur `main`.
5. Attendre la réussite du workflow et utiliser l’adresse réellement indiquée par GitHub Pages.

Autre méthode : le dossier `site` du ZIP de livraison contient le site déjà compilé. Mettre son **contenu** à la racine d’un dépôt et choisir **Deploy from a branch → main → / (root)** dans Pages. Ne pas mélanger cette méthode et le déploiement par Actions.

L’application fonctionne sous un sous-chemin de dépôt. Pour le vérifier localement :

```powershell
node scripts/serve.mjs dist /popote
```

Puis ouvrir http://127.0.0.1:4173/popote/ .

## Mises à jour

Modifier les sources puis pousser sur `main`. Le workflow reconstruit le site. Le service worker prépare la mise à jour et l’application propose de la recharger. Les recettes locales enregistrées restent dans IndexedDB.

Les recettes de départ sont copiées au premier démarrage. La révision 2 met aussi à jour les anciennes fiches familiales non modifiées en les comparant au catalogue initial archivé. Une version modifiée personnellement est conservée et la nouvelle fiche est ajoutée à côté. Une recette supprimée n’est pas réintroduite. Les favoris sont conservés. Une photo personnelle n’est jamais écrasée par une photo de catalogue.

## Installation sur téléphone

- **Android** : ouvrir le lien dans le navigateur, menu, puis Installer ou Ajouter à l’écran d’accueil.
- **iPhone** : ouvrir dans Safari, Partager, puis Sur l’écran d’accueil.

Les intitulés varient selon le navigateur. Charger une première fois le site avec Internet pour préparer le fonctionnement hors connexion.

## Limites à connaître

- Les données restent propres à cet appareil, ce navigateur et cette adresse de site. Pas de synchronisation automatique.
- Faire des sauvegardes ZIP régulières. Un effacement des données du navigateur peut supprimer le carnet.
- Garder l’application ouverte pour les alertes sonores des minuteurs. Les échéances sont conservées, mais une PWA fermée ou suspendue ne garantit pas de sonnerie.
- Le mode cuisine demande le maintien de l’écran allumé lorsqu’il est pris en charge et autorisé.
- Le partage de fichiers dépend du navigateur ; le téléchargement du ZIP reste proposé en remplacement.
- Les notes Keep ont été corrigées et complétées à la demande de l’utilisateur. Les bases et temps non précisés ont été proposés dans les adaptations ; voir les notes de révision et le texte d’origine.
- Aucune photo n’était jointe aux 19 notes culinaires sélectionnées. Les 19 visuels ajoutés sont des illustrations générées, pas des photographies de plats réalisés par l’utilisateur. La cocotte de la mer n’a pas été trouvée dans ces notes.
- À la demande de l’utilisateur, aucune application Android native ni APK n’est prévue.

## Vérification

```powershell
npm test
npm run build
```

Voir `docs/VALIDATION.md` pour les essais réellement effectués et `docs/FORMAT-ZIP.md` pour le format d’échange.

## Reconvertir un export Keep

```powershell
npm run keep:convert -- "C:\chemin\Takeout\Keep"
```

Le script sélectionne les noms de notes culinaires identifiés dans l’export fourni. Il conserve le texte d’origine utile à la recette et produit `public/seeds.json` ainsi qu’un rapport. Vérifier ce rapport avant une nouvelle publication. Ne jamais déposer l’archive Takeout brute sur GitHub.

Le nom et le sous-titre sont centralisés dans `src/core.js`. L’icône et le manifeste figurent dans `public`.



### Version 0.16.7

Le choix des recettes dans Mes courses est regroupé en catégories repliables avec compteurs et recherche. Les mots des boutons ne sont plus coupés et la barre d’enregistrement adapte ses rangées à la place disponible. « Préparer avec une IA » génère localement un prompt et une liste complète des achats non cochés, à copier, télécharger ou partager en pièce jointe texte si le téléphone le permet. Aucune détection des applications tierces installées ni connexion marchande automatique ; l’utilisateur choisit sa destination et valide sa commande.



### Version 0.16.8

Les listes de courses et les recettes peuvent être téléchargées en HTML autonome, avec de vraies cases à cocher qui barrent et grisent le texte. Les lignes s’adaptent à l’écran et les précisions restent dans la même ligne quand la largeur le permet. Les cases actuelles de Popote sont reprises. Les fichiers sont indépendants du carnet et ne chargent aucune ressource distante. L’enregistrement explicite d’une copie permet de conserver et transmettre les nouvelles cases (si le lecteur autorise le JavaScript) ; aucune persistance des fichiers locaux n’est supposée. Le partage natif est proposé uniquement si le navigateur accepte le HTML ; téléchargement et texte simple restent disponibles. Les ZIP avec photos et les exports texte pour IA sont conservés.


### Version 0.16.9

« Partager la liste » et « Partager la recette » demandent immédiatement le partage natif du fichier HTML complet, sans téléchargement préalable. Une annulation reste silencieuse ; seule une indisponibilité ouvre les options de téléchargement. Les copies reprennent les portions et cases actuelles. Les exports .txt sont retirés des menus ordinaires ; seul l’export destiné aux IA conserve son fichier texte complet. Le ZIP de sauvegarde avec photos et le fonctionnement hors connexion sont conservés. Le support du partage dépend du navigateur et des applications destinataires.


### Version 0.17.0 — Apéritifs maison

Ajoute 29 fiches illustrées pour 4 personnes, soit 163 recettes et 30 choix Apéro : tartinades, bouchées froides et chaudes, mini-quiches sans pâte, roulés jambon–fromage, plateaux à grignoter et quatre mini-bruschettas. Les rendements en pièces, préparations à l’avance et variantes halal figurent dans les notes. Les fiches dînatoires portent un repère dans leurs notes. Aucune ancienne recette n’est modifiée. La révision de catalogue 15 ajoute les nouvelles fiches une fois, en préservant les recettes personnelles, suppressions, favoris, frigo et courses. Les nouveaux JPEG sont optimisés pour le cache hors connexion.
