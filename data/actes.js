// Actes de chaque chapitre (un tableau par chapitre, dans l'ordre).
//
// Chaque acte contient :
//   titre     : nom de l'acte (visible seulement par le MJ)
//   phrase    : texte que le MJ lit aux joueurs pour lancer l'acte
//   variantes : (optionnel) remplacent la phrase si TOUTES les conditions `si` sont vraies
//               (et aucune des conditions `sauf`). La première qui correspond gagne.
//   ajouts    : (optionnel) phrases ajoutées à la fin si leurs conditions `si` sont vraies
//   conseils  : ce qui peut se passer, pour aider le MJ à improviser
//   issues    : ce que le MJ peut cocher à la fin de l'acte. Chaque issue devient un
//               « drapeau » qui adapte les actes suivants (même dans les chapitres d'après).

module.exports = [
  // ======================= CHAPITRE I : Le Cercueil Vide =======================
  [
    {
      titre: 'La route sous la pluie',
      phrase:
        "La pluie tambourine sur les bâches du convoi funéraire. Devant vous, le capitaine Brennart avance sans un mot, " +
        "la main posée sur son épée. Derrière, frère Anselme récite des prières d'une voix tremblante. " +
        "Soudain, un arbre s'abat en travers de la route. Des silhouettes surgissent des fourrés, arcs bandés. " +
        "« Personne ne bouge, et personne ne meurt ! » Que faites-vous ?",
      conseils: [
        "Les brigands ne veulent pas tuer : ils ont été payés pour retarder le convoi d'une heure.",
        "L'un d'eux porte un tatouage de corbeau (la Guilde des Silencieux).",
        "Interrogé, un brigand avoue avoir été payé par « un homme portant une bague au sanglier noir » (l'emblème de la maison Varrec).",
        "Si le combat tourne mal pour eux, les brigands fuient dans la forêt."
      ],
      issues: [
        { id: 'brigand_capture', label: 'Un brigand a été capturé vivant' },
        { id: 'anselme_protege', label: 'Frère Anselme a été protégé' },
        { id: 'indice_sanglier', label: 'Les héros ont entendu parler de la bague au sanglier noir' },
        { id: 'convoi_retarde', label: 'Le convoi a pris beaucoup de retard' }
      ]
    },
    {
      titre: 'Les portes de Valcendre',
      phrase:
        "Au crépuscule, les portes de Valcendre s'ouvrent. La cour en deuil attend en silence sous les torches. " +
        "Le grand chambellan ordonne d'ouvrir le cercueil pour un dernier hommage. Le couvercle grince… " +
        "Il n'y a rien. Pas de corps, pas de linceul. Seulement l'odeur âcre du soufre. " +
        "Tous les regards se tournent lentement vers vous.",
      ajouts: [
        { si: ['convoi_retarde'], texte: "« Vous arrivez avec deux heures de retard, » siffle le chambellan. « Largement le temps de faire disparaître un roi. »" },
        { si: ['brigand_capture'], texte: "Le brigand ligoté que vous traînez derrière vous éclate d'un rire nerveux : « Je vous l'avais dit… ce n'était pas pour l'argent. »" },
        { si: ['anselme_protege'], texte: "Frère Anselme s'avance, tremblant : « Ces gens m'ont sauvé la vie. Ils n'ont rien fait ! »" }
      ],
      conseils: [
        "La garde royale veut arrêter les héros. Le capitaine Brennart hésite : il les a vus combattre.",
        "Les héros peuvent se rendre, parlementer (CHA DD 14) ou fuir dans les ruelles.",
        "Une personne attentive (SAG DD 12) remarque une rune gravée à l'intérieur du couvercle."
      ],
      issues: [
        { id: 'arrestation', label: 'Les héros se sont laissés arrêter' },
        { id: 'fuite_garde', label: 'Les héros ont fui ou combattu la garde' },
        { id: 'brennart_respect', label: 'Les héros ont gagné le respect de Brennart' },
        { id: 'rune_vue', label: 'Quelqu\'un a remarqué la rune dans le cercueil' }
      ]
    },
    {
      titre: 'L\'offre du maître-espion',
      phrase:
        "Une porte s'ouvre sans bruit. Un homme mince entre, vêtu de gris, un sourire poli sur les lèvres. " +
        "« Je m'appelle Orvane. Je sais que vous n'avez pas volé ce roi. Je sais aussi que la cour a besoin de coupables. " +
        "Alors je vous propose un marché : trouvez qui a vidé ce cercueil, et je ferai oublier votre nom. »",
      variantes: [
        {
          si: ['fuite_garde'],
          texte:
            "Vous reprenez votre souffle dans une ruelle obscure, les cris de la garde encore proches. " +
            "Une silhouette en gris se détache de l'ombre, applaudissant doucement. « Joli spectacle. Je m'appelle Orvane. " +
            "Toute la ville vous cherche, mais moi, je vous ai trouvés. Trouvez qui a vidé ce cercueil, et je ferai oublier votre nom. »"
        }
      ],
      ajouts: [
        { si: ['rune_vue'], texte: "Il jette un coup d'œil à vos mains. « Et je vois que vous avez remarqué la rune. Bien. Vous êtes moins stupides que la garde. »" }
      ],
      conseils: [
        "Orvane sait que le roi est vivant mais ne le dira jamais à ce stade.",
        "Il paie 50 po d'avance et donne un jeton de laiton qui ouvre certaines portes.",
        "Si on le menace, il reste calme : il a des arbalétriers sur les toits."
      ],
      issues: [
        { id: 'pacte_orvane', label: 'Les héros ont accepté le marché d\'Orvane' },
        { id: 'mefiance_orvane', label: 'Les héros se méfient d\'Orvane (marché refusé ou arraché de force)' }
      ]
    },
    {
      titre: 'La crypte royale',
      phrase:
        "La crypte royale sent la cire froide et la pierre humide. Le cercueil vide y a été ramené, entouré de cierges. " +
        "Dans le silence, vous l'entendez : un grattement, très faible, qui vient de sous les dalles.",
      conseils: [
        "Sous une dalle : un passage étroit qui mène aux égouts. Des traces de pas et un morceau de manteau royal.",
        "La rune (INT DD 13) est démoniaque : c'est une marque de « dette scellée ».",
        "Le grattement : un rat géant… avec un collier portant le symbole des Silencieux.",
        "Ce chapitre se termine quand les héros comprennent qu'il faut descendre dans les bas-fonds."
      ],
      issues: [
        { id: 'rune_comprise', label: 'La rune a été identifiée comme démoniaque' },
        { id: 'passage_trouve', label: 'Le passage vers les égouts a été trouvé' }
      ]
    }
  ],

  // ======================= CHAPITRE II : Les Bas-Fonds de Valcendre =======================
  [
    {
      titre: 'La taverne du Rat Pendu',
      phrase:
        "Le Rat Pendu porte bien son nom : un rongeur empaillé se balance au-dessus du comptoir. " +
        "La fumée est épaisse, les rires sont gras, et toutes les conversations s'arrêtent quand vous entrez. " +
        "Au fond, un borgne fait rouler des dés d'os. « On ne parle pas à la Mère Corbeau sans avoir joué avec moi. »",
      ajouts: [
        { si: ['fuite_garde'], texte: "Sur le mur, juste au-dessus de lui, une affiche toute neuve montre vos visages. « Recherchés : 100 pièces d'or. »" },
        { si: ['pacte_orvane'], texte: "Le borgne aperçoit le jeton de laiton d'Orvane à votre ceinture et plisse son œil unique. « Tiens, tiens… les chiens de la cour. »" }
      ],
      conseils: [
        "Partie de dés : faites lancer de vrais dés sur le site. Le borgne triche (un héros peut le voir avec SAG DD 14).",
        "Si les héros gagnent ou démasquent la triche avec élégance, il les conduit à la Mère Corbeau.",
        "Une bagarre peut éclater facilement, surtout si les héros sont recherchés."
      ],
      issues: [
        { id: 'partie_gagnee', label: 'Les héros ont gagné la partie de dés' },
        { id: 'bagarre_rat_pendu', label: 'Une bagarre a éclaté au Rat Pendu' },
        { id: 'tricheur_demasque', label: 'Le tricheur a été démasqué' }
      ]
    },
    {
      titre: 'La Mère Corbeau',
      phrase:
        "On vous conduit dans une salle ronde, sous la ville, éclairée par une seule bougie. " +
        "Une vieille femme aux yeux blancs caresse un corbeau posé sur son épaule. " +
        "« Vous cherchez un passeur. Je vends tout, petits, même les noms. Mais ce nom-là coûte cher : " +
        "volez-moi le registre de l'usurier Tobbe. Il le garde dans son coffre, et il ne dort jamais. »",
      ajouts: [
        { si: ['bagarre_rat_pendu'], texte: "Elle sourit. « On m'a raconté votre petite bagarre. J'aime les gens qui savent cogner. »" },
        { si: ['tricheur_demasque'], texte: "« Et vous avez démasqué Borgnot. Il trichait pour moi depuis vingt ans. Personne ne l'avait jamais remarqué. »" },
        { si: ['passage_trouve'], texte: "« Vous êtes venus par les égouts de la crypte, n'est-ce pas ? Vous n'êtes pas les premiers à emprunter ce chemin ces jours-ci… »" }
      ],
      conseils: [
        "Tobbe travaille pour la maison Varrec. Sa maison est gardée par deux gardes et un chien.",
        "Le registre montre des paiements aux brigands de l'embuscade… signés Varrec.",
        "Le Voleur peut négocier sa dette : la Mère Corbeau l'efface s'il accepte de lui rendre « un service » plus tard."
      ],
      issues: [
        { id: 'registre_vole', label: 'Le registre a été volé' },
        { id: 'usurier_alerte', label: 'L\'usurier a donné l\'alerte' },
        { id: 'dette_effacee', label: 'La Mère Corbeau a effacé une dette (en échange d\'un service futur)' }
      ]
    },
    {
      titre: 'La chasse au passeur',
      phrase:
        "La Mère Corbeau tient parole : le passeur s'appelle Fenwick. Vous le trouvez sur un toit, en train de faire ses bagages. " +
        "Il vous voit, pâlit, et se met à courir de toit en toit, sautant au-dessus des ruelles. " +
        "Et vous n'êtes pas les seuls à le poursuivre : en bas, quelque chose couine et gratte dans l'ombre.",
      ajouts: [
        { si: ['usurier_alerte'], texte: "Pire : des hommes en armure noire, frappés du sanglier de Varrec, courent dans la rue en dessous. L'usurier a parlé." }
      ],
      conseils: [
        "Poursuite sur les toits : jets de DEX ou FOR (DD 12), les échecs font perdre du terrain ou tomber (1d6).",
        "Grisk, le rat-garou de Varrec, veut faire taire Fenwick. Combat dans les égouts si Fenwick y tombe.",
        "Fenwick a guidé le roi déguisé vers le nord. Il veut une protection en échange de ce qu'il sait."
      ],
      issues: [
        { id: 'fenwick_sauve', label: 'Fenwick est vivant et protégé' },
        { id: 'fenwick_mort', label: 'Fenwick est mort' },
        { id: 'grisk_tue', label: 'Grisk le rat-garou a été tué' },
        { id: 'grisk_enfui', label: 'Grisk s\'est enfui' }
      ]
    },
    {
      titre: 'La lettre au sceau noir',
      phrase:
        "Dans la poussière et le sang, une lettre froissée. Le cachet de cire noire représente un sanglier. " +
        "Quelques mots seulement, d'une écriture élégante : « Le pacte doit être payé. Trouvez le sang avant le couronnement. »",
      variantes: [
        {
          si: ['fenwick_sauve'],
          texte:
            "Fenwick, à bout de souffle, vous tend une lettre froissée. « Je l'ai prise sur le rat… Le sanglier noir, c'est Varrec. " +
            "Et le vieux que j'ai conduit au nord, celui qui avait peur de son ombre… c'était le roi. Je le jure sur ma vie. » " +
            "Sur la lettre : « Le pacte doit être payé. Trouvez le sang avant le couronnement. »"
        }
      ],
      ajouts: [
        { si: ['registre_vole'], texte: "Les mêmes initiales, C.V., apparaissent dans le registre volé, à côté des paiements aux brigands." },
        { si: ['grisk_enfui'], texte: "Au loin, un couinement de rage résonne dans les égouts. Grisk ne vous oubliera pas." }
      ],
      conseils: [
        "« C.V. » : Cassius Varrec. Orvane, s'il est allié, confirme et fournit une invitation au Bal des Cinq Maisons.",
        "Sinon, la Mère Corbeau peut vendre (ou offrir) une invitation volée.",
        "Fin du chapitre : les héros doivent vouloir aller au bal pour approcher Varrec."
      ],
      issues: [
        { id: 'varrec_suspect', label: 'Les héros soupçonnent Lord Varrec' },
        { id: 'invitation_bal', label: 'Les héros ont une invitation au bal' }
      ]
    }
  ],

  // ======================= CHAPITRE III : Le Bal des Cinq Maisons =======================
  [
    {
      titre: 'Sous les masques',
      phrase:
        "Le palais brille de mille chandelles. Musique, soie et parfums : la noblesse danse comme si le royaume n'était pas en train de s'effondrer. " +
        "Cinq bannières pendent au-dessus de la salle : le cerf, la tour, le soleil, la rose… et le sanglier noir. " +
        "À minuit, les cinq maisons nommeront un régent. D'ici là, chacun ment avec le sourire.",
      variantes: [
        {
          si: [], sauf: ['invitation_bal'],
          texte:
            "Sans invitation, il faut entrer autrement : par les cuisines, par les jardins ou en se faisant passer pour des musiciens. " +
            "De l'autre côté des murs, le palais brille de mille chandelles et la noblesse danse sous cinq bannières : le cerf, la tour, le soleil, la rose… et le sanglier noir. " +
            "À minuit, les cinq maisons nommeront un régent."
        }
      ],
      ajouts: [
        { si: ['fuite_garde'], texte: "Prudence : vos visages sont sur les affiches. Un masque ne suffira peut-être pas." }
      ],
      conseils: [
        "Entrée : jets de CHA (tromperie) ou DEX (discrétion) DD 13. Le Barde peut se faire engager comme musicien.",
        "Si un héros recherché est reconnu, un garde le suit discrètement : la tension monte jusqu'à minuit."
      ],
      issues: [
        { id: 'entree_discrete', label: 'Les héros sont entrés sans attirer l\'attention' },
        { id: 'heros_reperes', label: 'Les héros ont été repérés' }
      ]
    },
    {
      titre: 'Les offres des cinq maisons',
      phrase:
        "Un à un, les nobles viennent vous trouver. La rumeur court : vous êtes ceux qui ont ramené le cercueil vide. " +
        "La duchesse Elmira vous promet des terres. Le vieux comte de la Tour vous offre de l'or. " +
        "Et Lord Cassius Varrec, un verre de vin à la main, vous murmure : « Je paie mieux que tout le monde. Il suffit de savoir regarder ailleurs. »",
      ajouts: [
        { si: ['brennart_respect'], texte: "Près d'une colonne, le capitaine Brennart, en uniforme d'apparat, vous adresse un discret signe de tête." },
        { si: ['varrec_suspect'], texte: "Vous remarquez la bague au doigt de Varrec : un sanglier noir. Il remarque que vous l'avez remarquée." }
      ],
      conseils: [
        "Laisser les joueurs négocier : chaque maison a ses secrets. Un jeune noble arrogant provoque un héros en duel (au premier sang).",
        "Un pacte secret avec Varrec est possible : il demande aux héros de ne rien faire à minuit.",
        "La duchesse Elmira est sincère et prudente : c'est la meilleure alliée possible."
      ],
      issues: [
        { id: 'allie_elmira', label: 'Les héros se sont alliés à la duchesse Elmira' },
        { id: 'pacte_varrec', label: 'Les héros ont passé un accord secret avec Varrec' },
        { id: 'duel_gagne', label: 'Un héros a gagné le duel' },
        { id: 'duel_perdu', label: 'Un héros a perdu le duel' }
      ]
    },
    {
      titre: 'Minuit',
      phrase:
        "Les cloches sonnent minuit. La musique s'arrête. La duchesse Elmira monte sur l'estrade pour parler… " +
        "et une ombre se détache de la galerie, au-dessus d'elle. Un éclat d'acier sous la lumière des chandelles.",
      ajouts: [
        { si: ['pacte_varrec'], texte: "De l'autre côté de la salle, Varrec croise votre regard et lève son verre. C'est le moment où il vous a demandé de regarder ailleurs." },
        { si: ['heros_reperes'], texte: "Et l'assassin n'est pas seul : deux gardes corrompus se rapprochent de vous, la main sur la garde de leur épée." },
        { si: ['allie_elmira'], texte: "Elmira vous cherche du regard dans la foule. Elle vous fait confiance." }
      ],
      conseils: [
        "L'Ombre Pâle vise la duchesse avec une dague empoisonnée. Les héros ont 1 round avant le coup.",
        "Si la duchesse est touchée, le Clerc peut la sauver (soins + CON DD 13 pour le poison).",
        "Capturée, l'Ombre Pâle refuse de parler… mais elle porte un sceau de Varrec dans sa botte."
      ],
      issues: [
        { id: 'elmira_sauvee', label: 'La duchesse Elmira a survécu' },
        { id: 'elmira_morte', label: 'La duchesse Elmira a été assassinée' },
        { id: 'ombre_capturee', label: 'L\'Ombre Pâle a été capturée' }
      ]
    },
    {
      titre: 'Les archives et l\'aveu',
      phrase:
        "Dans le chaos, vous parvenez jusqu'aux archives de la maison Varrec. Parmi les parchemins, un arbre généalogique de la famille royale. " +
        "Une branche a été ajoutée récemment, à l'encre fraîche : le roi Aldric aurait eu un enfant illégitime. Le nom a été soigneusement gratté. " +
        "Derrière vous, une voix familière : « Je crois qu'il est temps que je vous dise la vérité. »",
      ajouts: [
        { si: ['elmira_morte'], texte: "Au-dehors, les cloches sonnent l'alarme : la duchesse est morte, et Varrec vient d'imposer la loi martiale à la ville." },
        { si: ['elmira_sauvee'], texte: "Au-dehors, la duchesse Elmira, vivante, appelle sa garde et refuse que Varrec devienne régent : la cour est divisée." },
        { si: ['mefiance_orvane'], texte: "Orvane lève les mains, sans sourire cette fois. « Vous ne m'avez jamais fait confiance. Vous aviez raison. »" }
      ],
      conseils: [
        "Orvane avoue : le roi est vivant, caché au monastère au-delà de la Forêt de Brumeval. Il l'a aidé à fuir.",
        "Il ignore qui est l'enfant illégitime. Varrec le cherche pour l'offrir au démon.",
        "Fin du chapitre : les héros partent vers le nord."
      ],
      issues: [
        { id: 'roi_vivant_connu', label: 'Les héros savent que le roi est vivant' },
        { id: 'genealogie_volee', label: 'Les héros ont emporté l\'arbre généalogique' }
      ]
    }
  ],

  // ======================= CHAPITRE IV : La Route de Brumeval =======================
  [
    {
      titre: 'La forêt qui murmure',
      phrase:
        "La Forêt de Brumeval vous avale. La brume colle à la peau, les troncs sont noirs et tordus, et les arbres… parlent. " +
        "Des murmures, partout, dans une langue que personne ne comprend. Puis une femme à la peau d'écorce sort d'un chêne. " +
        "« Humains. Encore. Vos loups maudits dévorent ma forêt. Pourquoi vous laisserais-je passer ? »",
      ajouts: [
        { si: ['fenwick_sauve'], texte: "Fenwick, qui vous a suivis à contrecœur, chuchote : « C'est elle. La dernière fois, elle m'a laissé passer parce que le vieux lui a promis quelque chose. »" }
      ],
      conseils: [
        "Sylwen la dryade guide les héros s'ils promettent de chasser les loups (ou de libérer leur chef).",
        "Si on lui manque de respect, elle égare le groupe : ils arrivent à Chênegris épuisés, de nuit.",
        "Le Rôdeur reconnaît les traces des loups qui ont détruit son village."
      ],
      issues: [
        { id: 'promesse_sylwen', label: 'Les héros ont fait une promesse à Sylwen' },
        { id: 'sylwen_hostile', label: 'Sylwen est hostile aux héros' }
      ]
    },
    {
      titre: 'Le banquet de Chênegris',
      phrase:
        "Le village de Chênegris vous accueille à bras ouverts. Trop ouverts. On vous offre le meilleur lit, la meilleure bière, un banquet de sanglier rôti. " +
        "Les villageois sourient sans cesse, et leurs yeux brillent d'une drôle de lueur jaune. " +
        "« Mangez, mangez ! Le Protecteur sera si content de vous rencontrer ce soir… »",
      variantes: [
        {
          si: ['sylwen_hostile'],
          texte:
            "Après des heures à tourner en rond dans la brume, épuisés et trempés, vous voyez enfin des lumières : le village de Chênegris. " +
            "On vous accueille à bras ouverts. Trop ouverts. Un banquet, de la bière chaude, des sourires sans fin… et des yeux qui brillent d'une drôle de lueur jaune. " +
            "« Mangez, mangez ! Le Protecteur sera si content de vous rencontrer ce soir… »"
        }
      ],
      conseils: [
        "La nourriture est empoisonnée (CON DD 13 ou sommeil/étourdissement). Le Clerc peut la purifier.",
        "Le « Protecteur » est Morvak, un chasseur devenu loup-garou par la magie du démon. Il arrive à minuit avec ses loups.",
        "Morvak peut être libéré de sa malédiction (argent + prière, ou épargné et convaincu) plutôt que tué.",
        "Si les héros étaient égarés par Sylwen, ils combattent avec désavantage au premier round (fatigue)."
      ],
      issues: [
        { id: 'morvak_libere', label: 'Morvak a été libéré de sa malédiction' },
        { id: 'morvak_tue', label: 'Morvak a été tué' },
        { id: 'village_sauve', label: 'Les villageois ont été sauvés' }
      ]
    },
    {
      titre: 'Le roi caché',
      phrase:
        "Le monastère des Cendres se dresse au bout de la forêt, en ruines, à moitié avalé par le lierre. " +
        "Dans la chapelle, un vieil homme maigre prie devant un autel brisé. Il se retourne. Malgré la barbe et les haillons, vous le reconnaissez. " +
        "Le roi Aldric. « Alors ils vous ont envoyés… Asseyez-vous. Je vais vous dire ce que j'ai fait il y a quarante ans. »",
      ajouts: [
        { si: ['fenwick_sauve'], texte: "En voyant Fenwick, le roi soupire de soulagement. « Tu es venu. Alors ces gens sont dignes de confiance. »" },
        { si: ['elmira_morte'], texte: "Quand vous lui apprenez la mort d'Elmira, le vieux roi s'effondre. « C'était la seule qui savait. Ma seule alliée. »" },
        { si: ['genealogie_volee'], texte: "Vous déroulez l'arbre généalogique devant lui. Il pose un doigt tremblant sur le nom gratté." }
      ],
      conseils: [
        "Le roi avoue : il a signé un pacte avec le démon Vharzul pour gagner la guerre. Prix : le sang de toute sa lignée.",
        "RÉVÉLATION : la rune du cercueil réagit au contact d'un héros. C'est l'enfant illégitime du roi (choisi par le MJ).",
        "Laissez le joueur concerné réagir. Les autres peuvent le protéger… ou être tentés de le livrer."
      ],
      issues: [
        { id: 'heritier_revele', label: 'L\'héritier caché a été révélé' },
        { id: 'heritier_accepte', label: 'L\'héritier a accepté son sang royal' },
        { id: 'roi_pardonne', label: 'Les héros ont pardonné au roi' }
      ]
    },
    {
      titre: 'Le siège du monastère',
      phrase:
        "La nuit tombe. Des torches s'allument entre les arbres : des dizaines. Des chants rauques montent de la forêt. " +
        "Les cultistes de Varrec ont suivi votre piste. « Livrez-nous le sang du roi, » hurle une voix, « et les autres pourront partir ! »",
      ajouts: [
        { si: ['morvak_libere'], texte: "Puis un hurlement répond dans la nuit : Morvak, redevenu homme, surgit à la lisière avec ses loups. « Je vous dois la vie. Je paie toujours mes dettes. »" },
        { si: ['promesse_sylwen'], texte: "Et les arbres eux-mêmes se mettent à gémir : les racines de Sylwen sortent de terre et s'enroulent autour des chevilles des cultistes." },
        { si: ['village_sauve'], texte: "Des villageois de Chênegris arrivent aussi, armés de fourches et de torches. Ils n'ont pas oublié qui les a sauvés." }
      ],
      conseils: [
        "Combat de siège : tenir la porte, protéger le roi, repousser les vagues de cultistes.",
        "Le roi peut être blessé s'il est laissé sans protection.",
        "À la fin, le roi donne la carte de Karak-Dûm, où le pacte a été scellé."
      ],
      issues: [
        { id: 'monastere_tenu', label: 'Le monastère a tenu' },
        { id: 'roi_blesse', label: 'Le roi a été gravement blessé' },
        { id: 'carte_karak', label: 'Les héros ont la carte de Karak-Dûm' }
      ]
    }
  ],

  // ======================= CHAPITRE V : Les Profondeurs de Karak-Dûm =======================
  [
    {
      titre: 'Le pont sur le vide',
      phrase:
        "L'entrée de Karak-Dûm est une gueule de pierre taillée en forme de visage nain. Le vent hurle à l'intérieur. " +
        "Un premier défi vous attend : un pont de cordes et de planches, au-dessus d'un gouffre si profond qu'aucun bruit ne remonte. " +
        "Il grince à chaque souffle d'air.",
      variantes: [
        {
          si: [], sauf: ['carte_karak'],
          texte:
            "Sans carte, il vous faut deux jours pour trouver l'entrée de Karak-Dûm : une gueule de pierre en forme de visage nain, à moitié écroulée. " +
            "Un pont de cordes pourries traverse un gouffre sans fond. Et dans la poussière, des traces de bottes toutes fraîches : quelqu'un est passé avant vous."
        }
      ],
      ajouts: [
        { si: ['roi_blesse'], texte: "Le roi blessé est resté au monastère. Avant votre départ, il vous a murmuré : « Ne faites pas confiance à ce qui parle dans le noir. »" }
      ],
      conseils: [
        "Traversée : DEX DD 12 chacun. Une corde lâche au milieu (le Guerrier peut retenir le pont, FOR DD 15).",
        "Le Rôdeur peut trouver un passage par les anciennes mines (plus long mais sûr)."
      ],
      issues: [
        { id: 'pont_traverse', label: 'Le groupe a traversé le pont' },
        { id: 'chemin_mines', label: 'Le groupe est passé par les mines' }
      ]
    },
    {
      titre: 'Les Portes de Fer',
      phrase:
        "Deux portes de fer, hautes comme dix hommes, bloquent le passage. Des runes naines brillent faiblement. " +
        "Une voix caverneuse résonne : « Je nais du feu, je vis dans l'eau, je meurs dans l'air. Qui suis-je ? » " +
        "Et autour de vous, des silhouettes pâles de forgerons nains apparaissent, marteaux à la main.",
      conseils: [
        "Réponse à l'énigme : la lame trempée (l'acier). Une mauvaise réponse réveille les spectres.",
        "Les spectres sont maudits par le contrat qu'ils ont forgé. Thrain, leur maître, peut être apaisé (prière, promesse de détruire le contrat).",
        "Le Barde peut connaître une vieille chanson naine qui contient la réponse."
      ],
      issues: [
        { id: 'enigme_resolue', label: 'L\'énigme a été résolue' },
        { id: 'thrain_allie', label: 'Thrain le spectre est devenu un allié' },
        { id: 'spectres_combattus', label: 'Les héros ont dû combattre les spectres' }
      ]
    },
    {
      titre: 'La Grande Forge',
      phrase:
        "La Grande Forge est immense : des fourneaux éteints, des enclumes grandes comme des chariots, et au centre, " +
        "sur un autel de fer noir, une plaque de métal gravée de lettres de feu : le Contrat de Sang. " +
        "Entre vous et lui, une statue de bronze et de pierre de trois mètres ouvre deux yeux rougeoyants.",
      ajouts: [
        { si: ['thrain_allie'], texte: "Le spectre de Thrain chuchote à votre oreille : « La rune sur sa poitrine… frappez-la, et il s'arrêtera. »" }
      ],
      conseils: [
        "Golem de forge (voir Rencontres). Si Thrain est allié, frapper la rune de poitrine (attaque avec désavantage) étourdit le golem 1 round.",
        "Le Mage découvre que le contrat ne peut être détruit que dans le feu du démon lui-même."
      ],
      issues: [
        { id: 'golem_vaincu', label: 'Le golem a été vaincu' },
        { id: 'contrat_recupere', label: 'Les héros ont pris le Contrat de Sang' },
        { id: 'secret_contrat', label: 'Les héros savent comment détruire le contrat' }
      ]
    },
    {
      titre: 'L\'embuscade de Varrec',
      phrase:
        "Des applaudissements lents résonnent dans la forge. Lord Cassius Varrec descend l'escalier, entouré de chevaliers en armure noire. " +
        "« Merci d'avoir fait le travail difficile. Maintenant, donnez-moi ce contrat… et l'enfant du roi. »",
      ajouts: [
        { si: ['pacte_varrec'], texte: "« Nous avions un accord, vous vous souvenez ? Je déteste qu'on me trahisse. »" },
        { si: ['ombre_capturee'], sauf: [], texte: "Il est seul avec ses chevaliers : sans l'Ombre Pâle, capturée au bal, il semble moins sûr de lui." },
        { si: ['grisk_enfui'], texte: "Derrière lui, un rat énorme se redresse et grandit : Grisk est de retour, et il a soif de vengeance." },
        { si: ['heritier_accepte'], texte: "Il regarde l'héritier droit dans les yeux. « Toi, tu sais ce que tu es. Viens avec moi, et tes amis vivront. »" }
      ],
      conseils: [
        "Varrec veut le contrat et l'héritier. S'il perd, il fuit avec ou sans le contrat par un passage secret.",
        "Si l'Ombre Pâle n'a pas été capturée au chapitre III, elle est présente (voir Rencontres du chapitre III)."
      ],
      issues: [
        { id: 'contrat_garde', label: 'Les héros ont gardé le contrat' },
        { id: 'contrat_vole', label: 'Varrec a volé le contrat' },
        { id: 'varrec_blesse', label: 'Varrec a été blessé' }
      ]
    }
  ],

  // ======================= CHAPITRE VI : Le Couronnement des Cendres =======================
  [
    {
      titre: 'Retour à Valcendre',
      phrase:
        "Valcendre est en fête. Des bannières partout, des musiciens à chaque coin de rue : demain, le régent sera couronné. " +
        "Mais vous savez ce qui se cache derrière ce sourire. Il vous reste une nuit pour rassembler tous ceux qui vous doivent quelque chose.",
      variantes: [
        {
          si: ['contrat_vole'],
          texte:
            "Valcendre est en fête, mais le ciel est d'un gris de cendre. Varrec possède le contrat, et il le sait. " +
            "Des chevaliers noirs gardent chaque porte de la ville. Demain, il sera couronné, et il offrira le sang royal à son maître. " +
            "Il vous reste une nuit pour rassembler tous ceux qui vous doivent quelque chose."
        }
      ],
      ajouts: [
        { si: ['elmira_sauvee'], texte: "La duchesse Elmira vous ouvre les portes de son hôtel : « Ma garde est à vous. »" },
        { si: ['allie_elmira', 'elmira_morte'], texte: "Les soldats de feu la duchesse Elmira viennent vous trouver : « Elle croyait en vous. Nous aussi. »" },
        { si: ['brennart_respect'], texte: "Le capitaine Brennart frappe à votre porte, en armure : « La garde royale servira le vrai roi. Dites-moi quoi faire. »" },
        { si: ['dette_effacee'], texte: "Un corbeau se pose sur votre fenêtre, un message à la patte : « Le service que vous me devez ? Survivez à demain. Les Silencieux seront dans la foule. — M.C. »" },
        { si: ['thrain_allie'], texte: "Sous vos pieds, des coups de marteau résonnent dans la pierre : les spectres nains de Karak-Dûm ont suivi le contrat." },
        { si: ['morvak_libere'], texte: "Aux portes de la ville, des loups attendent en silence. Morvak a tenu parole." },
        { si: ['fenwick_sauve'], texte: "Fenwick connaît un passage secret jusqu'à la cathédrale. « Pour une fois, je fais passer quelqu'un gratuitement. »" }
      ],
      conseils: [
        "Chaque allié rallié retire un groupe d'ennemis du combat final (diablotins, chevaliers…).",
        "Les héros peuvent préparer un plan : avertir le peuple, piéger Varrec, infiltrer la cathédrale."
      ],
      issues: [
        { id: 'peuple_averti', label: 'Le peuple a été averti de la trahison de Varrec' },
        { id: 'plan_infiltration', label: 'Les héros ont préparé une infiltration' }
      ]
    },
    {
      titre: 'La cathédrale',
      phrase:
        "La cathédrale est pleine à craquer. Les cinq bannières pendent sous la voûte. L'archevêque soulève la couronne au-dessus de la tête de Lord Varrec… " +
        "La couronne touche son front, et la peau de Varrec se fend. Des cornes noires percent son crâne. " +
        "« Peuple de Valcendre, » gronde-t-il d'une voix qui n'est plus humaine, « votre dette est arrivée à échéance. »",
      ajouts: [
        { si: ['peuple_averti'], texte: "Mais la foule ne fuit pas : prévenue par vos soins, elle crie « Traître ! » et jette sur lui tout ce qu'elle trouve." },
        { si: ['varrec_blesse'], texte: "Sa blessure de Karak-Dûm s'est rouverte : un sang noir coule sur sa robe d'apparat." },
        { si: ['plan_infiltration'], texte: "Grâce à votre plan, vous êtes déjà en place, à quelques pas de l'autel." }
      ],
      conseils: [
        "Combat contre Varrec transformé et ses diablotins (voir Rencontres).",
        "Les alliés ralliés à l'acte précédent entrent en scène pour retenir une partie des ennemis."
      ],
      issues: [
        { id: 'varrec_vaincu', label: 'Varrec a été vaincu' },
        { id: 'varrec_fuit', label: 'Varrec a pu s\'échapper' }
      ]
    },
    {
      titre: 'Vharzul',
      phrase:
        "Le sol de la cathédrale se fend comme une coquille d'œuf. Une chaleur infernale monte des profondeurs. " +
        "Une créature immense, cornue, aux ailes de cendre, se hisse hors de la faille et s'incline poliment. " +
        "« Je suis Vharzul. Je viens chercher ce qui m'a été promis. Le sang du roi… » Ses yeux de braise se posent sur l'héritier. « …et le tien. »",
      variantes: [
        {
          si: ['contrat_vole'],
          texte:
            "Le sol de la cathédrale se fend. Une créature immense, cornue, aux ailes de cendre, se hisse hors de la faille. " +
            "Elle ramasse le contrat dans les mains de Varrec, et la plaque de fer se met à brûler dans sa paume. " +
            "« Je suis Vharzul. Le contrat est entre mes mains. Le sang du roi m'appartient… » Ses yeux de braise se posent sur l'héritier. « …et le tien. »"
        }
      ],
      ajouts: [
        { si: ['roi_pardonne'], texte: "Le vieux roi Aldric, appuyé sur un bâton, s'avance entre l'héritier et le démon. « C'est moi qui ai signé. C'est moi que tu prendras. »" },
        { si: ['varrec_fuit'], texte: "Varrec, à genoux derrière lui, implore son maître. Vharzul l'écrase d'un revers de main, sans même le regarder." },
        { si: ['secret_contrat'], texte: "Vous le savez : le contrat doit être jeté dans le feu du démon lui-même. C'est maintenant ou jamais." }
      ],
      conseils: [
        "Vharzul propose un marché à l'héritier : sa vie contre celle de ses amis. Laissez le joueur choisir.",
        "Pour détruire le contrat : le jeter dans les flammes du démon (FOR ou DEX DD 15 au contact). Vharzul perd 20 PV quand il brûle.",
        "Le roi peut se sacrifier pour donner un tour de répit aux héros."
      ],
      issues: [
        { id: 'contrat_detruit', label: 'Le Contrat de Sang a été détruit' },
        { id: 'vharzul_vaincu', label: 'Vharzul a été vaincu' },
        { id: 'sacrifice_roi', label: 'Le roi s\'est sacrifié' },
        { id: 'marche_accepte', label: 'L\'héritier a accepté le marché du démon' }
      ]
    },
    {
      titre: 'Épilogue : la couronne',
      phrase:
        "Le silence retombe sur la cathédrale. La poussière et la cendre flottent dans les rayons du soleil levant. " +
        "Au milieu des décombres, la couronne roule lentement sur les dalles et s'arrête à vos pieds. " +
        "Tout le royaume vous regarde. Qui la ramassera ?",
      variantes: [
        {
          si: ['marche_accepte'],
          texte:
            "Le démon a disparu, emportant l'héritier dans les flammes. Le silence retombe sur une cathédrale en ruines. " +
            "Le royaume est sauvé, mais à quel prix ? Au milieu des cendres, la couronne roule jusqu'à vos pieds. " +
            "Parfois, à la nuit tombée, vous croirez entendre la voix de votre ami dans le crépitement d'un feu."
        },
        {
          si: ['sacrifice_roi'],
          texte:
            "Le vieux roi Aldric n'est plus qu'un tas de cendres sur les dalles, mais son sourire est resté gravé dans vos mémoires : il a enfin payé sa dette. " +
            "La couronne roule jusqu'aux pieds de son enfant. Tout le royaume retient son souffle. Qui la ramassera ?"
        }
      ],
      ajouts: [
        { si: ['elmira_sauvee'], texte: "La duchesse Elmira s'incline : « Le royaume suivra votre choix. »" },
        { si: ['contrat_detruit'], texte: "Sur les avant-bras de l'héritier, la marque de la rune s'efface pour toujours." }
      ],
      conseils: [
        "Laissez les joueurs décider : l'héritier peut régner, offrir la couronne à Elmira ou à un autre, ou la briser.",
        "Racontez ensuite le destin de chaque héros en une phrase (demandez-leur ce qu'ils deviennent).",
        "Félicitations : la campagne est terminée !"
      ],
      issues: [
        { id: 'heritier_couronne', label: 'L\'héritier est couronné' },
        { id: 'couronne_offerte', label: 'La couronne a été offerte à quelqu\'un d\'autre' },
        { id: 'couronne_brisee', label: 'La couronne a été brisée' }
      ]
    }
  ]
];
