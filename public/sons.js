// Moteur sonore de la table : bruitages et ambiances générés avec la Web Audio API.
// Aucun fichier audio n'est nécessaire (donc aucun problème de droits). Si un fichier est listé
// dans sons/sons.json, il remplace le son généré (voir sons/LISEZMOI.md).
const Sons = (() => {
  const CLE = 'jdr-crazy-bastars-son';
  let reglages = { effets: 0.7, ambiance: 0.5, muet: false };
  try { Object.assign(reglages, JSON.parse(localStorage.getItem(CLE)) || {}); } catch { /* stockage indisponible */ }

  let ctx = null, sortie, busEffets, busAmbiance, attenuation, bruit, echo;
  let destAmb = null; // couche de l'ambiance en cours (pour les fondus)
  let fichiers = { effets: {}, ambiances: {} };
  const tampons = {};
  let ambianceActuelle = null, ambianceDemandee = null, arretAmbiance = null;

  // ---------- Initialisation (le navigateur exige un clic avant de jouer du son) ----------
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    // Compresseur final : évite la saturation quand plusieurs sons se superposent.
    const compresseur = ctx.createDynamicsCompressor();
    compresseur.threshold.value = -16; compresseur.knee.value = 12;
    compresseur.ratio.value = 4; compresseur.attack.value = 0.005; compresseur.release.value = 0.25;
    compresseur.connect(ctx.destination);
    sortie = ctx.createGain();
    sortie.connect(compresseur);
    busEffets = ctx.createGain();
    busAmbiance = ctx.createGain();
    attenuation = ctx.createGain(); // baisse l'ambiance pendant les bruitages
    busEffets.connect(sortie);
    busAmbiance.connect(attenuation);
    attenuation.connect(sortie);
    destAmb = busAmbiance;
    // Bruit blanc réutilisable
    bruit = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Écho simple pour les lieux vastes (grotte, cathédrale)
    echo = ctx.createDelay(1);
    echo.delayTime.value = 0.32;
    const retour = ctx.createGain();
    retour.gain.value = 0.38;
    const filtreEcho = ctx.createBiquadFilter();
    filtreEcho.type = 'lowpass'; filtreEcho.frequency.value = 2500;
    echo.connect(filtreEcho); filtreEcho.connect(retour); retour.connect(echo);
    filtreEcho.connect(busAmbiance);
    appliquerReglages();
    fetch('sons/sons.json').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) fichiers = { effets: j.effets || {}, ambiances: j.ambiances || {} }; }).catch(() => {});
  }

  function deverrouiller() {
    init();
    if (!ctx) return;
    const suite = () => { if (ambianceDemandee !== ambianceActuelle) ambiance(ambianceDemandee); };
    if (ctx.state === 'suspended') ctx.resume().then(suite); else suite();
  }
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, deverrouiller, { passive: true }));

  function appliquerReglages() {
    if (!ctx) return;
    const t = ctx.currentTime;
    sortie.gain.setTargetAtTime(reglages.muet ? 0 : 1, t, 0.05);
    busEffets.gain.setTargetAtTime(reglages.effets, t, 0.05);
    busAmbiance.gain.setTargetAtTime(reglages.ambiance, t, 0.2);
  }

  function regler(nouveau) {
    Object.assign(reglages, nouveau);
    try { localStorage.setItem(CLE, JSON.stringify(reglages)); } catch { /* ignore */ }
    appliquerReglages();
  }

  // ---------- Briques de base ----------
  const al = (a, b) => a + Math.random() * (b - a);

  function enveloppe(g, t, pic, attaque, duree) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(pic, t + attaque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  }

  // Oscillateur avec glissement de fréquence et enveloppe.
  function ton({ type = 'sine', f, fFin, t = 0, duree = 0.3, pic = 0.3, attaque = 0.005, dest = busEffets, filtre }) {
    const t0 = ctx.currentTime + t;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (fFin) o.frequency.exponentialRampToValueAtTime(fFin, t0 + duree);
    enveloppe(g, t0, pic, attaque, duree);
    let n = o;
    if (filtre) { const fl = ctx.createBiquadFilter(); Object.assign(fl, { type: filtre.type }); fl.frequency.value = filtre.f; fl.Q.value = filtre.q || 1; o.connect(fl); n = fl; }
    n.connect(g); g.connect(dest);
    o.start(t0); o.stop(t0 + duree + 0.05);
    return o;
  }

  // Bruit filtré (souffle, impact, pluie…).
  function souffle({ t = 0, duree = 0.2, pic = 0.3, attaque = 0.005, type = 'bandpass', f = 1000, fFin, q = 1, dest = busEffets }) {
    const t0 = ctx.currentTime + t;
    const s = ctx.createBufferSource();
    s.buffer = bruit;
    s.loop = true;
    s.playbackRate.value = al(0.9, 1.1);
    const fl = ctx.createBiquadFilter();
    fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t0);
    if (fFin) fl.frequency.exponentialRampToValueAtTime(fFin, t0 + duree);
    const g = ctx.createGain();
    enveloppe(g, t0, pic, attaque, duree);
    s.connect(fl); fl.connect(g); g.connect(dest);
    s.start(t0, Math.random()); s.stop(t0 + duree + 0.05);
  }

  // Grondement (créatures) : dents de scie modulées en amplitude.
  function grondement({ t = 0, f = 70, fFin = 55, duree = 1.2, pic = 0.35, vitesse = 13, coupure = 500 }) {
    const t0 = ctx.currentTime + t;
    const g = ctx.createGain();
    enveloppe(g, t0, pic, 0.15, duree);
    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.value = coupure;
    const trem = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = vitesse; lfoG.gain.value = 0.5; trem.gain.value = 0.6;
    lfo.connect(lfoG); lfoG.connect(trem.gain);
    [1, 1.04, 0.5].forEach((m) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * m, t0);
      o.frequency.exponentialRampToValueAtTime(fFin * m, t0 + duree);
      o.connect(fl); o.start(t0); o.stop(t0 + duree + 0.05);
    });
    fl.connect(trem); trem.connect(g); g.connect(busEffets);
    lfo.start(t0); lfo.stop(t0 + duree + 0.05);
  }

  // ---------- Bruitages ----------
  const EFFETS = {
    de() {
      let t = 0;
      const n = 6 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        t += 0.035 + i * 0.018 + Math.random() * 0.03;
        souffle({ t, duree: 0.03, pic: 0.5 - i * 0.03, f: al(2500, 4500), q: 3 });
        ton({ type: 'triangle', f: al(900, 1600), t, duree: 0.04, pic: 0.12 });
      }
      souffle({ t: t + 0.05, duree: 0.08, pic: 0.25, type: 'lowpass', f: 600 });
    },
    critique() {
      [523, 659, 784, 1047].forEach((f, i) => ton({ type: 'triangle', f, t: i * 0.1, duree: 0.6 - i * 0.05, pic: 0.25 }));
      for (let i = 0; i < 8; i++) ton({ f: al(2000, 4000), t: 0.35 + i * 0.05, duree: 0.15, pic: 0.06 });
    },
    echec() {
      ton({ type: 'sawtooth', f: 311, fFin: 277, duree: 0.45, pic: 0.18, filtre: { type: 'lowpass', f: 900 } });
      ton({ type: 'sawtooth', f: 262, fFin: 165, t: 0.45, duree: 0.9, pic: 0.18, filtre: { type: 'lowpass', f: 800 } });
    },
    epee() {
      souffle({ duree: 0.15, pic: 0.35, type: 'highpass', f: 3000 });
      [1210, 1870, 2650, 3420, 4980].forEach((f) => ton({ f: f * al(0.97, 1.03), duree: al(0.4, 0.8), pic: 0.07 }));
    },
    arc() {
      ton({ type: 'triangle', f: 190, fFin: 110, duree: 0.25, pic: 0.25 });
      souffle({ t: 0.05, duree: 0.35, pic: 0.25, f: 1500, fFin: 400, q: 2 });
      souffle({ t: 0.4, duree: 0.06, pic: 0.3, type: 'lowpass', f: 900 });
    },
    magie() {
      for (let i = 0; i < 5; i++) ton({ f: al(300, 500), fFin: al(1400, 2200), t: i * 0.06, duree: 0.7, pic: 0.08, attaque: 0.1 });
      for (let i = 0; i < 10; i++) ton({ f: al(2500, 5000), t: 0.3 + Math.random() * 0.6, duree: 0.12, pic: 0.05 });
      souffle({ duree: 0.9, pic: 0.08, attaque: 0.3, f: 3000, q: 4 });
    },
    soin() {
      [523, 659, 784, 1047].forEach((f, i) => ton({ f, t: i * 0.08, duree: 1.6, pic: 0.1, attaque: 0.02 }));
      for (let i = 0; i < 6; i++) ton({ f: al(1800, 3200), t: 0.2 + i * 0.12, duree: 0.25, pic: 0.04 });
    },
    furtif() {
      souffle({ duree: 0.35, pic: 0.18, attaque: 0.15, f: 600, fFin: 2500, q: 1.5 });
      ton({ type: 'triangle', f: 1400, t: 0.35, duree: 0.08, pic: 0.08 });
    },
    luth() {
      const gamme = [294, 330, 392, 440, 494, 587, 659];
      for (let i = 0; i < 5; i++) {
        const f = gamme[Math.floor(Math.random() * gamme.length)];
        ton({ type: 'triangle', f, t: i * 0.14, duree: 0.7, pic: 0.15, filtre: { type: 'lowpass', f: 2200 } });
        ton({ f: f * 2, t: i * 0.14, duree: 0.3, pic: 0.04 });
      }
    },
    degats() {
      ton({ f: 140, fFin: 45, duree: 0.3, pic: 0.45 });
      souffle({ duree: 0.18, pic: 0.35, type: 'lowpass', f: 700 });
    },
    creature() {
      grondement({ f: 180, fFin: 140, duree: 0.5, pic: 0.2, vitesse: 22, coupure: 1500 });
      ton({ type: 'square', f: 1400, fFin: 1900, t: 0.5, duree: 0.2, pic: 0.05, filtre: { type: 'bandpass', f: 1600, q: 4 } });
      ton({ type: 'square', f: 1600, fFin: 2100, t: 0.75, duree: 0.15, pic: 0.04, filtre: { type: 'bandpass', f: 1800, q: 4 } });
    },
    loup() {
      const t0 = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(380, t0);
      o.frequency.linearRampToValueAtTime(720, t0 + 0.7);
      o.frequency.linearRampToValueAtTime(660, t0 + 2);
      o.frequency.linearRampToValueAtTime(480, t0 + 2.8);
      vib.frequency.value = 5; vibG.gain.value = 9;
      vib.connect(vibG); vibG.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.4);
      g.gain.setValueAtTime(0.18, t0 + 2.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.9);
      o.connect(g); g.connect(busEffets); g.connect(echo);
      o.start(t0); vib.start(t0); o.stop(t0 + 3); vib.stop(t0 + 3);
    },
    spectre() {
      [220, 223, 330, 333].forEach((f, i) => ton({ f, fFin: f * 0.8, t: i * 0.1, duree: 2.2, pic: 0.06, attaque: 0.6 }));
      souffle({ duree: 2.2, pic: 0.1, attaque: 0.8, f: 900, fFin: 300, q: 6 });
    },
    rugissement() {
      grondement({ f: 65, fFin: 38, duree: 2, pic: 0.45, vitesse: 9, coupure: 380 });
      souffle({ duree: 1.6, pic: 0.25, attaque: 0.2, type: 'lowpass', f: 900, fFin: 200 });
    },
    porte() {
      for (let i = 0; i < 7; i++) ton({ type: 'sawtooth', f: al(80, 160), t: i * 0.11, duree: 0.12, pic: 0.07, filtre: { type: 'bandpass', f: 900, q: 6 } });
      ton({ f: 90, fFin: 40, t: 0.9, duree: 0.35, pic: 0.4 });
      souffle({ t: 0.9, duree: 0.2, pic: 0.3, type: 'lowpass', f: 500 });
    },
    foule() {
      for (let i = 0; i < 4; i++) souffle({ t: i * 0.3, duree: 1.2, pic: 0.12, attaque: 0.3, f: al(400, 900), q: 2 });
    },
    tonnerre() {
      souffle({ duree: 0.12, pic: 0.5, type: 'highpass', f: 2000 });
      souffle({ t: 0.08, duree: 2.5, pic: 0.5, attaque: 0.05, type: 'lowpass', f: 400, fFin: 80 });
      ton({ f: 55, fFin: 30, t: 0.1, duree: 2, pic: 0.3 });
    },
    evenement() {
      ton({ f: 110, fFin: 55, duree: 0.6, pic: 0.5 });
      souffle({ duree: 0.12, pic: 0.25, type: 'lowpass', f: 1200 });
      [190, 310, 440].forEach((f) => ton({ f, duree: 1.8, pic: 0.04, attaque: 0.01 }));
    },
    fin() {
      [[262, 330, 392], [349, 440, 523], [392, 494, 587], [523, 659, 784]].forEach((acc, i) =>
        acc.forEach((f) => ton({ type: 'triangle', f, t: i * 0.45, duree: i === 3 ? 2.5 : 0.5, pic: 0.1, filtre: { type: 'lowpass', f: 3000 } })));
    },
    chapitre() {
      ton({ type: 'sawtooth', f: 196, duree: 0.5, pic: 0.12, attaque: 0.08, filtre: { type: 'lowpass', f: 1200 } });
      ton({ type: 'sawtooth', f: 294, t: 0.45, duree: 1.2, pic: 0.12, attaque: 0.08, filtre: { type: 'lowpass', f: 1200 } });
    },
    rejoindre() {
      ton({ type: 'triangle', f: 392, duree: 0.15, pic: 0.1 });
      ton({ type: 'triangle', f: 587, t: 0.12, duree: 0.3, pic: 0.1 });
    },
    message() {
      ton({ f: 700, fFin: 950, duree: 0.08, pic: 0.06 });
    }
  };

  // ---------- Fichiers (optionnels) ----------
  async function tampon(nom) {
    if (!tampons[nom]) {
      tampons[nom] = fetch(`sons/${nom}`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b));
    }
    return tampons[nom];
  }

  async function jouerFichier(nom, dest, boucle) {
    const buf = await tampon(nom);
    const s = ctx.createBufferSource();
    s.buffer = buf; s.loop = !!boucle;
    s.connect(dest); s.start();
    return s;
  }

  // L'ambiance s'efface un peu le temps d'un bruitage, puis revient doucement.
  function baisserAmbiance() {
    const t = ctx.currentTime;
    attenuation.gain.cancelScheduledValues(t);
    attenuation.gain.setTargetAtTime(0.55, t, 0.04);
    attenuation.gain.setTargetAtTime(1, t + 0.6, 0.6);
  }

  function jouer(nom, delai = 0) {
    if (!ctx || ctx.state !== 'running' || reglages.muet) return;
    const go = () => {
      baisserAmbiance();
      if (fichiers.effets[nom]) return jouerFichier(fichiers.effets[nom], busEffets).catch(() => EFFETS[nom]?.());
      EFFETS[nom]?.();
    };
    delai ? setTimeout(go, delai) : go();
  }

  // ---------- Ambiances en boucle ----------
  function boucle(fn, min, max) {
    let actif = true, minuteur;
    const dest = destAmb; // la boucle reste dans la couche de son ambiance
    const tick = () => {
      if (!actif) return;
      const avant = destAmb; destAmb = dest;
      try { fn(); } finally { destAmb = avant; }
      minuteur = setTimeout(tick, al(min, max));
    };
    minuteur = setTimeout(tick, al(0, min));
    return () => { actif = false; clearTimeout(minuteur); };
  }

  // Bruit continu filtré, avec ondulation lente du volume.
  function nappe({ type = 'lowpass', f = 800, q = 1, volume = 0.2, ondulation = 0, vitesse = 0.1, dest = destAmb }) {
    const s = ctx.createBufferSource();
    s.buffer = bruit; s.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); g.gain.value = volume;
    s.connect(fl); fl.connect(g); g.connect(dest);
    let lfo;
    if (ondulation) {
      lfo = ctx.createOscillator(); const lg = ctx.createGain();
      lfo.frequency.value = vitesse; lg.gain.value = ondulation;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
    }
    s.start();
    return () => { s.stop(); lfo?.stop(); };
  }

  function bourdon(freqs, volume, dest = destAmb) {
    const g = ctx.createGain(); g.gain.value = volume;
    g.connect(dest);
    const os = freqs.map((f) => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(g); o.start(); return o; });
    return () => os.forEach((o) => o.stop());
  }

  const amb = (opts) => ({ ...opts, dest: destAmb });
  const goutte = (vol = 0.15) => {
    const f = al(900, 1600);
    ton(amb({ f, fFin: f * 0.55, duree: 0.12, pic: vol }));
    ton({ f, fFin: f * 0.55, duree: 0.12, pic: vol * 0.7, dest: echo });
  };

  // Petits événements ajoutés par-dessus une ambiance, même quand elle vient d'un fichier.
  const EXTRAS = {
    pluie: () => [
      // Tonnerre lointain de temps en temps
      boucle(() => {
        if (Math.random() < 0.4) {
          souffle(amb({ duree: 4, pic: 0.35, attaque: 0.6, type: 'lowpass', f: 220, fFin: 70 }));
          ton(amb({ f: 48, fFin: 32, duree: 3.5, pic: 0.12, attaque: 0.5 }));
        }
      }, 15000, 35000)
    ],
    taverne: () => []
  };

  // Niveau de chaque ambiance, pour qu'elles sonnent toutes à peu près aussi fort.
  const NIVEAUX = { pluie: 0.9, taverne: 1.3, egouts: 1.2, bal: 1.3, foret: 1.3, grotte: 1.4, cathedrale: 1.3, bataille: 0.9 };
  const NIVEAU_FICHIER = { pluie: 0.8 };
  const FONDU = 2.5; // secondes de fondu enchaîné entre deux ambiances

  const AMBIANCES = {
    // Pluie générée (utilisée seulement si le fichier sons/pluie.ogg est absent).
    pluie: () => [
      nappe({ type: 'bandpass', f: 2500, q: 0.5, volume: 0.5, ondulation: 0.08, vitesse: 0.07 }),
      nappe({ type: 'lowpass', f: 500, volume: 0.35, ondulation: 0.05, vitesse: 0.04 }),
      boucle(() => souffle(amb({ duree: 0.015, pic: al(0.05, 0.15), f: al(3000, 7000), q: 2 })), 15, 60),
      ...EXTRAS.pluie()
    ],
    taverne: () => [
      nappe({ type: 'bandpass', f: 450, q: 0.8, volume: 0.16, ondulation: 0.07, vitesse: 0.3 }),
      nappe({ type: 'bandpass', f: 900, q: 1.2, volume: 0.06, ondulation: 0.04, vitesse: 0.53 }),
      boucle(() => { const f = al(2400, 3600); ton(amb({ f, duree: 0.25, pic: 0.05 })); ton(amb({ f: f * 1.5, t: 0.02, duree: 0.2, pic: 0.03 })); }, 1500, 5000),
      boucle(() => ton(amb({ f: al(80, 110), fFin: 50, duree: 0.2, pic: 0.15 })), 3000, 9000)
    ],
    egouts: () => [
      nappe({ type: 'lowpass', f: 450, volume: 0.18, ondulation: 0.05, vitesse: 0.2 }),
      bourdon([55, 82.5], 0.03),
      boucle(() => goutte(0.12), 500, 2200)
    ],
    bal: () => {
      const gamme = [294, 330, 349, 392, 440, 494, 523, 587];
      let i = 0;
      return [
        bourdon([147, 220], 0.025),
        boucle(() => {
          const f = gamme[(i += Math.random() < 0.5 ? 1 : 2) % gamme.length];
          ton(amb({ type: 'triangle', f, duree: 0.9, pic: 0.06, filtre: { type: 'lowpass', f: 2000 } }));
          if (i % 4 === 0) ton(amb({ type: 'triangle', f: f / 2, duree: 1.4, pic: 0.05 }));
        }, 320, 380),
        nappe({ type: 'bandpass', f: 600, q: 0.8, volume: 0.05, ondulation: 0.03, vitesse: 0.2 })
      ];
    },
    foret: () => [
      nappe({ type: 'lowpass', f: 700, volume: 0.15, ondulation: 0.1, vitesse: 0.08 }),
      boucle(() => {
        const n = 2 + Math.floor(Math.random() * 3); const base = al(2200, 3800);
        for (let k = 0; k < n; k++) ton(amb({ f: base, fFin: base * al(1.2, 1.6), t: k * 0.12, duree: 0.08, pic: 0.05 }));
      }, 1800, 6000),
      boucle(() => { if (Math.random() < 0.25) souffle(amb({ duree: 0.3, pic: 0.08, type: 'highpass', f: 1800 })); }, 4000, 9000)
    ],
    grotte: () => [
      bourdon([48, 72, 96.5], 0.035),
      nappe({ type: 'lowpass', f: 200, volume: 0.1, ondulation: 0.05, vitesse: 0.05 }),
      boucle(() => goutte(0.14), 900, 3500)
    ],
    cathedrale: () => {
      const accords = [[73.4, 110, 146.8, 174.6], [65.4, 98, 130.8, 164.8], [58.3, 87.3, 116.5, 146.8], [69.3, 110, 138.6, 164.8]];
      let i = 0;
      const jouerAccord = () => accords[i++ % accords.length].forEach((f) => {
        ton(amb({ type: 'triangle', f, duree: 9, pic: 0.05, attaque: 2.5 }));
        ton({ type: 'triangle', f: f * 2, duree: 9, pic: 0.015, attaque: 2.5, dest: echo });
      });
      jouerAccord();
      return [boucle(jouerAccord, 8000, 8000), nappe({ type: 'bandpass', f: 300, q: 0.7, volume: 0.03 })];
    },
    bataille: () => {
      let pas = 0;
      return [
        boucle(() => {
          const fort = pas++ % 4 === 0;
          ton(amb({ f: fort ? 90 : 120, fFin: 45, duree: 0.35, pic: fort ? 0.35 : 0.18 }));
          souffle(amb({ duree: 0.08, pic: 0.08, type: 'lowpass', f: 900 }));
        }, 470, 470),
        boucle(() => { if (Math.random() < 0.5) [1210, 2650, 3420].forEach((f) => ton(amb({ f: f * al(0.95, 1.05), duree: 0.5, pic: 0.02 }))); }, 700, 2500),
        nappe({ type: 'bandpass', f: 500, q: 0.8, volume: 0.06, ondulation: 0.04, vitesse: 0.4 })
      ];
    }
  };

  function ambiance(nom) {
    ambianceDemandee = nom || null;
    if (!ctx || ctx.state !== 'running') return; // démarrera au premier clic
    if (nom === ambianceActuelle) return;
    if (arretAmbiance) { arretAmbiance(); arretAmbiance = null; }
    ambianceActuelle = nom || null;
    if (!nom) return;

    // Chaque ambiance a sa propre couche, qui monte et descend en fondu.
    const t = ctx.currentTime;
    const couche = ctx.createGain();
    couche.gain.setValueAtTime(0.0001, t);
    couche.connect(busAmbiance);
    const fichier = fichiers.ambiances[nom];
    const niveau = fichier ? (NIVEAU_FICHIER[nom] ?? 1) : (NIVEAUX[nom] ?? 1);
    couche.gain.exponentialRampToValueAtTime(niveau, t + FONDU);
    destAmb = couche;

    let arrets = [];
    if (fichier) {
      let source = null, annule = false;
      jouerFichier(fichier, couche, true).then((s) => { if (annule) s.stop(); else source = s; })
        .catch(() => { if (!annule && destAmb === couche) arrets.push(...(AMBIANCES[nom]?.() || [])); });
      arrets.push(() => { annule = true; source?.stop(); });
      arrets.push(...(EXTRAS[nom]?.() || []));
    } else {
      arrets = AMBIANCES[nom]?.() || [];
    }
    destAmb = busAmbiance;

    arretAmbiance = () => {
      const t1 = ctx.currentTime;
      couche.gain.cancelScheduledValues(t1);
      couche.gain.setValueAtTime(Math.max(couche.gain.value, 0.0001), t1);
      couche.gain.exponentialRampToValueAtTime(0.0001, t1 + FONDU);
      setTimeout(() => { arrets.forEach((a) => { try { a(); } catch { /* déjà arrêté */ } }); couche.disconnect(); }, FONDU * 1000 + 100);
    };
  }

  return { jouer, ambiance, regler, reglages: () => ({ ...reglages }), noms: Object.keys(EFFETS), ambiances: Object.keys(AMBIANCES) };
})();
