# Mises à jour mobiles — 0.16.2

La recherche commence dès l’ouverture, en parallèle du chargement du carnet. Elle est relancée au retour au premier plan, au rétablissement du réseau et toutes les minutes lorsque la page est visible (15 minutes auparavant). Les demandes simultanées sont regroupées ; un délai de 15 secondes limite les contrôles répétés. Le bouton « Vérifier les mises à jour » dans Sauvegarde et réglages contourne ce délai.

Le service worker compare chaque ressource avec les fichiers des caches précédents à l’aide de son empreinte SHA-256. Un fichier identique est copié localement ; seuls les fichiers absents ou différents sont téléchargés. Cela fonctionne aussi depuis le cache 0.16.1, sans manifeste préalable. Les téléchargements sont limités à six en parallèle. Leur URL contient la version du contenu pour éviter une réponse CDN périmée ; les octets reçus sont vérifiés avant stockage.

L’application affiche le pourcentage de fichiers préparés, y compris les réutilisations locales. Une interruption conserve l’ancienne version utilisable hors connexion. Le nouveau cache ne devient actif qu’après préparation de toutes les ressources. Les fichiers d’une installation interrompue peuvent être réutilisés lors d’une nouvelle tentative.

L’activation attend la fin de l’ouverture du carnet et des écritures. Elle reste différée pendant une modification, une saisie, un dialogue, un import, le mode cuisine ou un minuteur en cours ou en pause. Un minuteur déjà terminé n’empêche plus indéfiniment l’actualisation. Les données IndexedDB, les photos personnelles et les autres caches ne sont pas supprimés.

Vérifications : réutilisation depuis un ancien cache, téléchargement des seuls changements, rejet d’une réponse périmée, coupure réseau, reprise, contrôles simultanés et différés, préservation des activités et des ressources hors connexion. Les contraintes du navigateur et du réseau peuvent encore retarder une mise à jour ; aucune actualisation n’est imposée pendant une activité protégée.
