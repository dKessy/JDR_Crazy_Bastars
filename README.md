# ⚔️ Crazy Bastards – Table de JDR en ligne

Site pour jouer une campagne de jeu de rôle **médiéval fantastique** (style D&D) entre potes :
**1 Maître du Jeu + 4 à 6 joueurs**, chacun avec une **classe différente**.

## Fonctionnalités (fondations)
- 🏰 **Parties par code** : tout le monde entre le même code (ex. `BASTARDS`) pour être à la même table.
- 🧙 **6 classes uniques** : Guerrier, Mage, Voleur, Clerc, Rôdeur, Barde (une classe ne peut être prise qu'une fois).
- 📜 **Campagne en 6 chapitres** : *Les Cendres de la Couronne* (niveau 1 → 6, pour 4 à 6 joueurs). Le MJ fait avancer les chapitres ; les joueurs voient l'intro et les objectifs, le MJ voit en plus les scènes, PNJ, combats adaptés au nombre de joueurs, moments forts par classe et récompenses. Chaque joueur a une accroche personnelle liée à sa classe.
- 🎭 **Actes adaptatifs pour le MJ** : chaque chapitre est découpé en 4 actes. Pour chaque acte, le MJ a une **phrase à dire aux joueurs**, des conseils sur ce qui peut arriver, puis il **coche ce qui s'est passé** à la fin. Ces choix adaptent automatiquement les phrases des actes suivants, même plusieurs chapitres plus tard (les actes sont dans `data/actes.js`). L'onglet **Chronique** garde la mémoire de la campagne.
- ⚡ **Événements à embranchements** : le MJ déclenche un événement, un joueur choisit une action
  (avec jet de caractéristique contre une difficulté). La réussite ou l'échec change la suite :
  nouveaux choix, événements qui apparaissent, textes qui varient, PV perdus…
- 🧙 **Actions de classe** : chaque classe a ses propres actions à chaque chapitre (seul le joueur de
  cette classe peut les choisir ; elles sont cachées si la classe n'est pas à la table). Leurs conséquences
  reviennent plus tard dans l'histoire : nouveaux choix, alliés qui arrivent au combat final, textes qui changent.
- 🏁 **10 fins alternatives + 1 fin d'échec**, calculées selon les choix faits pendant la campagne,
  suivies d'un **épilogue** qui raconte ce que sont devenus les PNJ et les héros selon leurs actes.
- 🔊 **Sons et ambiances** générés par le navigateur (aucun fichier, aucun problème de droits) :
  8 ambiances en boucle (pluie, taverne, égouts, bal, forêt, profondeurs, cathédrale, bataille), choisies
  automatiquement selon le chapitre ou par le MJ, et plus de 20 bruitages joués automatiquement
  (dés, critiques, armes, magie, soins, créatures citées dans l'histoire…). Le MJ a une table de bruitages
  qu'il déclenche chez tout le monde ; chaque joueur règle son volume. On peut remplacer n'importe quel son
  par un vrai fichier libre de droits : voir `public/sons/LISEZMOI.md`.
- 🎲 **Lanceur de dés** tiré sur le serveur (anti-triche) : d4 à d100, expressions comme `2d6+1d4+3`, critiques/échecs sur d20, **jets secrets** pour le MJ.
- 💬 **Journal partagé** : jets, messages et événements en temps réel.
- ❤️ **Fiche de personnage** : stats, bouton de jet de caractéristique, capacités, équipement, PV, notes perso.
- ✨ **Interface moderne et animée** : dés qui roulent à l'écran (effets spéciaux sur critique / échec), titre de chapitre façon cinéma, notifications, braises animées en fond.
- 🔗 **Lien d'invitation** à copier (`/?partie=CODE`) et génération de code aléatoire.
- 💬 **Petite fenêtre de chat** en bas à gauche (repliable, avec compteur de messages non lus) et commande `/r 2d6+3` pour lancer des dés depuis le chat. Pour la voix, utilisez votre outil habituel (Discord…).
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
| `data/actes.js` | **Actes du MJ** : phrase à dire, conseils, issues qui adaptent la suite |
| `data/evenements.js` | **Événements, choix, conséquences et fins** (explications en haut du fichier) |
| `scenario.js` | Moteur des embranchements (conditions, jets, conséquences) |
| `public/` | Le site (HTML, CSS, JS) |
| `public/sons.js` | Moteur sonore (bruitages et ambiances générés) |
| `data/sons.js` | Liste des bruitages et ambiances, ambiance par chapitre |
| `idees_campagnes.md` | Banque d'idées de campagnes |

## Pistes pour la suite
- Comptes / mots de passe pour les parties
- Inventaire et montée de niveau
- Carte / plateau avec jetons
- Bestiaire et suivi d'initiative pour les combats
- Images et musiques d'ambiance par chapitre
