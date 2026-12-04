# 2046 — Les archives de l'oubli · partie 2014 → 2042

Jeu narratif de la Nuit de l'Info 2026. Delbo voyage dans le temps grâce à la roue de Valchat.
Cette partie couvre : **2014 (Malala) → 2034 → 2012 → 2006 → 2042** (transition seulement).

Stack : HTML, CSS et JavaScript vanilla (modules ES), sans framework.

## Lancer le jeu

```bash
npm start
```

Puis ouvrir **http://localhost:8080** (le serveur utilise `python3 -m http.server`).
Il faut passer par un serveur : les modules ES ne se chargent pas en ouvrant `index.html` directement.

Pour démarrer directement sur une scène (pratique pour tester ou brancher) :
`http://localhost:8080/?scene=kyoto-2006`. Si l'id est inconnu, on démarre sur 2014.

Commandes : bouton **Continuer ▸**, clic sur la BD, ou **Entrée / Espace**.
**◂ Retour** (ou flèche gauche / retour arrière) revient à la réplique précédente, et annule un choix.
Pendant un choix : cliquer sur une option, ou taper **1**, **2** ou **3**.

## Ajouter les images de Delbo

Déposer des PNG à fond transparent dans `assets/delbo/` :

| Fichier | Utilisé quand |
|---|---|
| `default.png` | par défaut (obligatoire) |
| `content.png` | Delbo est content |
| `choque.png` | Delbo est choqué |
| `reflechit.png` | Delbo réfléchit / pense |

Si une pose manque, le jeu affiche `default.png`. S'il n'y a aucune image,
une silhouette « image à venir » s'affiche. La pose d'une réplique se règle
dans `js/story-data.js` avec `pose: 'choque'`, etc.

## Tests

Tests unitaires (runner intégré de Node, aucune dépendance) :

```bash
npm test
```

Tests end-to-end (Chromium, formats ordi 1366×768 et téléphone 390×844) :

```bash
npm i -D playwright && npx playwright install chromium
npm run test:e2e
```

Le test e2e lance son propre petit serveur HTTP, pas besoin de `npm start`.
On travaille en **TDD** : test d'abord (rouge), code minimal (vert), puis refactor.

## Écrire un dialogue, un choix

Les scènes de la version finale (`js/story-final.js`) s'écrivent comme un script :

```
Delbot : Une réplique de Delbot.
Narration : Une phrase du narrateur.
Connor : Un autre personnage (il devient un figurant de la scène).
Choix : Delbot fait-il confiance à Connor ?
A) « Je vous crois. » [confianceConnor+1]
B) « Je veux vérifier. » [preuvesValentin+1]
C) « Vous êtes une IA. »
[C] Connor : Cette réplique ne s'affiche que si on a pris l'option C.
```

Effets possibles entre crochets : `nom+1`, `nom-1`, `nom=valeur`, `archive:id`.

- Une option entre « » est ensuite dite par Delbot.
- `[position_societe=humain] Delbot : …` ne s'affiche que si la variable a cette valeur.
- Des effets à la fin d'une réplique s'appliquent quand elle s'affiche (ex. `[archive:P00]`).
- `Jeu course : …`, `Jeu vol : …` ou `Jeu serpent : …` lance un mini-jeu ; `[A] Jeu course : …` seulement si l'option A a été prise.
  `Jeu nuit : …` lance « Rendre la nuit » (2042).
- `Delbot (choque) : …` choisit l'expression du personnage pour cette réplique :
  `default`, `content`, `reflechit`, `choque`, `sceptique`, `serieux`, `depite`, `fier`.
- `Décor : 2018-ocean` change l'image de fond (`assets/decors/2018-ocean.jpg`) à partir de la réplique suivante.
- `Présents : Le père, Eli` affiche des personnages dès le début, même s'ils ne parlent pas.
  Leurs images sont dans `assets/personnages/` (liste dans `js/staging.js`).

## Mini-jeux

Règle de Jessy : chaque partie contient au moins une fois les trois mini-jeux, quels que soient les choix
(`tests/unit/minijeux.test.js` joue les 243 combinaisons de choix pour le vérifier).

| Jeu | Où | Commandes | Objectif |
|---|---|---|---|
| Serpent de Margaret : guider le câble dans la borne et ramasser les fragments de mémoire | 2046, quand la borne refuse le badge 1202 de Margaret | flèches, ZQSD, glisser le doigt, flèches à l'écran sur téléphone | 12 fragments |
| Course de Delbo : sauter par-dessus les bornes, robots et drones | 2038 : si Delbot esquive Connor, sinon à la fin de la scène (le système central le repère) | Espace, ↑, toucher | 500 points |
| Vol de Valentin : passer dans les portes temporelles pour ramener Delbo | retour en 2026, toujours | Espace, ↑, toucher | 10 portes |

Après 3 essais ratés, un bouton « Passer » apparaît. `?objectif=0` fait gagner les mini-jeux tout de suite (tests, démo).

| Fichier | Rôle |
|---|---|
| `js/runner.js`, `js/flyer.js`, `js/snake.js` | règles de chaque jeu (testées) |
| `js/rng.js` | hasard reproductible et bouton « Passer » |
| `js/pixel-art.js` | petits Delbo, Valentin et Margaret en pixel art |
| `js/draw-course.js`, `js/draw-vol.js`, `js/draw-serpent.js` | dessin sur le canvas |
| `js/minijeux-ui.js` | écran commun : clavier, toucher, flèches, score |

## Cyber Escape Challenge (énigmes et pièces)

Le bouton 🔐 Cyber Escape en haut de l'écran ouvre la mission ; le compteur 🪙 montre les pièces gagnées.
Chaque énigme rapporte 4 pièces, une seule fois. Elle se débloque quand le joueur atteint sa scène :

| Énigme | Apparaît après | Réponse |
|---|---|---|
| La borne de maintenance 1202 | Margaret (2046) | 03/12/2046 |
| Le dossier chiffré de Connor (César, décalage 3) | Connor (2038) | ORPHEUS |
| Le tableau d'enquête (relier) | 2025 | voir `docs/cyber-escape.md` |

Indice après 2 erreurs, solution après 3. Règles dans `js/enigmes.js` (testées), affichage dans `js/mission-ui.js`.
Solutions détaillées et comment tester : [`docs/cyber-escape.md`](docs/cyber-escape.md).

## Traversée sous la Manche (défi Eurotunnel)

Entre 2046 et Oslo 2014 (ligne `Jeu manche : …` du script), 5 événements : 🌊 remous (l'écran tremble),
🌑 tunnel (mode sombre), 🇬🇧 contrôle britannique (interface en anglais), 🇫🇷 retour côté français,
🎲 pause en famille (défi bilingue hors connexion, 1 pièce par bonne réponse).
Règles dans `js/eurotunnel.js` (testées), affichage dans `js/traversee-ui.js`. Détails : [`docs/cyber-escape.md`](docs/cyber-escape.md).

## Changement d'époque

Quand la Roue arrive sur une année, l'écran tremble légèrement (« remous sous la Manche »).
Désactivé si le système demande moins d'animations.

## Images

| Dossier | Contenu |
|---|---|
| `assets/delbo/`, `assets/connor/`, `assets/valentin/`, `assets/margaret/` | 8 poses : `default`, `content`, `reflechit`, `choque`, `sceptique`, `serieux`, `depite`, `fier` |
| `assets/decors/` | 4 vues des locaux de la Nuit de l'Info, qui défilent dans les scènes de 2026 |

Les personnages changent de pose tout seuls toutes les quelques secondes ; quand Delbo
parle, sa pose suit la réplique (`pose:` si elle est écrite, sinon d'après la ponctuation).

## Organisation du code

| Fichier | Rôle |
|---|---|
| `js/story-data.js` | tout le texte de l'histoire (scènes, répliques, figurants) |
| `js/story-engine.js` | enchaînement des répliques et des voyages |
| `js/wheel.js` | calculs de la roue (angle, sens, arrêt exact) |
| `js/typewriter.js` | effet machine à écrire |
| `js/svg.js` | décors par époque, figurants, disque de la roue |
| `js/layout.js` | `bubbleShift` : garde les bulles des figurants dans la scène |
| `js/parts.js` | assemblage avec les parties des coéquipiers |
| `js/story-final.js` | version finale des dialogues (séquences 1 à 10), décors, expressions et choix |
| `js/histoire.js` | histoire complète dans l'ordre de la version finale (c'est ce que charge `main.js`) |
| `js/carnet.js` | pages du carnet (P00, A01 à A04), frise par date, notifications, musée |
| `js/carnet-ui.js` | affichage du carnet : bouton, badge, notifications, pages, salles |
| `js/script.js` | lit les dialogues écrits comme un script (répliques, choix) |
| `js/staging.js` | mise en scène : poses, images des personnages et des décors |
| `js/game-state.js` | variables des choix, archives, scène courante, sauvegarde |
| `js/main.js` | branchement au DOM (couvert par les tests e2e) |

Tous les modules sauf `main.js` sont purs (sans DOM) et testés avec `node --test`.

## Choix, variables et sauvegarde (`js/game-state.js`)

Les effets des choix et des répliques modifient ces variables pendant la partie.
Variables des choix : `position_societe`, `vision_ia`, `regulation`, `vision_ia_finale`,
`objet_montre`, `curiosite_connor`, `relation_margaret`, et `pagesLues` (carnet).

| Variable | Valeurs |
|---|---|
| `confianceConnor` | 0 à 3 |
| `confianceMina` | 0 à 2 |
| `visionProgres` | `'prudence'`, `'equilibre'` (départ), `'liberte'` |
| `archives` | liste d'identifiants (sans doublon) |
| `equilibreNuit` | 0 à 4 |
| `preuvesValentin` | 0 à 3 |

```js
import { createGameState, loadGameState, hasSave } from './game-state.js';

const game = hasSave(localStorage) ? loadGameState(localStorage) : createGameState();

game.setVariable('visionProgres', 'liberte');
game.addVariable('confianceConnor', 1);         // reste toujours dans les bornes
game.unlockArchive('malala-2014');               // true si nouvelle archive
game.condition('archives', '>=', 4);             // nombre d'archives
game.condition('archives', 'contient', 'malala-2014');
game.condition('confianceConnor', '>=', 2);      // opérateurs : == != > >= < <=
game.nextScene('acte1_2046');

// Effets d'un choix (Choice : label, effects, nextLine)
game.applyEffects({ set: { visionProgres: 'prudence' }, add: { confianceMina: 1 }, unlock: ['iss-2006'] });

game.save(localStorage);                         // false si le stockage est bloqué
```

Une sauvegarde abîmée ou modifiée à la main ne bloque jamais le jeu : on repart
d'une nouvelle partie, ou les valeurs sont remises dans leurs bornes.

## Ordre de l'histoire

`js/histoire.js` suit la version finale des dialogues, séquence par séquence :

2026 Cité internationale de la recherche → 2046 esplanade puis Margaret → 2014 Oslo → 2034 → 2006 Kyoto → 2012 CRISPR
→ 2042 → 2018 → 2038 Connor → 2022 → 2023 → 2025 → 2026 retour, puis ouverture du musée.

Dans une même année, on passe au lieu suivant avec « Continuer » ; la roue ne sert que
pour changer d'année. La partie 2014 → 2042 de `story-data.js` n'est pas modifiée :
elle n'est plus sur le parcours, mais `?scene=intro-2014` l'ouvre directement.
`?scene=<id>` ouvre n'importe quelle scène (ex. `?scene=s10-connor`).

## Brancher avec les autres parties

`js/story-data.js` exporte :

- `SCENES` : les scènes de cette partie ;
- `PART_ENTRY = 'intro-2014'` : la scène où l'on arrive depuis la partie précédente ;
- `PART_EXIT = 'monde-2042'` : la dernière scène, **sans sortie** pour l'instant
  (le jeu affiche « À suivre… »).

Chaque coéquipier exporte ses scènes au même format :

```js
{ id, year, title, theme, crowd: [{ id, name, x }],
  steps: [{ who: 'narration'|'delbo'|'thought'|'valchat'|'crowd', text, crowd?, pose? }],
  exit?: { to, label } }
```

Puis on assemble avec `js/parts.js` (dans `main.js` ou un fichier `js/all-scenes.js`) :

```js
import { mergeParts, linkScenes } from './parts.js';
import * as p2046 from './story-2046.js';        // partie d'un coéquipier (exemple)
import * as p2014 from './story-data.js';        // cette partie
import * as p2042 from './story-2042.js';        // partie d'un coéquipier (exemple)

let scenes = mergeParts(p2046.SCENES, p2014.SCENES, p2042.SCENES); // erreur si deux ids identiques
scenes = linkScenes(scenes, 'derniere-scene-2026', p2014.PART_ENTRY, 'Tourner la roue → 2014');
scenes = linkScenes(scenes, p2014.PART_EXIT, p2042.PART_ENTRY, 'Suite → 2042');
```

À vérifier ensemble :

- les ids de scène doivent être uniques entre toutes les parties (préfixer par l'année aide) ;
- chaque année doit être sur la roue (`WHEEL_YEARS` dans `js/wheel.js`) ;
- un `theme` sans décor dans `js/svg.js` affiche le décor par défaut ;
- la scène `monde-2042` n'a que la transition : soit la partie 2042 la remplace,
  soit on relie `PART_EXIT` à la première scène 2042 du coéquipier ;
- le test « le parcours suit l'ordre » dans `tests/unit/story-data.test.js` ne
  porte que sur cette partie.
