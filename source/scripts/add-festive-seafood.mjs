import fs from 'node:fs/promises';
const file=new URL('../public/seeds.json',import.meta.url);
const recipes=JSON.parse(await fs.readFile(file,'utf8'));
const recipe={
  "id": "menu-festif-fruits-de-mer",
  "title": "Menu festif de fruits de mer",
  "category": "Plat principal",
  "servings": 4,
  "prep": "45 min",
  "cook": "Sans cuisson",
  "rest": "",
  "difficulty": "Facile",
  "equipment": "Grand plateau à fruits de mer\nAssiette pour le saumon\nCouteau à huîtres et protection adaptée\nPinces à crustacés et curettes\nPetits bols pour les sauces",
  "notes": "Menu complet et généreux pour 4 personnes : un petit apéritif de 2 mini-blinis au tarama par personne, une entrée de saumon fumé (80 g par personne), puis le plateau de fruits de mer. Les quantités du plateau tiennent compte de l’entrée et de l’apéritif : ne pas ajouter en plus une autre fiche de plateau complet dans les courses.\n\nLes poids des crevettes et des bulots sont des poids achetés AVEC carapaces ou coquilles. Pour les tourteaux, compter 2 pièces entières de 800 g à 1 kg chacune pour 4 personnes, soit un demi-crabe par personne ; ce poids n’est pas celui de la chair. Repère d’achat prudent : environ 20 à 25 % de chair récupérable pour un tourteau entier, avec de fortes variations selon le remplissage et les parties récupérées. Pour un crabe de 1 kg partagé à deux, cela représente environ 100 à 125 g de chair par personne ; la chair blanche seule donne moins.\n\nAccompagnements comptés une seule fois pour tout le repas : pain de seigle, beurre, citrons et aneth. Les 3 citrons servent à l’entrée, au plateau et aux sauces. Les 400 g de pain accompagnent le saumon puis le plateau. Le tarama, la mayonnaise et les crustacés sont achetés prêts à servir ; les blinis suivent les indications du paquet. Pour une version plus économique, remplacer les langoustines par 200 g supplémentaires de crevettes entières pour l’ensemble du plateau. Les bigorneaux sont une option, non ajoutée à la liste de base.\n\nLes calories automatiques restent partielles : les crustacés entiers et coquillages ne doivent pas être assimilés à leur poids en chair. Les boissons et le dessert ne sont pas inclus.",
  "source": "Création Popote pour 4 personnes — menu familial demandé par l’utilisateur. Repères de plateau : Normandie Fraîcheur Mer, https://www.normandiefraicheurmer.fr/recettes-et-si-on-cuisinait/conseils-de-preparation/entry-1209-elaborer-un-plateau-de-fruits-de-mer.html ; rendement indicatif du tourteau : Bloc-Notes Culinaire, https://www.bloc-notes-culinaire.com/2020/08/preparer-un-tourteau-recuperer-les-chairs.html",
  "photo": "dish-menu-festif-mer.jpg",
  "photoCredit": "Illustration photographique générée pour Popote",
  "ingredients": [
    {
      "id": "menu-festif-fruits-de-mer-i0",
      "quantity": "8",
      "unit": "",
      "name": "mini-blinis",
      "detail": "2 par personne ; prêts à réchauffer selon le paquet",
      "group": "Apéritif"
    },
    {
      "id": "menu-festif-fruits-de-mer-i1",
      "quantity": "80",
      "unit": "g",
      "name": "tarama",
      "detail": "prêt à servir",
      "group": "Apéritif"
    },
    {
      "id": "menu-festif-fruits-de-mer-i2",
      "quantity": "320",
      "unit": "g",
      "name": "saumon fumé",
      "detail": "en tranches, 80 g par personne",
      "group": "Entrée — saumon fumé"
    },
    {
      "id": "menu-festif-fruits-de-mer-i3",
      "quantity": "120",
      "unit": "g",
      "name": "crème fraîche épaisse",
      "detail": "pour la sauce citron-aneth",
      "group": "Entrée — saumon fumé"
    },
    {
      "id": "menu-festif-fruits-de-mer-i4",
      "quantity": "2",
      "unit": "",
      "name": "tourteaux entiers cuits",
      "detail": "800 g à 1 kg CHACUN, carapaces comprises ; à partager en 4 demi-tourteaux",
      "group": "Plateau de fruits de mer"
    },
    {
      "id": "menu-festif-fruits-de-mer-i5",
      "quantity": "24",
      "unit": "",
      "name": "huîtres",
      "detail": "nº 3, 6 par personne",
      "group": "Plateau de fruits de mer"
    },
    {
      "id": "menu-festif-fruits-de-mer-i6",
      "quantity": "600",
      "unit": "g",
      "name": "crevettes roses entières cuites",
      "detail": "poids AVEC têtes et carapaces ; 150 g par personne",
      "group": "Plateau de fruits de mer"
    },
    {
      "id": "menu-festif-fruits-de-mer-i7",
      "quantity": "12",
      "unit": "",
      "name": "langoustines cuites",
      "detail": "moyennes, 3 par personne",
      "group": "Plateau de fruits de mer"
    },
    {
      "id": "menu-festif-fruits-de-mer-i8",
      "quantity": "600",
      "unit": "g",
      "name": "bulots cuits",
      "detail": "poids AVEC coquilles ; 150 g par personne",
      "group": "Plateau de fruits de mer"
    },
    {
      "id": "menu-festif-fruits-de-mer-i9",
      "quantity": "400",
      "unit": "g",
      "name": "pain de seigle",
      "detail": "pour l’entrée et le plateau réunis",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i10",
      "quantity": "60",
      "unit": "g",
      "name": "beurre demi-sel",
      "detail": "",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i11",
      "quantity": "3",
      "unit": "",
      "name": "citrons jaunes",
      "detail": "pour tout le repas",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i12",
      "quantity": "8",
      "unit": "g",
      "name": "aneth frais",
      "detail": "pour le saumon et sa sauce",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i13",
      "quantity": "120",
      "unit": "g",
      "name": "mayonnaise",
      "detail": "prête à servir",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i14",
      "quantity": "6",
      "unit": "cl",
      "name": "vinaigre de vin rouge",
      "detail": "pour le vinaigre à l’échalote",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i15",
      "quantity": "1",
      "unit": "",
      "name": "échalote",
      "detail": "pour les huîtres",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i16",
      "quantity": "",
      "unit": "",
      "name": "poivre",
      "detail": "à ajuster",
      "group": "Pain, sauces et accompagnements communs"
    }
  ],
  "steps": [
    {
      "id": "menu-festif-fruits-de-mer-s0",
      "title": "Préparer les achats et le matériel",
      "text": "Commander les tourteaux déjà cuits et demander au poissonnier de les ouvrir, de les nettoyer et de les couper en deux. Demander des crustacés et bulots cuits prêts à déguster. Prévoir une pince et une curette par convive, des piques, des rince-doigts et des récipients pour les coquilles. Respecter les consignes de conservation et les dates indiquées par le poissonnier ou sur les emballages.",
      "group": "Organisation",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s1",
      "title": "Préparer les sauces communes",
      "text": "Hacher très finement l’échalote et la mélanger au vinaigre. Mélanger la crème avec une partie de l’aneth ciselé, un peu de zeste et de jus de citron prélevés sur les citrons prévus pour tout le repas ; poivrer et goûter. Garder les sauces et la mayonnaise au réfrigérateur jusqu’au service.",
      "group": "Avant le repas",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s2",
      "title": "Servir le petit apéritif",
      "text": "Réchauffer les mini-blinis selon les indications du paquet, puis les laisser tiédir ou refroidir avant d’y répartir le tarama. Prévoir 2 mini-blinis par personne. Si vous ajoutez d’autres amuse-bouches, réduire cet apéritif pour garder de l’appétit pour le plateau.",
      "group": "Apéritif",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s3",
      "title": "Dresser l’entrée de saumon fumé",
      "text": "Répartir le saumon fumé sur 4 petites assiettes, soit 80 g par personne. Ajouter quelques brins d’aneth et un quartier de citron ; servir la crème citron-aneth à part. Présenter une partie du pain de seigle et du beurre : garder le reste pour le plateau, sans ajouter une seconde quantité aux courses.",
      "group": "Entrée",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s4",
      "title": "Préparer le plateau au dernier moment",
      "text": "Disposer les 4 demi-tourteaux, les crevettes entières, les langoustines et les bulots sur un grand plateau adapté au maintien au frais. Ouvrir les huîtres juste avant le service avec le matériel adapté, en protégeant la main, ou faire effectuer l’ouverture par un professionnel à une heure compatible avec ses consignes de conservation. Ajouter les quartiers de citron restants.",
      "group": "Plateau",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s5",
      "title": "Servir et partager",
      "text": "Par personne, prévoir un demi-tourteau, 6 huîtres, 150 g de crevettes entières, 3 langoustines et 150 g de bulots avec coquilles. Servir avec la mayonnaise, le vinaigre à l’échalote, le pain et le beurre restants. Sortir les produits de la mer au fur et à mesure plutôt que de laisser l’ensemble attendre pendant l’apéritif et l’entrée.",
      "group": "Plateau",
      "minutes": "",
      "photos": []
    }
  ],
  "originalText": "",
  "importWarning": "",
  "introducedIn": 17,
  "catalogRevision": 17,
  "updatedAt": "2026-12-28T19:00:00.000Z"
};
if(!recipes.some(r=>r.id===recipe.id)){recipes.push(recipe);await fs.writeFile(file,JSON.stringify(recipes,null,2)+'\n');}
console.log('Menu festif de fruits de mer : '+recipes.length+' recettes.');
