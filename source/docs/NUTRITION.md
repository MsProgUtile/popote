# Calories de Popote 0.16.2

Le calcul additionne les quantités d’ingrédients multipliées par leurs valeurs énergétiques indicatives, puis divise par le nombre de portions de référence. Modifier le nombre de convives multiplie le total de la recette ; les kcal par personne restent constantes. Les quantités culinaires affichées peuvent être arrondies séparément.

Le référentiel embarqué dans `src/nutrition.js` utilise des valeurs génériques arrondies par famille d’aliments. Il ne constitue pas un extrait certifié de Ciqual ni une analyse nutritionnelle des recettes. Les poids par pièce, cuillère, tranche et bouquet et les densités des liquides sont des hypothèses explicites du calcul. Les céréales, pâtes et lentilles sont comptées sèches sauf indication contraire ; les légumineuses désignées cuites ont une valeur distincte. L’alcool est compté avant cuisson, sans hypothèse d’évaporation.

Les bases de composition de référence décrivent des aliments moyens et la partie comestible ; un produit particulier peut différer. Ressources : [Anses — Ciqual](https://www.anses.fr/fr/content/la-table-de-composition-nutritionnelle-du-ciqual), [USDA — Nutritive Value of Foods](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/hg72/hg72_2002.pdf). Ces liens expliquent le contexte nutritionnel ; ils ne signifient pas que chaque valeur générique de Popote provient de la même entrée de ces tables.

Les ingrédients inconnus ou sans quantité exploitable ne deviennent jamais silencieusement zéro. Le résultat porte alors la mention « partiel » et la fiche liste les omissions. Pour le catalogue actuel : 84 recettes ont une estimation sans omission, 50 ont une estimation partielle (principalement condiments non quantifiés, édulcorant ou carcasses de crustacés). Les marques, teneurs en matières grasses, os, pertes, égouttage et restes peuvent modifier le résultat réel.

Le champ facultatif « Calories par personne » dans Modifier permet de fournir une valeur calculée ou vérifiée séparément. Vider ce champ réactive le calcul automatique. La valeur fournie est conservée dans les sauvegardes et partages XML/ZIP. Les calculs et les données de référence sont embarqués et fonctionnent hors connexion ; aucune donnée personnelle n’est envoyée à un service nutritionnel.

Validation : tests de conversions, fractions, priorités d’aliments composés, portions, omissions, échappement HTML, valeur fournie et conservation XML. Les 134 recettes donnent un résultat fini ; les omissions restent visibles.
