const test = require('node:test');
const assert = require('node:assert');
const { CAMPAGNE } = require('../data/campaign');

test('6 chapitres, chacun avec des actes complets', () => {
  assert.equal(CAMPAGNE.chapitres.length, 6);
  for (const ch of CAMPAGNE.chapitres) {
    assert.ok(ch.actes.length >= 3, `chapitre ${ch.numero} : trop peu d'actes`);
    for (const a of ch.actes) {
      assert.ok(a.titre && a.phrase, `acte incomplet dans le chapitre ${ch.numero}`);
      assert.ok(a.conseils.length && a.issues.length, `« ${a.titre} » : conseils ou issues manquants`);
    }
  }
});

test('chaque condition renvoie à un choix fait dans un acte PRÉCÉDENT', () => {
  const vus = new Set();
  const ids = new Set();
  for (const ch of CAMPAGNE.chapitres) {
    for (const a of ch.actes) {
      const conditions = [...(a.variantes || []), ...(a.ajouts || [])].flatMap((c) => [...(c.si || []), ...(c.sauf || [])]);
      for (const f of conditions) assert.ok(vus.has(f), `« ${a.titre} » dépend de « ${f} », qui n'a pas encore pu être choisi`);
      for (const i of a.issues) {
        assert.ok(!ids.has(i.id), `issue en double : ${i.id}`);
        ids.add(i.id);
      }
      a.issues.forEach((i) => vus.add(i.id));
    }
  }
});
