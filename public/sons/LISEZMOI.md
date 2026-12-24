# Sons du site

Presque tous les sons sont **générés par le navigateur** (fichier `public/sons.js`).
Seule exception : la **pluie** est un vrai enregistrement.

## Fichiers inclus

| Fichier | Origine | Licence |
|---|---|---|
| `pluie.ogg` | « Rain loopable » par Ylmir, [OpenGameArt](https://opengameart.org/content/rain-loopable) | CC0 (domaine public) |

## Mixage

- Les ambiances changent en **fondu enchaîné** (2,5 s).
- Chaque ambiance a son propre niveau (`NIVEAUX` et `NIVEAU_FICHIER` dans `public/sons.js`), pour qu'elles sonnent toutes à peu près aussi fort.
- L'ambiance **baisse un peu pendant les bruitages**, puis remonte.
- Un compresseur évite la saturation quand plusieurs sons se superposent.
- Sur la pluie, un **tonnerre lointain** gronde de temps en temps.

## Utiliser de vrais enregistrements (optionnel)

1. Télécharge des sons **libres de droits**. Vérifie toujours la licence avant d'utiliser un son.
   La licence **CC0** (domaine public) est la plus simple : pas besoin de citer l'auteur.
   - **Kenney.nl** : packs « RPG Audio », « Impact Sounds », « Interface Sounds » (CC0)
   - **OpenGameArt.org** : filtrer par licence CC0
   - **Freesound.org** : filtrer par licence « Creative Commons 0 » (compte gratuit nécessaire)
   - **Pixabay** (section « Sound Effects ») : licence Pixabay, utilisation libre
2. Mets les fichiers (`.ogg` ou `.mp3`) dans ce dossier `public/sons/`.
3. Déclare-les dans `sons.json` avec le nom du son qu'ils remplacent :

```json
{
  "effets": {
    "epee": "epee.ogg",
    "loup": "loup-hurlement.mp3"
  },
  "ambiances": {
    "pluie": "pluie-boucle.ogg",
    "taverne": "taverne.ogg"
  }
}
```

Les sons non listés restent générés automatiquement.

## Noms disponibles

- **Bruitages** : `de`, `epee`, `arc`, `magie`, `soin`, `furtif`, `luth`, `degats`, `creature`, `loup`,
  `spectre`, `rugissement`, `porte`, `foule`, `tonnerre`, `evenement`, `critique`, `echec`,
  `fin`, `chapitre`, `rejoindre`, `message`
- **Ambiances** (jouées en boucle) : `pluie`, `taverne`, `egouts`, `bal`, `foret`, `grotte`, `cathedrale`, `bataille`

Si un fichier listé est introuvable ou illisible, le site revient au son généré.
