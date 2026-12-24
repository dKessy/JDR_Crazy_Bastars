// Événements à embranchements et fins alternatives.
//
// Comment ça marche :
// - Chaque chapitre a des « événements » que le MJ déclenche.
// - Chaque événement propose des « choix ». Un joueur clique sur un choix.
// - Un choix peut demander un jet (test : { stat, dd }) : 1d20 + modificateur de la classe du joueur.
//   Il a alors un résultat « reussite » et un résultat « echec ». Sinon, il a un seul « resultat ».
// - Un résultat a un texte et des effets :
//     drapeaux : retient ce qui s'est passé (ex. { maison: 'corvan' })
//     pv       : PV gagnés/perdus par le joueur qui agit
//     pvGroupe : PV gagnés/perdus par tous les joueurs
// - « si » (tout doit correspondre) et « sauf » (rien ne doit correspondre) affichent ou cachent
//   un événement, un choix, une variante de texte ou une fin selon les drapeaux.
// - Les fins sont testées dans l'ordre : la première dont les conditions sont remplies est proposée au MJ.

const EVENEMENTS = {
  1: [
    {
      id: 'accusation',
      titre: 'Les gardes vous accusent',
      description: "Le capitaine de la garde pointe sa lame vers vous : « Ce sont eux qui ont volé le corps du roi ! »",
      choix: [
        {
          id: 'negocier', texte: 'Négocier avec le capitaine', test: { stat: 'CHA', dd: 13 },
          reussite: { texte: "Le capitaine baisse son arme. Il vous croit… et vous demande discrètement de l'aider à enquêter.", effets: { drapeaux: { gardeAmie: true } } },
          echec: { texte: 'Vos paroles sonnent faux. Vous passez la nuit au cachot, roués de coups.', effets: { pvGroupe: -2 } }
        },
        {
          id: 'fuir', texte: 'Fuir dans les ruelles', test: { stat: 'DEX', dd: 14 },
          reussite: { texte: 'Vous semez les gardes dans le dédale de la ville basse. Vous êtes libres… mais recherchés.', effets: { drapeaux: { recherches: true } } },
          echec: { texte: "Une flèche vous frôle de trop près avant que vous ne disparaissiez. Vous êtes recherchés.", effets: { pv: -4, drapeaux: { recherches: true } } }
        },
        {
          id: 'rendre', texte: 'Se rendre sans résister',
          resultat: { texte: "Au cachot, un vieux prisonnier vous murmure : « La rune du cercueil… c'est la marque des Silencieux. »", effets: { drapeaux: { indiceRune: true } } }
        }
      ]
    }
  ],
  2: [
    {
      id: 'passeur',
      titre: 'Le prix du passeur',
      description: 'Le chef des Silencieux connaît le nom du passeur. Il veut 200 pièces d\'or… que vous n\'avez pas.',
      variantes: [{ si: { indiceRune: true }, texte: 'Vous lui montrez la rune : il blêmit. Vous en savez plus qu\'il ne le pensait.' }],
      choix: [
        {
          id: 'menacer', texte: 'Le menacer', test: { stat: 'FOR', dd: 15 },
          reussite: { texte: 'Il crache le nom : « Brann, au col du Nord. » Mais les Silencieux n\'oublient jamais un affront.', effets: { drapeaux: { guildeEnnemie: true, nomPasseur: true } } },
          echec: { texte: 'Ses hommes sortent de l\'ombre. Vous fuyez, couverts de coupures, sans le nom.', effets: { pvGroupe: -3, drapeaux: { guildeEnnemie: true } } }
        },
        {
          id: 'service', texte: 'Proposer un service en échange',
          resultat: { texte: 'Il accepte : vous lui devrez une faveur. Un jour, il viendra la réclamer.', effets: { drapeaux: { detteGuilde: true, nomPasseur: true } } }
        },
        {
          id: 'denoncer', texte: 'Le dénoncer à la garde', si: { gardeAmie: true },
          resultat: { texte: 'Le capitaine fait une descente. Le chef parle sous la torture. La garde vous doit une fière chandelle.', effets: { drapeaux: { guildeEnnemie: true, nomPasseur: true, gardeAmie: true } } }
        }
      ]
    }
  ],
  3: [
    {
      id: 'choix-maison',
      titre: 'Choisir une maison',
      description: 'Les maisons Corvan (riche et généreuse) et Elsine (pauvre mais respectée) veulent votre soutien au Conseil.',
      choix: [
        { id: 'corvan', texte: 'Soutenir la maison Corvan', resultat: { texte: 'Le seigneur Corvan vous couvre d\'or. Son sourire est un peu trop large.', effets: { drapeaux: { maison: 'corvan' } } } },
        { id: 'elsine', texte: 'Soutenir la maison Elsine', resultat: { texte: 'Dame Elsine vous remercie sobrement. Ses soldats vous seront fidèles.', effets: { drapeaux: { maison: 'elsine' } } } },
        { id: 'aucune', texte: 'Ne soutenir personne', resultat: { texte: 'Vous refusez tous les pots-de-vin. Les deux maisons se méfient désormais de vous.', effets: { drapeaux: { maison: 'aucune' } } } }
      ]
    },
    {
      id: 'assassin',
      titre: "L'assassin du bal masqué",
      description: 'Pendant le bal, vous repérez une lame qui brille sous un masque, juste derrière Dame Elsine.',
      choix: [
        {
          id: 'intercepter', texte: "Intercepter l'assassin", test: { stat: 'DEX', dd: 15 },
          reussite: { texte: "Vous le désarmez. Sur lui : une bourse marquée du blason… des Corvan.", effets: { drapeaux: { elsineSauvee: true, traitreConnu: true } } },
          echec: { texte: 'Il vous blesse et s\'enfuit. Dame Elsine est grièvement blessée.', effets: { pv: -5, drapeaux: { elsineBlessee: true } } }
        },
        {
          id: 'laisser', texte: 'Ne rien faire',
          resultat: { texte: 'Un cri. Dame Elsine s\'effondre. Le Conseil sombre dans le chaos.', effets: { drapeaux: { elsineMorte: true } } }
        }
      ]
    }
  ],
  4: [
    {
      id: 'embuscade-silencieux',
      titre: 'La vengeance des Silencieux',
      si: { guildeEnnemie: true },
      description: 'Dans la forêt, des silhouettes encapuchonnées vous encerclent. Les Silencieux n\'ont pas oublié.',
      choix: [
        {
          id: 'combattre', texte: 'Combattre', test: { stat: 'FOR', dd: 14 },
          reussite: { texte: 'Les assassins tombent un à un. Le dernier fuit en jurant.', effets: {} },
          echec: { texte: 'Le combat est rude. Vous vous en sortez, à bout de souffle.', effets: { pvGroupe: -4 } }
        },
        {
          id: 'cacher', texte: 'Se cacher dans les fourrés', test: { stat: 'DEX', dd: 13 },
          reussite: { texte: 'Ils passent à un mètre de vous sans vous voir.', effets: {} },
          echec: { texte: 'Une branche craque. Une volée de dagues vous accueille.', effets: { pvGroupe: -3 } }
        }
      ]
    },
    {
      id: 'dryade',
      titre: 'La dryade enchaînée',
      description: 'Au cœur de la forêt, une dryade est enchaînée à son arbre par des chaînes d\'argent. Elle vous supplie.',
      choix: [
        {
          id: 'liberer', texte: 'Briser les chaînes', test: { stat: 'FOR', dd: 14 },
          reussite: { texte: '« Je n\'oublierai pas. Quand l\'ombre viendra, la forêt répondra. »', effets: { drapeaux: { allieDryade: true } } },
          echec: { texte: 'Les chaînes résistent et vous brûlent les mains. La dryade pleure.', effets: { pv: -3 } }
        },
        {
          id: 'dissiper', texte: 'Dissiper la magie des chaînes', test: { stat: 'INT', dd: 13 },
          reussite: { texte: 'Les chaînes tombent en poussière. La dryade vous offre une graine d\'argent.', effets: { drapeaux: { allieDryade: true } } },
          echec: { texte: 'La magie vous renvoie un choc violent.', effets: { pv: -4 } }
        },
        { id: 'ignorer', texte: "L'ignorer", resultat: { texte: 'Ses sanglots vous suivent longtemps dans la brume.', effets: {} } }
      ]
    }
  ],
  5: [
    {
      id: 'revelation',
      titre: 'Le sang royal',
      description: 'Aldric pose la main sur l\'un de vous : « Toi. Tu as les yeux de ta mère… et mon sang. » Le bâtard royal doit décider.',
      choix: [
        { id: 'accepter', texte: 'Accepter son héritage', resultat: { texte: 'Le bâtard se redresse. Le sang des rois coule dans ses veines, et il l\'assume.', effets: { drapeaux: { batard: 'accepte' } } } },
        { id: 'renier', texte: 'Renier ce sang maudit', resultat: { texte: '« Je ne suis pas ton fils. » Aldric baisse les yeux.', effets: { drapeaux: { batard: 'renie' } } } },
        { id: 'cacher', texte: 'Garder le secret', resultat: { texte: 'Le groupe jure de ne rien dire. Mais le démon, lui, sait.', effets: { drapeaux: { batard: 'cache' } } } }
      ]
    },
    {
      id: 'siege',
      titre: 'Le siège du monastère',
      description: 'Des cultistes de Vharzul encerclent le monastère. Ils veulent Aldric.',
      variantes: [{ si: { maison: 'elsine' }, texte: 'Au loin, une bannière : les soldats d\'Elsine arrivent en renfort !' }],
      choix: [
        {
          id: 'defendre', texte: 'Défendre les remparts', test: { stat: 'CON', dd: 14 },
          reussite: { texte: 'Les cultistes refluent. Aldric est sauf.', effets: { drapeaux: { aldricVivant: true } } },
          echec: { texte: 'Les cultistes percent vos lignes et emportent Aldric dans la nuit.', effets: { pvGroupe: -4, drapeaux: { aldricCapture: true } } }
        },
        {
          id: 'renforts', texte: 'Tenir avec les soldats d\'Elsine', si: { maison: 'elsine' },
          resultat: { texte: 'Ensemble, vous brisez le siège. Aldric est sauf.', effets: { drapeaux: { aldricVivant: true } } }
        },
        {
          id: 'livrer', texte: 'Livrer Aldric aux cultistes',
          resultat: { texte: 'Les cultistes repartent avec le vieux roi. Un silence glacé tombe sur le groupe.', effets: { drapeaux: { aldricLivre: true } } }
        }
      ]
    }
  ],
  6: [
    {
      id: 'portes-de-fer',
      titre: 'Les Portes de Fer',
      description: 'Une énigme est gravée en nain : « Je suis forgé sans feu, je lie sans chaîne, je brûle sans flamme. »',
      choix: [
        {
          id: 'resoudre', texte: 'Résoudre l\'énigme (réponse : une promesse)', test: { stat: 'INT', dd: 12 },
          reussite: { texte: 'Les portes s\'ouvrent dans un grondement.', effets: {} },
          echec: { texte: 'Un piège se déclenche : de l\'huile brûlante !', effets: { pvGroupe: -3 } }
        },
        {
          id: 'forcer', texte: 'Forcer les portes', test: { stat: 'FOR', dd: 17 },
          reussite: { texte: 'Les portes cèdent. L\'écho résonne dans toute la forteresse… quelque chose s\'éveille.', effets: {} },
          echec: { texte: 'Vous vous épuisez contre le fer. Il faudra trouver une autre voie.', effets: { pvGroupe: -2 } }
        }
      ]
    },
    {
      id: 'contrat',
      titre: 'Le Contrat de Sang',
      description: 'Sur un autel d\'obsidienne repose le contrat, écrit en lettres de sang qui palpitent encore.',
      choix: [
        { id: 'detruire', texte: 'Détruire le contrat', resultat: { texte: 'Le parchemin hurle en brûlant. Quelque part, Vharzul rugit de colère.', effets: { drapeaux: { contrat: 'detruit' } } } },
        { id: 'garder', texte: 'Garder le contrat', resultat: { texte: 'Le contrat est tiède dans votre sac. Il murmure la nuit.', effets: { drapeaux: { contrat: 'garde' } } } },
        {
          id: 'etudier', texte: 'Étudier le contrat avant de décider', test: { stat: 'INT', dd: 16 },
          reussite: { texte: 'Une seconde signature, plus ancienne, apparaît sous celle de Vharzul. Le démon lui-même a un maître…', effets: { drapeaux: { secretAncien: true, contrat: 'detruit' } } },
          echec: { texte: 'Les lettres de sang vous brûlent les yeux. Vous détruisez le contrat, aveuglé.', effets: { pv: -4, drapeaux: { contrat: 'detruit' } } }
        }
      ]
    }
  ],
  7: [
    {
      id: 'vharzul',
      titre: 'Vharzul réclame son dû',
      description: 'Dans la cathédrale, le démon se dresse au-dessus de l\'autel : « Le sang du roi m\'appartient. »',
      variantes: [
        { si: { allieDryade: true }, texte: 'Des racines percent le dallage : la dryade tient sa promesse et entrave le démon.' },
        { si: { contrat: 'garde' }, texte: 'Le contrat dans votre sac se met à brûler : Vharzul le sent.' },
        { si: { aldricCapture: true }, texte: 'Aldric est enchaîné aux pieds du démon, à peine vivant.' }
      ],
      choix: [
        {
          id: 'combattre', texte: 'Combattre Vharzul', test: { stat: 'FOR', dd: 16 },
          reussite: { texte: 'Votre lame transperce le cœur du démon. Il se dissout en cendres.', effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: 'Vharzul vous projette contre un pilier. Le combat continue…', effets: { pvGroupe: -5 } }
        },
        {
          id: 'bannir', texte: 'Le bannir par la foi ou la magie', test: { stat: 'SAG', dd: 15 },
          reussite: { texte: 'Une lumière aveuglante renvoie Vharzul dans les abysses.', effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: 'Le démon éclate de rire. Votre prière se brise.', effets: { pv: -5 } }
        },
        {
          id: 'sacrifice', texte: 'Le bâtard royal s\'offre en sacrifice', si: { batard: 'accepte' },
          resultat: { texte: 'Le bâtard s\'avance et tend son sang. Le pacte est payé. Vharzul disparaît, emportant votre ami.', effets: { drapeaux: { sacrifice: true, vharzulVaincu: true } } }
        },
        {
          id: 'aldric', texte: 'Aldric paie lui-même sa dette', si: { aldricVivant: true },
          resultat: { texte: 'Le vieux roi s\'avance : « C\'est ma dette, pas la leur. » Il disparaît avec le démon.', effets: { drapeaux: { aldricSacrifie: true, vharzulVaincu: true } } }
        },
        {
          id: 'pacte', texte: 'Proposer un nouveau pacte à Vharzul',
          resultat: { texte: 'Le démon sourit. « Enfin des mortels raisonnables. » Le pouvoir vous envahit… à un prix que vous paierez plus tard.', effets: { drapeaux: { pacte: true } } }
        },
        {
          id: 'fuir', texte: 'Fuir la cathédrale',
          resultat: { texte: 'Vous fuyez tandis que la capitale brûle derrière vous.', effets: { drapeaux: { fuite: true } } }
        }
      ]
    }
  ]
};

const FINS = [
  {
    id: 'dechire', titre: 'Le Royaume Déchiré', si: { fuite: true },
    texte: 'Sans roi ni héros, les maisons nobles se jettent les unes sur les autres. Le royaume sombre dans la guerre civile. Peut-être reviendrez-vous un jour réparer ce que vous avez abandonné…'
  },
  {
    id: 'pacte', titre: 'Le Nouveau Pacte', si: { pacte: true },
    texte: 'Vous régnez désormais dans l\'ombre, avec des pouvoirs que nul mortel ne devrait posséder. Chaque nuit, Vharzul murmure à votre oreille. Un jour, il viendra réclamer son dû.'
  },
  {
    id: 'sacrifice', titre: 'Le Sacrifice', si: { sacrifice: true },
    texte: 'Le bâtard royal a payé la dette de son père. On grave son nom sur les portes de la capitale, et chaque année, le peuple allume des feux en son honneur.'
  },
  {
    id: 'redemption', titre: 'La Rédemption d\'Aldric', si: { aldricSacrifie: true },
    texte: 'Le vieux roi a racheté sa faute. Sa lignée est libre. Le royaume, enfin apaisé, se choisit un nouveau souverain sans démon ni dette.'
  },
  {
    id: 'secret', titre: 'La Fin Secrète', si: { secretAncien: true, vharzulVaincu: true },
    texte: 'Vharzul est vaincu, mais la seconde signature du contrat brûle encore dans vos mémoires. Quelque chose de plus ancien a tiré les ficelles… et il vous a remarqués. (Suite dans une prochaine campagne !)'
  },
  {
    id: 'ombre', titre: 'Le Régent de l\'Ombre', si: { maison: 'corvan', vharzulVaincu: true },
    sauf: { traitreConnu: true },
    texte: 'Le seigneur Corvan est couronné régent grâce à votre soutien. Trop tard, vous comprenez que c\'est lui qui payait les assassins. Le royaume est sauvé du démon… mais pas des hommes.'
  },
  {
    id: 'roi-batard', titre: 'Le Roi Bâtard', si: { batard: 'accepte', vharzulVaincu: true },
    texte: 'Le bâtard royal monte sur le trône, entouré de ses compagnons. Le premier roi sans pacte depuis quarante ans. Les bardes chanteront longtemps l\'histoire des Crazy Bastards.'
  },
  {
    id: 'republique', titre: 'La République des Cendres', si: { vharzulVaincu: true },
    texte: 'Las des rois et de leurs pactes, vous brûlez la couronne devant le peuple. Un conseil élu gouverne désormais le royaume. L\'avenir est incertain, mais il est libre.'
  },
  {
    id: 'defaite', titre: 'Les Ténèbres', si: {},
    texte: 'Vharzul n\'a pas été vaincu. Le démon règne sur une capitale en cendres, et la légende des héros s\'achève dans le silence.'
  }
];

module.exports = { EVENEMENTS, FINS };
