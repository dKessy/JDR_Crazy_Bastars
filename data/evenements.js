// Événements à embranchements et fins alternatives.
//
// Comment ça marche :
// - Chaque chapitre a des « événements » que le MJ déclenche.
// - Chaque événement propose des « choix ». Un joueur clique sur un choix.
// - Un choix peut demander un jet (test : { stat, dd }) : 1d20 + modificateur de la classe du joueur.
//   Il a alors un résultat « reussite » et un résultat « echec ». Sinon, il a un seul « resultat ».
// - Un résultat a un texte et des effets :
//     drapeaux : retient ce qui s'est passé (ex. { maison: 'varrec' })
//     pv       : PV gagnés/perdus par le joueur qui agit
//     pvGroupe : PV gagnés/perdus par tous les joueurs
// - « si » (tout doit correspondre) et « sauf » (rien ne doit correspondre) affichent ou cachent
//   un événement, un choix, une variante de texte ou une fin selon les drapeaux.
// - Les fins sont testées dans l'ordre : la première dont les conditions sont remplies est proposée au MJ.

const EVENEMENTS = {
  // ---------- Chapitre 1 : Le Cercueil Vide ----------
  1: [
    {
      id: 'accusation',
      titre: 'Le capitaine Brennart vous accuse',
      description: "Le capitaine Brennart pointe sa lame vers vous : « Ce sont eux qui ont volé le corps du roi ! Arrêtez-les ! »",
      choix: [
        {
          id: 'negocier', texte: 'Convaincre Brennart de votre innocence', test: { stat: 'CHA', dd: 13 },
          reussite: { texte: "Brennart hésite, puis baisse son arme. « Si vous mentez, je vous pendrai moi-même. » Il vous laisse enquêter… sous sa surveillance.", effets: { drapeaux: { gardeAmie: true } } },
          echec: { texte: 'Vos paroles sonnent faux. Les gardes vous rouent de coups avant de vous jeter au cachot.', effets: { pvGroupe: -2 } }
        },
        {
          id: 'fuir', texte: 'Fuir dans les ruelles de Valcendre', test: { stat: 'DEX', dd: 14 },
          reussite: { texte: 'Vous semez les gardes dans le dédale de la ville basse. Libres… mais recherchés.', effets: { drapeaux: { recherches: true } } },
          echec: { texte: 'Une flèche vous frôle de trop près avant que vous ne disparaissiez. Vous êtes recherchés.', effets: { pv: -4, drapeaux: { recherches: true } } }
        },
        {
          id: 'rendre', texte: 'Se rendre sans résister',
          resultat: { texte: "Au cachot, le maître-espion Orvane vient vous voir. Il vous fait libérer en échange d'une enquête discrète, et vous montre la rune gravée dans le cercueil.", effets: { drapeaux: { indiceRune: true } } }
        }
      ]
    }
  ],

  // ---------- Chapitre 2 : Les Bas-Fonds de Valcendre ----------
  2: [
    {
      id: 'mere-corbeau',
      titre: 'Le prix de la Mère Corbeau',
      description: "La Mère Corbeau, aveugle, tourne la tête vers vous. « Le nom du passeur ? 200 pièces d'or. Ou un service. »",
      variantes: [{ si: { indiceRune: true }, texte: "Vous lui décrivez la rune du cercueil. Ses mains se crispent : « Ce symbole… Varrec. Prenez garde. »" }],
      choix: [
        {
          id: 'menacer', texte: 'La menacer', test: { stat: 'FOR', dd: 15 },
          reussite: { texte: "Elle sourit sans peur et lâche : « Fenwick. » Mais les Silencieux n'oublient jamais un affront.", effets: { drapeaux: { guildeEnnemie: true } } },
          echec: { texte: "Ses hommes sortent de l'ombre. Vous fuyez, couverts de coupures, sans le nom.", effets: { pvGroupe: -3, drapeaux: { guildeEnnemie: true } } }
        },
        {
          id: 'service', texte: 'Accepter de voler le registre de l\'usurier',
          resultat: { texte: 'Vous volez le registre de la maison Varrec. La Mère Corbeau tient parole : « Fenwick. Au Rat Pendu. » La Guilde vous considère comme des amis.', effets: { drapeaux: { allieGuilde: true } } }
        },
        {
          id: 'denoncer', texte: 'La dénoncer au capitaine Brennart', si: { gardeAmie: true },
          resultat: { texte: "Brennart fait une descente dans les égouts. Le nom de Fenwick est trouvé dans les papiers saisis. Les Silencieux jurent de se venger.", effets: { drapeaux: { guildeEnnemie: true, gardeAmie: true } } }
        }
      ]
    },
    {
      id: 'fenwick',
      titre: 'Fenwick sur les toits',
      description: "Fenwick vous aperçoit et s'enfuit par la fenêtre. Sur les toits, une ombre le suit aussi : Grisk le rat-garou.",
      choix: [
        {
          id: 'rattraper', texte: 'Le rattraper avant Grisk', test: { stat: 'DEX', dd: 14 },
          reussite: { texte: "Vous plaquez Fenwick derrière une cheminée juste avant que Grisk ne bondisse. Il avoue tout : il a conduit le roi, déguisé, vers le nord.", effets: { drapeaux: { fenwickSauve: true } } },
          echec: { texte: "Trop tard : Grisk égorge Fenwick sous vos yeux. Sur le corps, une lettre au sceau Varrec : « Trouvez le sang. »", effets: { drapeaux: { fenwickMort: true } } }
        },
        {
          id: 'pister', texte: 'Pister Grisk jusqu\'à son repaire', test: { stat: 'SAG', dd: 13 },
          reussite: { texte: "Vous suivez l'odeur du rat-garou jusqu'aux égouts profonds, où vous découvrez l'or de Varrec qui paie les brigands.", effets: { drapeaux: { preuveVarrec: true } } },
          echec: { texte: 'Vous vous perdez dans les égouts et tombez dans un nid de rats géants.', effets: { pvGroupe: -2 } }
        }
      ]
    }
  ],

  // ---------- Chapitre 3 : Le Bal des Cinq Maisons ----------
  3: [
    {
      id: 'offres',
      titre: 'Les offres des maisons',
      description: "Lord Cassius Varrec vous offre de l'or et des terres. La duchesse Elmira n'offre que sa parole. Les autres maisons observent.",
      choix: [
        { id: 'varrec', texte: 'Accepter l\'offre de Varrec', resultat: { texte: "Varrec vous serre la main. Sa peau est étrangement brûlante. « Nous ferons de grandes choses ensemble. »", effets: { drapeaux: { maison: 'varrec' } } } },
        { id: 'elmira', texte: 'Soutenir la duchesse Elmira', resultat: { texte: "La duchesse vous remercie sobrement. « Je n'oublie jamais mes amis. » Ses soldats vous seront fidèles.", effets: { drapeaux: { maison: 'elmira' } } } },
        { id: 'aucune', texte: 'Refuser toutes les offres', resultat: { texte: 'Vous refusez tous les pots-de-vin. Les maisons se méfient désormais de vous.', effets: { drapeaux: { maison: 'aucune' } } } }
      ]
    },
    {
      id: 'assassin',
      titre: "Minuit : l'Ombre Pâle frappe",
      description: "Pendant le discours, une silhouette masquée surgit de la galerie, lame tendue vers la duchesse Elmira.",
      variantes: [
        { si: { maison: 'varrec' }, texte: "Varrec croise votre regard et secoue lentement la tête : ne bougez pas." },
        { si: { preuveVarrec: true }, texte: "Vous reconnaissez le manteau : c'est l'homme qui payait les brigands avec l'or de Varrec." }
      ],
      choix: [
        {
          id: 'intercepter', texte: "Intercepter l'assassin", test: { stat: 'DEX', dd: 15 },
          reussite: { texte: "Vous désarmez l'Ombre Pâle. Sur lui : une bourse marquée du blason Varrec. Toute la salle l'a vu.", effets: { drapeaux: { elmiraSauvee: true, traitreConnu: true } } },
          echec: { texte: "L'Ombre Pâle vous blesse et s'enfuit. La duchesse est empoisonnée, mais vivante.", effets: { pv: -5, drapeaux: { elmiraBlessee: true } } }
        },
        {
          id: 'soigner', texte: 'Laisser frapper et sauver la duchesse ensuite', test: { stat: 'SAG', dd: 14 },
          reussite: { texte: 'Vous neutralisez le poison à temps. La duchesse survit, et sait qui l\'a sauvée.', effets: { drapeaux: { elmiraSauvee: true } } },
          echec: { texte: 'Le poison est trop puissant. La duchesse Elmira meurt dans vos bras.', effets: { drapeaux: { elmiraMorte: true } } }
        },
        {
          id: 'laisser', texte: 'Ne rien faire',
          resultat: { texte: "Un cri. La duchesse s'effondre. Dans le chaos, Varrec se fait acclamer comme seul candidat sérieux.", effets: { drapeaux: { elmiraMorte: true } } }
        }
      ]
    }
  ],

  // ---------- Chapitre 4 : La Route de Brumeval ----------
  4: [
    {
      id: 'embuscade-silencieux',
      titre: 'La vengeance des Silencieux',
      si: { guildeEnnemie: true },
      description: "À l'orée de la forêt, des silhouettes encapuchonnées vous encerclent. La Mère Corbeau n'oublie jamais un affront.",
      choix: [
        {
          id: 'combattre', texte: 'Combattre', test: { stat: 'FOR', dd: 14 },
          reussite: { texte: 'Les assassins tombent un à un. Le dernier fuit en jurant.', effets: {} },
          echec: { texte: 'Le combat est rude. Vous vous en sortez, à bout de souffle.', effets: { pvGroupe: -4 } }
        },
        {
          id: 'cacher', texte: 'Se cacher dans la brume', test: { stat: 'DEX', dd: 13 },
          reussite: { texte: 'Ils passent à un mètre de vous sans vous voir.', effets: {} },
          echec: { texte: 'Une branche craque. Une volée de dagues vous accueille.', effets: { pvGroupe: -3 } }
        }
      ]
    },
    {
      id: 'sylwen',
      titre: 'La dryade Sylwen',
      description: "Une femme à la peau d'écorce sort d'un chêne millénaire. « Promettez de chasser les loups de Morvak, et je vous ouvrirai un chemin sûr. »",
      choix: [
        { id: 'promettre', texte: 'Promettre de chasser les loups', resultat: { texte: 'Les branches s\'écartent devant vous. « Tenez parole, mortels. »', effets: { drapeaux: { promesseSylwen: true } } } },
        {
          id: 'refuser', texte: 'Refuser et traverser seuls', test: { stat: 'SAG', dd: 15 },
          reussite: { texte: 'Vous trouvez votre chemin malgré la brume.', effets: {} },
          echec: { texte: 'Vous tournez en rond des jours durant. La faim et le froid vous épuisent.', effets: { pvGroupe: -3 } }
        }
      ]
    },
    {
      id: 'morvak',
      titre: 'Morvak, le protecteur de Chênegris',
      description: "Le « protecteur » du village se révèle : Morvak, un loup-garou aux yeux humains, entouré de sa meute.",
      choix: [
        {
          id: 'liberer', texte: 'Briser sa malédiction', test: { stat: 'SAG', dd: 15 },
          reussite: { texte: 'La marque du démon s\'efface. Morvak redevient un homme et pleure. Les loups se dispersent.', effets: { drapeaux: { loupsChasses: true, morvakLibere: true } } },
          echec: { texte: 'La malédiction résiste. Morvak entre en rage et vous lacère avant de fuir.', effets: { pv: -6 } }
        },
        {
          id: 'tuer', texte: 'L\'abattre', test: { stat: 'FOR', dd: 15 },
          reussite: { texte: 'Morvak tombe sous vos armes. Sans chef, la meute s\'enfuit.', effets: { drapeaux: { loupsChasses: true } } },
          echec: { texte: 'Les loups vous submergent. Vous tuez Morvak de justesse.', effets: { pvGroupe: -4, drapeaux: { loupsChasses: true } } }
        }
      ]
    },
    {
      id: 'revelation',
      titre: 'Le sang du roi',
      description: "Au monastère, le roi Aldric avoue son pacte. Soudain, la rune s'illumine au contact de l'un de vous. « Toi… tu es mon enfant. » Le bâtard royal doit décider.",
      choix: [
        { id: 'accepter', texte: 'Accepter son héritage', resultat: { texte: 'Le bâtard se redresse. Le sang des rois coule dans ses veines, et il l\'assume.', effets: { drapeaux: { batard: 'accepte' } } } },
        { id: 'renier', texte: 'Renier ce sang maudit', resultat: { texte: '« Je ne suis pas ton enfant. » Aldric baisse les yeux.', effets: { drapeaux: { batard: 'renie' } } } },
        { id: 'cacher', texte: 'Garder le secret', resultat: { texte: 'Le groupe jure de ne rien dire. Mais le démon, lui, sait.', effets: { drapeaux: { batard: 'cache' } } } }
      ]
    },
    {
      id: 'siege',
      titre: 'Le siège du monastère',
      description: 'À la nuit tombée, les cultistes de Varrec encerclent le monastère. Ils veulent Aldric.',
      variantes: [{ si: { maison: 'elmira' }, texte: "Au loin, une bannière : les soldats de la duchesse Elmira arrivent en renfort !" }],
      choix: [
        {
          id: 'defendre', texte: 'Défendre les remparts', test: { stat: 'CON', dd: 14 },
          reussite: { texte: 'Les cultistes refluent. Aldric est sauf.', effets: { drapeaux: { aldricVivant: true } } },
          echec: { texte: 'Les cultistes percent vos lignes et emportent Aldric dans la nuit.', effets: { pvGroupe: -4, drapeaux: { aldricCapture: true } } }
        },
        {
          id: 'renforts', texte: 'Tenir avec les soldats d\'Elmira', si: { maison: 'elmira' },
          resultat: { texte: 'Ensemble, vous brisez le siège. Aldric est sauf.', effets: { drapeaux: { aldricVivant: true } } }
        },
        {
          id: 'livrer', texte: 'Livrer Aldric aux cultistes',
          resultat: { texte: 'Les cultistes repartent avec le vieux roi. Un silence glacé tombe sur le groupe.', effets: { drapeaux: { aldricCapture: true, aldricLivre: true } } }
        }
      ]
    }
  ],

  // ---------- Chapitre 5 : Les Profondeurs de Karak-Dûm ----------
  5: [
    {
      id: 'portes-de-fer',
      titre: 'Les Portes de Fer',
      description: "Une énigme est gravée en nain : « Je nais du feu, je vis dans l'eau, je meurs dans l'air. »",
      choix: [
        {
          id: 'resoudre', texte: "Répondre « l'acier trempé »", test: { stat: 'INT', dd: 12 },
          reussite: { texte: "Les portes s'ouvrent dans un grondement.", effets: {} },
          echec: { texte: "Un piège se déclenche : de l'huile brûlante !", effets: { pvGroupe: -3 } }
        },
        {
          id: 'forcer', texte: 'Forcer les portes', test: { stat: 'FOR', dd: 17 },
          reussite: { texte: "Les portes cèdent. L'écho résonne dans toute la forteresse… les spectres s'éveillent.", effets: { drapeaux: { spectresEnColere: true } } },
          echec: { texte: "Vous vous épuisez contre le fer avant de trouver un passage par les mines.", effets: { pvGroupe: -2 } }
        }
      ]
    },
    {
      id: 'spectres',
      titre: 'Thrain et les spectres des forgerons',
      description: "Les spectres des forgerons nains surgissent des murs. À leur tête, Thrain : « Qui ose troubler notre tourment ? »",
      variantes: [{ si: { spectresEnColere: true }, texte: 'Le fracas des portes les a rendus furieux.' }],
      choix: [
        {
          id: 'promettre', texte: 'Promettre de détruire le contrat qui les maudit', test: { stat: 'CHA', dd: 13 },
          reussite: { texte: "Thrain incline la tête. « Si vous tenez parole, nous combattrons à vos côtés. »", effets: { drapeaux: { allieThrain: true } } },
          echec: { texte: 'Thrain ne vous croit pas. Le contact glacé des spectres vous ronge.', effets: { pvGroupe: -3 } }
        },
        {
          id: 'combattre', texte: 'Combattre les spectres', test: { stat: 'FOR', dd: 14 },
          reussite: { texte: 'Les spectres se dissipent dans un dernier hurlement.', effets: {} },
          echec: { texte: 'Leurs mains glacées traversent vos armures.', effets: { pvGroupe: -5 } }
        }
      ]
    },
    {
      id: 'contrat',
      titre: 'Le Contrat de Sang',
      description: "Le golem de forge abattu, vous approchez du Contrat de Sang, une plaque de fer noir. Des pas résonnent : Lord Varrec et ses chevaliers noirs arrivent.",
      choix: [
        {
          id: 'saisir', texte: 'Saisir le contrat avant Varrec', test: { stat: 'DEX', dd: 15 },
          reussite: { texte: 'Le contrat est entre vos mains. Varrec hurle de rage et s\'enfuit.', effets: { drapeaux: { contrat: 'recupere' } } },
          echec: { texte: 'Varrec vous arrache le contrat et disparaît par un passage secret.', effets: { pv: -4, drapeaux: { contrat: 'vole' } } }
        },
        {
          id: 'etudier', texte: 'Lire les runes du contrat pendant que les autres retiennent Varrec', test: { stat: 'INT', dd: 16 },
          reussite: { texte: "Sous la signature de Vharzul, une autre, plus ancienne, apparaît. Le démon lui-même a un maître… Vous gardez le contrat.", effets: { drapeaux: { secretAncien: true, contrat: 'recupere' } } },
          echec: { texte: 'Les runes vous brûlent les yeux. Dans la confusion, Varrec s\'empare du contrat.', effets: { pv: -4, drapeaux: { contrat: 'vole' } } }
        },
        {
          id: 'laisser', texte: 'Laisser Varrec prendre le contrat et le suivre',
          resultat: { texte: "Varrec s'enfuit avec le contrat. Vous savez où il va : à Valcendre, pour le couronnement.", effets: { drapeaux: { contrat: 'vole' } } }
        }
      ]
    }
  ],

  // ---------- Chapitre 6 : Le Couronnement des Cendres ----------
  6: [
    {
      id: 'demasquer',
      titre: 'Démasquer Varrec',
      description: 'La couronne approche du front de Lord Varrec devant la foule. C\'est maintenant ou jamais.',
      variantes: [
        { si: { traitreConnu: true }, texte: "Tout le monde se souvient de la bourse de l'assassin, au bal. La foule murmure déjà." },
        { si: { allieGuilde: true }, texte: "Dans la foule, les Silencieux de la Mère Corbeau attendent votre signal." }
      ],
      choix: [
        {
          id: 'reveler', texte: 'Révéler la vérité au peuple', test: { stat: 'CHA', dd: 14 },
          reussite: { texte: 'La foule se retourne contre Varrec. Démasqué, il dévoile sa vraie nature : à moitié démon.', effets: { drapeaux: { varrecDemasque: true } } },
          echec: { texte: 'On vous prend pour des fous. Les gardes vous repoussent sans ménagement.', effets: { pvGroupe: -2 } }
        },
        {
          id: 'preuve', texte: 'Montrer la preuve de l\'or de Varrec', si: { preuveVarrec: true },
          resultat: { texte: "Les registres passent de main en main. Varrec est démasqué et se transforme dans un cri.", effets: { drapeaux: { varrecDemasque: true } } }
        },
        {
          id: 'attaquer', texte: 'Attaquer Varrec directement',
          resultat: { texte: "Vous bondissez sur l'autel. Varrec se transforme. Pour la foule, c'est vous qui avez attaqué le régent.", effets: { drapeaux: { varrecDemasque: true }, pvGroupe: -2 } }
        }
      ]
    },
    {
      id: 'vharzul',
      titre: 'Vharzul réclame son dû',
      description: 'La cathédrale se fend. Vharzul se dresse au-dessus de l\'autel : « Le sang du roi m\'appartient. »',
      variantes: [
        { si: { promesseSylwen: true, loupsChasses: true }, texte: 'Des racines percent le dallage : Sylwen tient sa promesse et entrave le démon.' },
        { si: { allieThrain: true }, texte: 'Les spectres nains de Thrain surgissent des murs pour combattre à vos côtés.' },
        { si: { maison: 'elmira' }, texte: "Les soldats de la duchesse Elmira enfoncent les portes de la cathédrale." },
        { si: { aldricCapture: true }, texte: 'Aldric est enchaîné aux pieds du démon, à peine vivant.' },
        { si: { contrat: 'vole' }, texte: 'Vharzul tient le Contrat de Sang entre ses griffes. Il est plus fort que jamais.' }
      ],
      choix: [
        {
          id: 'jeter', texte: 'Jeter le contrat dans le feu du démon', si: { contrat: 'recupere' }, test: { stat: 'DEX', dd: 15 },
          reussite: { texte: 'Le contrat fond dans les flammes de Vharzul. Le démon hurle et se dissout en cendres.', effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: 'Vharzul vous repousse d\'un revers de griffe. Le combat continue…', effets: { pv: -6 } }
        },
        {
          id: 'combattre', texte: 'Combattre Vharzul de front', test: { stat: 'FOR', dd: 18 },
          reussite: { texte: 'Contre toute attente, votre lame transperce le cœur du démon. Il s\'effondre en cendres.', effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: 'Vharzul vous projette contre un pilier. Le combat continue…', effets: { pvGroupe: -5 } }
        },
        {
          id: 'bannir', texte: 'Le bannir par la foi ou la magie', test: { stat: 'SAG', dd: 16 },
          reussite: { texte: 'Une lumière aveuglante renvoie Vharzul dans les abysses.', effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: 'Le démon éclate de rire. Votre prière se brise.', effets: { pv: -5 } }
        },
        {
          id: 'sacrifice', texte: 'Le bâtard royal s\'offre en sacrifice', si: { batard: 'accepte' },
          resultat: { texte: "Le bâtard s'avance et tend son sang. Le pacte est payé. Vharzul disparaît, emportant votre ami.", effets: { drapeaux: { sacrifice: true, vharzulVaincu: true } } }
        },
        {
          id: 'aldric', texte: 'Aldric paie lui-même sa dette', si: { aldricVivant: true },
          resultat: { texte: "Le vieux roi s'avance : « C'est ma dette, pas la tienne, mon enfant. » Il disparaît avec le démon.", effets: { drapeaux: { aldricSacrifie: true, vharzulVaincu: true } } }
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
    texte: "Vous régnez désormais dans l'ombre, avec des pouvoirs que nul mortel ne devrait posséder. Chaque nuit, Vharzul murmure à votre oreille. Un jour, il viendra réclamer son dû."
  },
  {
    id: 'sacrifice', titre: 'Le Sacrifice', si: { sacrifice: true },
    texte: 'Le bâtard royal a payé la dette de son père. On grave son nom sur les portes de Valcendre, et chaque année, le peuple allume des feux en son honneur.'
  },
  {
    id: 'redemption', titre: "La Rédemption d'Aldric", si: { aldricSacrifie: true },
    texte: 'Le vieux roi a racheté sa faute. Sa lignée est libre. Le royaume, enfin apaisé, se choisit un nouveau souverain sans démon ni dette.'
  },
  {
    id: 'secret', titre: 'La Fin Secrète', si: { secretAncien: true, vharzulVaincu: true },
    texte: "Vharzul est vaincu, mais la seconde signature du contrat brûle encore dans vos mémoires. Quelque chose de plus ancien a tiré les ficelles… et il vous a remarqués. (Suite dans une prochaine campagne !)"
  },
  {
    id: 'ombre', titre: "Le Régent de l'Ombre", si: { maison: 'varrec', vharzulVaincu: true }, sauf: { varrecDemasque: true },
    texte: "Le démon est vaincu, mais personne n'a démasqué Varrec. Grâce à votre soutien, il est couronné régent. Le royaume est sauvé du démon… mais pas des hommes."
  },
  {
    id: 'roi-batard', titre: 'Le Roi Bâtard', si: { batard: 'accepte', vharzulVaincu: true },
    texte: "Le bâtard royal monte sur le trône, entouré de ses compagnons. Le premier souverain sans pacte depuis quarante ans. Les bardes chanteront longtemps l'histoire des Crazy Bastards."
  },
  {
    id: 'duchesse', titre: 'La Reine Elmira', si: { maison: 'elmira', vharzulVaincu: true }, sauf: { elmiraMorte: true },
    texte: "La duchesse Elmira est couronnée devant un peuple reconnaissant. Elle vous nomme chevaliers de sa garde : le royaume a enfin une reine juste."
  },
  {
    id: 'republique', titre: 'La République des Cendres', si: { vharzulVaincu: true },
    texte: "Las des rois et de leurs pactes, vous brisez la couronne devant le peuple. Un conseil élu gouverne désormais le royaume. L'avenir est incertain, mais il est libre."
  },
  {
    id: 'defaite', titre: 'Les Ténèbres', si: {},
    texte: "Vharzul n'a pas été vaincu. Le démon règne sur une capitale en cendres, et la légende des héros s'achève dans le silence."
  }
];

module.exports = { EVENEMENTS, FINS };
