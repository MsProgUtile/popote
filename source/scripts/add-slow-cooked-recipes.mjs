import fs from 'node:fs/promises';
const file=new URL('../public/seeds.json',import.meta.url),recipes=JSON.parse(await fs.readFile(file,'utf8'));
const additions=[
  {
    "id": "famille-gigot-sept-heures",
    "title": "Gigot d’agneau de 7 heures et gratin dauphinois",
    "category": "Plat principal",
    "servings": 4,
    "prep": "45 min",
    "cook": "7 h + finition du gratin",
    "rest": "",
    "difficulty": "Facile",
    "equipment": "Grande cocotte avec couvercle passant au four\nFour\nGrande casserole\nPlat à gratin pouvant tenir à côté de la cocotte\nMandoline ou couteau",
    "notes": "Plat complet pour 4 portions généreuses : gigot avec os de 1,8 kg et gratin de 1,2 kg de pommes de terre. Le gratin est inclus dans la liste de courses ; ne pas ajouter une seconde fiche de gratin. La quantité réellement mangeable du gigot est inférieure à son poids avec os : les calories automatiques restent partielles.\n\nLa viande cuit 7 heures à 120 °C, cocotte fermée. Commencer le gratin environ 1 h 15 avant la fin : les pommes de terre sont d’abord précuites dans le lait et la crème pour pouvoir finir à la même température que la cocotte. Une courte finition plus chaude se fait pendant le repos du gigot. Vérifier avant de commencer que les deux récipients tiennent ensemble dans le four. Sinon, cuire le gratin dans un second four, ou l’organiser séparément ; ne pas augmenter la température de la viande pour aller plus vite.\n\nLe vin de cuisson peut être remplacé par le même volume de bouillon. Les 13 gousses d’ail se répartissent entre viande (12) et gratin (1). Le gratin dauphinois ne contient pas de fromage.",
    "source": "Création Popote pour 4 — adaptation familiale originale avec accompagnement intégré. Repère de braisage long : Académie du Goût, gigot de 7 heures, https://www.academiedugout.fr/recettes/gigot-dagneau-de-7-heures_6743_4",
    "photo": "dish-gigot-sept-heures.jpg",
    "photoCredit": "Illustration photographique générée pour Popote",
    "ingredients": [
      {
        "id": "famille-gigot-sept-heures-i0",
        "quantity": "1800",
        "unit": "g",
        "name": "gigot d’agneau avec os",
        "detail": "demander au boucher une pièce adaptée à la cocotte",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i1",
        "quantity": "250",
        "unit": "g",
        "name": "oignons",
        "detail": "épluchés et émincés",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i2",
        "quantity": "12",
        "unit": "",
        "name": "gousses d’ail",
        "detail": "non épluchées, pour confire avec le gigot",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i3",
        "quantity": "15",
        "unit": "cl",
        "name": "vin blanc sec",
        "detail": "ou le même volume de bouillon en plus",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i4",
        "quantity": "40",
        "unit": "cl",
        "name": "bouillon de volaille",
        "detail": "reconstitué, peu salé",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i5",
        "quantity": "2",
        "unit": "c. à soupe",
        "name": "huile d’olive",
        "detail": "",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i6",
        "quantity": "3",
        "unit": "",
        "name": "branches de thym",
        "detail": "",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i7",
        "quantity": "2",
        "unit": "",
        "name": "feuilles de laurier",
        "detail": "",
        "group": "Gigot et jus"
      },
      {
        "id": "famille-gigot-sept-heures-i8",
        "quantity": "1200",
        "unit": "g",
        "name": "pommes de terre à gratin",
        "detail": "poids épluché, en rondelles fines",
        "group": "Gratin dauphinois"
      },
      {
        "id": "famille-gigot-sept-heures-i9",
        "quantity": "40",
        "unit": "cl",
        "name": "crème liquide entière",
        "detail": "",
        "group": "Gratin dauphinois"
      },
      {
        "id": "famille-gigot-sept-heures-i10",
        "quantity": "40",
        "unit": "cl",
        "name": "lait entier",
        "detail": "",
        "group": "Gratin dauphinois"
      },
      {
        "id": "famille-gigot-sept-heures-i11",
        "quantity": "1",
        "unit": "",
        "name": "gousse d’ail",
        "detail": "pelée, pour le gratin",
        "group": "Gratin dauphinois"
      },
      {
        "id": "famille-gigot-sept-heures-i12",
        "quantity": "10",
        "unit": "g",
        "name": "beurre",
        "detail": "pour le plat",
        "group": "Gratin dauphinois"
      },
      {
        "id": "famille-gigot-sept-heures-i13",
        "quantity": "1",
        "unit": "pincée",
        "name": "noix de muscade",
        "detail": "",
        "group": "Gratin dauphinois"
      },
      {
        "id": "famille-gigot-sept-heures-i14",
        "quantity": "",
        "unit": "",
        "name": "sel",
        "detail": "à ajuster",
        "group": "Assaisonnement"
      },
      {
        "id": "famille-gigot-sept-heures-i15",
        "quantity": "",
        "unit": "",
        "name": "poivre",
        "detail": "à ajuster",
        "group": "Assaisonnement"
      }
    ],
    "steps": [
      {
        "id": "famille-gigot-sept-heures-s0",
        "title": "Préparer et saisir le gigot",
        "text": "Préchauffer le four à 120 °C en chaleur traditionnelle. Sécher le gigot. Chauffer l’huile dans la cocotte et le colorer sur toutes ses faces, sans brûler les sucs. Saler modérément, poivrer et réserver sur un plat.",
        "minutes": "15",
        "group": "Gigot",
        "photos": []
      },
      {
        "id": "famille-gigot-sept-heures-s1",
        "title": "Préparer le jus",
        "text": "Faire fondre les oignons dans la même cocotte quelques minutes. Déglacer avec le vin blanc et gratter les sucs. Ajouter le bouillon, les 12 gousses d’ail en chemise, le thym et le laurier. Remettre le gigot : le liquide doit former un fond de sauce, sans recouvrir complètement la viande.",
        "minutes": "8",
        "group": "Gigot",
        "photos": []
      },
      {
        "id": "famille-gigot-sept-heures-s2",
        "title": "Braiser sept heures",
        "text": "Fermer soigneusement la cocotte et enfourner pour 7 heures à 120 °C. Vérifier à mi-cuisson qu’il reste du jus ; compléter avec un peu d’eau chaude si nécessaire, puis refermer rapidement. À la fin, une fourchette doit pénétrer sans résistance et la viande se détacher facilement. Si nécessaire, prolonger un peu plutôt que d’augmenter fortement la température.",
        "minutes": "420",
        "group": "Gigot",
        "photos": []
      },
      {
        "id": "famille-gigot-sept-heures-s3",
        "title": "Précuire les pommes de terre",
        "text": "Environ 1 h 15 avant la fin du gigot, éplucher les pommes de terre et les couper en rondelles régulières de 2 à 3 mm. Ne pas les rincer après découpe. Verser lait et crème dans une grande casserole avec la gousse d’ail du gratin finement hachée, la muscade, un peu de sel et de poivre. Ajouter les pommes de terre et laisser frémir très doucement 12 à 15 minutes en les soulevant délicatement : les rondelles doivent être presque tendres.",
        "minutes": "15",
        "group": "Gratin en parallèle",
        "photos": []
      },
      {
        "id": "famille-gigot-sept-heures-s4",
        "title": "Finir le gratin à côté du gigot",
        "text": "Beurrer le plat. Transférer les pommes de terre et leur crème, sur une épaisseur raisonnable. Placer dans le four à côté de la cocotte pour les 45 à 60 dernières minutes à 120 °C. Le gratin doit finir de s’attendrir ; vérifier à la pointe d’un couteau. S’il colore trop vite, le protéger légèrement.",
        "minutes": "50",
        "group": "Gratin en parallèle",
        "photos": []
      },
      {
        "id": "famille-gigot-sept-heures-s5",
        "title": "Faire reposer et dorer",
        "text": "Sortir la cocotte quand le gigot est fondant et le laisser reposer couvert environ 20 minutes. Pendant ce temps, monter le four à 200 °C, ou utiliser brièvement le gril si le plat le permet, et dorer le gratin 5 à 10 minutes sous surveillance.",
        "minutes": "10",
        "group": "Finition",
        "photos": []
      },
      {
        "id": "famille-gigot-sept-heures-s6",
        "title": "Dégraisser le jus et servir",
        "text": "Retirer les herbes. Prélever si nécessaire le gras à la surface du jus ; faire réduire quelques minutes sur le feu si le jus est trop liquide. Écraser quelques gousses d’ail confites dans la sauce et rectifier l’assaisonnement. Effilocher le gigot ou le servir à la cuillère avec le gratin et le jus.",
        "minutes": "",
        "group": "Service",
        "photos": []
      }
    ],
    "originalText": "",
    "importWarning": "",
    "introducedIn": 20,
    "catalogRevision": 20,
    "updatedAt": "2026-12-30T18:00:00.000Z"
  },
  {
    "id": "famille-pulled-pork",
    "title": "Épaule de porc effilochée — pulled pork et purée maison",
    "category": "Plat principal",
    "servings": 4,
    "prep": "35 min",
    "cook": "8 à 10 h",
    "rest": "",
    "difficulty": "Facile",
    "equipment": "Mijoteuse adaptée à 1,5 kg de viande, selon sa notice\nGrande poêle\nCasserole pour les pommes de terre\nPetite casserole\nPresse-purée et deux fourchettes",
    "notes": "Plat complet pour 4 portions généreuses : 1,5 kg d’épaule ou d’échine de porc désossée, avec une purée faite de 1,2 kg de pommes de terre. La purée et la sauce sont intégrées aux courses. Choisir un morceau à mijoter suffisamment persillé ; un filet de porc maigre ne donne pas le même résultat.\n\nCuisson principale à la mijoteuse en position basse pendant 8 à 10 heures, selon la taille de la pièce et l’appareil. Respecter les capacités et les consignes de la notice. La viande est prête lorsqu’elle s’effiloche sans effort ; ne pas se fier uniquement à l’horloge. Variante en cocotte couverte au four : compter environ 6 à 8 heures à 130 °C, en vérifiant le liquide toutes les 2 heures et en ajoutant un peu d’eau chaude si nécessaire.\n\nLa cassonade et le ketchup apportent déjà de la douceur : goûter la sauce avant d’ajouter du sucre. Le vinaigre peut être ajusté au moment de la réduction. Le lait et les 70 g de beurre sont réservés à la purée.",
    "source": "Création Popote pour 4 — adaptation originale du porc effiloché avec sauce et purée incluses. Repères de cuisson longue : Good Food, https://www.bbcgoodfood.com/recipes/slow-cooker-pulled-pork ; Jamie Oliver, https://www.jamieoliver.com/inspiration/slow-cooker-red-roast-pulled-pork/",
    "photo": "dish-pulled-pork.jpg",
    "photoCredit": "Illustration photographique générée pour Popote",
    "ingredients": [
      {
        "id": "famille-pulled-pork-i0",
        "quantity": "1500",
        "unit": "g",
        "name": "épaule de porc",
        "detail": "désossée, ou échine, assez persillée",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i1",
        "quantity": "250",
        "unit": "g",
        "name": "oignons",
        "detail": "émincés",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i2",
        "quantity": "2",
        "unit": "",
        "name": "gousses d’ail",
        "detail": "hachées",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i3",
        "quantity": "150",
        "unit": "g",
        "name": "ketchup",
        "detail": "",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i4",
        "quantity": "5",
        "unit": "cl",
        "name": "vinaigre de cidre",
        "detail": "",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i5",
        "quantity": "15",
        "unit": "cl",
        "name": "bouillon de volaille",
        "detail": "reconstitué, peu salé",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i6",
        "quantity": "25",
        "unit": "g",
        "name": "cassonade",
        "detail": "",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i7",
        "quantity": "20",
        "unit": "g",
        "name": "moutarde",
        "detail": "",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i8",
        "quantity": "2",
        "unit": "c. à café",
        "name": "paprika fumé",
        "detail": "",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i9",
        "quantity": "1",
        "unit": "c. à café",
        "name": "cumin moulu",
        "detail": "",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i10",
        "quantity": "1",
        "unit": "c. à soupe",
        "name": "huile d’olive",
        "detail": "",
        "group": "Porc et sauce barbecue"
      },
      {
        "id": "famille-pulled-pork-i11",
        "quantity": "1200",
        "unit": "g",
        "name": "pommes de terre à purée",
        "detail": "poids épluché",
        "group": "Purée maison"
      },
      {
        "id": "famille-pulled-pork-i12",
        "quantity": "25",
        "unit": "cl",
        "name": "lait entier",
        "detail": "chaud, à ajouter progressivement",
        "group": "Purée maison"
      },
      {
        "id": "famille-pulled-pork-i13",
        "quantity": "70",
        "unit": "g",
        "name": "beurre",
        "detail": "pour la purée",
        "group": "Purée maison"
      },
      {
        "id": "famille-pulled-pork-i14",
        "quantity": "",
        "unit": "",
        "name": "sel",
        "detail": "à ajuster",
        "group": "Assaisonnement"
      },
      {
        "id": "famille-pulled-pork-i15",
        "quantity": "",
        "unit": "",
        "name": "poivre",
        "detail": "à ajuster",
        "group": "Assaisonnement"
      }
    ],
    "steps": [
      {
        "id": "famille-pulled-pork-s0",
        "title": "Assaisonner la viande",
        "text": "Mélanger paprika fumé, cumin, une partie de la cassonade, un peu de sel et de poivre. Sécher le porc puis répartir les épices sur toutes les faces.",
        "minutes": "",
        "group": "Porc",
        "photos": []
      },
      {
        "id": "famille-pulled-pork-s1",
        "title": "Colorer et préparer la sauce",
        "text": "Chauffer l’huile dans une grande poêle et dorer rapidement la viande sur toutes les faces. Répartir oignons et ail dans la mijoteuse et poser le porc dessus. Mélanger ketchup, vinaigre, bouillon, moutarde et reste de cassonade. Verser autour de la viande sans chercher à la noyer.",
        "minutes": "12",
        "group": "Porc",
        "photos": []
      },
      {
        "id": "famille-pulled-pork-s2",
        "title": "Cuire très doucement",
        "text": "Fermer la mijoteuse et cuire en position basse pendant 8 à 10 heures, en limitant les ouvertures. Commencer à vérifier la tendreté après 8 heures. La viande doit pouvoir être séparée facilement avec deux fourchettes ; si elle résiste, poursuivre la cuisson et vérifier à nouveau.",
        "minutes": "480",
        "group": "Porc",
        "photos": []
      },
      {
        "id": "famille-pulled-pork-s3",
        "title": "Cuire les pommes de terre",
        "text": "Environ 40 minutes avant de servir, éplucher les pommes de terre et les couper en morceaux de taille régulière. Les couvrir d’eau froide salée, porter à frémissement et cuire 20 à 25 minutes, jusqu’à ce qu’elles s’écrasent facilement. Égoutter et les dessécher une minute dans la casserole sur feu doux.",
        "minutes": "25",
        "group": "Purée",
        "photos": []
      },
      {
        "id": "famille-pulled-pork-s4",
        "title": "Préparer la purée",
        "text": "Chauffer le lait séparément. Écraser les pommes de terre au presse-purée, ajouter le beurre puis le lait chaud progressivement jusqu’à la texture souhaitée. Rectifier sel et poivre. Garder au chaud doucement ; éviter le mixeur qui rendrait la purée collante.",
        "minutes": "5",
        "group": "Purée",
        "photos": []
      },
      {
        "id": "famille-pulled-pork-s5",
        "title": "Effilocher le porc",
        "text": "Sortir la viande sur un plat et retirer les éventuels gros morceaux de gras restants. L’effilocher à l’aide de deux fourchettes.",
        "minutes": "",
        "group": "Finition",
        "photos": []
      },
      {
        "id": "famille-pulled-pork-s6",
        "title": "Réduire puis mélanger",
        "text": "Verser le jus et les oignons de la mijoteuse dans une casserole. Retirer le gras en surface si nécessaire et laisser réduire 10 à 20 minutes jusqu’à obtenir une sauce nappante. Goûter, ajuster l’acidité ou l’assaisonnement, puis enrober le porc avec suffisamment de sauce pour le garder moelleux. Servir sur la purée et proposer le reste de sauce à part.",
        "minutes": "15",
        "group": "Finition",
        "photos": []
      }
    ],
    "originalText": "",
    "importWarning": "",
    "introducedIn": 20,
    "catalogRevision": 20,
    "updatedAt": "2026-12-30T18:00:00.000Z"
  }
];
for(const r of additions)if(!recipes.some(saved=>saved.id===r.id))recipes.push(r);
await fs.writeFile(file,JSON.stringify(recipes,null,2)+'\n');
console.log('Deux plats longs avec accompagnements : '+recipes.length+' recettes.');
