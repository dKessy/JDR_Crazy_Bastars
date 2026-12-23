# ⚔️ Crazy Bastards – Table de JDR en ligne

Site pour jouer une campagne de jeu de rôle **médiéval fantastique** (style D&D) entre potes :
**1 Maître du Jeu + 4 à 6 joueurs**, chacun avec une **classe différente**.

## Fonctionnalités (fondations)
- 🏰 **Parties par code** : tout le monde entre le même code (ex. `BASTARDS`) pour être à la même table.
- 🧙 **6 classes uniques** : Guerrier, Mage, Voleur, Clerc, Rôdeur, Barde (une classe ne peut être prise qu'une fois).
- 📜 **Campagne en 6 chapitres** : *Les Cendres de la Couronne* (niveau 1 → 6, pour 4 à 6 joueurs). Le MJ fait avancer les chapitres ; les joueurs voient l'intro et les objectifs, le MJ voit en plus les scènes, PNJ, combats adaptés au nombre de joueurs, moments forts par classe et récompenses. Chaque joueur a une accroche personnelle liée à sa classe.
- 🎭 **Actes adaptatifs pour le MJ** : chaque chapitre est découpé en 4 actes. Pour chaque acte, le MJ a une **phrase à dire aux joueurs**, des conseils sur ce qui peut arriver, puis il **coche ce qui s'est passé** à la fin. Ces choix adaptent automatiquement les phrases des actes suivants, même plusieurs chapitres plus tard (les actes sont dans `data/actes.js`). L'onglet **Chronique** garde la mémoire de la campagne.
- 🎲 **Lanceur de dés** tiré sur le serveur (anti-triche) : d4 à d100, expressions comme `2d6+1d4+3`, critiques/échecs sur d20, **jets secrets** pour le MJ.
- 💬 **Journal partagé** : jets, messages et événements en temps réel.
- ❤️ **Fiche de personnage** : stats, bouton de jet de caractéristique, capacités, équipement, PV, notes perso.
- ✨ **Interface moderne et animée** : dés qui roulent à l'écran (effets spéciaux sur critique / échec), titre de chapitre façon cinéma, notifications, sons générés, braises animées en fond.
- 🔗 **Lien d'invitation** à copier (`/?partie=CODE`) et génération de code aléatoire.
- 💬 **Chat en bulles** avec avatars colorés par classe, filtres (Tout / Jets / Messages) et commande `/r 2d6+3` pour lancer des dés depuis le chat.
- 🔊 **Lecture à voix haute** du récit de chaque chapitre (synthèse vocale du navigateur).
- 📱 **Version mobile** avec barre de navigation en bas (Histoire / Table / Groupe).
- 🔄 **Reconnexion automatique** et sauvegarde de la partie dans `data/rooms.json`.

## Lancer le site
```bash
npm install
npm start
```
Puis ouvrir http://localhost:3000.

Pour jouer avec des potes à distance, il faut héberger le serveur (ex. Render, Railway, Fly.io, un VPS)
ou exposer ton PC avec un tunnel (ex. `ngrok http 3000`).

## Tests
```bash
npm test
```

## Structure
| Fichier | Rôle |
|---|---|
| `server.js` | Serveur Express + Socket.IO (parties, dés, chapitres, PV) |
| `dice.js` | Analyse et lancer des dés |
| `data/campaign.js` | **Classes et chapitres de l'histoire** (à éditer pour changer la campagne) |
| `public/` | Le site (HTML, CSS, JS) |
| `idees_campagnes.md` | Banque d'idées de campagnes |

## Pistes pour la suite
- Comptes / mots de passe pour les parties
- Inventaire et montée de niveau
- Carte / plateau avec jetons
- Bestiaire et suivi d'initiative pour les combats
- Images et musiques d'ambiance par chapitre
