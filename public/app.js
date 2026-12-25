// Client de la table de JDR « Crazy Bastards ».
const socket = io({ autoConnect: false });
const $ = (id) => document.getElementById(id);

let CAMPAGNE = null;
let CLASSES = {};
let SONS = { EFFETS: {}, AMBIANCES: {}, AMBIANCE_PAR_CHAPITRE: {} };
let moi = null;          // { joueurId, code, nom, role, notes }
let etat = null;         // état public de la partie
let chargement = false;  // vrai pendant la relecture de l'historique (pas d'animations)
let pvPrecedents = {};   // pour animer les dégâts / soins
let memoire = { drapeaux: [], chronique: [] }; // choix passés (MJ uniquement)
let LIBELLES = {};       // id d'issue → libellé lisible
let acteAffiche = null;  // pour ne pas effacer le formulaire du MJ à chaque mise à jour

const COULEURS = {
  guerrier: '#e5484d', mage: '#9b7bff', voleur: '#3fb8a9',
  clerc: '#f2c94c', rodeur: '#5fbf4a', barde: '#ec6fb2'
};
const couleur = (j) => (j && j.role === 'mj' ? '#9b7bff' : COULEURS[j?.classe] || '#f0b65a');
const icone = (j) => (j && j.role === 'mj' ? '👑' : CLASSES[j?.classe]?.icone || '🎲');
const reduireAnimations = matchMedia('(prefers-reduced-motion: reduce)').matches;

const CLE_SESSION = 'jdr-crazy-bastars-session';
const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

function el(tag, attrs = {}, ...enfants) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'style' && v && typeof v === 'object') Object.entries(v).forEach(([p, val]) => n.style.setProperty(p, val));
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const e of enfants.flat()) if (e !== null && e !== undefined && e !== false) n.append(e);
  return n;
}

const modificateur = (valeur) => Math.floor((valeur - 10) / 2);
const signe = (m) => (m >= 0 ? `+${m}` : `${m}`);
const romain = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);
const heure = (ts) => new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const avatar = (j, extra = '') => el('span', { class: `avatar ${extra}`, style: { '--c': couleur(j) }, 'aria-hidden': 'true' }, icone(j));

// =========================================================
// Sons : le moteur est dans public/sons.js (ambiances + bruitages).
// =========================================================
const Son = { jouer: (nom, delai) => Sons.jouer(nom, delai) };

// =========================================================
// Fond animé : braises qui montent
// =========================================================
(function braises() {
  const canvas = $('braises');
  if (reduireAnimations || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  let w, h; const particules = [];
  const redim = () => { w = canvas.width = innerWidth * devicePixelRatio; h = canvas.height = innerHeight * devicePixelRatio; };
  addEventListener('resize', redim); redim();
  const nouvelle = (y = h + 10) => ({ x: Math.random() * w, y, r: (Math.random() * 1.8 + 0.6) * devicePixelRatio, v: Math.random() * 0.5 + 0.2, o: Math.random() * 0.6 + 0.2, d: Math.random() * Math.PI * 2 });
  for (let i = 0; i < 45; i++) particules.push(nouvelle(Math.random() * h));
  (function boucle() {
    ctx.clearRect(0, 0, w, h);
    for (const p of particules) {
      p.y -= p.v * devicePixelRatio; p.d += 0.01; p.x += Math.sin(p.d) * 0.3;
      if (p.y < -10) Object.assign(p, nouvelle());
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, ${120 + (p.r * 30) | 0}, 60, ${p.o * Math.min(1, p.y / h + 0.2)})`;
      ctx.shadowBlur = 8; ctx.shadowColor = '#ff6a3d'; ctx.fill();
    }
    requestAnimationFrame(boucle);
  })();
})();

// =========================================================
// Notifications
// =========================================================
function toast(texte, emoji = '✨') {
  const t = el('div', { class: 'toast', role: 'status' }, el('span', {}, emoji), el('span', {}, texte));
  $('toasts').append(t);
  setTimeout(() => { t.classList.add('sortie'); setTimeout(() => t.remove(), 300); }, 3500);
}

// =========================================================
// Écran de connexion
// =========================================================
async function init() {
  const r = await fetch('/api/campagne');
  ({ campagne: CAMPAGNE, classes: CLASSES, sons: SONS } = await r.json());
  initSons();
  for (const ch of CAMPAGNE.chapitres) for (const a of ch.actes || []) for (const i of a.issues || []) LIBELLES[i.id] = i.label;
  $('titre-campagne').textContent = `— ${CAMPAGNE.titre} —`;
  $('pitch-campagne').textContent = CAMPAGNE.pitch;
  afficherClasses([]);

  document.querySelectorAll('input[name=role]').forEach((radio) => radio.addEventListener('change', majRole));
  $('champ-code').addEventListener('input', () => {
    clearTimeout(init.minuteur);
    init.minuteur = setTimeout(verifierClassesPrises, 350);
  });

  const session = lire(CLE_SESSION);
  const codeUrl = new URLSearchParams(location.search).get('partie');
  if (session) $('champ-nom').value = session.nom || '';
  $('champ-code').value = (codeUrl || session?.code || '').toUpperCase();
  if ($('champ-code').value) verifierClassesPrises();
}

function majRole() {
  const mj = document.querySelector('input[name=role]:checked').value === 'mj';
  $('choix-classe').classList.toggle('cache', mj);
  $('bouton-entrer').textContent = mj ? 'Ouvrir la table en tant que MJ' : 'Entrer dans la taverne';
}

$('bouton-code-aleatoire').addEventListener('click', () => {
  const mots = ['DRAGON', 'TAVERNE', 'CRYPTE', 'DONJON', 'GOBELIN', 'GRIFFON', 'LICHE', 'BASTARDS'];
  $('champ-code').value = `${mots[Math.floor(Math.random() * mots.length)]}${Math.floor(Math.random() * 90 + 10)}`;
  verifierClassesPrises();
});

function afficherClasses(prises) {
  const grille = $('grille-classes');
  const choixActuel = document.querySelector('input[name=classe]:checked')?.value;
  grille.replaceChildren(...Object.entries(CLASSES).map(([cle, c], i) => {
    const prise = prises.includes(cle);
    return el('label', { class: `classe-carte${prise ? ' prise' : ''}`, style: { '--c': COULEURS[cle], '--i': i } },
      el('input', { type: 'radio', name: 'classe', value: cle, disabled: prise, checked: !prise && cle === choixActuel }),
      prise ? el('span', { class: 'badge-prise' }, 'Prise') : null,
      el('div', { class: 'classe-entete' },
        el('span', { class: 'classe-icone' }, c.icone),
        el('div', {}, el('div', { class: 'classe-nom' }, c.nom), el('div', { class: 'classe-pv' }, `❤️ ${c.pv} PV de base`))),
      el('p', {}, c.description),
      el('div', { class: 'mini-stats' }, ...Object.entries(c.stats).map(([s, v]) => el('span', {}, el('b', {}, v), s))));
  }));
  const libres = Object.keys(CLASSES).length - prises.length;
  $('places-restantes').textContent = prises.length ? `· ${libres} place${libres > 1 ? 's' : ''} libre${libres > 1 ? 's' : ''}` : '';
}

async function verifierClassesPrises() {
  const code = $('champ-code').value.trim().toUpperCase();
  if (!code) return afficherClasses([]);
  try {
    const infos = await (await fetch(`/api/partie/${encodeURIComponent(code)}`)).json();
    afficherClasses(infos.classesPrises || []);
  } catch { afficherClasses([]); }
}

$('form-connexion').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const role = document.querySelector('input[name=role]:checked').value;
  const classe = document.querySelector('input[name=classe]:checked')?.value;
  const nom = $('champ-nom').value.trim();
  const code = $('champ-code').value.trim().toUpperCase();
  if (!nom) return erreurConnexion('Entre ton nom d\'aventurier.', 'champ-nom');
  if (!code) return erreurConnexion('Entre un code de partie (ou clique sur 🎲).', 'champ-code');
  if (role === 'joueur' && !classe) return erreurConnexion('Choisis une classe.');
  const session = lire(CLE_SESSION);
  rejoindre({ nom, code, role, classe, joueurId: session && session.code === code ? session.joueurId : undefined });
});

function erreurConnexion(texte, champ) {
  $('erreur-connexion').textContent = texte;
  if (champ) $(champ).focus();
}

function rejoindre(donnees) {
  $('erreur-connexion').textContent = '';
  if (!socket.connected) socket.connect();
  socket.emit('rejoindre', donnees, (rep) => {
    if (!rep.ok) {
      // Ancienne session invalide : on retente comme nouveau joueur.
      if (donnees.joueurId) return rejoindre({ ...donnees, joueurId: undefined });
      erreurConnexion(rep.erreur);
      verifierClassesPrises();
      return;
    }
    const joueur = rep.etat.joueurs.find((j) => j.id === rep.joueurId);
    moi = { joueurId: rep.joueurId, code: rep.etat.code, nom: joueur.nom, role: joueur.role, notes: rep.notes };
    ecrire(CLE_SESSION, { joueurId: moi.joueurId, code: moi.code, nom: moi.nom });
    history.replaceState(null, '', `?partie=${encodeURIComponent(moi.code)}`);
    $('ecran-connexion').classList.add('cache');
    $('ecran-table').classList.remove('cache');
    allerA('table');
    chargement = true;
    $('journal').replaceChildren();
    $('chat-messages').replaceChildren();
    rep.etat.journal.forEach(ajouterAuJournal);
    if (rep.memoire) memoire = rep.memoire;
    acteAffiche = null;
    majEtat(rep.etat);
    if (moi.role === 'mj') montrerVue('acte');
    chargement = false;
    $('journal').scrollTop = $('journal').scrollHeight;
    $('chat-messages').scrollTop = $('chat-messages').scrollHeight;
  });
}

// =========================================================
// Connexion temps réel
// =========================================================
socket.on('connect', () => {
  $('etat-connexion').classList.remove('hors-ligne');
  $('etat-connexion').title = 'Connecté';
  if (moi) socket.emit('rejoindre', { nom: moi.nom, code: moi.code, joueurId: moi.joueurId }, (rep) => {
    if (!rep.ok) return;
    // On recharge le journal et le chat : des jets ou messages ont pu arriver pendant la coupure.
    chargement = true;
    $('journal').replaceChildren();
    $('chat-messages').replaceChildren();
    rep.etat.journal.forEach(ajouterAuJournal);
    if (rep.memoire) memoire = rep.memoire;
    majEtat(rep.etat);
    chargement = false;
    $('journal').scrollTop = $('journal').scrollHeight;
    $('chat-messages').scrollTop = $('chat-messages').scrollHeight;
  });
});
socket.on('disconnect', () => {
  $('etat-connexion').classList.add('hors-ligne');
  $('etat-connexion').title = 'Connexion perdue, reconnexion…';
  if (moi) toast('Connexion perdue, reconnexion en cours…', '⚠️');
});
socket.on('etat', majEtat);
socket.on('memoire', (m) => { memoire = m; if (moi?.role === 'mj') { afficherActe(true); afficherChronique(); } });
socket.on('journal', (e) => { ajouterAuJournal(e); sonPourEntree(e); });
socket.on('son', ({ nom }) => Sons.jouer(nom));

$('bouton-copier').addEventListener('click', async () => {
  const lien = `${location.origin}/?partie=${encodeURIComponent(moi.code)}`;
  try { await navigator.clipboard.writeText(lien); toast('Lien d\'invitation copié ! Envoie-le à tes potes.', '🔗'); }
  catch { toast(`Code de la partie : ${moi.code}`, '🔗'); }
});

// =========================================================
// Rendu de la table
// =========================================================
function majEtat(nouvelEtat) {
  const ancienChapitre = etat?.chapitre;
  etat = nouvelEtat;
  const estMj = moi.role === 'mj';
  $('code-partie').textContent = etat.code;
  $('nav-chapitres').classList.toggle('cache', !estMj);
  $('onglets-mj').classList.toggle('cache', !estMj);
  $('label-secret').classList.toggle('cache', !estMj);
  if (!estMj) montrerVue('recit');
  afficherChapitre();
  majSons();
  afficherEvenements();
  afficherGroupe();
  afficherFiche();
  if (ancienChapitre !== undefined && ancienChapitre !== etat.chapitre && !chargement) carteChapitre();
}

function afficherChapitre() {
  const ch = CAMPAGNE.chapitres[etat.chapitre];
  $('chapitre-numero').textContent = `Chapitre ${romain(ch.numero)} · Acte ${romain((etat.acte || 0) + 1)} sur ${romain(ch.actes.length)}`;
  $('chapitre-titre').textContent = ch.titre;
  $('chapitre-intro').textContent = ch.intro;
  $('chapitre-objectifs').replaceChildren(...ch.objectifs.map((o) => el('li', {}, o)));
  $('chapitre-compteur').textContent = `${etat.chapitre + 1} / ${CAMPAGNE.chapitres.length}`;
  $('chapitre-prec').disabled = etat.chapitre === 0;
  $('chapitre-suiv').disabled = etat.chapitre === CAMPAGNE.chapitres.length - 1;
  $('frise-chapitres').replaceChildren(...CAMPAGNE.chapitres.map((c, i) =>
    el('li', { class: i === etat.chapitre ? 'actuel' : i < etat.chapitre ? 'fait' : '', title: `Chapitre ${c.numero} : ${c.titre}` }, romain(c.numero))));
  if (moi.role === 'mj') { afficherNotesMj(ch); afficherActe(); afficherChronique(); }
}

function carteChapitre() {
  const ch = CAMPAGNE.chapitres[etat.chapitre];
  $('carte-chapitre-numero').textContent = `Chapitre ${romain(ch.numero)}`;
  $('carte-chapitre-titre').textContent = ch.titre;
  const carte = $('carte-chapitre');
  carte.classList.remove('cache');
  carte.style.animation = 'none'; void carte.offsetWidth; carte.style.animation = '';
  clearTimeout(carteChapitre.minuteur);
  carteChapitre.minuteur = setTimeout(() => carte.classList.add('cache'), 3200);
  allerA('histoire', true);
}

// Infos réservées au MJ : PNJ, rencontres adaptées au nombre de joueurs, moments de classe.
function afficherNotesMj(ch) {
  const heros = etat.joueurs.filter((j) => j.role === 'joueur');
  const grandGroupe = heros.length >= 6;
  $('taille-groupe').textContent = `· ${heros.length} joueur${heros.length > 1 ? 's' : ''} → version ${grandGroupe ? '6' : '4'}${heros.length === 5 ? ' + 1 sbire' : ''}`;
  $('chapitre-pnj').replaceChildren(...(ch.pnj || []).map((p) => el('div', { class: 'pnj-carte' },
    el('span', { class: 'pnj-avatar' }, p.nom.replace(/^(Lord|Capitaine|Frère|Mère|Duchesse|Le roi|L')\s*/i, '').charAt(0)),
    el('div', {}, el('strong', {}, p.nom), el('p', {}, p.role)))));
  $('chapitre-rencontres').replaceChildren(...(ch.rencontres || []).map((r) => el('div', { class: 'rencontre' },
    el('strong', {}, `⚔️ ${r.nom}`),
    el('div', { class: `version ${grandGroupe ? 'inactif' : 'actif'}` }, el('b', {}, '4 J'), el('span', {}, r.quatre)),
    el('div', { class: `version ${grandGroupe ? 'actif' : 'inactif'}` }, el('b', {}, '6 J'), el('span', {}, r.six)))));
  const presentes = new Set(heros.map((j) => j.classe));
  const moments = Object.entries(ch.moments || {}).sort(([a], [b]) => presentes.has(b) - presentes.has(a));
  $('chapitre-moments').replaceChildren(...moments.map(([cle, texte]) => {
    const c = CLASSES[cle];
    const joueur = heros.find((j) => j.classe === cle);
    return el('li', { class: joueur ? '' : 'inactif', style: { '--c': COULEURS[cle] } },
      el('strong', {}, `${c.icone} ${c.nom}${joueur ? ` · ${joueur.nom}` : ' · absent'} — `), texte);
  }));
  $('chapitre-recompense').textContent = `🏆 ${ch.recompense || ''}`;
  $('liste-adaptation').replaceChildren(...(CAMPAGNE.adaptation || []).map((a) => el('li', {}, a)));
}

function montrerVue(vue) {
  document.querySelectorAll('#onglets-mj .onglet').forEach((o) => {
    const actif = o.dataset.vue === vue;
    o.classList.toggle('actif', actif);
    o.setAttribute('aria-selected', String(actif));
  });
  for (const v of ['acte', 'recit', 'notes-mj', 'chronique']) $(`vue-${v}`).classList.toggle('cache', vue !== v);
}
document.querySelectorAll('#onglets-mj .onglet').forEach((o) => o.addEventListener('click', () => montrerVue(o.dataset.vue)));

$('chapitre-prec').addEventListener('click', () => socket.emit('chapitre', { index: etat.chapitre - 1 }));
$('chapitre-suiv').addEventListener('click', () => {
  const suivant = CAMPAGNE.chapitres[etat.chapitre + 1];
  if (suivant && confirm(`Passer au chapitre ${suivant.numero} : « ${suivant.titre} » pour toute la table ?`)) {
    socket.emit('chapitre', { index: etat.chapitre + 1 });
  }
});

// ---------- Lecture à voix haute ----------
function lireAVoixHaute(texte, bouton) {
  if (!('speechSynthesis' in window)) return toast('Ton navigateur ne sait pas lire à voix haute.', '🔇');
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
  const libelle = bouton.textContent;
  const phrase = new SpeechSynthesisUtterance(texte);
  phrase.lang = 'fr-FR'; phrase.rate = 0.95; phrase.pitch = 0.85;
  const voix = speechSynthesis.getVoices().find((v) => v.lang.startsWith('fr'));
  if (voix) phrase.voice = voix;
  phrase.onstart = () => { bouton.classList.add('en-cours'); bouton.textContent = '⏹ Arrêter'; };
  phrase.onend = phrase.onerror = () => { bouton.classList.remove('en-cours'); bouton.textContent = libelle; };
  speechSynthesis.speak(phrase);
}
$('bouton-lire').addEventListener('click', () => lireAVoixHaute($('chapitre-intro').textContent, $('bouton-lire')));

// =========================================================
// Actes (vue MJ) : phrase à dire, conseils, conclusion
// =========================================================
// Choisit la phrase de l'acte selon les choix passés (drapeaux).
function resoudrePhrase(acte, drapeaux) {
  const d = new Set(drapeaux);
  const vrai = (c) => (c.si || []).every((f) => d.has(f)) && !(c.sauf || []).some((f) => d.has(f));
  const utilises = [];
  let texte = acte.phrase;
  const variante = (acte.variantes || []).find(vrai);
  if (variante) {
    texte = variante.texte;
    utilises.push(...(variante.si || []).map((f) => ({ f, oui: true })), ...(variante.sauf || []).map((f) => ({ f, oui: false })));
  }
  for (const ajout of acte.ajouts || []) {
    if (vrai(ajout)) { texte += ` ${ajout.texte}`; utilises.push(...(ajout.si || []).map((f) => ({ f, oui: true }))); }
  }
  const vus = new Set();
  return { texte, utilises: utilises.filter((u) => !vus.has(u.f) && vus.add(u.f)) };
}

function afficherActe(forcer = false) {
  if (!etat || moi?.role !== 'mj') return;
  const ch = CAMPAGNE.chapitres[etat.chapitre];
  const index = etat.acte || 0;
  const acte = ch.actes[index];
  if (!acte) return;
  const cle = `${etat.chapitre}-${index}`;

  $('acte-chapitre').textContent = `Chapitre ${romain(ch.numero)} · ${ch.titre}`;
  $('acte-titre').textContent = `Acte ${romain(index + 1)} — ${acte.titre}`;
  const conclus = new Set(memoire.chronique.filter((c) => c.chapitre === etat.chapitre).map((c) => c.acte));
  $('pastilles-actes').replaceChildren(...ch.actes.map((a, i) => el('li', {},
    el('button', {
      type: 'button', class: `pastille${i === index ? ' actuel' : ''}${conclus.has(i) ? ' conclu' : ''}`,
      title: `Acte ${i + 1} : ${a.titre}${conclus.has(i) ? ' (conclu)' : ''}`, 'aria-current': i === index ? 'step' : null,
      onclick: () => socket.emit('acte', { index: i })
    }, romain(i + 1)))));

  const { texte, utilises } = resoudrePhrase(acte, memoire.drapeaux);
  $('acte-phrase').textContent = texte;
  $('acte-adaptations').replaceChildren(...(utilises.length
    ? [el('span', { class: 'adaptation-titre' }, '✒️ Adapté selon vos parties :'), ...utilises.map((u) =>
      el('span', { class: `badge-adaptation${u.oui ? '' : ' non'}` }, `${u.oui ? '' : 'Pas encore : '}${LIBELLES[u.f] || u.f}`))]
    : []));
  $('acte-conseils').replaceChildren(...acte.conseils.map((c) => el('li', {}, c)));

  // Le formulaire n'est reconstruit que si l'acte change (pour ne pas effacer ce que le MJ coche).
  if (cle === acteAffiche && !forcer) return;
  if (cle !== acteAffiche) forcer = true;
  acteAffiche = cle;
  const deja = memoire.chronique.find((c) => c.chapitre === etat.chapitre && c.acte === index);
  const cochees = new Set(deja?.issues || []);
  $('acte-issues').replaceChildren(...acte.issues.map((i) => el('label', { class: 'issue' },
    el('input', { type: 'checkbox', value: i.id, checked: cochees.has(i.id) }),
    el('span', {}, i.label))));
  if (forcer) $('acte-note').value = deja?.note || '';
  const dernier = index === ch.actes.length - 1;
  $('bouton-conclure').textContent = deja ? '✒️ Mettre à jour la conclusion' : dernier ? 'Conclure le dernier acte du chapitre ✔' : 'Conclure l\'acte et passer au suivant ▶';
}

$('bouton-lire-acte').addEventListener('click', () => lireAVoixHaute($('acte-phrase').textContent, $('bouton-lire-acte')));
$('bouton-montrer-acte').addEventListener('click', () => {
  socket.emit('narration', { texte: $('acte-phrase').textContent });
  toast('La phrase est affichée dans les chroniques des joueurs.', '📜');
});

$('form-conclure').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const issues = [...document.querySelectorAll('#acte-issues input:checked')].map((i) => i.value);
  socket.emit('conclure', { issues, note: $('acte-note').value }, (rep) => {
    if (!rep.ok) return toast(rep.erreur, '⚠️');
    if (rep.finChapitre) {
      toast(etat.chapitre < CAMPAGNE.chapitres.length - 1
        ? 'Chapitre terminé ! Clique sur « Chapitre suivant » quand la table est prête.'
        : 'La campagne est terminée. Bravo à toute la compagnie !', '🏆');
    } else {
      toast('Acte conclu. La suite s\'adapte à vos choix.', '✒️');
    }
  });
});

function afficherChronique() {
  const liste = memoire.chronique.slice().sort((a, b) => a.chapitre - b.chapitre || a.acte - b.acte);
  if (!liste.length) {
    $('liste-chronique').replaceChildren(el('li', { class: 'vide' }, 'Aucun acte conclu pour l\'instant. Les choix apparaîtront ici.'));
    return;
  }
  $('liste-chronique').replaceChildren(...liste.map((c) => el('li', { class: 'entree-chronique' },
    el('div', { class: 'entree-titre' },
      el('strong', {}, `Ch. ${romain(c.chapitre + 1)} · Acte ${romain(c.acte + 1)} — ${c.titre}`),
      el('button', { type: 'button', class: 'bouton-mini', title: 'Annuler cette conclusion', onclick: () => {
        if (confirm('Annuler cette conclusion ? Ses choix ne compteront plus pour la suite.')) socket.emit('annuler-conclusion', { chapitre: c.chapitre, acte: c.acte });
      } }, '✕')),
    c.issues.length ? el('div', { class: 'puces-issues' }, ...c.issues.map((i) => el('span', { class: 'badge-adaptation' }, LIBELLES[i] || i))) : el('em', {}, 'Rien de coché.'),
    c.note ? el('p', { class: 'note-chronique' }, c.note) : null)));
}

// ---------- Groupe ----------
function afficherGroupe() {
  const estMj = moi.role === 'mj';
  const liste = etat.joueurs.slice().sort((a, b) => (a.role === 'mj' ? -1 : b.role === 'mj' ? 1 : 0));
  const heros = liste.filter((j) => j.role === 'joueur');
  $('compte-groupe').textContent = `· ${heros.length}/6 héros`;
  const animations = [];

  $('liste-groupe').replaceChildren(...liste.map((j) => {
    const c = CLASSES[j.classe];
    const classes = ['membre', j.connecte ? '' : 'hors-ligne', j.id === moi.joueurId ? 'moi' : '', j.pv === 0 ? 'ko' : ''].join(' ');
    const nom = el('div', { class: 'membre-nom' }, el('span', {}, j.nom, j.id === moi.joueurId ? ' (toi)' : ''),
      el('small', {}, j.role === 'mj' ? 'Maître du Jeu' : c.nom));
    if (j.role === 'mj') return el('li', { class: classes, style: { '--c': couleur(j) } }, avatar(j), nom, el('small', { class: 'pv-ligne' }, j.connecte ? 'Mène la partie' : 'Hors ligne'));

    const ancien = pvPrecedents[j.id];
    if (ancien !== undefined && ancien !== j.pv && !chargement) animations.push([j.id, j.pv < ancien ? 'touche' : 'soigne']);
    pvPrecedents[j.id] = j.pv;

    const ratio = j.pv / j.pvMax;
    const couleurPv = ratio > 0.5 ? 'linear-gradient(90deg,#2aa564,#46c37b)' : ratio > 0.25 ? 'linear-gradient(90deg,#d98a1f,#f0b65a)' : 'linear-gradient(90deg,#a3262b,#e5484d)';
    const peutModifier = estMj || j.id === moi.joueurId;
    const bouton = (delta) => el('button', { type: 'button', 'aria-label': `${delta > 0 ? 'Ajouter' : 'Retirer'} ${Math.abs(delta)} PV à ${j.nom}`, onclick: () => changerPv(j, delta) }, delta > 0 ? `+${delta}` : `−${-delta}`);
    return el('li', { class: classes, 'data-id': j.id, style: { '--c': couleur(j) } },
      avatar(j), nom,
      el('div', { class: 'pv', style: { 'grid-column': '2' } },
        el('div', { class: 'barre-pv', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': j.pvMax, 'aria-valuenow': j.pv, 'aria-label': `Points de vie de ${j.nom}` },
          el('span', { style: { width: `${100 * ratio}%`, '--couleur-pv': couleurPv } })),
        el('div', { class: 'pv-ligne' },
          el('span', {}, '❤️ ', el('b', {}, `${j.pv}`), ` / ${j.pvMax}${j.pv === 0 ? ' · KO' : ''}`),
          peutModifier ? el('span', { class: 'pv-boutons' }, bouton(-5), bouton(-1), bouton(1), bouton(5)) : null)));
  }));

  for (const [id, anim] of animations) {
    const li = document.querySelector(`.membre[data-id="${id}"]`);
    if (li) li.classList.add(anim);
    Son.jouer(anim === 'touche' ? 'degats' : 'soin');
  }
}

function changerPv(joueur, delta) {
  socket.emit('pv', { cible: joueur.id, valeur: joueur.pv + delta });
}

// ---------- Fiche de personnage ----------
function afficherFiche() {
  const fiche = $('ma-fiche');
  // On ne reconstruit pas la fiche si l'utilisateur est en train d'écrire ses notes.
  if (fiche.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA') return;

  const j = etat.joueurs.find((x) => x.id === moi.joueurId);
  const indicateur = el('div', { class: 'sauvegarde' });
  const zoneNotes = el('textarea', { placeholder: 'Tes notes (sauvegardées automatiquement)…', 'aria-label': 'Notes' });
  zoneNotes.value = moi.notes || '';
  let minuteur;
  zoneNotes.addEventListener('input', () => {
    moi.notes = zoneNotes.value;
    indicateur.textContent = 'Écriture…';
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { socket.emit('notes', { texte: zoneNotes.value }); indicateur.textContent = '✓ Sauvegardé'; }, 600);
  });

  if (!j || j.role === 'mj') {
    fiche.replaceChildren(
      el('div', { class: 'fiche-entete' }, avatar(j), el('div', {}, el('h2', {}, 'Carnet du MJ'), el('p', {}, 'Active « Secret » pour des jets que toi seul verras.'))),
      zoneNotes, indicateur);
    return;
  }
  const c = CLASSES[j.classe];
  fiche.style.setProperty('--c', couleur(j));
  fiche.replaceChildren(
    el('div', { class: 'fiche-entete' }, avatar(j), el('div', {}, el('h2', {}, j.nom), el('p', {}, `${c.nom} · ${c.description}`))),
    el('h3', {}, 'Caractéristiques — clique pour lancer'),
    el('div', { class: 'stats' }, ...Object.entries(c.stats).map(([s, v]) =>
      el('button', { type: 'button', class: 'stat', title: `Jet de ${s} : 1d20${signe(modificateur(v))}`, onclick: () => lancerDes(`1d20${signe(modificateur(v))}`, `Jet de ${s}`) },
        el('span', { class: 'nom-stat' }, s), el('span', { class: 'mod' }, signe(modificateur(v))), el('span', { class: 'val' }, String(v))))),
    CAMPAGNE.accroches?.[j.classe] ? el('p', { class: 'accroche' }, CAMPAGNE.accroches[j.classe]) : null,
    el('h3', {}, 'Capacités'),
    el('ul', { class: 'puces' }, ...c.capacites.map((x) => el('li', {}, x))),
    el('h3', {}, 'Équipement'),
    el('ul', { class: 'puces' }, ...c.equipement.map((x) => el('li', {}, x))),
    el('h3', {}, 'Notes'),
    zoneNotes, indicateur);
}

// =========================================================
// Journal
// =========================================================
function ajouterAuJournal(e) {
  const journal = $('journal');
  const auteur = etat?.joueurs.find((j) => j.id === e.auteurId) || { classe: e.classe, role: e.role };
  const estMoi = moi && e.auteurId === moi.joueurId;
  let li;

  if (e.type === 'systeme') {
    li = el('li', { class: `e-systeme${e.texte.startsWith('📜') ? ' chapitre' : ''}` }, e.texte);
    if (!chargement && /rejoint/.test(e.texte)) toast(e.texte, '🍺');
  } else if (e.type === 'message') {
    ajouterAuChat(e, auteur, estMoi);
    return;
  } else if (e.type === 'narration') {
    li = el('li', { class: 'e-narration' },
      el('p', { class: 'narration-titre' }, '🎙️ Le Maître du Jeu raconte'),
      el('p', { class: 'narration-texte' }, e.texte));
    if (!chargement && !estMoi) Son.jouer('evenement');
  } else if (e.type === 'jet') {
    const detail = e.details.map((d) => d.type === 'fixe'
      ? `${d.signe < 0 ? '−' : '+'}${d.valeur}`
      : `${d.signe < 0 ? '−' : ''}${d.nombre}d${d.faces} [${d.resultats.join(', ')}]`).join(' ');
    li = el('li', { class: ['e-jet', e.special, e.secret ? 'secret' : ''].filter(Boolean).join(' ') },
      el('span', { class: 'resultat' }, String(e.total)),
      el('div', { class: 'infos' },
        el('div', { class: 'titre-jet' }, `${icone(auteur)} ${e.auteur}`, e.raison ? el('small', {}, ` · ${e.raison}`) : null,
          e.special === 'critique' ? el('span', { class: 'etiquette crit' }, 'CRITIQUE') : null,
          e.special === 'echec' ? el('span', { class: 'etiquette rate' }, 'ÉCHEC CRITIQUE') : null,
          e.secret ? el('span', { class: 'etiquette secrete' }, 'SECRET') : null),
        el('div', { class: 'detail' }, `${e.expression} → ${detail}  ·  ${heure(e.date)}`)));
    if (!chargement) {
      if (estMoi) animerDe(e);
      else toast(`${e.auteur}${e.raison ? ` (${e.raison})` : ''} : ${e.total}${e.special === 'critique' ? ' — CRITIQUE !' : e.special === 'echec' ? ' — échec critique' : ''}`, '🎲');
    }
  }
  else if (e.type === 'evenement') {
    li = el('li', { class: 'e-evenement' },
      el('p', { class: 'narration-titre' }, `⚡ ${e.titre}`), el('p', { class: 'narration-texte' }, e.texte));
  } else if (e.type === 'consequence') {
    const acteur = etat?.joueurs.find((j) => j.nom === e.auteur) || { classe: e.classe };
    const pv = [e.pv ? `${e.auteur} ${e.pv > 0 ? '+' : ''}${e.pv} PV` : '', e.pvGroupe ? `Groupe ${e.pvGroupe > 0 ? '+' : ''}${e.pvGroupe} PV` : '']
      .filter(Boolean).join(' · ');
    li = el('li', { class: `e-consequence${e.reussite === true ? ' reussi' : e.reussite === false ? ' rate' : ''}` },
      el('div', { class: 'titre-jet' }, `${icone(acteur)} ${e.auteur} : « ${e.choix} »`),
      e.jet ? el('div', { class: 'detail' }, `🎲 ${e.jet.stat} : ${e.jet.total} (d20 = ${e.jet.naturel}) contre ${e.jet.dd} → `,
        el('b', {}, e.reussite ? 'Réussite !' : 'Échec…')) : null,
      el('p', { class: 'narration-texte' }, e.texte),
      pv ? el('div', { class: 'detail' }, `❤️ ${pv}`) : null);
    if (!chargement && e.jet) toast(`${e.auteur} : ${e.reussite ? 'réussite' : 'échec'} (${e.jet.total} contre ${e.jet.dd})`, e.reussite ? '✨' : '💥');
  } else if (e.type === 'fin') {
    li = el('li', { class: 'e-fin' }, el('p', { class: 'narration-titre' }, `🏁 Fin : ${e.titre}`), el('p', { class: 'narration-texte' }, e.texte),
      ...(e.epilogues || []).map((t) => el('div', { class: 'detail' }, `• ${t}`)));
  }
  if (!li) return;
  const enBas = journal.scrollHeight - journal.scrollTop - journal.clientHeight < 80;
  journal.append(li);
  if (enBas || estMoi) journal.scrollTop = journal.scrollHeight;
}

document.querySelectorAll('.filtre').forEach((f) => f.addEventListener('click', () => {
  document.querySelectorAll('.filtre').forEach((x) => x.classList.toggle('actif', x === f));
  $('journal').dataset.filtre = f.dataset.filtre;
  $('journal').scrollTop = $('journal').scrollHeight;
}));

// =========================================================
// Dés
// =========================================================
let nbDes = 1;
const FORMES = {
  4: '50,5 95,90 5,90', 6: '12,12 88,12 88,88 12,88', 8: '50,3 97,50 50,97 3,50',
  10: '50,3 95,40 50,97 5,40', 12: '50,3 95,35 78,92 22,92 5,35', 20: '50,3 93,27 93,73 50,97 7,73 7,27', 100: '50,3 93,27 93,73 50,97 7,73 7,27'
};
for (const f of [4, 6, 8, 10, 12, 20, 100]) {
  const svg = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${FORMES[f]}" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>`;
  const b = el('button', { type: 'button', class: 'bouton-de', title: `Lancer ${nbDes}d${f}`, onclick: () => {
    const expr = `${nbDes}d${f}`;
    $('champ-des').value = expr;
    lancerDes(expr, $('champ-raison').value);
    $('champ-raison').value = '';
  } }, el('span', {}, `d${f}`));
  b.insertAdjacentHTML('afterbegin', svg);
  $('boutons-des').append(b);
}
function majNbDes(delta) {
  nbDes = Math.max(1, Math.min(10, nbDes + delta));
  $('nb-des').textContent = String(nbDes);
  document.querySelectorAll('.bouton-de').forEach((b) => { b.title = `Lancer ${nbDes}${b.textContent}`; });
}
$('moins-des').addEventListener('click', () => majNbDes(-1));
$('plus-des').addEventListener('click', () => majNbDes(1));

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

// Animation du dé : il tombe, roule, et affiche le résultat.
function animerDe(e) {
  if (reduireAnimations) return;
  const scene = $('scene-des');
  const valeur = $('de-valeur');
  const maxFaces = Math.max(...e.details.filter((d) => d.type === 'des').map((d) => d.faces * d.nombre));
  scene.className = 'scene-des';
  const de = $('de-anime');
  de.style.animation = 'none'; void de.offsetWidth; de.style.animation = '';
  $('de-legende').textContent = e.raison || e.expression;
  let tours = 0;
  clearInterval(animerDe.intervalle); clearTimeout(animerDe.fin);
  animerDe.intervalle = setInterval(() => {
    valeur.textContent = String(Math.floor(Math.random() * maxFaces) + 1);
    if (++tours > 12) {
      clearInterval(animerDe.intervalle);
      valeur.textContent = String(e.total);
      $('de-legende').textContent = `${e.raison || e.expression} : ${e.total}${e.special === 'critique' ? ' — CRITIQUE !' : e.special === 'echec' ? ' — Échec critique…' : ''}`;
      if (e.special) scene.classList.add(e.special);
      if (e.special === 'critique') etincelles();
    }
  }, 60);
  animerDe.fin = setTimeout(() => {
    scene.classList.add('sortie');
    setTimeout(() => scene.classList.add('cache'), 350);
  }, e.special ? 2200 : 1600);
}

function etincelles() {
  const couleurs = ['#ffd98a', '#46c37b', '#ff6a3d', '#9b7bff', '#ffffff'];
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * Math.PI * 2; const d = 150 + Math.random() * 250;
    const p = el('span', { class: 'etincelle', style: {
      left: '50%', top: '45%', background: couleurs[i % couleurs.length],
      '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, '--r': `${Math.random() * 720}deg`
    } });
    document.body.append(p);
    setTimeout(() => p.remove(), 1300);
  }
}

// =========================================================
// Chat : petite fenêtre en bas à gauche (commande /r pour lancer des dés)
// =========================================================
const CLE_CHAT = 'jdr-crazy-bastars-chat-replie';
let nonLus = 0;

function ajouterAuChat(e, auteur, estMoi) {
  const liste = $('chat-messages');
  const li = el('li', { class: `e-message${estMoi ? ' moi' : ''}${e.role === 'mj' ? ' mj' : ''}`, style: { '--c': couleur(auteur) } },
    el('div', { class: 'bulle' },
      el('span', { class: 'qui' }, `${icone(auteur)} ${e.auteur}`, el('span', { class: 'heure' }, heure(e.date))),
      e.texte));
  const enBas = liste.scrollHeight - liste.scrollTop - liste.clientHeight < 60;
  liste.append(li);
  if (enBas || estMoi) liste.scrollTop = liste.scrollHeight;
  if (!chargement && !estMoi && $('chat').classList.contains('replie')) {
    nonLus++;
    $('chat-non-lus').textContent = nonLus > 9 ? '9+' : String(nonLus);
    $('chat-non-lus').classList.remove('cache');
  }
}

function replierChat(replie) {
  $('chat').classList.toggle('replie', replie);
  document.body.classList.toggle('chat-replie', replie);
  $('chat-entete').setAttribute('aria-expanded', String(!replie));
  ecrire(CLE_CHAT, replie);
  if (!replie) {
    nonLus = 0;
    $('chat-non-lus').classList.add('cache');
    $('chat-messages').scrollTop = $('chat-messages').scrollHeight;
  }
}
$('chat-entete').addEventListener('click', () => replierChat(!$('chat').classList.contains('replie')));
// Sur téléphone, la fenêtre démarre repliée pour ne pas cacher le jeu.
replierChat(lire(CLE_CHAT) ?? matchMedia('(max-width: 760px)').matches);

$('form-message').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const texte = $('champ-message').value.trim();
  if (!texte) return;
  const commande = texte.match(/^\/r(?:oll)?\s+(\S+)(?:\s+(.*))?$/i);
  if (commande) lancerDes(commande[1], commande[2] || '');
  else socket.emit('message', { texte });
  $('champ-message').value = '';
});

// =========================================================
// Navigation mobile
// =========================================================
function allerA(onglet, silencieux) {
  document.querySelectorAll('.panneau').forEach((p) => p.classList.toggle('visible', p.dataset.onglet === onglet));
  document.querySelectorAll('.nav-mobile button').forEach((b) => b.classList.toggle('actif', b.dataset.aller === onglet));
  if (!silencieux) scrollTo({ top: 0 });
}
document.querySelectorAll('.nav-mobile button').forEach((b) => b.addEventListener('click', () => allerA(b.dataset.aller)));

// =========================================================
// Événements à embranchements (choix des joueurs + jets) et fins
// =========================================================
function afficherEvenements() {
  const estMj = moi.role === 'mj';
  const ch = CAMPAGNE.chapitres[etat.chapitre];

  // Événement en cours : tout le monde le voit, un joueur choisit une action.
  const boite = $('evenement-actif');
  const ev = etat.evenementActif;
  boite.classList.toggle('cache', !ev);
  if (ev) {
    const maClasse = etat.joueurs.find((j) => j.id === moi.joueurId)?.classe;
    boite.replaceChildren(
      el('p', { class: 'narration-titre' }, '⚡ Événement'),
      el('h3', { class: 'evenement-titre' }, ev.titre),
      el('p', { class: 'narration-texte' }, ev.texte),
      el('p', { class: 'aide' }, estMj ? 'Les joueurs choisissent. Celui qui clique agit et lance le dé.' : 'Que faites-vous ? Celui qui clique agit (et lance le dé si besoin).'),
      el('div', { class: 'choix' }, ...ev.choix.map((c) => {
        // Action de classe : seul le joueur de cette classe peut cliquer.
        const cl = c.classe && CLASSES[c.classe];
        const bloque = estMj || (cl && maClasse !== c.classe);
        return el('button', {
          type: 'button', class: cl ? 'choix-classe' : '', disabled: bloque, style: cl ? { '--c': COULEURS[c.classe] } : null,
          title: cl ? `Action réservée au ${cl.nom}` : '',
          onclick: () => socket.emit('choisir', { choix: c.id }, (rep) => { if (!rep.ok) toast(rep.erreur, '⚠️'); })
        }, cl ? el('strong', {}, `${cl.icone} ${cl.nom} : `) : '', c.texte,
        c.test ? el('small', {}, ` · jet de ${c.test.stat}, difficulté ${c.test.dd}`) : '');
      })),
      ...(estMj ? [el('button', { type: 'button', class: 'bouton-secondaire bouton-mini', onclick: () => socket.emit('annulerEvenement') }, 'Mettre de côté')] : [])
    );
  }

  // Fin révélée
  const finBoite = $('fin-revelee');
  const fin = etat.fin && CAMPAGNE.fins.find((f) => f.id === etat.fin);
  finBoite.classList.toggle('cache', !fin);
  if (fin) finBoite.replaceChildren(el('p', { class: 'narration-titre' }, '🏁 Fin de la campagne'), el('h3', { class: 'evenement-titre' }, fin.titre),
    el('p', { class: 'narration-texte' }, fin.texte),
    ...(etat.epilogues.length ? [el('p', { class: 'narration-titre' }, 'Ce qu\'ils sont devenus'), el('ul', {}, ...etat.epilogues.map((t) => el('li', {}, t)))] : []));

  if (!estMj) return;
  const dispo = new Set(etat.evenementsDisponibles);
  const items = (ch.evenements || []).map((e) => {
    const resolu = etat.evenementsResolus.includes(`${etat.chapitre}:${e.id}`);
    const bloque = !dispo.has(e.id);
    return el('li', { class: resolu ? 'resolu' : '' },
      el('span', {}, resolu ? '✔ ' : '⚡ ', e.titre, bloque ? el('small', {}, ' (conditions non remplies)') : ''),
      el('button', {
        type: 'button', class: 'bouton-mini', disabled: bloque || !!etat.evenementActif,
        onclick: () => socket.emit('declencherEvenement', { id: e.id })
      }, resolu ? 'Rejouer' : 'Déclencher'));
  });
  $('liste-evenements').replaceChildren(...(items.length ? items : [el('li', {}, 'Aucun événement pour ce chapitre.')]));

  const suggeree = CAMPAGNE.fins.find((f) => f.id === etat.finSuggeree);
  $('fin-suggeree').textContent = suggeree ? `Si l'histoire s'arrêtait maintenant, d'après les choix des joueurs : « ${suggeree.titre} ».` : '';
  $('liste-fins').replaceChildren(...CAMPAGNE.fins.map((f) => el('li', { class: f.id === etat.finSuggeree ? 'suggeree' : '' },
    el('span', {}, f.id === etat.finSuggeree ? `⭐ ${f.titre}` : f.titre),
    el('button', { type: 'button', class: 'bouton-mini', onclick: () => { if (confirm(`Révéler la fin « ${f.titre} » à toute la table ?`)) socket.emit('reveler-fin', { id: f.id }); } }, 'Révéler'))));

  const drapeaux = Object.entries(etat.drapeaux);
  $('liste-drapeaux').replaceChildren(...(drapeaux.length
    ? drapeaux.map(([k, v]) => el('li', {}, `${k} : ${v}`))
    : [el('li', {}, 'Rien encore.')]));
}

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
