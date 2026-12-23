// Serveur de la table de JDR « Crazy Bastards ».
// Express sert le site, Socket.IO synchronise la partie entre les joueurs en temps réel.
const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');
const { CLASSES, CAMPAGNE } = require('./data/campaign');
const { lancer } = require('./dice');

const PORT = process.env.PORT || 3000;
const FICHIER_SAUVEGARDE = process.env.JDR_SAUVEGARDE || path.join(__dirname, 'data', 'rooms.json');
const MAX_JOUEURS = 6;
const MAX_LOG = 200;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/campagne', (_req, res) => res.json({ campagne: CAMPAGNE, classes: CLASSES }));

// ---------- État des parties (sauvegardé dans data/rooms.json) ----------
let parties = {};
try {
  if (fs.existsSync(FICHIER_SAUVEGARDE)) parties = JSON.parse(fs.readFileSync(FICHIER_SAUVEGARDE, 'utf8'));
} catch (e) {
  console.error('Sauvegarde illisible, on repart de zéro :', e.message);
}
// Au redémarrage, personne n'est encore connecté.
for (const p of Object.values(parties)) {
  for (const j of Object.values(p.joueurs)) { j.connecte = false; delete j.socketId; }
  completerPartie(p);
}

let minuteurSauvegarde = null;
function sauvegarder() {
  clearTimeout(minuteurSauvegarde);
  minuteurSauvegarde = setTimeout(() => {
    fs.writeFile(FICHIER_SAUVEGARDE, JSON.stringify(parties, (k, v) => (k === 'socketId' ? undefined : v), 2), (err) => {
      if (err) console.error('Erreur de sauvegarde :', err.message);
    });
  }, 500);
}

function nettoyer(texte, max = 300) {
  return String(texte ?? '').trim().slice(0, max);
}

// Ajoute les champs récents aux parties sauvegardées avec une ancienne version.
function completerPartie(partie) {
  partie.acte ??= 0;
  partie.chronique ??= []; // ce qui s'est passé à la fin de chaque acte (visible MJ)
  return partie;
}

function obtenirPartie(code) {
  if (!parties[code]) {
    parties[code] = { code, creeLe: Date.now(), chapitre: 0, acte: 0, joueurs: {}, journal: [], chronique: [] };
  }
  return completerPartie(parties[code]);
}

// Les drapeaux (choix des actes passés) sont recalculés depuis la chronique.
function drapeaux(partie) {
  return [...new Set(partie.chronique.flatMap((c) => c.issues))];
}

// Mémoire de campagne : réservée au MJ (ses notes peuvent contenir des secrets).
function memoire(partie) {
  return { drapeaux: drapeaux(partie), chronique: partie.chronique };
}
function envoyerMemoire(partie) {
  const mj = Object.values(partie.joueurs).find((j) => j.role === 'mj');
  if (mj?.socketId) io.to(mj.socketId).emit('memoire', memoire(partie));
}

// Ce que les clients voient (on ne montre pas les jets secrets du MJ).
function etatPublic(partie) {
  return {
    code: partie.code,
    chapitre: partie.chapitre,
    acte: partie.acte,
    joueurs: Object.values(partie.joueurs).map((j) => ({
      id: j.id, nom: j.nom, role: j.role, classe: j.classe,
      pv: j.pv, pvMax: j.pvMax, connecte: j.connecte
    })),
    journal: partie.journal.filter((e) => !e.secret)
  };
}

function diffuserEtat(partie) {
  io.to(partie.code).emit('etat', etatPublic(partie));
  sauvegarder();
}

function ajouterJournal(partie, entree) {
  const e = { id: crypto.randomUUID(), date: Date.now(), ...entree };
  partie.journal.push(e);
  if (partie.journal.length > MAX_LOG) partie.journal.splice(0, partie.journal.length - MAX_LOG);
  if (e.secret) {
    const mj = Object.values(partie.joueurs).find((j) => j.role === 'mj');
    if (mj?.socketId) io.to(mj.socketId).emit('journal', e);
  } else {
    io.to(partie.code).emit('journal', e);
  }
  sauvegarder();
  return e;
}

// Infos pour l'écran de connexion : classes déjà prises dans une partie.
app.get('/api/partie/:code', (req, res) => {
  const partie = parties[String(req.params.code).toUpperCase()];
  const joueurs = partie ? Object.values(partie.joueurs) : [];
  res.json({
    existe: !!partie,
    classesPrises: joueurs.filter((j) => j.classe).map((j) => j.classe),
    aUnMj: joueurs.some((j) => j.role === 'mj')
  });
});

// ---------- Temps réel ----------
io.on('connection', (socket) => {
  const contexte = () => {
    const { code, joueurId } = socket.data;
    const partie = code && parties[code];
    const joueur = partie && partie.joueurs[joueurId];
    return { partie, joueur };
  };

  socket.on('rejoindre', (donnees = {}, repondre = () => {}) => {
    const code = nettoyer(donnees.code, 20).toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const nom = nettoyer(donnees.nom, 30);
    if (!code || !nom) return repondre({ ok: false, erreur: 'Nom et code de partie obligatoires.' });

    const partie = obtenirPartie(code);
    let joueur = donnees.joueurId && partie.joueurs[donnees.joueurId];

    if (!joueur) {
      const role = donnees.role === 'mj' ? 'mj' : 'joueur';
      const liste = Object.values(partie.joueurs);
      if (role === 'mj' && liste.some((j) => j.role === 'mj')) {
        return repondre({ ok: false, erreur: 'Cette partie a déjà un Maître du Jeu.' });
      }
      let classe = null;
      if (role === 'joueur') {
        if (liste.filter((j) => j.role === 'joueur').length >= MAX_JOUEURS) {
          return repondre({ ok: false, erreur: `La partie est pleine (${MAX_JOUEURS} joueurs max).` });
        }
        classe = donnees.classe;
        if (!CLASSES[classe]) return repondre({ ok: false, erreur: 'Choisis une classe.' });
        if (liste.some((j) => j.classe === classe)) {
          return repondre({ ok: false, erreur: `La classe ${CLASSES[classe].nom} est déjà prise.` });
        }
      }
      const pvMax = classe ? CLASSES[classe].pv + Math.floor((CLASSES[classe].stats.CON - 10) / 2) : null;
      joueur = {
        id: crypto.randomUUID(), nom, role, classe,
        pv: pvMax, pvMax, notes: '', connecte: true
      };
      partie.joueurs[joueur.id] = joueur;
      ajouterJournal(partie, { type: 'systeme', texte: `${nom} rejoint la partie${classe ? ` en tant que ${CLASSES[classe].nom}` : ' en tant que Maître du Jeu'}.` });
    }

    joueur.nom = nom;
    joueur.connecte = true;
    joueur.socketId = socket.id;
    socket.data = { code, joueurId: joueur.id };
    socket.join(code);

    const etat = etatPublic(partie);
    if (joueur.role === 'mj') etat.journal = partie.journal; // le MJ voit aussi ses jets secrets
    repondre({ ok: true, joueurId: joueur.id, notes: joueur.notes, etat, memoire: joueur.role === 'mj' ? memoire(partie) : null });
    diffuserEtat(partie);
  });

  socket.on('lancer', (donnees = {}, repondre = () => {}) => {
    const { partie, joueur } = contexte();
    if (!joueur) return repondre({ ok: false, erreur: 'Rejoins une partie d\'abord.' });
    try {
      const resultat = lancer(donnees.expression);
      const secret = joueur.role === 'mj' && !!donnees.secret;
      ajouterJournal(partie, {
        type: 'jet', auteur: joueur.nom, auteurId: joueur.id, classe: joueur.classe, role: joueur.role, secret,
        raison: nettoyer(donnees.raison, 60), ...resultat
      });
      repondre({ ok: true });
    } catch (e) {
      repondre({ ok: false, erreur: e.message });
    }
  });

  socket.on('message', (donnees = {}) => {
    const { partie, joueur } = contexte();
    const texte = nettoyer(donnees.texte, 500);
    if (!joueur || !texte) return;
    ajouterJournal(partie, { type: 'message', auteur: joueur.nom, auteurId: joueur.id, classe: joueur.classe, role: joueur.role, texte });
  });

  socket.on('chapitre', (donnees = {}) => {
    const { partie, joueur } = contexte();
    if (!joueur || joueur.role !== 'mj') return;
    const index = Number(donnees.index);
    if (!Number.isInteger(index) || index < 0 || index >= CAMPAGNE.chapitres.length) return;
    partie.chapitre = index;
    partie.acte = 0;
    const ch = CAMPAGNE.chapitres[index];
    ajouterJournal(partie, { type: 'systeme', texte: `📜 Chapitre ${ch.numero} : ${ch.titre}` });
    diffuserEtat(partie);
  });

  // Le MJ se déplace librement entre les actes du chapitre.
  socket.on('acte', (donnees = {}) => {
    const { partie, joueur } = contexte();
    if (!joueur || joueur.role !== 'mj') return;
    const index = Number(donnees.index);
    const actes = CAMPAGNE.chapitres[partie.chapitre].actes;
    if (!Number.isInteger(index) || index < 0 || index >= actes.length || index === partie.acte) return;
    partie.acte = index;
    ajouterJournal(partie, { type: 'systeme', texte: `🎭 Acte ${index + 1}` });
    diffuserEtat(partie);
  });

  // Fin d'un acte : le MJ note ce qui s'est passé, ce qui adapte les actes suivants.
  socket.on('conclure', (donnees = {}, repondre = () => {}) => {
    const { partie, joueur } = contexte();
    if (!joueur || joueur.role !== 'mj') return repondre({ ok: false, erreur: 'Réservé au MJ.' });
    const actes = CAMPAGNE.chapitres[partie.chapitre].actes;
    const acte = actes[partie.acte];
    if (!acte) return repondre({ ok: false, erreur: 'Acte introuvable.' });
    const permises = new Set(acte.issues.map((i) => i.id));
    const issues = [...new Set(Array.isArray(donnees.issues) ? donnees.issues : [])].filter((i) => permises.has(i));
    // Si l'acte a déjà été conclu, on remplace l'ancienne conclusion.
    partie.chronique = partie.chronique.filter((c) => !(c.chapitre === partie.chapitre && c.acte === partie.acte));
    partie.chronique.push({ chapitre: partie.chapitre, acte: partie.acte, titre: acte.titre, issues, note: nettoyer(donnees.note, 2000), date: Date.now() });
    const dernier = partie.acte >= actes.length - 1;
    if (!dernier) {
      partie.acte += 1;
      ajouterJournal(partie, { type: 'systeme', texte: `🎭 Acte ${partie.acte + 1}` });
    }
    repondre({ ok: true, finChapitre: dernier });
    diffuserEtat(partie);
    envoyerMemoire(partie);
  });

  // Annuler une conclusion (erreur du MJ) : les drapeaux sont recalculés.
  socket.on('annuler-conclusion', (donnees = {}) => {
    const { partie, joueur } = contexte();
    if (!joueur || joueur.role !== 'mj') return;
    partie.chronique = partie.chronique.filter((c) => !(c.chapitre === Number(donnees.chapitre) && c.acte === Number(donnees.acte)));
    sauvegarder();
    envoyerMemoire(partie);
  });

  // Le MJ affiche aux joueurs la phrase qu'il vient de dire.
  socket.on('narration', (donnees = {}) => {
    const { partie, joueur } = contexte();
    const texte = nettoyer(donnees.texte, 3000);
    if (!joueur || joueur.role !== 'mj' || !texte) return;
    ajouterJournal(partie, { type: 'narration', auteur: joueur.nom, auteurId: joueur.id, role: 'mj', texte });
  });

  socket.on('pv', (donnees = {}) => {
    const { partie, joueur } = contexte();
    if (!joueur) return;
    const cible = partie.joueurs[donnees.cible];
    // Un joueur ne modifie que ses PV, le MJ peut modifier ceux de tout le monde.
    if (!cible || cible.role !== 'joueur' || (joueur.role !== 'mj' && cible.id !== joueur.id)) return;
    const valeur = Number(donnees.valeur);
    if (!Number.isFinite(valeur)) return;
    cible.pv = Math.max(0, Math.min(cible.pvMax, Math.round(valeur)));
    diffuserEtat(partie);
  });

  socket.on('notes', (donnees = {}) => {
    const { joueur } = contexte();
    if (!joueur) return;
    joueur.notes = nettoyer(donnees.texte, 5000);
    sauvegarder();
  });

  socket.on('disconnect', () => {
    const { partie, joueur } = contexte();
    if (!joueur || joueur.socketId !== socket.id) return;
    joueur.connecte = false;
    diffuserEtat(partie);
  });
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`⚔️  Table JDR prête sur http://localhost:${PORT}`));
}

module.exports = { app, server, io, parties };
