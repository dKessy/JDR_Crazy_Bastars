const test = require('node:test');
const assert = require('node:assert');
const { io: client } = require('socket.io-client');
process.env.JDR_SAUVEGARDE = require('path').join(require('os').tmpdir(), 'jdr-test-rooms.json');
try { require('fs').unlinkSync(process.env.JDR_SAUVEGARDE); } catch {}
const { server, parties } = require('../server');

const emettre = (s, ev, data) => new Promise((r) => s.emit(ev, data, r));

test('partie complète : MJ + joueurs, classes uniques, dés, chapitres', async (t) => {
  await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}`;
  const sockets = [];
  const nouveau = () => { const s = client(url, { forceNew: true }); sockets.push(s); return s; };
  t.after(() => { sockets.forEach((s) => s.close()); });

  const mj = nouveau();
  const rMj = await emettre(mj, 'rejoindre', { nom: 'Le MJ', code: 'TEST', role: 'mj' });
  assert.ok(rMj.ok);

  const mj2 = nouveau();
  assert.equal((await emettre(mj2, 'rejoindre', { nom: 'Autre', code: 'TEST', role: 'mj' })).ok, false);

  const j1 = nouveau();
  const r1 = await emettre(j1, 'rejoindre', { nom: 'Gromdal', code: 'TEST', role: 'joueur', classe: 'guerrier' });
  assert.ok(r1.ok);

  const j2 = nouveau();
  const doublon = await emettre(j2, 'rejoindre', { nom: 'Bob', code: 'TEST', role: 'joueur', classe: 'guerrier' });
  assert.equal(doublon.ok, false, 'classe déjà prise');
  assert.ok((await emettre(j2, 'rejoindre', { nom: 'Bob', code: 'TEST', role: 'joueur', classe: 'mage' })).ok);

  // Jet public reçu par les autres
  const recu = new Promise((r) => j2.once('journal', r));
  assert.ok((await emettre(j1, 'lancer', { expression: '1d20+3', raison: 'attaque' })).ok);
  const e = await recu;
  assert.equal(e.type, 'jet');
  assert.ok(e.total >= 4 && e.total <= 23);

  // Jet secret du MJ : pas dans l'état public
  await emettre(mj, 'lancer', { expression: '1d100', secret: true });
  assert.ok(parties.TEST.journal.some((x) => x.secret));

  // Seul le MJ change de chapitre
  j1.emit('chapitre', { index: 3 });
  const etatMj = new Promise((r) => j1.once('etat', r));
  mj.emit('chapitre', { index: 2 });
  assert.equal((await etatMj).chapitre, 2);

  // Actes : seul le MJ conclut, les choix deviennent des drapeaux et l'acte avance
  assert.equal(parties.TEST.acte, 0, 'un nouveau chapitre commence à l\'acte 1');
  assert.equal((await emettre(j1, 'conclure', { issues: ['allie_elmira'] })).ok, false);
  const memoireRecue = new Promise((r) => mj.once('memoire', r));
  const conclusion = await emettre(mj, 'conclure', { issues: ['entree_discrete', 'inventee'], note: 'Lyra a chanté' });
  assert.ok(conclusion.ok);
  const m = await memoireRecue;
  assert.deepEqual(m.drapeaux, ['entree_discrete'], 'les issues inconnues sont ignorées');
  assert.equal(parties.TEST.acte, 1);

  // Narration du MJ visible par les joueurs
  const narration = new Promise((r) => { const f = (e) => { if (e.type === 'narration') { j2.off('journal', f); r(e); } }; j2.on('journal', f); });
  mj.emit('narration', { texte: 'La musique s\'arrête.' });
  assert.equal((await narration).type, 'narration');

  // Annuler la conclusion retire le drapeau
  const memoire2 = new Promise((r) => mj.once('memoire', r));
  mj.emit('annuler-conclusion', { chapitre: 2, acte: 0 });
  assert.deepEqual((await memoire2).drapeaux, []);

  // Reconnexion avec le même identifiant
  const j1bis = nouveau();
  const reco = await emettre(j1bis, 'rejoindre', { nom: 'Gromdal', code: 'TEST', joueurId: r1.joueurId });
  assert.equal(reco.joueurId, r1.joueurId);
  assert.ok(!reco.etat.journal.some((x) => x.secret), 'un joueur ne voit pas les jets secrets');

  // Nouvel appareil : on reprend sa place avec le même nom si l'ancienne connexion est fermée
  j1.close(); j1bis.close(); mj.close();
  await new Promise((r) => setTimeout(r, 150));
  const autreAppareil = nouveau();
  const repris = await emettre(autreAppareil, 'rejoindre', { nom: 'gromdal', code: 'TEST', role: 'joueur', classe: 'voleur' });
  assert.equal(repris.joueurId, r1.joueurId, 'le joueur retrouve son Guerrier');
  const mjAutre = nouveau();
  assert.equal((await emettre(mjAutre, 'rejoindre', { nom: 'Le MJ', code: 'TEST', role: 'mj' })).joueurId, rMj.joueurId, 'le MJ retrouve sa place');
  // Mais on ne vole pas la place de quelqu'un de connecté
  const imposteur = nouveau();
  assert.equal((await emettre(imposteur, 'rejoindre', { nom: 'Bob', code: 'TEST', role: 'joueur', classe: 'guerrier' })).ok, false);
});

test('événement : déclenché par le MJ, choisi par un joueur, conséquences appliquées', async (t) => {
  if (!server.listening) await new Promise((r) => server.listen(0, r));
  const url = `http://localhost:${server.address().port}`;
  const sockets = [];
  const nouveau = () => { const s = client(url, { forceNew: true }); sockets.push(s); return s; };
  t.after(() => { sockets.forEach((s) => s.close()); server.close(); });

  const mj = nouveau();
  await emettre(mj, 'rejoindre', { nom: 'MJ', code: 'EVT', role: 'mj' });
  const j = nouveau();
  await emettre(j, 'rejoindre', { nom: 'Lyra', code: 'EVT', role: 'joueur', classe: 'barde' });

  // Un joueur ne peut pas déclencher d'événement
  j.emit('declencherEvenement', { id: 'accusation' });
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(parties.EVT.evenementActif, null);

  const etatEv = new Promise((r) => j.on('etat', (e) => e.evenementActif && r(e)));
  mj.emit('declencherEvenement', { id: 'accusation' });
  const e = await etatEv;
  // 3 choix ouverts à tous + l'action du barde (seule classe présente)
  assert.deepEqual(e.evenementActif.choix.map((c) => c.id), ['negocier', 'fuir', 'rendre', 'b-chanson']);

  assert.equal((await emettre(j, 'choisir', { choix: 'inexistant' })).ok, false);
  assert.equal((await emettre(j, 'choisir', { choix: 'm-rune' })).ok, false, 'action du mage absente');
  assert.equal((await emettre(mj, 'choisir', { choix: 'b-chanson' })).ok, false, 'le MJ ne joue pas le barde');
  assert.ok((await emettre(j, 'choisir', { choix: 'rendre' })).ok);
  assert.equal(parties.EVT.drapeaux.indiceRune, true);
  assert.equal(parties.EVT.evenementActif, null);
  assert.ok(parties.EVT.journal.some((x) => x.type === 'consequence'));

  // Sons : seul le MJ choisit l'ambiance et déclenche les bruitages
  j.emit('ambiance', { nom: 'taverne' });
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(parties.EVT.ambiance, 'auto');
  mj.emit('ambiance', { nom: 'inconnue' });
  mj.emit('ambiance', { nom: 'taverne' });
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(parties.EVT.ambiance, 'taverne');
  const sonRecu = new Promise((r) => j.once('son', r));
  j.emit('son', { nom: 'loup' });       // ignoré : pas le MJ
  mj.emit('son', { nom: 'pas-un-son' }); // ignoré : inconnu
  mj.emit('son', { nom: 'epee' });
  assert.equal((await sonRecu).nom, 'epee');

  mj.emit('reveler-fin', { id: 'republique' });
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(parties.EVT.fin, 'republique');
});
