# Popote

Les bonnes recettes se partagent.

Application web installable, sans compte, avec 19 recettes familiales. Catégories Apéro, Entrée, Plat principal, Dessert et catégories personnelles. Courses à cocher, photos par étape, quantités ajustables, favoris, minuteurs et partage ZIP/XML.

## Ouvrir et installer

Utiliser l’adresse affichée dans Settings → Pages, puis Ajouter à l’écran d’accueil sur le téléphone.

## Mettre à jour

Le projet complet se trouve dans [Popote-sources-v0.1.0.zip](./Popote-sources-v0.1.0.zip). Décompresser ce fichier, modifier les sources, puis exécuter npm test et npm run build. Remplacer les fichiers du site par le contenu du dossier dist, notamment app.js et sw.js. Aucun paquet à télécharger.

Le site est publié depuis main, dossier racine. Il ne nécessite ni serveur applicatif ni inscription des utilisateurs. Les données personnelles restent dans leur navigateur. Faire des sauvegardes ZIP régulières.

Le premier chargement prépare les prochaines visites hors connexion. Les minuteurs ne garantissent pas de sonnerie lorsque le navigateur est fermé. Les notes culinaires incomplètes sont signalées ; aucune information manquante n’est inventée.
