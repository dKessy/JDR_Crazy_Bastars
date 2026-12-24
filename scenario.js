// Moteur des événements à embranchements : conditions, choix, jets et conséquences.
const { lancer } = require('./dice');

// Vrai si tous les drapeaux de « si » correspondent et aucun de « sauf ».
function conditionRemplie(objet, drapeaux = {}) {
  if (!objet) return true;
  const si = objet.si || {};
  const sauf = objet.sauf || {};
  return Object.entries(si).every(([k, v]) => drapeaux[k] === v) &&
    !Object.entries(sauf).some(([k, v]) => drapeaux[k] === v);
}

// classesPresentes (optionnel) : les actions de classe ne sont proposées que si la classe est à la table.
function choixDisponibles(evenement, drapeaux, classesPresentes) {
  return evenement.choix.filter((c) => conditionRemplie(c, drapeaux) &&
    (!c.classe || !classesPresentes || classesPresentes.has(c.classe)));
}

function evenementsDisponibles(chapitre, drapeaux) {
  return (chapitre.evenements || []).filter((e) => conditionRemplie(e, drapeaux));
}

// Description de l'événement + variantes qui dépendent des actions passées.
function texteEvenement(evenement, drapeaux) {
  const variantes = (evenement.variantes || []).filter((v) => conditionRemplie(v, drapeaux)).map((v) => v.texte);
  return [evenement.description, ...variantes].join(' ');
}

// Résout un choix. statsClasse = stats de la classe du joueur qui agit (ou null pour le MJ).
function resoudreChoix(choix, statsClasse) {
  if (!choix.test) return { reussite: null, jet: null, ...choix.resultat };
  const valeur = statsClasse ? statsClasse[choix.test.stat] : 10;
  const mod = Math.floor((valeur - 10) / 2);
  const jet = lancer(`1d20${mod >= 0 ? '+' : ''}${mod}`);
  const naturel = jet.details[0].resultats[0];
  const reussite = naturel === 20 || (naturel !== 1 && jet.total >= choix.test.dd);
  return { reussite, jet: { ...jet, naturel, dd: choix.test.dd, stat: choix.test.stat }, ...(reussite ? choix.reussite : choix.echec) };
}

function finSuggeree(fins, drapeaux) {
  return fins.find((f) => conditionRemplie(f, drapeaux)) || null;
}

// Ce que sont devenus les personnages, selon les actes du groupe.
function epiloguesApplicables(epilogues, drapeaux) {
  return (epilogues || []).filter((e) => conditionRemplie(e, drapeaux)).map((e) => e.texte);
}

module.exports = { epiloguesApplicables, conditionRemplie, choixDisponibles, evenementsDisponibles, texteEvenement, resoudreChoix, finSuggeree };
