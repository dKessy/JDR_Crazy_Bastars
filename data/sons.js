// Catalogue des sons. Les sons sont générés dans le navigateur (public/sons.js) : aucun fichier,
// donc aucun problème de droits. Pour utiliser de vrais enregistrements libres de droits,
// voir public/sons/LISEZMOI.md.

// Bruitages que le MJ peut déclencher pour toute la table (et que le site joue automatiquement).
const EFFETS = {
  de: '🎲 Dés',
  epee: '⚔️ Épée',
  arc: '🏹 Arc',
  magie: '🔮 Magie',
  soin: '✨ Soin',
  furtif: '🗡️ Furtif',
  luth: '🎻 Luth',
  degats: '💥 Coup',
  creature: '🐀 Créature',
  loup: '🐺 Loup',
  spectre: '👻 Spectre',
  rugissement: '😈 Démon',
  porte: '🚪 Porte',
  foule: '👥 Foule',
  tonnerre: '⛈️ Tonnerre',
  evenement: '🥁 Tambour',
  critique: '🌟 Critique',
  echec: '💀 Échec'
};

// Sons d'ambiance en boucle.
const AMBIANCES = {
  pluie: '🌧️ Pluie sur la route',
  taverne: '🍺 Taverne',
  egouts: '🕳️ Égouts',
  bal: '💃 Bal au palais',
  foret: '🌲 Forêt',
  grotte: '⛰️ Profondeurs',
  cathedrale: '⛪ Cathédrale',
  bataille: '🥁 Bataille'
};

// Ambiance jouée automatiquement selon le chapitre (mode « Auto »).
const AMBIANCE_PAR_CHAPITRE = { 1: 'pluie', 2: 'egouts', 3: 'bal', 4: 'foret', 5: 'grotte', 6: 'cathedrale' };

module.exports = { EFFETS, AMBIANCES, AMBIANCE_PAR_CHAPITRE };
