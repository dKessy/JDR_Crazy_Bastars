const test = require('node:test');
const assert = require('node:assert');
const { CAMPAGNE } = require('../data/campaign');
const s = require('../scenario');

const { CLASSES } = require('../data/campaign');
const STATS = ['FOR', 'DEX', 'CON', 'INT', 'SAG', 'CHA'];

// Tous les drapeaux qu'un choix peut poser.
const drapeauxPoses = new Set();
for (const ch of CAMPAGNE.chapitres) for (const ev of ch.evenements) for (const c of ev.choix) {
  for (const r of [c.resultat, c.reussite, c.echec]) Object.keys(r?.effets?.drapeaux || {}).forEach((d) => drapeauxPoses.add(d));
}

test('chaque chapitre a au moins un événement, chaque choix est complet', () => {
  for (const ch of CAMPAGNE.chapitres) {
    assert.ok(ch.evenements.length > 0, `chapitre ${ch.numero} sans événement`);
    const ids = new Set();
    for (const ev of ch.evenements) {
      assert.ok(!ids.has(ev.id), `id en double ${ev.id}`); ids.add(ev.id);
      assert.ok(ev.choix.length >= 2, `${ev.id} : au moins 2 choix`);
      for (const c of ev.choix) {
        if (c.test) {
          assert.ok(STATS.includes(c.test.stat), `${ev.id}/${c.id} stat`);
          assert.ok(c.reussite?.texte && c.echec?.texte, `${ev.id}/${c.id} réussite+échec`);
        } else {
          assert.ok(c.resultat?.texte, `${ev.id}/${c.id} résultat`);
        }
      }
      // Au moins un choix toujours disponible (sans condition ni classe) pour ne jamais bloquer.
      assert.ok(ev.choix.some((c) => !c.si && !c.classe), `${ev.id} : un choix ouvert à tous`);
      for (const c of ev.choix) if (c.classe) assert.ok(CLASSES[c.classe], `${ev.id}/${c.id} classe inconnue`);
    }
  }
});

test('les conditions ne parlent que de drapeaux qui existent', () => {
  const objets = [...CAMPAGNE.fins, ...CAMPAGNE.epilogues];
  for (const ch of CAMPAGNE.chapitres) for (const ev of ch.evenements) {
    objets.push(ev, ...ev.choix, ...(ev.variantes || []));
  }
  for (const o of objets) for (const d of [...Object.keys(o.si || {}), ...Object.keys(o.sauf || {})]) {
    assert.ok(drapeauxPoses.has(d), `drapeau inconnu : ${d}`);
  }
});

test('conditions si / sauf', () => {
  assert.ok(s.conditionRemplie({ si: { a: 1 } }, { a: 1 }));
  assert.ok(!s.conditionRemplie({ si: { a: 1 } }, {}));
  assert.ok(!s.conditionRemplie({ si: { a: 1 }, sauf: { b: true } }, { a: 1, b: true }));
});

test('les fins suivent les choix', () => {
  const fin = (d) => s.finSuggeree(CAMPAGNE.fins, d).id;
  assert.equal(fin({}), 'defaite');
  assert.equal(fin({ fuite: true }), 'dechire');
  assert.equal(fin({ vharzulVaincu: true }), 'republique');
  assert.equal(fin({ vharzulVaincu: true, batard: 'accepte' }), 'roi-batard');
  assert.equal(fin({ vharzulVaincu: true, maison: 'varrec' }), 'ombre');
  assert.equal(fin({ vharzulVaincu: true, maison: 'varrec', varrecDemasque: true }), 'republique');
  assert.equal(fin({ vharzulVaincu: true, maison: 'elmira' }), 'duchesse');
  assert.equal(fin({ vharzulVaincu: true, maison: 'elmira', elmiraMorte: true }), 'republique');
  assert.equal(fin({ vharzulVaincu: true, sacrifice: true, batard: 'accepte' }), 'sacrifice');
  assert.equal(fin({ vharzulVaincu: true, secretAncien: true }), 'secret');
});

test('choix et variantes dépendent des actions passées', () => {
  const ch2 = CAMPAGNE.chapitres[1].evenements[0];
  assert.ok(!s.choixDisponibles(ch2, {}).some((c) => c.id === 'denoncer'));
  assert.ok(s.choixDisponibles(ch2, { gardeAmie: true }).some((c) => c.id === 'denoncer'));
  assert.ok(s.texteEvenement(ch2, { indiceRune: true }).includes('rune'));
  const ch4 = CAMPAGNE.chapitres[3];
  assert.ok(!s.evenementsDisponibles(ch4, {}).some((e) => e.id === 'embuscade-silencieux'));
  assert.ok(s.evenementsDisponibles(ch4, { guildeEnnemie: true }).some((e) => e.id === 'embuscade-silencieux'));
});

test('un jet de test donne réussite ou échec avec le bon texte', () => {
  const choix = CAMPAGNE.chapitres[0].evenements[0].choix[0];
  const vus = new Set();
  for (let i = 0; i < 300; i++) {
    const r = s.resoudreChoix(choix, { CHA: 16 });
    assert.equal(r.texte, r.reussite ? choix.reussite.texte : choix.echec.texte);
    vus.add(r.reussite);
  }
  assert.ok(vus.has(true) && vus.has(false));
});

test('chaque classe a au moins une action à elle dans chaque chapitre', () => {
  for (const ch of CAMPAGNE.chapitres) {
    const classes = new Set(ch.evenements.flatMap((ev) => ev.choix.map((c) => c.classe).filter(Boolean)));
    for (const cle of Object.keys(CLASSES)) assert.ok(classes.has(cle), `chapitre ${ch.numero} : rien pour ${cle}`);
  }
});

test('ce que posent les actions de classe a une conséquence plus tard', () => {
  const lus = new Set();
  const objets = [...CAMPAGNE.fins, ...CAMPAGNE.epilogues];
  for (const ch of CAMPAGNE.chapitres) for (const ev of ch.evenements) objets.push(ev, ...ev.choix, ...(ev.variantes || []));
  for (const o of objets) for (const d of [...Object.keys(o.si || {}), ...Object.keys(o.sauf || {})]) lus.add(d);
  for (const ch of CAMPAGNE.chapitres) for (const ev of ch.evenements) for (const c of ev.choix.filter((x) => x.classe)) {
    for (const r of [c.resultat, c.reussite, c.echec]) for (const d of Object.keys(r?.effets?.drapeaux || {})) {
      assert.ok(lus.has(d), `${ev.id}/${c.id} pose « ${d} » mais rien ne l'utilise ensuite`);
    }
  }
});

test('les actions de classe absentes sont cachées', () => {
  const ev = CAMPAGNE.chapitres[0].evenements[0];
  const ids = s.choixDisponibles(ev, {}, new Set(['mage'])).map((c) => c.id);
  assert.ok(ids.includes('m-rune'));
  assert.ok(!ids.includes('v-poches'));
});

test('les épilogues suivent les actes', () => {
  const txt = s.epiloguesApplicables(CAMPAGNE.epilogues, { pardonRodeur: true, morvakLibere: true });
  assert.ok(txt.some((t) => t.includes('pardon')));
  assert.ok(!txt.some((t) => t.includes('gardien de Chênegris')), 'pas de doublon Morvak');
});
