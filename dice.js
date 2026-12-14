// Lanceur de dés côté serveur (le hasard est tiré sur le serveur pour que personne ne triche).
const { randomInt } = require('crypto');

const FACES_AUTORISEES = [2, 4, 6, 8, 10, 12, 20, 100];

// Analyse une expression du type "1d20+5", "2d6 + 1d4 - 1", "d100".
function analyser(expression) {
  const texte = String(expression || '').replace(/\s+/g, '').toLowerCase();
  if (!texte || texte.length > 40) throw new Error('Expression de dés invalide');
  if (!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(texte)) {
    throw new Error('Expression de dés invalide (exemple : 1d20+3)');
  }
  const termes = texte.match(/[+-]?(\d*d\d+|\d+)/g);
  let totalDes = 0;
  return termes.map((t) => {
    const signe = t.startsWith('-') ? -1 : 1;
    const corps = t.replace(/^[+-]/, '');
    if (corps.includes('d')) {
      const [n, f] = corps.split('d');
      const nombre = n === '' ? 1 : parseInt(n, 10);
      const faces = parseInt(f, 10);
      if (nombre < 1 || nombre > 20) throw new Error('Entre 1 et 20 dés par groupe');
      if (!FACES_AUTORISEES.includes(faces)) throw new Error(`Dé à ${faces} faces non supporté`);
      totalDes += nombre;
      if (totalDes > 40) throw new Error('Trop de dés (40 maximum)');
      return { type: 'des', signe, nombre, faces };
    }
    const valeur = parseInt(corps, 10);
    if (valeur > 1000) throw new Error('Modificateur trop grand');
    return { type: 'fixe', signe, valeur };
  });
}

function lancer(expression) {
  const termes = analyser(expression);
  let total = 0;
  const details = termes.map((t) => {
    if (t.type === 'fixe') {
      total += t.signe * t.valeur;
      return { ...t };
    }
    const resultats = Array.from({ length: t.nombre }, () => randomInt(1, t.faces + 1));
    total += t.signe * resultats.reduce((a, b) => a + b, 0);
    return { ...t, resultats };
  });
  // Critique / échec critique uniquement pour un d20 seul.
  const d20Seul = termes.filter((t) => t.type === 'des').length === 1 &&
    details.find((d) => d.type === 'des' && d.faces === 20 && d.nombre === 1);
  let special = null;
  if (d20Seul) {
    if (d20Seul.resultats[0] === 20) special = 'critique';
    if (d20Seul.resultats[0] === 1) special = 'echec';
  }
  return { expression: String(expression).replace(/\s+/g, ''), total, details, special };
}

module.exports = { analyser, lancer, FACES_AUTORISEES };
