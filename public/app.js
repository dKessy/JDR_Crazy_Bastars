// Client de la table de JDR.
const socket = io({ autoConnect: false });
const $ = (id) => document.getElementById(id);

let CAMPAGNE = null;
let CLASSES = {};
let SONS = { EFFETS: {}, AMBIANCES: {}, AMBIANCE_PAR_CHAPITRE: {} };
let moi = null;     // { joueurId, code, nom, role }
let etat = null;    // état public de la partie

const CLE_SESSION = 'jdr-crazy-bastars-session';
const lireSession = () => { try { return JSON.parse(localStorage.getItem(CLE_SESSION)); } catch { return null; } };
const ecrireSession = (s) => { try { localStorage.setItem(CLE_SESSION, JSON.stringify(s)); } catch { /* stockage indisponible */ } };

function el(tag, attrs = {}, ...enfants) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const e of enfants.flat()) if (e !== null && e !== undefined) n.append(e);
  return n;
}

const modificateur = (valeur) => Math.floor((valeur - 10) / 2);
const signe = (m) => (m >= 0 ? `+${m}` : `${m}`);

// ---------- Chargement initial ----------
async function init() {
  const r = await fetch('/api/campagne');
  ({ campagne: CAMPAGNE, classes: CLASSES, sons: SONS } = await r.json());
  initSons();
  $('titre-campagne').textContent = CAMPAGNE.titre;
  $('pitch-campagne').textContent = CAMPAGNE.pitch;
  afficherClasses([]);

  document.querySelectorAll('input[name=role]').forEach((r) =>
    r.addEventListener('change', () => $('choix-classe').classList.toggle('cache', r.value === 'mj' && r.checked)));
  $('champ-code').addEventListener('change', verifierClassesPrises);

  const session = lireSession();
  if (session) {
    $('champ-nom').value = session.nom || '';
    $('champ-code').value = session.code || '';
    verifierClassesPrises();
  }
}

function afficherClasses(prises) {
  const grille = $('grille-classes');
  const choixActuel = document.querySelector('input[name=classe]:checked')?.value;
  grille.replaceChildren();
  for (const [cle, c] of Object.entries(CLASSES)) {
    const prise = prises.includes(cle);
    grille.append(el('label', { class: `classe-carte${prise ? ' prise' : ''}` },
      el('input', { type: 'radio', name: 'classe', value: cle, disabled: prise, checked: !prise && cle === choixActuel }),
      el('strong', {}, `${c.icone} ${c.nom}`, prise ? ' (prise)' : ''),
      el('p', {}, c.description),
      el('p', {}, `PV ${c.pv} · ${Object.entries(c.stats).map(([s, v]) => `${s} ${v}`).join(' · ')}`)
    ));
  }
}

async function verifierClassesPrises() {
  const code = $('champ-code').value.trim().toUpperCase();
  if (!code) return afficherClasses([]);
  try {
    const r = await fetch(`/api/partie/${encodeURIComponent(code)}`);
    const infos = await r.json();
    afficherClasses(infos.classesPrises || []);
  } catch { afficherClasses([]); }
}

// ---------- Connexion ----------
$('form-connexion').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const role = document.querySelector('input[name=role]:checked').value;
  const classe = document.querySelector('input[name=classe]:checked')?.value;
  const session = lireSession();
  const code = $('champ-code').value.trim().toUpperCase();
  rejoindre({
    nom: $('champ-nom').value.trim(), code, role, classe,
    joueurId: session && session.code === code ? session.joueurId : undefined
  });
});

function rejoindre(donnees) {
  $('erreur-connexion').textContent = '';
  if (!socket.connected) socket.connect();
  socket.emit('rejoindre', donnees, (rep) => {
    if (!rep.ok) {
      // Ancienne session invalide : on retente comme nouveau joueur.
      if (donnees.joueurId) return rejoindre({ ...donnees, joueurId: undefined });
      $('erreur-connexion').textContent = rep.erreur;
      verifierClassesPrises();
      return;
    }
    const joueur = rep.etat.joueurs.find((j) => j.id === rep.joueurId);
    moi = { joueurId: rep.joueurId, code: rep.etat.code, nom: joueur.nom, role: joueur.role, notes: rep.notes };
    ecrireSession({ joueurId: moi.joueurId, code: moi.code, nom: moi.nom });
    $('ecran-connexion').classList.add('cache');
    $('ecran-table').classList.remove('cache');
    $('nav-mobile').classList.remove('cache');
    $('journal').replaceChildren();
    rep.etat.journal.forEach(ajouterAuJournal);
    majEtat(rep.etat);
  });
}

// Reconnexion automatique (coupure réseau, serveur redémarré…)
socket.on('connect', () => {
  if (moi) socket.emit('rejoindre', { nom: moi.nom, code: moi.code, joueurId: moi.joueurId }, (rep) => {
    if (!rep.ok) return;
    // On recharge le journal : des jets ou messages ont pu arriver pendant la coupure.
    $('journal').replaceChildren();
    rep.etat.journal.forEach(ajouterAuJournal);
    majEtat(rep.etat);
  });
});

socket.on('etat', majEtat);
socket.on('journal', (e) => { ajouterAuJournal(e); sonPourEntree(e); });
socket.on('son', ({ nom }) => Sons.jouer(nom));

// ---------- Rendu ----------
function majEtat(nouvelEtat) {
  etat = nouvelEtat;
  const estMj = moi.role === 'mj';
  $('info-partie').textContent = `Partie ${etat.code} · ${moi.nom}${estMj ? ' (MJ)' : ''}`;
  $('nav-chapitres').classList.toggle('cache', !estMj);
  $('zone-mj-scenes').classList.toggle('cache', !estMj);
  $('label-secret').classList.toggle('cache', !estMj);
  afficherChapitre();
  majSons();
  afficherEvenements();
  afficherGroupe();
  afficherFiche();
}

function afficherChapitre() {
  const ch = CAMPAGNE.chapitres[etat.chapitre];
  $('chapitre-titre').textContent = `Chapitre ${ch.numero} — ${ch.titre}`;
  $('chapitre-intro').textContent = ch.intro;
  $('chapitre-objectifs').replaceChildren(...ch.objectifs.map((o) => el('li', {}, o)));
  $('chapitre-scenes').replaceChildren(...ch.scenes.map((s) => el('li', {}, s)));
  if (moi.role === 'mj') afficherNotesMj(ch);
  $('chapitre-compteur').textContent = `${etat.chapitre + 1} / ${CAMPAGNE.chapitres.length}`;
  $('chapitre-prec').disabled = etat.chapitre === 0;
  $('chapitre-suiv').disabled = etat.chapitre === CAMPAGNE.chapitres.length - 1;
  $('frise-chapitres').replaceChildren(...CAMPAGNE.chapitres.map((c, i) =>
    el('li', {
      class: i === etat.chapitre ? 'actuel' : i < etat.chapitre ? 'fait' : '',
      title: `Chapitre ${c.numero} : ${c.titre}`
    }, String(c.numero))));
}

// Infos réservées au MJ : PNJ, rencontres adaptées au nombre de joueurs, moments de classe.
function afficherNotesMj(ch) {
  const heros = etat.joueurs.filter((j) => j.role === 'joueur');
  const grandGroupe = heros.length >= 6;
  $('taille-groupe').textContent = `(${heros.length} joueur${heros.length > 1 ? 's' : ''} → version ${grandGroupe ? '6' : '4'} joueurs${heros.length === 5 ? ' + 1 sbire' : ''})`;
  $('chapitre-pnj').replaceChildren(...(ch.pnj || []).map((p) => el('li', {}, el('strong', {}, p.nom), ' : ', p.role)));
  $('chapitre-rencontres').replaceChildren(...(ch.rencontres || []).map((r) => el('div', { class: 'rencontre' },
    el('strong', {}, r.nom),
    el('p', { class: grandGroupe ? 'inactif' : 'actif' }, el('b', {}, '4 joueurs : '), r.quatre),
    el('p', { class: grandGroupe ? 'actif' : 'inactif' }, el('b', {}, '6 joueurs : '), r.six))));
  // On montre en priorité les classes présentes à la table.
  const presentes = new Set(heros.map((j) => j.classe));
  const moments = Object.entries(ch.moments || {}).sort(([a], [b]) => presentes.has(b) - presentes.has(a));
  $('chapitre-moments').replaceChildren(...moments.map(([cle, texte]) => {
    const c = CLASSES[cle];
    const joueur = heros.find((j) => j.classe === cle);
    return el('li', { class: joueur ? '' : 'inactif' }, el('strong', {}, `${c.icone} ${c.nom}${joueur ? ` (${joueur.nom})` : ' (absent)'} : `), texte);
  }));
  $('chapitre-recompense').textContent = ch.recompense || '';
  $('liste-adaptation').replaceChildren(...(CAMPAGNE.adaptation || []).map((a) => el('li', {}, a)));
}

$('chapitre-prec').addEventListener('click', () => socket.emit('chapitre', { index: etat.chapitre - 1 }));
$('chapitre-suiv').addEventListener('click', () => socket.emit('chapitre', { index: etat.chapitre + 1 }));

// ---------- Événements à embranchements ----------
function afficherEvenements() {
  const estMj = moi.role === 'mj';
  const ch = CAMPAGNE.chapitres[etat.chapitre];

  // Événement en cours : tout le monde le voit et peut choisir.
  const boite = $('evenement-actif');
  const ev = etat.evenementActif;
  boite.classList.toggle('cache', !ev);
  if (ev) {
    boite.replaceChildren(
      el('h3', {}, `⚡ ${ev.titre}`),
      el('p', {}, ev.texte),
      el('p', {}, el('small', {}, 'Que faites-vous ? Le joueur qui clique agit (et lance le dé si besoin).')),
      el('div', { class: 'choix' }, ...ev.choix.map((c) => {
        // Action de classe : seul le joueur de cette classe peut cliquer.
        const cl = c.classe && CLASSES[c.classe];
        const pasPourMoi = cl && moi.role !== 'mj' && etat.joueurs.find((j) => j.id === moi.joueurId)?.classe !== c.classe;
        return el('button', {
          type: 'button', class: cl ? 'choix-classe' : '', disabled: pasPourMoi || (cl && moi.role === 'mj'),
          title: cl ? `Action réservée au ${cl.nom}` : '',
          onclick: () => socket.emit('choisir', { choix: c.id }, (rep) => { if (!rep.ok) alert(rep.erreur); })
        }, cl ? el('strong', {}, `${cl.icone} ${cl.nom} : `) : '', c.texte,
        c.test ? el('small', {}, ` — jet de ${c.test.stat}, difficulté ${c.test.dd}`) : '');
      })),
      ...(estMj ? [el('p', {}, el('button', { type: 'button', onclick: () => socket.emit('annulerEvenement') }, 'Mettre de côté'))] : [])
    );
  }

  // Fin révélée
  const finBoite = $('fin-revelee');
  const fin = etat.fin && CAMPAGNE.fins.find((f) => f.id === etat.fin);
  finBoite.classList.toggle('cache', !fin);
  if (fin) finBoite.replaceChildren(el('h3', {}, `🏁 Fin : ${fin.titre}`), el('p', {}, fin.texte),
    ...(etat.epilogues.length ? [el('h3', {}, 'Ce qu\'ils sont devenus'), el('ul', {}, ...etat.epilogues.map((t) => el('li', {}, t)))] : []));

  // Panneau MJ
  $('zone-mj-evenements').classList.toggle('cache', !estMj);
  if (!estMj) return;
  const dispo = new Set(etat.evenementsDisponibles);
  const items = (ch.evenements || []).map((e) => {
    const resolu = etat.evenementsResolus.includes(`${etat.chapitre}:${e.id}`);
    const bloque = !dispo.has(e.id);
    return el('li', { class: resolu ? 'resolu' : '' },
      el('span', {}, e.titre, bloque ? el('small', {}, ' (conditions non remplies)') : ''),
      el('button', {
        type: 'button', disabled: bloque || !!etat.evenementActif,
        onclick: () => socket.emit('declencherEvenement', { id: e.id })
      }, resolu ? 'Rejouer' : 'Déclencher'));
  });
  $('liste-evenements').replaceChildren(...(items.length ? items : [el('li', {}, 'Aucun événement pour ce chapitre.')]));

  const suggeree = CAMPAGNE.fins.find((f) => f.id === etat.finSuggeree);
  $('fin-suggeree').textContent = suggeree ? `Si l'histoire s'arrêtait maintenant, d'après les choix des joueurs : « ${suggeree.titre} ».` : '';
  $('liste-fins').replaceChildren(...CAMPAGNE.fins.map((f) => el('li', { class: f.id === etat.finSuggeree ? 'suggeree' : '' },
    el('span', {}, f.id === etat.finSuggeree ? `⭐ ${f.titre}` : f.titre),
    el('button', { type: 'button', onclick: () => socket.emit('reveler-fin', { id: f.id }) }, 'Révéler'))));

  const drapeaux = Object.entries(etat.drapeaux);
  $('liste-drapeaux').replaceChildren(...(drapeaux.length
    ? drapeaux.map(([k, v]) => el('li', {}, `${k} : ${v}`))
    : [el('li', {}, 'Rien encore.')]));
}

function afficherGroupe() {
  const estMj = moi.role === 'mj';
  const items = etat.joueurs
    .slice()
    .sort((a, b) => (a.role === 'mj' ? -1 : b.role === 'mj' ? 1 : 0))
    .map((j) => {
      const c = CLASSES[j.classe];
      const entete = el('div', {},
        el('strong', {}, j.role === 'mj' ? '👑 ' : `${c.icone} `, j.nom),
        ' — ', j.role === 'mj' ? 'Maître du Jeu' : c.nom,
        j.connecte ? '' : ' (hors ligne)');
      if (j.role === 'mj') return el('li', { class: j.connecte ? '' : 'hors-ligne' }, entete);
      const peutModifier = estMj || j.id === moi.joueurId;
      return el('li', { class: j.connecte ? '' : 'hors-ligne' },
        entete,
        el('div', { class: 'barre-pv', title: `${j.pv}/${j.pvMax} PV` },
          el('span', { style: `width:${(100 * j.pv) / j.pvMax}%` })),
        el('div', { class: 'pv-controles' },
          `PV ${j.pv}/${j.pvMax}`,
          peutModifier ? el('button', { type: 'button', 'aria-label': `Retirer 1 PV à ${j.nom}`, onclick: () => changerPv(j, -1) }, '−') : null,
          peutModifier ? el('button', { type: 'button', 'aria-label': `Ajouter 1 PV à ${j.nom}`, onclick: () => changerPv(j, +1) }, '+') : null));
    });
  $('liste-groupe').replaceChildren(...items);
}

function changerPv(joueur, delta) {
  socket.emit('pv', { cible: joueur.id, valeur: joueur.pv + delta });
}

function afficherFiche() {
  const fiche = $('ma-fiche');
  const j = etat.joueurs.find((x) => x.id === moi.joueurId);
  const zoneNotes = el('textarea', { placeholder: 'Tes notes (sauvegardées automatiquement)…', 'aria-label': 'Notes' });
  zoneNotes.value = moi.notes || '';
  let minuteur;
  zoneNotes.addEventListener('input', () => {
    moi.notes = zoneNotes.value;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => socket.emit('notes', { texte: zoneNotes.value }), 600);
  });

  // On ne reconstruit pas la fiche si l'utilisateur est en train d'écrire ses notes.
  if (fiche.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA') return;

  if (!j || j.role === 'mj') {
    fiche.replaceChildren(el('h2', {}, 'Carnet du MJ'),
      el('p', {}, 'Coche « Secret » pour lancer des dés que seul toi verras.'), zoneNotes);
    return;
  }
  const c = CLASSES[j.classe];
  fiche.replaceChildren(
    el('h2', {}, `${c.icone} ${j.nom} — ${c.nom}`),
    el('div', { class: 'stats' }, ...Object.entries(c.stats).map(([s, v]) =>
      el('div', {}, el('b', {}, s), `${v} (${signe(modificateur(v))})`,
        el('br'),
        el('button', { type: 'button', title: `Jet de ${s}`, onclick: () => lancerDes(`1d20${signe(modificateur(v))}`, `Jet de ${s}`) }, '🎲')))),
    CAMPAGNE.accroches?.[j.classe] ? el('p', { class: 'accroche' }, el('b', {}, 'Ton histoire : '), CAMPAGNE.accroches[j.classe]) : null,
    el('h3', {}, 'Capacités'),
    el('ul', {}, ...c.capacites.map((x) => el('li', {}, x))),
    el('h3', {}, 'Équipement'),
    el('ul', {}, ...c.equipement.map((x) => el('li', {}, x))),
    el('h3', {}, 'Notes'),
    zoneNotes
  );
}

function heure(ts) {
  return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function ajouterAuJournal(e) {
  const journal = $('journal');
  let li;
  if (e.type === 'systeme') {
    li = el('li', { class: 'systeme' }, el('span', { class: 'heure' }, heure(e.date)), e.texte);
  } else if (e.type === 'message') {
    li = el('li', {}, el('span', { class: 'heure' }, heure(e.date)),
      el('span', { class: 'auteur' }, `${e.role === 'mj' ? '👑 ' : ''}${e.auteur} : `), e.texte);
  } else if (e.type === 'jet') {
    const detail = e.details.map((d) => d.type === 'fixe'
      ? `${d.signe < 0 ? '−' : '+'}${d.valeur}`
      : `${d.signe < 0 ? '−' : ''}${d.nombre}d${d.faces} [${d.resultats.join(', ')}]`).join(' ');
    li = el('li', { class: [e.special, e.secret ? 'secret' : ''].filter(Boolean).join(' ') },
      el('span', { class: 'heure' }, heure(e.date)),
      el('span', { class: 'auteur' }, `🎲 ${e.auteur}`),
      e.raison ? ` (${e.raison})` : '',
      e.secret ? ' [secret]' : '',
      ' : ', el('span', { class: 'total' }, String(e.total)),
      e.special === 'critique' ? ' — CRITIQUE !' : e.special === 'echec' ? ' — Échec critique…' : '',
      el('div', { class: 'detail' }, `${e.expression} → ${detail}`));
  }
  else if (e.type === 'evenement') {
    li = el('li', { class: 'evenement-log' }, el('span', { class: 'heure' }, heure(e.date)),
      el('strong', {}, `⚡ ${e.titre} — `), e.texte);
  } else if (e.type === 'consequence') {
    const jet = e.jet
      ? el('span', { class: e.reussite ? 'reussi' : 'rate' },
        ` 🎲 ${e.jet.stat} : ${e.jet.total} (d20 = ${e.jet.naturel}) contre ${e.jet.dd} → ${e.reussite ? 'Réussite !' : 'Échec…'}`)
      : '';
    const pv = [e.pv ? `${e.auteur} ${e.pv > 0 ? '+' : ''}${e.pv} PV` : '', e.pvGroupe ? `Groupe ${e.pvGroupe > 0 ? '+' : ''}${e.pvGroupe} PV` : '']
      .filter(Boolean).join(' · ');
    li = el('li', { class: 'consequence' }, el('span', { class: 'heure' }, heure(e.date)),
      el('span', { class: 'auteur' }, `${e.classe && CLASSES[e.classe] ? CLASSES[e.classe].icone + ' ' : ''}${e.auteur} : `), `« ${e.choix} »`, jet,
      el('div', {}, e.texte), pv ? el('div', { class: 'detail' }, pv) : null);
  } else if (e.type === 'fin') {
    li = el('li', { class: 'fin-log' }, el('strong', {}, `🏁 Fin : ${e.titre}`), el('div', {}, e.texte),
      ...(e.epilogues || []).map((t) => el('div', { class: 'detail' }, `• ${t}`)));
  }
  if (!li) return;
  const enBas = journal.scrollHeight - journal.scrollTop - journal.clientHeight < 40;
  journal.append(li);
  if (enBas) journal.scrollTop = journal.scrollHeight;
}

// ---------- Dés ----------
const boutonsDes = $('boutons-des');
for (const f of [4, 6, 8, 10, 12, 20, 100]) {
  boutonsDes.append(el('button', { type: 'button', onclick: () => lancerDes(`1d${f}`, $('champ-raison').value) }, `d${f}`));
}

function lancerDes(expression, raison = '') {
  $('erreur-des').textContent = '';
  socket.emit('lancer', { expression, raison, secret: $('champ-secret').checked }, (rep) => {
    if (!rep.ok) $('erreur-des').textContent = rep.erreur;
  });
}

$('form-des').addEventListener('submit', (ev) => {
  ev.preventDefault();
  lancerDes($('champ-des').value, $('champ-raison').value);
  $('champ-raison').value = '';
});

// ---------- Chat ----------
$('form-message').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const texte = $('champ-message').value.trim();
  if (!texte) return;
  socket.emit('message', { texte });
  $('champ-message').value = '';
});

// ---------- Sons ----------
const SON_CLASSE = { guerrier: 'epee', rodeur: 'arc', mage: 'magie', clerc: 'soin', voleur: 'furtif', barde: 'luth' };
// Mots du texte d'une action → bruitage.
const MOTS_ACTION = [
  [/flèche|tirer|viser|\barc\b/i, 'arc'],
  [/chant|chanson|ballade|luth/i, 'luth'],
  [/soign|prière|guéri|béni|purifi|déesse|confession/i, 'soin'],
  [/rituel|magie|bannir|dissiper|rune|runes|grimoire|sortilège/i, 'magie'],
  [/voler|poches|crochet|cacher|fouiller|piéger|approcher|sans être vu/i, 'furtif'],
  [/combat|abattre|duel|lame|épée|attaquer|frapper|bras de fer|intercepter|défendre|tenir|retenir|menacer|forcer|se jeter/i, 'epee'],
  [/porte/i, 'porte'],
  [/foule|peuple/i, 'foule']
];
// Créatures et éléments cités dans un événement → bruitage.
const MOTS_CREATURES = [
  [/vharzul|démon/i, 'rugissement'],
  [/loup/i, 'loup'],
  [/spectre/i, 'spectre'],
  [/rat-garou|\brats?\b/i, 'creature'],
  [/orage|tonnerre/i, 'tonnerre']
];
const sonDuTexte = (texte, liste) => liste.find(([re]) => re.test(texte || ''))?.[1];

function sonPourEntree(e) {
  if (e.type === 'jet') {
    Sons.jouer('de');
    if (e.special) Sons.jouer(e.special === 'critique' ? 'critique' : 'echec', 700);
  } else if (e.type === 'evenement') {
    Sons.jouer('evenement');
    const creature = sonDuTexte(`${e.titre} ${e.texte}`, MOTS_CREATURES);
    if (creature) Sons.jouer(creature, 900);
  } else if (e.type === 'consequence') {
    const acteur = etat?.joueurs.find((j) => j.nom === e.auteur);
    const sonAction = sonDuTexte(e.choix, MOTS_ACTION) || SON_CLASSE[e.classe || acteur?.classe];
    let t = 0;
    if (e.jet) { Sons.jouer('de'); t = 750; }
    if (e.reussite === false) {
      Sons.jouer('degats', t);
      if (e.jet?.naturel === 1) Sons.jouer('echec', t + 400);
    } else {
      if (sonAction) Sons.jouer(sonAction, t);
      if (e.jet?.naturel === 20) Sons.jouer('critique', t + 500);
      const creature = sonDuTexte(e.texte, MOTS_CREATURES);
      if (creature) Sons.jouer(creature, t + 600);
    }
    if ((e.pv || 0) + (e.pvGroupe || 0) < 0 && e.reussite !== false) Sons.jouer('degats', t + 300);
    if ((e.pv || 0) + (e.pvGroupe || 0) > 0) Sons.jouer('soin', t + 300);
  } else if (e.type === 'fin') {
    Sons.jouer('fin');
  } else if (e.type === 'systeme') {
    if (e.texte.startsWith('📜')) Sons.jouer('chapitre');
    else if (e.texte.includes('rejoint la partie')) Sons.jouer('rejoindre');
  } else if (e.type === 'message') {
    Sons.jouer('message');
  }
}

function ambianceVoulue() {
  if (!etat || etat.ambiance === 'aucune') return null;
  if (etat.ambiance && etat.ambiance !== 'auto') return etat.ambiance;
  return SONS.AMBIANCE_PAR_CHAPITRE[CAMPAGNE.chapitres[etat.chapitre].numero] || null;
}

function majSons() {
  const nom = ambianceVoulue();
  Sons.ambiance(nom);
  $('son-info').textContent = nom ? `Ambiance : ${SONS.AMBIANCES[nom]}` : 'Pas d\'ambiance';
  const estMj = moi.role === 'mj';
  $('table-sons').classList.toggle('cache', !estMj);
  if (estMj && document.activeElement !== $('choix-ambiance')) $('choix-ambiance').value = etat.ambiance || 'auto';
}

function initSons() {
  const r = Sons.reglages();
  $('son-muet').checked = r.muet;
  $('son-effets').value = r.effets;
  $('son-ambiance').value = r.ambiance;
  const icone = () => { $('icone-son').textContent = Sons.reglages().muet ? '🔇' : '🔊'; };
  icone();
  $('son-muet').addEventListener('change', (ev) => { Sons.regler({ muet: ev.target.checked }); icone(); });
  $('son-effets').addEventListener('input', (ev) => Sons.regler({ effets: Number(ev.target.value) }));
  $('son-effets').addEventListener('change', () => Sons.jouer('epee'));
  $('son-ambiance').addEventListener('input', (ev) => Sons.regler({ ambiance: Number(ev.target.value) }));

  // Table du MJ
  $('choix-ambiance').replaceChildren(
    el('option', { value: 'auto' }, '🔁 Auto (selon le chapitre)'),
    ...Object.entries(SONS.AMBIANCES).map(([k, v]) => el('option', { value: k }, v)),
    el('option', { value: 'aucune' }, '🔇 Silence'));
  $('choix-ambiance').addEventListener('change', (ev) => socket.emit('ambiance', { nom: ev.target.value }));
  $('boutons-sons').replaceChildren(...Object.entries(SONS.EFFETS).map(([k, v]) =>
    el('button', { type: 'button', onclick: () => socket.emit('son', { nom: k }) }, v)));
}

init();
