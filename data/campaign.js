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

const CAMPAGNE = {
  titre: 'Les Cendres de la Couronne',
  pitch:
    "Le vieux roi Aldric est mort sans héritier. Tandis que les maisons nobles s'entre-déchirent pour le trône, " +
    "une ombre ancienne remue sous les montagnes. Les héros, réunis par hasard, découvrent que la mort du roi " +
    "n'était que le premier coup d'une partie bien plus vaste.",
  chapitres: [
    {
      numero: 1,
      titre: 'Le Cercueil Vide',
      intro:
        "Une pluie froide tombe sur la route de Valcendre. Vous escortez, pour quelques pièces d'argent, le convoi " +
        "funéraire du roi Aldric vers la capitale. À l'arrivée, sous les yeux de la cour, on ouvre le cercueil : il est vide.",
      objectifs: ['Échapper aux accusations de la garde royale', 'Découvrir qui a vidé le cercueil', 'Trouver un premier allié en ville'],
      scenes: ['Embuscade de brigands sur la route', 'Interrogatoire au donjon', "Indice : une rune gravée à l'intérieur du cercueil"]
    },
    {
      numero: 2,
      titre: 'Les Bas-Fonds de Valcendre',
      intro:
        "La rune mène aux égouts et à la Guilde des Silencieux. Là-bas, on parle d'un homme en manteau royal aperçu " +
        "la nuit de la « mort » du roi, achetant un passage vers le nord.",
      objectifs: ['Infiltrer la Guilde des Silencieux', 'Obtenir le nom du passeur', 'Survivre au marché noir'],
      scenes: ['Partie de dés truquée', 'Poursuite sur les toits', 'Combat contre un rat-garou dans les égouts']
    },
    {
      numero: 3,
      titre: 'Le Conseil des Cinq Maisons',
      intro:
        "Les cinq grandes maisons se réunissent pour désigner un régent. Chacune veut acheter les services des héros " +
        "qui « en savent trop ». Mais l'une d'elles a déjà payé des assassins.",
      objectifs: ['Choisir (ou trahir) une maison', "Déjouer l'assassinat d'un noble", 'Apprendre ce que cache la lignée royale'],
      scenes: ['Bal masqué au palais', 'Duel d\'honneur', 'Lettre secrète : « Le pacte doit être payé »']
    },
    {
      numero: 4,
      titre: 'La Route du Nord',
      intro:
        "Sur la piste du roi en fuite, vous traversez la Forêt de Brumeval, où les arbres murmurent et les loups " +
        "portent des yeux humains. Un village isolé vous offre l'hospitalité… trop chaleureusement.",
      objectifs: ['Traverser la forêt', 'Libérer le village de son étrange protecteur', 'Retrouver la trace du roi'],
      scenes: ['Rencontre avec une dryade', 'Banquet empoisonné', 'Combat contre une meute de loups sanguinaires']
    },
    {
      numero: 5,
      titre: 'Le Monastère des Cendres',
      intro:
        "Le roi Aldric est vivant, caché dans un monastère en ruines. Il avoue tout : il y a quarante ans, il a scellé " +
        "un pacte avec un démon pour gagner la guerre. Le prix : le sang de toute sa lignée. Et l'un de vous en fait partie.",
      objectifs: ['Protéger le roi des chasseurs du démon', 'Découvrir lequel des héros porte le sang royal', 'Trouver comment rompre le pacte'],
      scenes: ['Siège du monastère par des cultistes', 'Révélation du bâtard royal', 'Bibliothèque interdite']
    },
    {
      numero: 6,
      titre: 'Sous la Montagne',
      intro:
        "Le pacte fut signé dans les profondeurs de Karak-Dûm, une forteresse naine abandonnée. Pour le briser, il faut " +
        "y descendre et détruire le contrat de sang… gardé par ce qui reste des nains qui l'ont jadis forgé.",
      objectifs: ['Traverser la forteresse naine', 'Résoudre l\'énigme des Portes de Fer', 'Récupérer le Contrat de Sang'],
      scenes: ['Pont suspendu au-dessus du vide', 'Spectres des forgerons nains', 'Golem de forge gardien']
    },
    {
      numero: 7,
      titre: 'Le Couronnement des Cendres',
      intro:
        "Le jour du couronnement du régent, le démon Vharzul se manifeste au cœur de la capitale pour réclamer son dû. " +
        "Les maisons, le peuple et le roi déchu : tout se joue maintenant.",
      objectifs: ['Rallier les alliés gagnés en chemin', 'Affronter Vharzul', 'Décider qui portera la couronne'],
      scenes: ['Bataille dans la cathédrale', 'Combat final contre Vharzul', 'Épilogue : le sort du royaume selon les choix des héros']
    }
  ]
};

// Événements à embranchements et fins alternatives (voir data/evenements.js).
const { EVENEMENTS, FINS } = require('./evenements');
for (const ch of CAMPAGNE.chapitres) ch.evenements = EVENEMENTS[ch.numero] || [];
CAMPAGNE.fins = FINS;

module.exports = { CLASSES, CAMPAGNE };
