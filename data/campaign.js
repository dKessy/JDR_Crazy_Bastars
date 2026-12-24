// Contenu de la campagne : classes jouables et chapitres de l'histoire.
// Pour modifier l'histoire, il suffit d'éditer ce fichier.

const CLASSES = {
  guerrier: {
    nom: 'Guerrier',
    icone: '⚔️',
    description: "Maître des armes et de l'armure, il tient la ligne de front.",
    pv: 12,
    stats: { FOR: 16, DEX: 12, CON: 15, INT: 8, SAG: 10, CHA: 10 },
    capacites: ['Second souffle (récupère 1d10 PV, 1×/repos)', 'Attaque puissante (+2 dégâts au corps à corps)'],
    equipement: ['Épée longue', 'Bouclier', 'Cotte de mailles']
  },
  mage: {
    nom: 'Mage',
    icone: '🔮',
    description: 'Érudit des arcanes, il plie la réalité à coups de sortilèges.',
    pv: 6,
    stats: { FOR: 8, DEX: 13, CON: 12, INT: 16, SAG: 12, CHA: 10 },
    capacites: ['Projectile magique (3 × 1d4+1, touche toujours)', 'Bouclier arcanique (+5 CA, réaction)'],
    equipement: ['Bâton', 'Grimoire', 'Sacoche de composantes']
  },
  voleur: {
    nom: 'Voleur',
    icone: '🗡️',
    description: "Ombre agile, expert en serrures, pièges et coups dans le dos.",
    pv: 8,
    stats: { FOR: 10, DEX: 16, CON: 12, INT: 13, SAG: 10, CHA: 12 },
    capacites: ['Attaque sournoise (+2d6 si avantage)', 'Ruse (se cacher ou se désengager en action bonus)'],
    equipement: ['Deux dagues', 'Arc court', 'Outils de voleur']
  },
  clerc: {
    nom: 'Clerc',
    icone: '✨',
    description: 'Serviteur d\'une divinité, il soigne ses alliés et châtie les impies.',
    pv: 8,
    stats: { FOR: 13, DEX: 10, CON: 14, INT: 10, SAG: 16, CHA: 11 },
    capacites: ['Soins (1d8 + SAG, au toucher)', 'Renvoi des morts-vivants'],
    equipement: ['Masse', 'Symbole sacré', 'Armure d\'écailles']
  },
  rodeur: {
    nom: 'Rôdeur',
    icone: '🏹',
    description: 'Chasseur des terres sauvages, pisteur hors pair et tireur d\'élite.',
    pv: 10,
    stats: { FOR: 12, DEX: 16, CON: 13, INT: 10, SAG: 14, CHA: 8 },
    capacites: ['Marque du chasseur (+1d6 dégâts sur la cible)', 'Pistage (avantage pour suivre une piste)'],
    equipement: ['Arc long', 'Deux épées courtes', 'Armure de cuir']
  },
  barde: {
    nom: 'Barde',
    icone: '🎻',
    description: 'Conteur et charmeur, sa musique galvanise ses alliés et trouble ses ennemis.',
    pv: 8,
    stats: { FOR: 8, DEX: 14, CON: 12, INT: 12, SAG: 10, CHA: 16 },
    capacites: ['Inspiration (donne 1d6 à un allié)', 'Moquerie cruelle (1d4 psychique, désavantage)'],
    equipement: ['Rapière', 'Luth', 'Habits de voyage']
  }
};

// ---------------------------------------------------------------------------
// Campagne en 6 chapitres, pour 4 à 6 joueurs (niveau 1 → 6 environ).
// Chaque rencontre a deux versions : « quatre » (4-5 joueurs) et « six » (6 joueurs).
// À 5 joueurs : prendre la version « quatre » et ajouter un sbire.
// ---------------------------------------------------------------------------
const CAMPAGNE = {
  titre: 'Les Cendres de la Couronne',
  pitch:
    "Le vieux roi Aldric est mort sans héritier. Tandis que les cinq maisons nobles s'entre-déchirent pour le trône, " +
    "un démon oublié attend sous les montagnes le paiement d'une vieille dette. Les héros, réunis par hasard autour " +
    "d'un cercueil vide, vont découvrir que l'un d'eux porte le sang qui scelle le destin du royaume.",

  joueurs: { min: 4, max: 6, niveauDepart: 1, niveauFin: 6 },

  // Conseils généraux, visibles uniquement par le MJ.
  adaptation: [
    '4 joueurs : utiliser la colonne « 4 joueurs ». Donner 2 potions de soin (2d4+2) au groupe au début de chaque chapitre.',
    '5 joueurs : colonne « 4 joueurs » + 1 sbire supplémentaire par combat.',
    '6 joueurs : colonne « 6 joueurs ». Les boss ont 50 % de PV en plus mais pas plus de dégâts.',
    'Pas de Clerc dans le groupe ? Le PNJ frère Anselme rejoint le groupe au chapitre 1 et soigne 1d8+2 une fois par combat.',
    'Montée de niveau : à la fin de chaque chapitre, tous les personnages gagnent un niveau.',
    'Le « bâtard royal » (révélé au chapitre 4) : choisir en secret, avant la partie, le joueur le plus investi ou tirer au sort parmi les présents.'
  ],

  // Accroche personnelle de chaque classe (à donner en privé à chaque joueur au début).
  accroches: {
    guerrier: "Tu as servi dans la garde du roi Aldric. Le capitaine qui t'a renvoyé sans explication commande aujourd'hui l'escorte du cercueil.",
    mage: "Ton maître a disparu il y a un mois en étudiant une rune démoniaque. Tu as retrouvé ce symbole dans ses carnets… et sur le sceau royal.",
    voleur: "Tu dois 300 pièces d'or à la Guilde des Silencieux. Ils t'ont promis d'effacer ta dette si tu gardes un œil sur le convoi funéraire.",
    clerc: "Ta déesse t'envoie un rêve chaque nuit depuis une semaine : une couronne qui brûle et un cercueil rempli de cendres.",
    rodeur: "Des loups aux yeux humains ont massacré ton village il y a dix ans. On en a revu au nord, près de la Forêt de Brumeval.",
    barde: "Tu as composé une chanson moqueuse sur le roi Aldric. Il est « mort » le lendemain, et certains t'en croient responsable."
  },

  chapitres: [
    {
      numero: 1,
      titre: 'Le Cercueil Vide',
      niveau: 1,
      intro:
        "Une pluie froide tombe sur la route de Valcendre. Pour quelques pièces d'argent, vous escortez le convoi funéraire " +
        "du roi Aldric vers la capitale. Au crépuscule, les portes de la ville s'ouvrent devant la cour en deuil. " +
        "On soulève le couvercle du cercueil… il est vide. Tous les regards se tournent vers vous.",
      objectifs: [
        'Survivre au voyage jusqu\'à Valcendre',
        'Échapper aux accusations de la garde royale',
        'Trouver qui a vidé le cercueil'
      ],
      pnj: [
        { nom: 'Capitaine Brennart', role: 'Chef de l\'escorte, honnête mais borné. Accuse les héros.' },
        { nom: 'Orvane', role: 'Maître-espion du roi, aimable et manipulateur. Sait que le roi est vivant mais ne le dit pas.' },
        { nom: 'Frère Anselme', role: 'Moine du convoi, doux et peureux. Allié potentiel (soigneur si pas de Clerc).' }
      ],
      rencontres: [
        { nom: 'Embuscade de brigands', quatre: '4 brigands (CA 12, PV 11, +3, 1d6+1)', six: '6 brigands + 1 chef (CA 14, PV 22, 2 attaques)' },
        { nom: 'Évasion (optionnelle)', quatre: '2 gardes (CA 16, PV 11)', six: '3 gardes + 1 sergent (CA 16, PV 20)' }
      ],
      moments: {
        guerrier: 'Reconnaît le capitaine Brennart, son ancien supérieur : vieille rancune ou confiance à regagner.',
        mage: 'Identifie la rune du cercueil (INT DD 13) : c\'est la même que dans les carnets de son maître.',
        voleur: 'Repère pendant l\'embuscade un brigand portant le tatouage des Silencieux.',
        clerc: 'Sent l\'odeur de soufre dans le cercueil : une présence démoniaque est passée là.',
        rodeur: 'Trouve des traces de bottes et de roues menant hors de la route avant l\'arrivée en ville.',
        barde: 'Est reconnu par un courtisan comme l\'auteur de la chanson sur le roi. Situation tendue.'
      },
      recompense: '50 po chacun versées par Orvane, un laissez-passer pour la ville, niveau 2.'
    },
    {
      numero: 2,
      titre: 'Les Bas-Fonds de Valcendre',
      niveau: 2,
      intro:
        "La rune vous mène sous la ville, dans les égouts où règne la Guilde des Silencieux. On murmure qu'un homme " +
        "en manteau royal a payé une fortune, la nuit de la « mort » du roi, pour un passage discret vers le nord. " +
        "Les Silencieux savent qui. Mais rien n'est gratuit dans les bas-fonds.",
      objectifs: [
        'Obtenir une audience auprès de la Mère Corbeau, chef des Silencieux',
        'Retrouver le passeur Fenwick',
        'Découvrir qui finance les brigands de l\'embuscade'
      ],
      pnj: [
        { nom: 'Mère Corbeau', role: 'Vieille femme aveugle, chef des Silencieux. Tient parole, toujours.' },
        { nom: 'Fenwick', role: 'Passeur nerveux. A conduit le roi déguisé vers le nord. Veut une protection.' },
        { nom: 'Grisk', role: 'Rat-garou au service de la maison Varrec.' }
      ],
      rencontres: [
        { nom: 'Bagarre de taverne', quatre: '3 voyous (CA 11, PV 9, coups de poing 1d4+2)', six: '5 voyous + 1 videur (CA 13, PV 25)' },
        { nom: 'Grisk le rat-garou', quatre: 'Grisk (CA 12, PV 33, morsure 1d4+2) + 4 rats géants', six: 'Grisk (PV 50) + 6 rats géants + 1 nuée de rats' }
      ],
      moments: {
        guerrier: 'Défie le videur en bras de fer pour obtenir le respect de la taverne.',
        mage: 'Déchiffre le code du registre volé (INT DD 14) : il révèle des paiements aux brigands.',
        voleur: 'La Mère Corbeau propose d\'effacer sa dette… s\'il trahit le groupe plus tard. À lui de choisir.',
        clerc: 'Peut guérir un enfant malade des égouts : la Guilde lui sera redevable.',
        rodeur: 'Piste Grisk dans le dédale des égouts grâce à son odeur.',
        barde: 'Charme ou ridiculise le tricheur de la partie de dés (CHA DD 13).'
      },
      recompense: 'Un allié dans les bas-fonds, 100 po, invitation volée au Bal des Cinq Maisons, niveau 3.'
    },
    {
      numero: 3,
      titre: 'Le Bal des Cinq Maisons',
      niveau: 3,
      intro:
        "Les cinq grandes maisons se réunissent au palais pour un bal masqué : à minuit, elles désigneront un régent. " +
        "Derrière les masques, chacune veut acheter les héros qui « en savent trop ». Et la maison Varrec a déjà " +
        "payé quelqu'un pour qu'un des candidats ne voie jamais minuit.",
      objectifs: [
        'S\'infiltrer au bal et rester discret',
        'Empêcher l\'assassinat de la duchesse Elmira',
        'Découvrir ce que la maison Varrec sait de la lignée royale'
      ],
      pnj: [
        { nom: 'Duchesse Elmira', role: 'Candidate au trône, juste et prudente. Cible de l\'assassin.' },
        { nom: 'Lord Cassius Varrec', role: 'Grand méchant humain : sert le démon en échange de la couronne.' },
        { nom: 'L\'Ombre Pâle', role: 'Assassin masqué de Varrec.' }
      ],
      rencontres: [
        { nom: 'Duel d\'honneur', quatre: '1 jeune noble (CA 15, PV 27, rapière 1d8+2), au premier sang', six: 'Pareil (c\'est un duel 1 contre 1)' },
        { nom: 'L\'assassinat', quatre: 'L\'Ombre Pâle (CA 15, PV 45, 2 × 1d6+3 + poison) + 2 gardes corrompus', six: 'L\'Ombre Pâle (PV 65) + 4 gardes corrompus + 1 mage de Varrec (sommeil, projectile magique)' }
      ],
      moments: {
        guerrier: 'Accepte le duel au nom du groupe, ou désarme l\'adversaire avec panache.',
        mage: 'Détecte le poison dans le verre de la duchesse (Détection de la magie ou INT DD 14).',
        voleur: 'Fouille les appartements de Varrec pendant la fête et trouve l\'arbre généalogique.',
        clerc: 'Sauve la duchesse empoisonnée si l\'assassin réussit son coup.',
        rodeur: 'Repère l\'assassin sur la galerie au-dessus de la salle et le tient en joue.',
        barde: 'Distrait toute la salle par une performance pendant que le groupe agit.'
      },
      recompense: 'L\'amitié de la duchesse (ou d\'une autre maison), chevaux et vivres pour le voyage, 150 po, niveau 4.'
    },
    {
      numero: 4,
      titre: 'La Route de Brumeval',
      niveau: 4,
      intro:
        "Vous partez vers le nord. La Forêt de Brumeval vous engloutit : les arbres murmurent, la brume ne se lève jamais " +
        "et les loups ont des yeux d'homme. Au bout de la forêt, un monastère en ruines où se cache un roi qui aurait dû mourir… " +
        "et une vérité qui changera l'un de vous à jamais.",
      objectifs: [
        'Traverser la forêt sans se perdre',
        'Libérer le village de Chênegris de son « protecteur »',
        'Retrouver le roi Aldric et entendre sa confession',
        'Défendre le monastère contre les cultistes'
      ],
      pnj: [
        { nom: 'Sylwen', role: 'Dryade ancienne, méfiante envers les humains.' },
        { nom: 'Morvak', role: 'Chef des loups, ancien chasseur maudit. Peut être libéré plutôt que tué.' },
        { nom: 'Le roi Aldric', role: 'Vieil homme rongé par la culpabilité. Lâche mais sincère.' }
      ],
      rencontres: [
        { nom: 'Meute de Brumeval', quatre: '3 loups sanguinaires (CA 14, PV 37, morsure 2d6+3, renversement)', six: '5 loups sanguinaires' },
        { nom: 'Morvak le loup-garou', quatre: 'Morvak (CA 12, PV 58, 2 attaques, résistant aux armes non argentées)', six: 'Morvak (PV 87) + 2 loups' },
        { nom: 'Siège du monastère', quatre: '6 cultistes (CA 12, PV 9) + 1 fanatique (CA 13, PV 33, sorts)', six: '9 cultistes + 2 fanatiques' }
      ],
      moments: {
        guerrier: 'Tient la porte du monastère seul pendant un round contre la charge des cultistes.',
        mage: 'Lit dans la bibliothèque du monastère comment briser un contrat de sang.',
        voleur: 'Désamorce les pièges posés par les cultistes autour du monastère.',
        clerc: 'Purifie la nourriture de Chênegris et libère les villageois de l\'emprise démoniaque.',
        rodeur: 'Affronte enfin les loups qui ont détruit son village ; peut libérer Morvak de sa malédiction.',
        barde: 'Obtient la confession du roi en touchant sa culpabilité, ou chante pour apaiser la dryade.'
      },
      recompense: 'Armes en argent pour le groupe, la carte de Karak-Dûm donnée par le roi, niveau 5.'
    },
    {
      numero: 5,
      titre: 'Les Profondeurs de Karak-Dûm',
      niveau: 5,
      intro:
        "Le pacte fut scellé au cœur de Karak-Dûm, une forteresse naine abandonnée sous la montagne. Le Contrat de Sang y est " +
        "toujours, gravé dans une plaque de fer noir. Tant qu'il existe, Vharzul peut réclamer le sang du roi… et de son enfant. " +
        "Les nains qui l'ont forgé ne reposent pas en paix.",
      objectifs: [
        'Trouver l\'entrée de la forteresse',
        'Ouvrir les Portes de Fer',
        'Récupérer le Contrat de Sang avant les hommes de Varrec'
      ],
      pnj: [
        { nom: 'Thrain le Spectre', role: 'Maître-forgeron mort. Peut devenir allié s\'il est apaisé.' },
        { nom: 'Lord Cassius Varrec', role: 'Arrive à la fin pour voler le contrat.' }
      ],
      rencontres: [
        { nom: 'Spectres des forgerons', quatre: '3 spectres (CA 12, PV 22, contact 3d6 nécrotique, traversent les murs)', six: '5 spectres' },
        { nom: 'Golem de forge', quatre: 'Golem (CA 17, PV 90, 2 coups 2d8+4, souffle de feu 6d6 1×)', six: 'Golem (PV 135) + 2 serviteurs de forge (CA 15, PV 30)' },
        { nom: 'Varrec et ses hommes', quatre: 'Varrec (CA 16, PV 50) + 2 chevaliers noirs (CA 18, PV 39)', six: 'Varrec (PV 75) + 4 chevaliers noirs' }
      ],
      moments: {
        guerrier: 'Retient le pont qui s\'effondre (FOR DD 15) pendant que les autres traversent.',
        mage: 'Lit les runes naines et comprend que le contrat ne peut être détruit qu\'en présence du démon.',
        voleur: 'Vole le contrat sous le nez de Varrec, ou crochète les Portes de Fer.',
        clerc: 'Apaise les spectres par une prière funéraire naine.',
        rodeur: 'Trouve une entrée secrète par les anciennes mines et évite les gardes de Varrec.',
        barde: 'Résout l\'énigme grâce à une vieille chanson naine, ou négocie avec Thrain.'
      },
      recompense: 'Une arme naine magique (+1) au choix, le Contrat de Sang (ou sa trace), niveau 6.'
    },
    {
      numero: 6,
      titre: 'Le Couronnement des Cendres',
      niveau: 6,
      intro:
        "Le jour du couronnement, Valcendre est en fête. Lord Varrec est sur le point d'être sacré régent. Mais quand la couronne " +
        "touche son front, le ciel s'assombrit et la cathédrale se fend : Vharzul vient chercher ce qui lui est dû. " +
        "Le sang du roi, l'âme de son enfant… et tout le royaume avec.",
      objectifs: [
        'Rallier les alliés gagnés en chemin (Silencieux, duchesse, Sylwen, Thrain…)',
        'Démasquer Varrec devant le peuple',
        'Affronter Vharzul et détruire le Contrat de Sang',
        'Décider qui portera la couronne'
      ],
      pnj: [
        { nom: 'Vharzul', role: 'Démon du pacte, grand, cornu, poli et cruel. Aime les marchés.' },
        { nom: 'Lord Varrec', role: 'Mi-démon, désespéré.' },
        { nom: 'Le roi Aldric', role: 'Peut se sacrifier pour sauver son enfant.' }
      ],
      rencontres: [
        { nom: 'Varrec transformé', quatre: 'Varrec démon (CA 16, PV 70, 2 griffes 2d6+3) + 4 diablotins (CA 13, PV 10)', six: 'Varrec démon (PV 105) + 6 diablotins' },
        { nom: 'Vharzul (boss final)', quatre: 'Vharzul (CA 17, PV 140, 3 attaques 2d8+4, souffle de cendres 8d6 recharge 5-6, perd 20 PV quand le contrat brûle)', six: 'Vharzul (PV 210) + 1 action légendaire par tour' }
      ],
      moments: {
        guerrier: 'Défie Vharzul en combat singulier pour couvrir celui qui porte le contrat.',
        mage: 'Lance le rituel qui ouvre le feu du démon pour y jeter le contrat.',
        voleur: 'Approche Vharzul sans être vu pour jeter le contrat dans les flammes.',
        clerc: 'Invoque sa déesse : une fois, ramène un allié tombé à la moitié de ses PV.',
        rodeur: 'Abat Varrec d\'une flèche décisive au moment où il tente de fuir.',
        barde: 'Raconte la vérité au peuple rassemblé : la foule se retourne contre Varrec.'
      },
      recompense: 'La gratitude du royaume, un titre de noblesse, et la fin de la campagne (ou le début d\'une nouvelle…).'
    }
  ]
};

// Chaque chapitre reçoit ses actes (phrases du MJ, conseils, issues) depuis data/actes.js.
const ACTES = require('./actes');
CAMPAGNE.chapitres.forEach((ch, i) => { ch.actes = ACTES[i] || []; });
// Événements à embranchements et fins alternatives (voir data/evenements.js).
const { EVENEMENTS, FINS, EPILOGUES } = require('./evenements');
for (const ch of CAMPAGNE.chapitres) ch.evenements = EVENEMENTS[ch.numero] || [];
CAMPAGNE.fins = FINS;
CAMPAGNE.epilogues = EPILOGUES;

module.exports = { CLASSES, CAMPAGNE };
