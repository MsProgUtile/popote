# Échange Popote, version 1

Archive ZIP standard (UTF-8). À l’export, les entrées sont stockées sans recompression : les images JPEG sont déjà compressées. Aucun paquet externe n’est nécessaire.

```
manifest.json
recipes.xml
images/<identifiant>.jpg
personal.json             (sauvegarde personnelle uniquement)
```

Le manifeste contient `format: "popote"`, `version: 1`, `kind: "recipes"` ou `"backup"`, `count` et `createdAt`.

Le document XML utilise une racine `<popote version="1">`. Chaque `<recipe>` comporte un attribut `id` stable et `servings` (vide si inconnu), puis les champs titre, catégorie, durées, matériel, notes, source et photo. La photo référence un nom présent dans `images/`.

`<ingredients>` contient des `<ingredient id="…">` avec les champs `group`, `quantity`, `unit`, `name`, `detail`.

`<steps>` contient des `<step id="…">` avec `group`, `title`, `text`, `minutes`, ainsi que `<photos><photo>nom.jpg</photo></photos>`.

Les textes XML sont échappés. Les photos sont des fichiers raster JPEG, PNG ou WebP, sans contenu HTML ou SVG importé. Les identifiants de recettes et d’étapes sont validés.

Une sauvegarde inclut `personal.json`, qui contient les tableaux `favorites`, `categories` et `progress`. Chaque élément de progression contient `id`, `ingredients`, `steps` et `servings`. Les minuteurs ne sont pas sauvegardés dans l’archive.

Un import classique réinitialise la progression des recettes effectivement importées. La restauration personnelle est une option explicite lors de l’import d’une sauvegarde. Elle fusionne les recettes, sans supprimer les autres recettes locales.

Limites : 500 recettes, 1 000 entrées ZIP, 125 Mo de ZIP, 120 Mo décompressés, 12 Mo par entrée, 6 Mo de XML, 8 Mo par photo importée. Les ZIP chiffrés, multi-volumes et ZIP64 ne sont pas acceptés. Les tailles, chemins et CRC sont vérifiés. Les DOCTYPE et entités XML sont refusés.

La lecture DEFLATE utilise `DecompressionStream('deflate-raw')` lorsqu’il est disponible ; les ZIP produits directement par Popote utilisent STORE et n’en dépendent pas.
