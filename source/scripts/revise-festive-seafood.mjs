import fs from 'node:fs/promises';
const file=new URL('../public/seeds.json',import.meta.url),baseline=new URL('../public/catalog-legacy.json',import.meta.url);
const recipes=JSON.parse(await fs.readFile(file,'utf8')),legacy=JSON.parse(await fs.readFile(baseline,'utf8'));
const next={
  "id": "menu-festif-fruits-de-mer",
  "title": "Menu festif de fruits de mer",
  "category": "Plat principal",
  "servings": 4,
  "prep": "1 h",
  "cook": "20 à 25 min",
  "rest": "",
  "difficulty": "Facile",
  "equipment": "Grand plateau à fruits de mer\nAssiette pour le saumon\nCouteau à huîtres et protection adaptée\nPinces à crustacés et curettes\nPetits bols pour les sauces\nFour\nMoule à 8 mini-muffins ou mini-quiches\nSaladier et fouet\nPlateau à fromages",
  "notes": "Menu complet et généreux pour 4 personnes : un petit apéritif de 2 mini-blinis au tarama et 2 mini-quiches aux fruits de mer sans pâte par personne, une entrée de saumon fumé (80 g par personne) avec pain de mie brioché, puis le plateau de fruits de mer et un plateau de cinq fromages. Ne pas ajouter en plus une autre fiche de plateau complet dans les courses.\n\nLe plateau contient 12 huîtres AU TOTAL pour 4 personnes, soit 3 par personne. Pour compenser leur réduction par rapport au menu initial, les crevettes entières passent de 600 g à 1 kg au total (250 g par personne). Les 100 g de fruits de mer décortiqués des mini-quiches sont distincts des crevettes entières du plateau.\n\nLes poids des crevettes du plateau et des bulots sont des poids achetés AVEC carapaces ou coquilles. Pour les tourteaux, compter 2 pièces entières de 800 g à 1 kg chacune pour 4 personnes, soit un demi-crabe par personne ; ce poids n’est pas celui de la chair. Repère d’achat prudent : environ 20 à 25 % de chair récupérable pour un tourteau entier, avec de fortes variations selon le remplissage et les parties récupérées. Pour un crabe de 1 kg partagé à deux, cela représente environ 100 à 125 g de chair par personne ; la chair blanche seule donne moins.\n\nLe saumon s’accompagne de 200 g de pain de mie brioché pour 4. Les 300 g de pain de seigle sont réservés au plateau de fruits de mer et aux fromages : chaque pain figure une seule fois dans les courses. Les 60 g de beurre demi-sel comprennent 5 g pour les moules. La crème se répartit entre les mini-quiches (80 g) et la sauce citron-aneth (120 g), soit 200 g dans les courses pour 4 personnes. Les 3 citrons et les 8 g d’aneth servent à l’ensemble du menu.\n\nPlateau de cinq fromages : 300 g AU TOTAL pour 4 personnes, soit 75 g par personne après ce repas généreux. Répartir en cinq portions de 60 g : camembert, comté, bûche de chèvre, roquefort et pont-l’évêque. Toutes les quantités de fromage sont exprimées en grammes et se recalculent avec le nombre de convives : il ne s’agit pas de cinq fromages entiers à acheter.\n\nLe tarama, la mayonnaise et les crustacés du plateau sont achetés prêts à servir. Les mini-quiches se préparent à la maison avec un mélange de fruits de mer déjà cuit et décortiqué ; suivre les indications du paquet pour une éventuelle décongélation et bien égoutter. Les bigorneaux restent une option, non ajoutée à la liste de base. Les boissons et le dessert ne sont pas inclus. Les calories automatiques restent partielles pour les coquillages et crustacés entiers.",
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
      "id": "menu-festif-fruits-de-mer-i17",
      "quantity": "100",
      "unit": "g",
      "name": "mélange de fruits de mer cuit et décortiqué",
      "detail": "poids net égoutté, prêt à consommer ; crevettes, moules et calamars en petits morceaux",
      "group": "Apéritif — 8 mini-quiches aux fruits de mer sans pâte"
    },
    {
      "id": "menu-festif-fruits-de-mer-i18",
      "quantity": "1",
      "unit": "",
      "name": "œuf",
      "detail": "pour les 8 mini-quiches",
      "group": "Apéritif — 8 mini-quiches aux fruits de mer sans pâte"
    },
    {
      "id": "menu-festif-fruits-de-mer-i19",
      "quantity": "80",
      "unit": "g",
      "name": "crème fraîche épaisse",
      "detail": "pour les mini-quiches ; s’ajoute à la crème de la sauce du saumon",
      "group": "Apéritif — 8 mini-quiches aux fruits de mer sans pâte"
    },
    {
      "id": "menu-festif-fruits-de-mer-i20",
      "quantity": "5",
      "unit": "cl",
      "name": "lait",
      "detail": "pour les mini-quiches",
      "group": "Apéritif — 8 mini-quiches aux fruits de mer sans pâte"
    },
    {
      "id": "menu-festif-fruits-de-mer-i21",
      "quantity": "15",
      "unit": "g",
      "name": "farine",
      "detail": "pour les mini-quiches sans pâte",
      "group": "Apéritif — 8 mini-quiches aux fruits de mer sans pâte"
    },
    {
      "id": "menu-festif-fruits-de-mer-i22",
      "quantity": "20",
      "unit": "g",
      "name": "emmental râpé",
      "detail": "pour les mini-quiches",
      "group": "Apéritif — 8 mini-quiches aux fruits de mer sans pâte"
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
      "id": "menu-festif-fruits-de-mer-i23",
      "quantity": "200",
      "unit": "g",
      "name": "pain de mie brioché",
      "detail": "environ 50 g par personne pour le saumon fumé",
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
      "quantity": "12",
      "unit": "",
      "name": "huîtres",
      "detail": "nº 3, 3 par personne ; 12 au total pour 4",
      "group": "Plateau de fruits de mer"
    },
    {
      "id": "menu-festif-fruits-de-mer-i6",
      "quantity": "1000",
      "unit": "g",
      "name": "crevettes roses entières cuites",
      "detail": "poids AVEC têtes et carapaces ; 250 g par personne, pour compenser la réduction des huîtres",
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
      "quantity": "300",
      "unit": "g",
      "name": "pain de seigle",
      "detail": "pour le plateau de fruits de mer et les fromages ; le saumon a son pain de mie brioché",
      "group": "Pain, sauces et accompagnements communs"
    },
    {
      "id": "menu-festif-fruits-de-mer-i10",
      "quantity": "60",
      "unit": "g",
      "name": "beurre demi-sel",
      "detail": "dont 5 g pour les moules des mini-quiches, le reste pour la table",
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
    },
    {
      "id": "menu-festif-fruits-de-mer-i24",
      "quantity": "60",
      "unit": "g",
      "name": "camembert",
      "detail": "",
      "group": "Plateau de cinq fromages — 300 g au total"
    },
    {
      "id": "menu-festif-fruits-de-mer-i25",
      "quantity": "60",
      "unit": "g",
      "name": "comté",
      "detail": "",
      "group": "Plateau de cinq fromages — 300 g au total"
    },
    {
      "id": "menu-festif-fruits-de-mer-i26",
      "quantity": "60",
      "unit": "g",
      "name": "bûche de chèvre",
      "detail": "",
      "group": "Plateau de cinq fromages — 300 g au total"
    },
    {
      "id": "menu-festif-fruits-de-mer-i27",
      "quantity": "60",
      "unit": "g",
      "name": "roquefort",
      "detail": "",
      "group": "Plateau de cinq fromages — 300 g au total"
    },
    {
      "id": "menu-festif-fruits-de-mer-i28",
      "quantity": "60",
      "unit": "g",
      "name": "pont-l’évêque",
      "detail": "",
      "group": "Plateau de cinq fromages — 300 g au total"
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
      "id": "menu-festif-fruits-de-mer-s6",
      "title": "Préparer l’appareil des mini-quiches",
      "text": "Préchauffer le four à 180 °C. Égoutter très soigneusement le mélange de fruits de mer déjà cuit, l’éponger et le couper en petits morceaux. Pour 8 mini-quiches, fouetter l’œuf avec les 80 g de crème destinés à l’apéritif, le lait et la farine. Incorporer l’emmental râpé et les fruits de mer. Ajouter un peu d’aneth prélevé sur la quantité commune et poivrer ; les fruits de mer et le fromage apportent déjà du sel.",
      "group": "Apéritif — mini-quiches",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s7",
      "title": "Cuire les mini-quiches sans pâte",
      "text": "Beurrer les 8 petites empreintes avec les 5 g de beurre prélevés sur la quantité commune, sauf si le moule ne le nécessite pas. Répartir la préparation sans remplir à ras bord. Cuire 20 à 25 minutes à 180 °C, jusqu’à ce que les mini-quiches soient prises au centre et légèrement dorées. Laisser reposer quelques minutes avant de démouler. Servir tièdes à l’apéritif.",
      "group": "Apéritif — mini-quiches",
      "minutes": "25",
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
      "text": "Réchauffer les mini-blinis selon les indications du paquet, puis les laisser tiédir ou refroidir avant d’y répartir le tarama. Servir 2 mini-blinis et 2 mini-quiches aux fruits de mer par personne.",
      "group": "Apéritif",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s3",
      "title": "Dresser l’entrée de saumon fumé",
      "text": "Répartir le saumon fumé sur les assiettes, soit 80 g par personne pour la base de 4. Ajouter quelques brins d’aneth et un quartier de citron ; servir la crème citron-aneth à part. Présenter le pain de mie brioché, légèrement toasté si souhaité, et une partie du beurre. Réserver le pain de seigle au plateau et aux fromages.",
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
      "text": "Par personne, prévoir un demi-tourteau, 3 huîtres, 250 g de crevettes entières, 3 langoustines et 150 g de bulots avec coquilles. Servir avec la mayonnaise, le vinaigre à l’échalote et une partie du pain de seigle et du beurre. Garder du pain pour les fromages. Sortir les produits de la mer au fur et à mesure plutôt que de laisser l’ensemble attendre pendant l’apéritif et l’entrée.",
      "group": "Plateau",
      "minutes": "",
      "photos": []
    },
    {
      "id": "menu-festif-fruits-de-mer-s8",
      "title": "Présenter le plateau de cinq fromages",
      "text": "Après les fruits de mer, présenter les cinq fromages en portions pesées. Pour 4 personnes : 60 g de camembert, 60 g de comté, 60 g de bûche de chèvre, 60 g de roquefort et 60 g de pont-l’évêque, soit 300 g au total. Il ne faut pas acheter cinq pièces entières. Adapter les poids à ceux affichés dans les ingrédients lorsque le nombre de convives change. Servir avec le pain de seigle réservé ; sortir les fromages selon les indications du fromager et la température de la pièce.",
      "group": "Fromages",
      "minutes": "",
      "photos": []
    }
  ],
  "originalText": "",
  "importWarning": "",
  "introducedIn": 17,
  "catalogRevision": 18,
  "updatedAt": "2026-12-28T20:00:00.000Z"
};
const index=recipes.findIndex(r=>r.id===next.id);if(index<0)throw Error('Menu public absent');
if(recipes[index].catalogRevision!==18){
 if(recipes[index].catalogRevision!==17)throw Error('Révision de menu inattendue');
 if(!legacy.some(r=>r.id===next.id))legacy.push(structuredClone(recipes[index]));
 recipes[index]=next;
 await fs.writeFile(file,JSON.stringify(recipes,null,2)+'\n');
 await fs.writeFile(baseline,JSON.stringify(legacy,null,2)+'\n');
}
console.log('Menu corrigé : mini-quiches, pain brioché, 12 huîtres, 1 kg crevettes, 5 fromages = 300 g pour 4.');
