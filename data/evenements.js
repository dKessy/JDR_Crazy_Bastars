// Événements à embranchements, actions de classe et fins alternatives.
//
// Comment ça marche :
// - Chaque chapitre a des « événements » que le MJ déclenche.
// - Chaque événement propose des « choix ». Un joueur clique sur un choix.
// - classe : 'voleur' → action réservée à cette classe. Elle n'apparaît que si un joueur de
//   cette classe est à la table, et lui seul peut la choisir.
// - Un choix peut demander un jet (test : { stat, dd }) : 1d20 + modificateur de la classe du joueur.
//   Il a alors un résultat « reussite » et un résultat « echec ». Sinon, il a un seul « resultat ».
// - Un résultat a un texte et des effets :
//     drapeaux : retient ce qui s'est passé (ex. { maison: 'varrec' })
//     pv       : PV gagnés/perdus par le joueur qui agit
//     pvGroupe : PV gagnés/perdus par tous les joueurs
// - « si » (tout doit correspondre) et « sauf » (rien ne doit correspondre) affichent ou cachent
//   un événement, un choix, une variante de texte, une fin ou un épilogue selon les drapeaux.
// - Les fins sont testées dans l'ordre : la première dont les conditions sont remplies est proposée au MJ.
// - Les épilogues s'ajoutent à la fin révélée : ils racontent ce que sont devenus les PNJ selon vos actes.

const EVENEMENTS = {
  // ======================= Chapitre 1 : Le Cercueil Vide =======================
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
        },
        {
          id: 'g-ancien', classe: 'guerrier', texte: 'Rappeler à Brennart vos années dans sa garde', test: { stat: 'CHA', dd: 11 },
          reussite: { texte: "Brennart vous reconnaît. « C'est moi qui t'ai renvoyé… sur ordre de Varrec. Je te dois des excuses. » Il vous croit, et vous doit une faveur.", effets: { drapeaux: { gardeAmie: true, brennartDette: true } } },
          echec: { texte: "« Le déserteur ! » Brennart vous frappe au visage devant ses hommes. Vieille rancune.", effets: { pv: -3, drapeaux: { brennartRancune: true } } }
        },
        {
          id: 'm-rune', classe: 'mage', texte: 'Examiner la rune du cercueil', test: { stat: 'INT', dd: 13 },
          reussite: { texte: "C'est la rune des carnets de votre maître : un sceau de pacte démoniaque. Vous recopiez chaque trait.", effets: { drapeaux: { indiceRune: true, runeComprise: true } } },
          echec: { texte: "La rune pulse et vous brûle les doigts. Vous n'en retenez qu'une forme floue.", effets: { pv: -2, drapeaux: { indiceRune: true } } }
        },
        {
          id: 'v-poches', classe: 'voleur', texte: 'Faire les poches des courtisans pendant la confusion', test: { stat: 'DEX', dd: 14 },
          reussite: { texte: "Dans la bourse d'un intendant : une lettre au sceau Varrec. « Le convoi doit arriver vide. » Une preuve en or.", effets: { drapeaux: { preuveVarrec: true } } },
          echec: { texte: "Une main vous attrape le poignet. « Au voleur ! » Vous filez, mais votre visage est connu.", effets: { pv: -2, drapeaux: { recherches: true } } }
        },
        {
          id: 'c-soufre', classe: 'clerc', texte: 'Bénir le cercueil pour révéler ce qui s\'y est passé', test: { stat: 'SAG', dd: 12 },
          reussite: { texte: "Une odeur de soufre emplit la cour. Les gardes reculent, terrifiés. Brennart murmure : « Ce n'est pas l'œuvre de simples voleurs. »", effets: { drapeaux: { soufreDetecte: true, gardeAmie: true } } },
          echec: { texte: "Votre prière s'étouffe. Quelque chose, dans le cercueil, a repoussé votre déesse.", effets: { pv: -2 } }
        },
        {
          id: 'r-traces', classe: 'rodeur', texte: 'Montrer les traces de roues qui quittaient la route', test: { stat: 'SAG', dd: 13 },
          reussite: { texte: "Vous prouvez qu'une charrette a quitté le convoi avant la ville, vers le nord. Le corps n'a jamais atteint Valcendre… ou il n'y a jamais eu de corps.", effets: { drapeaux: { tracesRoi: true, gardeAmie: true } } },
          echec: { texte: 'La pluie a tout effacé. Personne ne vous croit.', effets: {} }
        },
        {
          id: 'b-chanson', classe: 'barde', texte: 'Détourner l\'attention de la foule par une chanson', test: { stat: 'CHA', dd: 13 },
          reussite: { texte: "Toute la cour éclate de rire, même les gardes. Vous vous éclipsez sous les applaudissements. Le peuple de Valcendre ne vous oubliera pas.", effets: { drapeaux: { fouleAmie: true } } },
          echec: { texte: "« C'est l'auteur de la chanson sur le roi ! » On vous jette des pierres avant que les gardes ne vous arrêtent.", effets: { pv: -3, drapeaux: { recherches: true } } }
        }
      ]
    }
  ],

  // ======================= Chapitre 2 : Les Bas-Fonds de Valcendre =======================
  2: [
    {
      id: 'mere-corbeau',
      titre: 'Le prix de la Mère Corbeau',
      description: "La Mère Corbeau, aveugle, tourne la tête vers vous. « Le nom du passeur ? 200 pièces d'or. Ou un service. »",
      variantes: [
        { si: { indiceRune: true }, texte: "Vous lui décrivez la rune du cercueil. Ses mains se crispent : « Ce symbole… Varrec. Prenez garde. »" },
        { si: { recherches: true }, texte: "« Les gardes vous cherchent partout. Ça fait monter les prix. »" }
      ],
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
        },
        {
          id: 'v-dette', classe: 'voleur', texte: 'Lui demander d\'effacer votre dette de 300 po',
          resultat: { texte: "« Ta dette est effacée… contre une faveur, le jour où je la réclamerai. » Elle vous donne le nom : Fenwick. Le groupe ne sait pas exactement ce que vous avez promis.", effets: { drapeaux: { allieGuilde: true, faveurCorbeau: true } } }
        },
        {
          id: 'c-enfant', classe: 'clerc', texte: 'Soigner l\'enfant malade qui tousse dans un coin', test: { stat: 'SAG', dd: 12 },
          reussite: { texte: "La fièvre tombe. La Mère Corbeau se tait longtemps. « C'était mon petit-fils. Les Silencieux sont à toi, prêtre. »", effets: { drapeaux: { allieGuilde: true, corbeauReconnaissante: true } } },
          echec: { texte: "Vous ne pouvez rien pour lui, et vous attrapez la fièvre des égouts.", effets: { pv: -3 } }
        },
        {
          id: 'g-brasdefer', classe: 'guerrier', texte: 'Défier le videur au bras de fer', test: { stat: 'FOR', dd: 14 },
          reussite: { texte: "Le bras du videur claque sur la table. La taverne hurle de joie. La Mère Corbeau rit : « Celui-là me plaît. » Le nom est à vous.", effets: { drapeaux: { allieGuilde: true } } },
          echec: { texte: 'Votre poignet craque. Bagarre générale dans la taverne !', effets: { pvGroupe: -2 } }
        },
        {
          id: 'b-des', classe: 'barde', texte: 'Démasquer le tricheur de la partie de dés', test: { stat: 'CHA', dd: 13 },
          reussite: { texte: "Vous ridiculisez le tricheur devant tout le monde. La Mère Corbeau, amusée, vous offre le nom en prime.", effets: { drapeaux: { allieGuilde: true } } },
          echec: { texte: 'Le tricheur sort un couteau. Le ton monte, puis les poings.', effets: { pvGroupe: -2 } }
        }
      ]
    },
    {
      id: 'fenwick',
      titre: 'Fenwick sur les toits',
      description: "Fenwick vous aperçoit et s'enfuit par la fenêtre. Sur les toits, une ombre le suit aussi : Grisk le rat-garou.",
      variantes: [{ si: { tracesRoi: true }, texte: 'Il porte les mêmes bottes que celles des traces sur la route.' }],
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
        },
        {
          id: 'r-tir', classe: 'rodeur', texte: 'Tirer sur Grisk pour couvrir Fenwick', test: { stat: 'DEX', dd: 14 },
          reussite: { texte: "Votre flèche cloue Grisk à une cheminée. Il s'enfuit en couinant. Fenwick, reconnaissant, vous montre le sentier de contrebandiers qu'il a pris avec le roi.", effets: { drapeaux: { fenwickSauve: true, griskBlesse: true } } },
          echec: { texte: 'La flèche manque. Grisk emporte Fenwick dans la nuit.', effets: { drapeaux: { fenwickMort: true } } }
        },
        {
          id: 'm-registre', classe: 'mage', texte: 'Déchiffrer le registre codé de l\'usurier', test: { stat: 'INT', dd: 14 },
          reussite: { texte: "Le code cède : chaque paiement aux brigands vient de la maison Varrec. Et une ligne : « Pour le bâtard : 1000 po, mort ou vif. »", effets: { drapeaux: { preuveVarrec: true, varrecCherche: true } } },
          echec: { texte: 'Le code résiste. Pendant ce temps, Fenwick a disparu.', effets: {} }
        }
      ]
    }
  ],

  // ======================= Chapitre 3 : Le Bal des Cinq Maisons =======================
  3: [
    {
      id: 'offres',
      titre: 'Les offres des maisons',
      description: "Lord Cassius Varrec vous offre de l'or et des terres. La duchesse Elmira n'offre que sa parole. Les autres maisons observent.",
      variantes: [{ si: { preuveVarrec: true }, texte: "Vous savez ce que vaut l'or de Varrec : c'est lui qui paie les brigands." }],
      choix: [
        { id: 'varrec', texte: 'Accepter l\'offre de Varrec', resultat: { texte: "Varrec vous serre la main. Sa peau est étrangement brûlante. « Nous ferons de grandes choses ensemble. »", effets: { drapeaux: { maison: 'varrec' } } } },
        { id: 'elmira', texte: 'Soutenir la duchesse Elmira', resultat: { texte: "La duchesse vous remercie sobrement. « Je n'oublie jamais mes amis. » Ses soldats vous seront fidèles.", effets: { drapeaux: { maison: 'elmira' } } } },
        { id: 'aucune', texte: 'Refuser toutes les offres', resultat: { texte: 'Vous refusez tous les pots-de-vin. Les maisons se méfient désormais de vous.', effets: { drapeaux: { maison: 'aucune' } } } },
        {
          id: 'b-encheres', classe: 'barde', texte: 'Faire monter les enchères entre les maisons', test: { stat: 'CHA', dd: 15 },
          reussite: { texte: "Les maisons s'arrachent vos services. Vous repartez avec 500 po d'avance… sans rien promettre. Assez pour payer des mercenaires.", effets: { drapeaux: { maison: 'aucune', mercenaires: true } } },
          echec: { texte: "Les nobles vous trouvent insolent. Varrec vous fait discrètement surveiller.", effets: { drapeaux: { maison: 'aucune', surveilles: true } } }
        },
        {
          id: 'v-appartements', classe: 'voleur', texte: 'Fouiller les appartements de Varrec pendant les négociations', test: { stat: 'DEX', dd: 15 },
          reussite: { texte: "Dans un coffre : un arbre généalogique royal, un nom effacé… et la confirmation que Varrec cherche l'enfant du roi pour le livrer au démon.", effets: { drapeaux: { arbreGenealogique: true, preuveVarrec: true } } },
          echec: { texte: 'Un garde vous surprend. Vous sautez par la fenêtre dans les rosiers.', effets: { pv: -3, drapeaux: { surveilles: true } } }
        }
      ]
    },
    {
      id: 'assassin',
      titre: "Minuit : l'Ombre Pâle frappe",
      description: "Pendant le discours, une silhouette masquée surgit de la galerie, lame tendue vers la duchesse Elmira.",
      variantes: [
        { si: { maison: 'varrec' }, texte: "Varrec croise votre regard et secoue lentement la tête : ne bougez pas." },
        { si: { preuveVarrec: true }, texte: "Vous reconnaissez le manteau : c'est l'homme qui payait les brigands avec l'or de Varrec." },
        { si: { surveilles: true }, texte: "Deux gardes de Varrec se placent discrètement derrière vous." }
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
        },
        {
          id: 'g-bouclier', classe: 'guerrier', texte: 'Se jeter devant la duchesse', test: { stat: 'CON', dd: 13 },
          reussite: { texte: "La lame s'enfonce dans votre épaule au lieu du cœur d'Elmira. Elle vous adoube sur-le-champ : « Chevalier de ma maison. »", effets: { pv: -4, drapeaux: { elmiraSauvee: true, guerrierHonore: true } } },
          echec: { texte: "Vous encaissez le coup, mais le poison vous fait tomber à genoux. La duchesse est sauve.", effets: { pv: -7, drapeaux: { elmiraSauvee: true } } }
        },
        {
          id: 'm-poison', classe: 'mage', texte: 'Détecter le poison dans la coupe de la duchesse', test: { stat: 'INT', dd: 14 },
          reussite: { texte: "Vous renversez la coupe juste à temps : l'assassin avait un plan de secours. Elmira est sauve, et l'Ombre Pâle s'enfuit bredouille.", effets: { drapeaux: { elmiraSauvee: true } } },
          echec: { texte: 'Vous vous trompez de coupe. La duchesse boit et pâlit.', effets: { drapeaux: { elmiraBlessee: true } } }
        },
        {
          id: 'r-galerie', classe: 'rodeur', texte: 'Tenir l\'assassin en joue depuis la galerie', test: { stat: 'DEX', dd: 14 },
          reussite: { texte: "Votre flèche le cloue au sol. Capturé vivant, l'Ombre Pâle avoue devant tous : « C'est Varrec qui m'a payé. »", effets: { drapeaux: { elmiraSauvee: true, traitreConnu: true, ombreCapturee: true } } },
          echec: { texte: "Votre flèche se plante dans un lustre qui s'écrase sur la foule. Chaos total.", effets: { pvGroupe: -2, drapeaux: { elmiraBlessee: true } } }
        },
        {
          id: 'c-guerison', classe: 'clerc', texte: 'Prière de guérison sur la duchesse',
          resultat: { texte: "Votre déesse répond. Le poison s'évapore en fumée noire. Toute la cour a vu le miracle.", effets: { drapeaux: { elmiraSauvee: true, miracleBal: true } } }
        }
      ]
    }
  ],

  // ======================= Chapitre 4 : La Route de Brumeval =======================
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
        },
        {
          id: 'b-paix', classe: 'barde', texte: 'Proposer une trêve en chanson', test: { stat: 'CHA', dd: 15 },
          reussite: { texte: "Le chef des assassins baisse sa lame. « La Mère aime les belles voix. Va, mais ne reviens pas. » La Guilde vous laisse en paix.", effets: { drapeaux: { guildeEnnemie: false } } },
          echec: { texte: 'Une dague coupe votre dernière note.', effets: { pv: -4 } }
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
        },
        {
          id: 'sentier', texte: 'Prendre le sentier de contrebandiers de Fenwick', si: { fenwickSauve: true },
          resultat: { texte: "Le sentier de Fenwick contourne la forêt. Sylwen vous regarde passer, vexée qu'on se passe d'elle.", effets: { drapeaux: { sylwenVexee: true } } }
        },
        {
          id: 'b-chant', classe: 'barde', texte: 'Chanter pour la dryade', test: { stat: 'CHA', dd: 13 },
          reussite: { texte: "Sylwen ferme les yeux et sourit pour la première fois depuis un siècle. « Pour cette chanson, la forêt sera toujours avec toi. »", effets: { drapeaux: { promesseSylwen: true, sylwenCharmee: true } } },
          echec: { texte: "Une fausse note. Les arbres grincent de colère et vous fouettent de leurs branches.", effets: { pvGroupe: -2 } }
        },
        {
          id: 'r-traces', classe: 'rodeur', texte: 'Suivre les traces du roi à travers la forêt', si: { tracesRoi: true },
          resultat: { texte: "Les traces de la charrette sont encore lisibles pour vous. Vous traversez la forêt sans l'aide de personne, et arrivez avant les cultistes.", effets: { drapeaux: { avanceSurCultistes: true } } }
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
        },
        {
          id: 'r-vengeance', classe: 'rodeur', texte: 'Affronter le loup qui a détruit votre village', test: { stat: 'SAG', dd: 13 },
          reussite: { texte: "Vous le reconnaissez… et vous voyez l'homme derrière la bête. Vous choisissez le pardon : la malédiction se brise. Morvak jure de vous servir.", effets: { drapeaux: { loupsChasses: true, morvakLibere: true, pardonRodeur: true } } },
          echec: { texte: "La rage l'emporte. Vous abattez Morvak d'une flèche en plein cœur. Votre village est vengé, mais quelque chose s'est éteint en vous.", effets: { drapeaux: { loupsChasses: true, vengeanceRodeur: true } } }
        },
        {
          id: 'c-banquet', classe: 'clerc', texte: 'Purifier le banquet empoisonné et libérer les villageois', test: { stat: 'SAG', dd: 12 },
          reussite: { texte: "Le poison noircit et s'évapore. Libérés de l'emprise du démon, les villageois se retournent contre Morvak, qui s'enfuit dans la forêt pour ne plus revenir.", effets: { drapeaux: { loupsChasses: true, villageSauve: true } } },
          echec: { texte: 'Vous goûtez le poison en le cherchant.', effets: { pv: -4 } }
        }
      ]
    },
    {
      id: 'revelation',
      titre: 'Le sang du roi',
      description: "Au monastère, le roi Aldric avoue son pacte. Soudain, la rune s'illumine au contact de l'un de vous. « Toi… tu es mon enfant. » Le bâtard royal doit décider.",
      variantes: [
        { si: { arbreGenealogique: true }, texte: "Le nom effacé de l'arbre de Varrec… c'était le vôtre." },
        { si: { varrecCherche: true }, texte: "Vous comprenez soudain la ligne du registre : « Pour le bâtard : 1000 po, mort ou vif. »" },
        { si: { soufreDetecte: true }, texte: "La même odeur de soufre que dans le cercueil flotte autour du roi : la marque du pacte." }
      ],
      choix: [
        { id: 'accepter', texte: 'Accepter son héritage', resultat: { texte: 'Le bâtard se redresse. Le sang des rois coule dans ses veines, et il l\'assume.', effets: { drapeaux: { batard: 'accepte' } } } },
        { id: 'renier', texte: 'Renier ce sang maudit', resultat: { texte: '« Je ne suis pas ton enfant. » Aldric baisse les yeux.', effets: { drapeaux: { batard: 'renie' } } } },
        { id: 'cacher', texte: 'Garder le secret', resultat: { texte: 'Le groupe jure de ne rien dire. Mais le démon, lui, sait.', effets: { drapeaux: { batard: 'cache' } } } },
        {
          id: 'm-bibliotheque', classe: 'mage', texte: 'Chercher dans la bibliothèque comment briser un contrat de sang', test: { stat: 'INT', dd: 14 },
          reussite: { texte: "Un grimoire poussiéreux décrit le rituel : il faut ouvrir le feu du démon et y jeter le contrat. Vous en apprenez chaque mot.", effets: { drapeaux: { rituelConnu: true } } },
          echec: { texte: "Les livres sont trop abîmés. Vous ne trouvez que des fragments.", effets: {} }
        },
        {
          id: 'c-confession', classe: 'clerc', texte: 'Entendre la confession complète du roi', resultat: { texte: "Aldric vous dit tout, en larmes : le pacte, la guerre, la mère de l'enfant. Libéré de son secret, il jure de payer lui-même sa dette s'il le faut.", effets: { drapeaux: { aldricRepenti: true } } }
        }
      ]
    },
    {
      id: 'siege',
      titre: 'Le siège du monastère',
      description: 'À la nuit tombée, les cultistes de Varrec encerclent le monastère. Ils veulent Aldric.',
      variantes: [
        { si: { maison: 'elmira' }, texte: "Au loin, une bannière : les soldats de la duchesse Elmira arrivent en renfort !" },
        { si: { avanceSurCultistes: true }, texte: "Grâce à votre avance, vous avez eu le temps de barricader les portes." },
        { si: { morvakLibere: true }, texte: "Morvak, redevenu homme, prend une hache et se place à vos côtés." },
        { si: { griskBlesse: true }, texte: "Parmi les cultistes, Grisk le rat-garou boite encore de votre flèche. Il garde ses distances." }
      ],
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
          id: 'barricades', texte: 'Tenir derrière les barricades', si: { avanceSurCultistes: true },
          resultat: { texte: 'Les cultistes se brisent sur vos barricades. Aldric est sauf.', effets: { drapeaux: { aldricVivant: true } } }
        },
        {
          id: 'livrer', texte: 'Livrer Aldric aux cultistes',
          resultat: { texte: 'Les cultistes repartent avec le vieux roi. Un silence glacé tombe sur le groupe.', effets: { drapeaux: { aldricCapture: true, aldricLivre: true } } }
        },
        {
          id: 'g-porte', classe: 'guerrier', texte: 'Tenir la porte seul face à la charge', test: { stat: 'CON', dd: 15 },
          reussite: { texte: "Vous tenez la porte, seul, pendant que les cultistes s'écrasent sur votre bouclier. Au matin, on chante déjà votre nom.", effets: { pv: -5, drapeaux: { aldricVivant: true, heroPorte: true } } },
          echec: { texte: "La porte cède et vous avec. Les cultistes emportent Aldric.", effets: { pv: -8, drapeaux: { aldricCapture: true } } }
        },
        {
          id: 'v-pieges', classe: 'voleur', texte: 'Piéger les abords du monastère', test: { stat: 'DEX', dd: 13 },
          reussite: { texte: "Fosses, fils tendus, huile : la moitié des cultistes n'atteint jamais les murs. Aldric est sauf.", effets: { drapeaux: { aldricVivant: true } } },
          echec: { texte: 'Un piège se déclenche trop tôt et vous blesse. Les cultistes passent.', effets: { pv: -3, drapeaux: { aldricCapture: true } } }
        }
      ]
    }
  ],

  // ======================= Chapitre 5 : Les Profondeurs de Karak-Dûm =======================
  5: [
    {
      id: 'pont',
      titre: 'Le pont suspendu',
      description: "Un pont de cordes pourries enjambe un gouffre sans fond. Au milieu, les planches craquent sous vos pas.",
      choix: [
        {
          id: 'traverser', texte: 'Traverser prudemment', test: { stat: 'DEX', dd: 12 },
          reussite: { texte: 'Planche après planche, vous passez tous de l\'autre côté.', effets: {} },
          echec: { texte: 'Une corde lâche. Vous vous rattrapez de justesse en vous écorchant les mains.', effets: { pvGroupe: -3 } }
        },
        {
          id: 'g-retenir', classe: 'guerrier', texte: 'Retenir le pont qui s\'effondre pendant que les autres passent', test: { stat: 'FOR', dd: 15 },
          reussite: { texte: "Les muscles en feu, vous tenez la corde jusqu'à ce que le dernier ait traversé. Puis vous sautez.", effets: {} },
          echec: { texte: 'La corde vous arrache la peau des mains, mais tout le monde passe.', effets: { pv: -6 } }
        },
        {
          id: 'r-mines', classe: 'rodeur', texte: 'Chercher l\'entrée secrète des anciennes mines', test: { stat: 'SAG', dd: 13 },
          reussite: { texte: "Un courant d'air froid trahit un passage. Il mène droit à la Grande Forge, en évitant les gardes de Varrec postés devant les portes.", effets: { drapeaux: { passageSecret: true } } },
          echec: { texte: 'Le passage est effondré. Retour au pont.', effets: {} }
        }
      ]
    },
    {
      id: 'portes-de-fer',
      titre: 'Les Portes de Fer',
      si: {}, sauf: { passageSecret: true },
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
        },
        {
          id: 'b-chanson-naine', classe: 'barde', texte: 'Chanter la vieille chanson des forgerons nains',
          resultat: { texte: "Au dernier couplet, les portes s'ouvrent d'elles-mêmes. Des voix fantômes reprennent le refrain au loin : les spectres vous attendent… avec curiosité.", effets: { drapeaux: { spectresCurieux: true } } }
        },
        {
          id: 'v-crochet', classe: 'voleur', texte: 'Crocheter la serrure naine', test: { stat: 'DEX', dd: 14 },
          reussite: { texte: "Clic. Une serrure de trois siècles, et vous l'avez eue en une minute.", effets: {} },
          echec: { texte: 'Votre crochet casse et une aiguille empoisonnée vous pique.', effets: { pv: -4 } }
        }
      ]
    },
    {
      id: 'spectres',
      titre: 'Thrain et les spectres des forgerons',
      description: "Les spectres des forgerons nains surgissent des murs. À leur tête, Thrain : « Qui ose troubler notre tourment ? »",
      variantes: [
        { si: { spectresEnColere: true }, texte: 'Le fracas des portes les a rendus furieux.' },
        { si: { spectresCurieux: true }, texte: "« C'est vous qui chantiez notre chanson ? » Thrain semble presque ému." }
      ],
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
        },
        {
          id: 'chanson', texte: 'Reprendre la chanson avec eux', si: { spectresCurieux: true },
          resultat: { texte: "Les spectres chantent avec vous, et pour la première fois depuis trois siècles, ils sourient. Thrain vous jure fidélité.", effets: { drapeaux: { allieThrain: true } } }
        },
        {
          id: 'c-priere', classe: 'clerc', texte: 'Réciter la prière funéraire naine',
          resultat: { texte: "Les spectres s'agenouillent. Thrain pleure des larmes de brume : « Enfin quelqu'un nous honore. Nous vous suivrons jusqu'au bout. »", effets: { drapeaux: { allieThrain: true, spectresApaises: true } } }
        }
      ]
    },
    {
      id: 'contrat',
      titre: 'Le Contrat de Sang',
      description: "Le golem de forge abattu, vous approchez du Contrat de Sang, une plaque de fer noir. Des pas résonnent : Lord Varrec et ses chevaliers noirs arrivent.",
      variantes: [{ si: { passageSecret: true }, texte: "Grâce au passage secret, vous avez une bonne minute d'avance sur Varrec." }],
      choix: [
        {
          id: 'saisir', texte: 'Saisir le contrat avant Varrec', test: { stat: 'DEX', dd: 15 },
          reussite: { texte: 'Le contrat est entre vos mains. Varrec hurle de rage et s\'enfuit.', effets: { drapeaux: { contrat: 'recupere' } } },
          echec: { texte: 'Varrec vous arrache le contrat et disparaît par un passage secret.', effets: { pv: -4, drapeaux: { contrat: 'vole' } } }
        },
        {
          id: 'avance', texte: 'Prendre le contrat et repartir par le passage secret', si: { passageSecret: true },
          resultat: { texte: "Quand Varrec arrive, l'autel est vide. Vous êtes déjà loin.", effets: { drapeaux: { contrat: 'recupere' } } }
        },
        {
          id: 'etudier', texte: 'Lire les runes du contrat pendant que les autres retiennent Varrec', test: { stat: 'INT', dd: 16 },
          reussite: { texte: "Sous la signature de Vharzul, une autre, plus ancienne, apparaît. Le démon lui-même a un maître… Vous gardez le contrat.", effets: { drapeaux: { secretAncien: true, contrat: 'recupere' } } },
          echec: { texte: 'Les runes vous brûlent les yeux. Dans la confusion, Varrec s\'empare du contrat.', effets: { pv: -4, drapeaux: { contrat: 'vole' } } }
        },
        {
          id: 'laisser', texte: 'Laisser Varrec prendre le contrat et le suivre',
          resultat: { texte: "Varrec s'enfuit avec le contrat. Vous savez où il va : à Valcendre, pour le couronnement.", effets: { drapeaux: { contrat: 'vole' } } }
        },
        {
          id: 'm-carnets', classe: 'mage', texte: 'Comparer le contrat aux notes de votre maître', si: { runeComprise: true },
          resultat: { texte: "Vos notes du premier jour s'emboîtent parfaitement : sous Vharzul se cache une signature plus ancienne. Votre maître avait découvert le vrai maître du démon… et en est mort. Vous emportez le contrat.", effets: { drapeaux: { secretAncien: true, contrat: 'recupere', maitreVenge: true } } }
        },
        {
          id: 'v-vol', classe: 'voleur', texte: 'Voler le contrat sous le nez de Varrec', test: { stat: 'DEX', dd: 13 },
          reussite: { texte: "Varrec brandit triomphalement… une plaque de fer rouillée. Le vrai contrat est dans votre sac depuis une minute.", effets: { drapeaux: { contrat: 'recupere', varrecHumilie: true } } },
          echec: { texte: 'Un chevalier noir vous attrape par le col. Varrec reprend le contrat.', effets: { pv: -5, drapeaux: { contrat: 'vole' } } }
        }
      ]
    }
  ],

  // ======================= Chapitre 6 : Le Couronnement des Cendres =======================
  6: [
    {
      id: 'demasquer',
      titre: 'Démasquer Varrec',
      description: 'La couronne approche du front de Lord Varrec devant la foule. C\'est maintenant ou jamais.',
      variantes: [
        { si: { traitreConnu: true }, texte: "Tout le monde se souvient de la bourse de l'assassin, au bal. La foule murmure déjà." },
        { si: { allieGuilde: true }, texte: "Dans la foule, les Silencieux de la Mère Corbeau attendent votre signal." },
        { si: { miracleBal: true }, texte: "Des fidèles vous reconnaissent : « Le prêtre du miracle ! »" },
        { si: { heroPorte: true }, texte: "Des soldats murmurent le nom du héros de la porte du monastère." },
        { si: { elmiraSauvee: true }, texte: "Au premier rang, la duchesse Elmira, vivante grâce à vous, lève la main pour vous soutenir." },
        { si: { elmiraBlessee: true }, texte: "La duchesse Elmira, encore pâle du poison, vous fait un signe de tête depuis sa litière." }
      ],
      choix: [
        {
          id: 'reveler', texte: 'Révéler la vérité au peuple', test: { stat: 'CHA', dd: 14 },
          reussite: { texte: 'La foule se retourne contre Varrec. Démasqué, il dévoile sa vraie nature : à moitié démon.', effets: { drapeaux: { varrecDemasque: true } } },
          echec: { texte: 'On vous prend pour des fous. Les gardes vous repoussent sans ménagement.', effets: { pvGroupe: -2 } }
        },
        {
          id: 'preuve', texte: 'Montrer les preuves de l\'or de Varrec', si: { preuveVarrec: true },
          resultat: { texte: "Les lettres et registres passent de main en main. Varrec est démasqué et se transforme dans un cri.", effets: { drapeaux: { varrecDemasque: true } } }
        },
        {
          id: 'elmira-parole', texte: 'Laisser la duchesse Elmira accuser Varrec', si: { elmiraSauvee: true },
          resultat: { texte: "« Cet homme a payé mon assassin. Ces héros m'ont sauvée. » La parole de la duchesse vaut plus que mille preuves. Varrec se transforme de rage.", effets: { drapeaux: { varrecDemasque: true } } }
        },
        {
          id: 'temoin', texte: "Faire témoigner l'Ombre Pâle", si: { ombreCapturee: true },
          resultat: { texte: "L'assassin capturé au bal répète ses aveux devant le peuple. Varrec est perdu.", effets: { drapeaux: { varrecDemasque: true } } }
        },
        {
          id: 'attaquer', texte: 'Attaquer Varrec directement',
          resultat: { texte: "Vous bondissez sur l'autel. Varrec se transforme. Pour la foule, c'est vous qui avez attaqué le régent.", effets: { drapeaux: { varrecDemasque: true }, pvGroupe: -2 } }
        },
        {
          id: 'g-brennart', classe: 'guerrier', texte: 'Ordonner à Brennart de tenir sa promesse', si: { brennartDette: true },
          resultat: { texte: "Brennart s'avance avec toute la garde : « Lord Varrec, au nom du roi, vous êtes en état d'arrestation. » Démasqué, Varrec se transforme.", effets: { drapeaux: { varrecDemasque: true, brennartLoyal: true } } }
        },
        {
          id: 'v-faveur', classe: 'voleur', texte: 'Le signal à la Mère Corbeau : elle réclame sa faveur', si: { faveurCorbeau: true },
          resultat: { texte: "« Ma faveur, c'est lui. » Les Silencieux surgissent de la foule et arrachent le masque de Varrec. Votre dette est payée… et la Guilde aura sa part du royaume.", effets: { drapeaux: { varrecDemasque: true, guildePuissante: true } } }
        },
        {
          id: 'b-ballade', classe: 'barde', texte: 'Chanter la ballade de la trahison de Varrec', test: { stat: 'CHA', dd: 12 },
          reussite: { texte: "Votre chanson court de bouche en bouche. À la fin, toute la place hurle « Traître ! ». Varrec se transforme de rage.", effets: { drapeaux: { varrecDemasque: true, balladeCelebre: true } } },
          echec: { texte: "Votre voix se brise sous la pression. Quelques rires dans la foule.", effets: {} }
        },
        {
          id: 'b-foule', classe: 'barde', texte: 'Appeler la foule qui aimait vos chansons', si: { fouleAmie: true },
          resultat: { texte: "« C'est le chanteur du premier jour ! » La foule vous écoute et se retourne contre Varrec.", effets: { drapeaux: { varrecDemasque: true, balladeCelebre: true } } }
        },
        {
          id: 'r-fleche', classe: 'rodeur', texte: 'Abattre Varrec d\'une flèche quand il tente de fuir', test: { stat: 'DEX', dd: 15 },
          reussite: { texte: "Varrec s'effondre sur les marches, une flèche dans la gorge. Sa forme démoniaque se dévoile en mourant.", effets: { drapeaux: { varrecDemasque: true, varrecMort: true } } },
          echec: { texte: "Votre flèche se plante dans la couronne. Varrec s'échappe dans la cathédrale.", effets: {} }
        }
      ]
    },
    {
      id: 'vharzul',
      titre: 'Vharzul réclame son dû',
      description: 'La cathédrale se fend. Vharzul se dresse au-dessus de l\'autel : « Le sang du roi m\'appartient. »',
      variantes: [
        { si: { promesseSylwen: true, loupsChasses: true }, texte: 'Des racines percent le dallage : Sylwen tient sa promesse et entrave le démon.' },
        { si: { sylwenCharmee: true }, texte: 'Un chant d\'oiseaux emplit la cathédrale : la forêt répond à l\'appel du barde.' },
        { si: { allieThrain: true }, texte: 'Les spectres nains de Thrain surgissent des murs pour combattre à vos côtés.' },
        { si: { morvakLibere: true }, texte: 'Morvak et les hommes de Chênegris chargent les diablotins.' },
        { si: { maison: 'elmira' }, texte: "Les soldats de la duchesse Elmira enfoncent les portes de la cathédrale." },
        { si: { mercenaires: true }, texte: "Les mercenaires payés avec l'or des maisons tiennent les portes." },
        { si: { aldricCapture: true }, texte: 'Aldric est enchaîné aux pieds du démon, à peine vivant.' },
        { si: { aldricRepenti: true, aldricVivant: true }, texte: "Aldric, qui s'est confessé, pose la main sur l'épaule de son enfant : « Je suis prêt à payer. »" },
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
        },
        {
          id: 'g-duel', classe: 'guerrier', texte: 'Défier Vharzul en combat singulier pour couvrir le porteur du contrat', si: { contrat: 'recupere' }, test: { stat: 'FOR', dd: 14 },
          reussite: { texte: "Vous occupez le démon assez longtemps : le contrat vole dans ses flammes. Vharzul s'effondre en hurlant.", effets: { pv: -6, drapeaux: { vharzulVaincu: true } } },
          echec: { texte: "Vharzul vous brise le bouclier et le bras. Vous restez debout, à peine.", effets: { pv: -9 } }
        },
        {
          id: 'm-rituel', classe: 'mage', texte: 'Lancer le rituel qui ouvre le feu du démon', si: { rituelConnu: true }, test: { stat: 'INT', dd: 13 },
          reussite: { texte: "Les mots du grimoire jaillissent de vos lèvres. Le feu de Vharzul s'ouvre et aspire le contrat, où qu'il soit. Le démon se consume de l'intérieur.", effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: "Un mot de travers : le rituel vous brûle à la place du démon.", effets: { pv: -7 } }
        },
        {
          id: 'c-deesse', classe: 'clerc', texte: 'Invoquer votre déesse', test: { stat: 'SAG', dd: 14 },
          reussite: { texte: "Une colonne de lumière tombe du vitrail brisé. Vos compagnons se relèvent, guéris, et le démon recule en hurlant.", effets: { pvGroupe: 8 } },
          echec: { texte: "Le silence répond à votre prière. Vharzul ricane.", effets: {} }
        },
        {
          id: 'v-ombre', classe: 'voleur', texte: 'Approcher le démon sans être vu et jeter le contrat', si: { contrat: 'recupere' }, test: { stat: 'DEX', dd: 13 },
          reussite: { texte: "Pendant que le démon frappe les autres, vous glissez sous ses ailes et jetez le contrat dans son brasier. Il ne vous a jamais vu venir.", effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: "Une queue enflammée vous fauche au dernier moment.", effets: { pv: -6 } }
        },
        {
          id: 'v-reprendre', classe: 'voleur', texte: 'Voler le contrat dans les griffes du démon', si: { contrat: 'vole' }, test: { stat: 'DEX', dd: 16 },
          reussite: { texte: "Vous arrachez le contrat des griffes de Vharzul. Le démon, stupéfait, a perdu son plus grand atout.", effets: { drapeaux: { contrat: 'recupere' } } },
          echec: { texte: "Les griffes se referment sur vous.", effets: { pv: -8 } }
        },
        {
          id: 'r-oeil', classe: 'rodeur', texte: 'Viser l\'œil du démon', test: { stat: 'DEX', dd: 16 },
          reussite: { texte: "Votre flèche se plante dans l'œil de Vharzul. Aveuglé et hurlant, il s'effondre sous les coups du groupe.", effets: { drapeaux: { vharzulVaincu: true } } },
          echec: { texte: 'La flèche ricoche sur une corne.', effets: {} }
        },
        {
          id: 'b-ralliement', classe: 'barde', texte: 'Entonner le chant de ralliement', test: { stat: 'CHA', dd: 12 },
          reussite: { texte: "Votre chant galvanise le groupe et les alliés. Les blessures semblent moins lourdes, les lames plus légères.", effets: { pvGroupe: 6 } },
          echec: { texte: "Le rugissement du démon couvre votre voix.", effets: {} }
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
    id: 'guilde', titre: 'Le Royaume des Ombres', si: { guildePuissante: true, vharzulVaincu: true },
    texte: "Le démon est vaincu, mais c'est la Mère Corbeau qui tire désormais les ficelles. Un roi siège sur le trône… et chaque soir, il reçoit une vieille femme aveugle qui lui dit quoi faire."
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

// Ce que sont devenus les personnages, ajouté à la fin révélée selon vos actes.
const EPILOGUES = [
  { si: { brennartLoyal: true }, texte: 'Le capitaine Brennart devient commandant de la garde royale. Il réintègre le guerrier avec tous les honneurs.' },
  { si: { brennartRancune: true }, sauf: { brennartLoyal: true }, texte: "Brennart n'a jamais pardonné au guerrier. Il quitte la garde, amer." },
  { si: { guerrierHonore: true }, sauf: { elmiraMorte: true }, texte: 'Le guerrier reste chevalier de la maison Elmira, et porte son blason avec fierté.' },
  { si: { heroPorte: true }, texte: 'Une chanson raconte le héros qui tint seul la porte du monastère. On la chante encore dans les casernes.' },
  { si: { maitreVenge: true }, texte: "Le mage achève les recherches de son maître disparu. Son nom est inscrit au registre des grands arcanistes." },
  { si: { rituelConnu: true }, sauf: { maitreVenge: true }, texte: 'Le mage garde le grimoire du monastère. On dit qu\'il y cherche désormais comment briser tous les pactes.' },
  { si: { guildePuissante: true }, texte: 'Le voleur a payé sa dette. La Mère Corbeau lui offre une place à sa droite.' },
  { si: { varrecHumilie: true }, texte: 'Dans les tavernes, on raconte comment le voleur a fait les poches du traître sous ses propres yeux.' },
  { si: { miracleBal: true }, texte: 'Le temple du clerc reçoit des pèlerins de tout le royaume, venus voir le prêtre du miracle du bal.' },
  { si: { spectresApaises: true }, texte: 'Les forgerons de Karak-Dûm reposent enfin en paix. Thrain apparaît parfois au clerc en rêve pour le remercier.' },
  { si: { pardonRodeur: true }, texte: "Le rôdeur et Morvak reconstruisent ensemble le village détruit. Le pardon a été plus fort que la vengeance." },
  { si: { vengeanceRodeur: true }, texte: 'Le rôdeur a vengé son village, mais il erre désormais seul dans les forêts du nord.' },
  { si: { balladeCelebre: true }, texte: 'La ballade de la trahison de Varrec devient la chanson la plus célèbre du royaume. Le barde est invité dans toutes les cours.' },
  { si: { fouleAmie: true }, sauf: { balladeCelebre: true }, texte: 'Le peuple de Valcendre réclame chaque année une chanson au barde, en souvenir du premier jour.' },
  { si: { sylwenCharmee: true }, texte: 'Sylwen vient chaque printemps écouter le barde chanter sous son chêne.' },
  { si: { morvakLibere: true }, sauf: { pardonRodeur: true }, texte: 'Morvak, libéré de sa malédiction, devient le gardien de Chênegris.' },
  { si: { villageSauve: true }, texte: 'Chênegris construit une chapelle en l\'honneur du clerc qui les a libérés.' },
  { si: { sylwenVexee: true }, texte: 'Sylwen n\'a jamais pardonné qu\'on traverse sa forêt sans elle. La brume de Brumeval ne s\'est jamais levée.' },
  { si: { fenwickMort: true }, texte: 'Personne ne réclame le corps de Fenwick. Le groupe se demande parfois s\'il aurait pu le sauver.' },
  { si: { fenwickSauve: true }, texte: 'Fenwick ouvre une auberge sur le sentier des contrebandiers. Les héros y boivent gratuitement à vie.' },
  { si: { corbeauReconnaissante: true }, texte: 'Le petit-fils de la Mère Corbeau, guéri par le clerc, devient apprenti au temple.' },
  { si: { guildeEnnemie: true }, texte: 'Les Silencieux n\'ont pas oublié. Quelque part, une dague attend son heure.' },
  { si: { elmiraSauvee: true }, sauf: { maison: 'elmira' }, texte: 'La duchesse Elmira, sauvée au bal, devient la conseillère la plus écoutée du royaume.' },
  { si: { elmiraMorte: true }, texte: 'Une statue de la duchesse Elmira se dresse sur la grand-place. Le peuple y dépose des fleurs.' },
  { si: { varrecMort: true }, texte: 'Le corps de Varrec est brûlé hors des murs. Sa maison est dissoute.' },
  { si: { aldricLivre: true }, texte: 'Le groupe ne parle jamais du jour où il a livré le vieux roi aux cultistes.' }
];

module.exports = { EVENEMENTS, FINS, EPILOGUES };
