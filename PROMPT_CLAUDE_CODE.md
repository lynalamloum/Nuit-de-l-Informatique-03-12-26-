# Prompt pour Claude Code — Nuit de l'Info 2026 « 2046 — Les archives de l'oubli »

## Contexte

Je participe à la Nuit de l'Info 2026. Le sujet : créer un « musée des réussites de l'Humanité » entre 2006 et 2046. Notre équipe fait un **jeu narratif interactif** : le personnage principal, **Delbo**, voyage dans le temps grâce à une **roue** que lui propose **Valchat**, l'IA de son ami Valentin. Il découvre les avancées informatiques et scientifiques à travers le temps, et leur impact.

Je m'occupe d'**une partie** de l'histoire : de la fin de 2014 (Malala, prix Nobel de la paix) jusqu'à l'arrivée en 2042. Les autres parties (2046, 2014, 2042) sont faites par d'autres membres de l'équipe.

**Parcours de ma partie :** 2014 (intro) → 2034 → 2012 → 2006 → 2042 (juste la transition, la suite n'est pas à moi).

## Stack imposée

- **HTML, CSS et JavaScript « vanilla »** (pas de framework, pas de React). Modules ES (`type="module"`).
- Tests unitaires avec le **runner intégré de Node** (`node --test`), sans dépendance.
- Tests end-to-end avec **Playwright** (Chromium), en format ordi et téléphone.

## Règle de travail : TDD obligatoire

Pour **chaque** fonctionnalité :
1. Écrire le test d'abord, le lancer et vérifier qu'il **échoue** (rouge).
2. Écrire le code minimal pour le faire passer (vert).
3. Refactorer si besoin, relancer tous les tests.

Toute la logique doit être dans des **modules purs sans DOM** (testables avec `node --test`). Le fichier `main.js` ne fait que relier la logique au DOM, et il est couvert par les tests e2e.

## Interface voulue

Une page avec, de haut en bas :

1. **En haut : une case de BD**
   - Un décor de fond qui change selon l'époque (SVG généré en JS, un décor par année).
   - **Delbo** au centre. Je fournis ses images (fond transparent) dans `assets/delbo/<pose>.png`. Poses prévues : `default`, `content`, `choque`, `reflechit`. Si une pose manque, on revient à `default.png`. S'il n'y en a aucune, une silhouette « image à venir » s'affiche à la place. **Ne pas générer d'images de Delbo**, juste laisser l'emplacement.
   - Une **bulle de BD** quand Delbo parle, et une **bulle-nuage** quand il pense.
   - Des **figurants en arrière-plan** (silhouettes SVG génériques) qui disent de petites phrases dans leur propre petite bulle.
   - Un badge avec l'année en cours et le titre de la scène.
   - **Format panoramique sur ordi** (21/9) et **format portrait sur téléphone** (4/5). Tout doit tenir dans l'écran (`100dvh`), sans défilement horizontal. Seul le terminal défile.

2. **En bas : un terminal** (style console sombre, police monospace, barre avec 3 points de couleur) où s'affichent :
   - les répliques de **Valchat** (préfixe `valchat>`) avec un effet **machine à écrire** ;
   - la **narration** (en italique, préfixe `#`) ;
   - un séparateur à chaque nouvelle époque (`── 2034 · Titre ──`).
   - Un bouton **« Continuer ▸ »**. Un clic termine la frappe en cours, sinon il passe à la réplique suivante. Cliquer sur la BD et appuyer sur **Entrée/Espace** fonctionnent aussi.

3. **La roue du temps**
   - À la fin d'une scène, le bouton « Continuer » est remplacé par un bouton **« 🎡 Tourner la roue → 2034 »** qui brille.
   - Au clic, une **grande roue apparaît par-dessus** (overlay). Elle porte les années `[2006, 2012, 2014, 2026, 2034, 2042, 2046]`, tourne plusieurs tours (ralentissement en fin de course, pointeur qui « tique ») et s'arrête **exactement** sur l'année visée, qui clignote.
   - Elle tourne **dans le sens horaire vers le futur** et **dans le sens anti-horaire vers le passé**.
   - Puis un **flash « warp »** et l'arrivée dans la nouvelle scène (zoom/flou qui se dissipe, badge de l'année qui rebondit).

4. **Petites transitions sur les boutons** : enfoncement au clic, onde (ripple) partant du point cliqué, survol lumineux.

5. **Accessibilité** : avec `prefers-reduced-motion`, les animations sont quasi instantanées et le texte s'affiche d'un coup. Le terminal est en `aria-live="polite"`. Les tests e2e utilisent `reducedMotion: 'reduce'` pour être rapides et stables.

## Architecture

```
index.html
css/style.css
js/wheel.js          # logique pure de la roue
js/story-engine.js   # moteur d'histoire (enchaînement des répliques + voyages)
js/typewriter.js     # effet machine à écrire, planificateur injectable pour les tests
js/svg.js            # décors par époque, silhouettes de figurants, disque de la roue (chaînes SVG)
js/layout.js         # calculs de mise en page (ex. recadrer une bulle dans la scène)
js/story-data.js     # tout le contenu de l'histoire
js/main.js           # branchement DOM
assets/delbo/default.png
tests/unit/*.test.js
tests/e2e/app.test.js
package.json         # "type": "module", scripts test / test:e2e / start
```

### Contrats des modules (à tester)

- **wheel.js**
  - `WHEEL_YEARS` (la liste ci-dessus).
  - `segmentAngle(n)` → `360 / n`.
  - `indexOfYear(year)` : lève une erreur si l'année est absente.
  - `indexAtRotation(rotation, n)` : quel segment est sous le pointeur (en haut). Convention : le segment i est centré à `i * seg`, et une rotation CSS `r` le met sous le pointeur quand `i*seg + r ≡ 0 (mod 360)`. Gère les rotations négatives.
  - `computeTargetRotation(current, index, n, { turns, direction })` : rotation finale qui s'arrête sur `index` après au moins `turns` tours. Avec `direction = 1`, la rotation augmente ; avec `-1`, elle diminue. `RangeError` si l'index est invalide.
  - `travelDirection(from, to)` → `1` vers le futur, `-1` vers le passé.
- **story-engine.js** : `createStoryEngine(scenes, startId, { onChange })` avec `scene()`, `step()`, `next()` et `travel()`.
  - `next()` renvoie `{type:'step', step}` ou, en fin de scène, `{type:'travel', from, to, sceneId, label}` sans changer de scène. S'il n'y a pas de sortie, il renvoie `{type:'end'}`.
  - `travel()` entre dans la scène cible à l'étape 0. Il lève une erreur si aucun voyage n'est en attente.
- **typewriter.js** : `createTypewriter(text, { onUpdate, onDone, speed, schedule, cancel })` avec `skip()` et `isDone()`. Il découpe par caractère Unicode (accents, emojis) et appelle `onDone` une seule fois.
- **svg.js** : `decorFor(theme)` (avec un décor par défaut si le thème est inconnu), `figurantSVG(index)` et `wheelSVG(years)` (un `<g class="seg" data-year>` par année).
- **layout.js** : `bubbleShift(centreX, largeurBulle, largeurScène, marge)` → décalage en px pour qu'une bulle de figurant ne sorte pas de la scène. Si elle est plus large que la scène, on la colle à la marge gauche.

### Format des données de l'histoire

```js
{ id, year, title, theme, crowd: [{ id, name, x /* % */ }],
  steps: [{ who: 'narration'|'delbo'|'thought'|'valchat'|'crowd', text, crowd?, pose? }],
  exit?: { to: sceneId, label } }
```

Tests d'intégrité à prévoir :
- ids uniques ;
- chaque `exit.to` existe ;
- chaque année est sur la roue ;
- textes non vides ;
- chaque figurant cité existe dans la scène ;
- le parcours depuis la scène de départ donne exactement `[2014, 2034, 2012, 2006, 2042]` ;
- 2012 mentionne Charpentier et Doudna, 2006 mentionne Yamanaka.

### Tests e2e attendus (Playwright, petit serveur HTTP Node lancé dans le test)

- Ordi 1366×768 : la scène est au-dessus du terminal, avec un ratio > 1,6.
- Téléphone 390×844 : les éléments sont empilés, sans défilement horizontal, et **les bulles des figurants restent dans la scène**.
- La première narration (Malala) est dans le terminal.
- « Continuer » finit par afficher la réplique de Delbo dans la bulle (pas de bulle pendant la narration).
- Fin de scène → bouton de roue → `body[data-year="2034"]`, et `data-rotation` du disque correspond à 2034.
- Un figurant parle → `[data-crowd="patient"] .crowd-say` est visible.
- Parcours complet jusqu'à 2042 : la roue est juste à chaque arrêt et tourne dans le bon sens (passé = rotation qui diminue).
- La touche Entrée fait avancer le dialogue.
- Aucune erreur JS (`pageerror`).

## Le scénario de ma partie (contenu de `story-data.js`)

**2014 — Oslo, prix Nobel de la paix** (décor : rideaux rouges, médaille dorée)
- narration : La roue ralentit. Une dernière image : Malala Yousafzai, 17 ans, reçoit le prix Nobel de la paix pour avoir défendu le droit des filles à aller à l'école.
- valchat : En 2014, une adolescente a montré qu'apprendre pouvait changer le monde. Voyons ce que le monde a fait de tout ce savoir… On avance de vingt ans.
- delbo (content) : Vingt ans ? Vas-y, je suis prêt !
- → roue vers 2034

**2034 — Centre de régénération cellulaire** (décor : cabines vitrées, bras robotisés, hologramme ADN ; figurants : Patient, Mamie Jeanne 94 ans)
- narration : Un grand hall lumineux. Pas de salle d'attente, pas de blouses blanches : des cabines vitrées et des bras robotisés qui bougent sans bruit.
- Patient : Aïe… je me suis ouvert la main en bricolant.
- narration : Un bras mécanique injecte quelques gouttes d'un liquide brillant. En quelques minutes, la plaie se referme, couche par couche, comme de l'argile qu'on remodèle.
- delbo (choqué) : Attends… c'est Clayface, ça ! Le film qui vient de sortir en 2026 ! Je pensais que c'était de la science-fiction !
- valchat : Des cellules régénératrices, fabriquées à partir des propres cellules du patient. Elles remplacent les tissus abîmés : peau, muscles, et même des organes entiers.
- delbo : Et les médecins, ils sont où ?
- valchat : Il en reste peu, surtout des chercheurs et des superviseurs. L'IA s'occupe du diagnostic, les robots des soins.
- pensée (réfléchit) : En 2026, tout le monde disait que l'IA allait remplacer les développeurs… Mais c'est la médecine qui a le plus changé. On s'est trompés de cible.
- Mamie Jeanne : 94 ans et mon cœur a été refait l'an dernier. Je vais au marathon dimanche !
- narration : Dehors, les voitures roulent toujours sur la route. Pas une seule ne vole.
- delbo (choqué) : Pas de voitures volantes ? Sérieusement ?
- valchat : Moins de spectacle, plus de profondeur. On ne vole pas au-dessus des villes, mais on comprend le vivant comme jamais. On a même réussi à retarder la vieillesse.
- delbo (réfléchit) : Mais comment on a pu en arriver là ? Il a bien fallu que quelqu'un commence quelque part.
- valchat : Bien sûr. Tourne la roue, je vais te montrer.
- → roue vers 2012

**2012 — Deux laboratoires, une découverte** (décor : écran partagé France / USA, tableau « CRISPR-Cas9 » ; figurants : Emmanuelle Charpentier, Jennifer Doudna)
- narration : Deux laboratoires, deux pays, une même équation sur les tableaux.
- valchat : Bienvenue en 2012. Emmanuelle Charpentier, chercheuse française, et Jennifer Doudna, chercheuse américaine, viennent de mettre au point CRISPR-Cas9 : des ciseaux génétiques.
- Charpentier : On peut programmer Cas9 pour couper l'ADN où l'on veut !
- delbo : Corriger l'ADN ? Comme on corrige un bug dans un programme ?
- valchat : Exactement. L'idée vient d'une bactérie qui découpe l'ADN des virus pour se défendre. Elles ont compris qu'on pouvait reprogrammer ce système pour viser n'importe quel ADN.
- Doudna : Ça ouvre la voie à la guérison des maladies génétiques.
- valchat : Prix Nobel de chimie pour toutes les deux en 2020. Et en 2023, le premier traitement basé sur CRISPR sera autorisé, contre une maladie génétique du sang.
- pensée (réfléchit) : L'ADN, c'est du code. Et elles ont inventé l'outil pour le déboguer.
- delbo : D'accord, on sait corriger le code. Mais les cellules qui reconstruisent la peau en 2034… elles viennent d'où ?
- valchat : Justement : cette année, un chercheur japonais, Shinya Yamanaka, reçoit le prix Nobel de médecine pour une découverte faite six ans plus tôt. C'est la vraie source. Tu veux la voir ?
- delbo (content) : Évidemment !
- → roue vers 2006

**2006 — Kyoto, laboratoire de Shinya Yamanaka** (décor : fenêtre shoji, cerisier, microscope, boîtes de Petri ; figurants : Shinya Yamanaka, étudiant du labo)
- narration : Kyoto, Japon. Des boîtes de culture, des microscopes, des cahiers couverts de notes. Un chercheur se penche sur son microscope : le professeur Shinya Yamanaka.
- valchat : Nous y voilà, la source. À cette époque, on pense qu'une cellule adulte, une cellule de peau par exemple, restera une cellule de peau pour toujours.
- delbo : Et lui, il a prouvé le contraire ?
- Yamanaka : Quatre gènes seulement… et la cellule redevient une cellule souche.
- valchat : En 2006 chez la souris, puis en 2007 chez l'humain. Une cellule adulte reprogrammée devient capable de se transformer en cœur, foie, neurone, rétine… Ce sont les cellules iPS.
- delbo (content) : On fait remonter le temps à une cellule… un peu comme nous avec la roue !
- Étudiant : Professeur, les cellules se sont transformées. Ça a marché !
- valchat : Avant, ces cellules ne venaient que d'embryons, ce qui posait de gros problèmes éthiques. Là, on part des propres cellules du patient : pas de rejet, pas d'attente de donneur.
- valchat : Dans 30 ans, on cultivera des organes sur mesure : cœur, foie, rétine, pancréas. Fini les pénuries de greffons et les traitements antirejet.
- delbo (réfléchit) : Je comprends. Les cellules de Yamanaka réparent le corps, les ciseaux de Charpentier et Doudna réparent le code. 2034, c'est la rencontre des deux.
- delbo : On a appris à réparer le corps humain… Mais est-ce qu'on a appris à réparer le reste ? La planète, par exemple ?
- valchat : Le corps humain se régénère. La Terre, elle, n'a pas de cellules miracles. Et vivre plus longtemps, c'est aussi consommer plus longtemps. Tu veux voir ce que ça donne ?
- delbo (choqué) : Montre-moi.
- → roue vers 2042

**2042** (écran de transition seulement ; décor : chaleur, soleil énorme, horizon changé)
- narration : L'air est lourd et brûlant. À l'horizon, le paysage n'a plus du tout la même forme…
- valchat : [Suite : partie 2042 — à brancher avec le reste de l'équipe]

## État actuel et prochaines étapes

Le code fourni dans le zip `nuit-info-2046.zip` contient déjà tout ce qui précède, avec **38 tests unitaires et 8 tests e2e qui passent**. Reprends à partir de ce code :

1. **En cours (test rouge) :** `tests/unit/layout.test.js` existe, mais `js/layout.js` n'est pas encore écrit. Implémente `bubbleShift`, utilise-le dans `main.js` pour recadrer la bulle des figurants (avec `fig.offsetLeft` comme centre et `say.offsetWidth`, appliqué en `margin-left`), et ajoute le test e2e téléphone « la bulle du figurant reste dans la scène ».
2. Relance tous les tests (`npm test` et `npm run test:e2e`), puis vérifie visuellement sur ordi et téléphone avec des captures Playwright.
3. Ajoute un `README.md` : comment lancer (`npm start`, puis ouvrir http://localhost:8080), comment ajouter les images de Delbo, comment lancer les tests (`npm i -D playwright && npx playwright install chromium`).
4. Prépare l'intégration avec les autres parties : la scène de départ et la scène 2042 doivent pouvoir se brancher sur les scènes des coéquipiers.
5. Commits réguliers, petits et clairs, sur une branche dédiée à ma partie.
