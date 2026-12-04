# Cyber Escape Challenge et Traversée sous la Manche

Deux défis de la Nuit de l'Info intégrés à l'histoire « 2046 : Les archives de l'oubli ».
Ce fichier donne les énigmes, **les solutions**, et comment tester chaque défi.

Lancer le jeu : dans le dossier du projet, `python3 -m http.server 8080`, puis ouvrir
http://localhost:8080 dans le navigateur.

---

## 1. Cyber Escape Challenge (mission de Valchat)

Le bouton **🔐 Cyber Escape** en haut de l'écran ouvre la mission. Ce n'est pas un jeu à part :
chaque énigme apparaît au moment de l'histoire où elle a du sens, et le terminal de Valchat
prévient (« Nouvelle énigme du Cyber Escape Challenge… »). Le compteur 🪙 montre les pièces.

- Chaque énigme résolue rapporte **4 pièces** (une seule fois).
- **Aide graduée** : après 2 mauvaises réponses l'indice s'ouvre tout seul ; après 3, la solution
  s'affiche avec son explication (« Solution accompagnée »).
- Les réponses sont souples : majuscules, accents, espaces et `/` ne comptent pas.

| # | Énigme | Apparaît après | Lien avec l'histoire | Solution |
|---|---|---|---|---|
| E1 | La borne de maintenance 1202 | la scène de Margaret (2046) | la borne refuse le badge 1202 de Margaret ; il faut la date du jour | `03/12/2046` (aussi `03122046`, `3 décembre 2046`) |
| E2 | Le dossier chiffré de Connor | la scène de Connor (2038) | **chiffre de César** : le dossier s'appelle PROJET RUSKHXV | `ORPHEUS` (chaque lettre recule de 3 : R→O, U→R, S→P, K→H, H→E, X→U, V→S) |
| E3 | Le tableau d'enquête | 2025 | **tableau d'enquête** : relier chaque difficulté du voyage à la réussite humaine qui l'a surmontée | voir ci-dessous |

Solution du tableau d'enquête (E3) :

| Difficulté | Réussite humaine |
|---|---|
| Le logiciel d'Apollo risque de saturer en pleine descente lunaire | Margaret Hamilton et l'ingénierie logicielle |
| L'accès au savoir est confisqué par la peur | Malala et le droit à l'éducation (2014) |
| Des maladies semblent incurables | Les cellules iPS (2006) et CRISPR-Cas9 (2012) |
| Les océans saturent de plastique et la nuit étoilée disparaît | The Ocean Cleanup et les réserves de ciel étoilé (2018) |

Fichiers : `js/enigmes.js` (énigmes et règles, testées dans `tests/unit/enigmes.test.js`),
`js/mission-ui.js` (affichage).

### Tester

1. Ouvrir http://localhost:8080/?scene=f03-margaret, cliquer « Nouvelle partie », puis 🔐.
   Taper une mauvaise date 2 fois : l'indice s'ouvre. Une 3e fois : la solution apparaît.
   Taper `03/12/2046` : « Résolue », 🪙 passe à 4.
2. Ouvrir http://localhost:8080/?scene=f10-connor : E1 et E2 sont là. Taper `orpheus`.
3. Ouvrir http://localhost:8080/?scene=f13-2025 : les 3 énigmes. Pour E3, choisir une réponse
   dans chaque liste, puis « Valider ».

---

## 2. Traversée sous la Manche (défi Eurotunnel)

À la fin de la scène de Margaret (2046), Valchat annonce que le voyage vers Oslo 2014 passe par
le tunnel sous la Manche et que la connexion va se dégrader. La traversée s'ouvre alors, avec
5 événements dans l'ordre. Le fond reste visible pour voir l'interface changer.

| Événement | Ce qui change à l'écran |
|---|---|
| 🌊 Remous sous la Manche | l'écran tremble un peu |
| 🌑 Passage dans le tunnel | tout passe en mode sombre |
| 🇬🇧 Contrôle britannique | l'interface passe en anglais (Continue, Back, Notebook, Crossing the Channel…) |
| 🇫🇷 Retour côté français | retour du français et de la lumière |
| 🎲 Pause en famille | Valchat est hors ligne : défi bilingue sans Internet (3 mots que Malala va défendre à Oslo) |

Solutions du défi bilingue : école → **school**, livre → **book**, liberté → **freedom** (ou liberty).
Chaque bonne réponse rapporte 1 pièce (une seule fois). Le défi est facultatif :
« Arriver à Oslo » continue l'histoire. Échap ferme la traversée et remet tout en français.
Si les animations sont réduites (Paramètres ou réglage du système), l'écran ne tremble pas.

Fichiers : `js/eurotunnel.js` (événements, textes FR/EN, défi, testés dans
`tests/unit/eurotunnel.test.js`), `js/traversee-ui.js` (affichage). Dans le script de l'histoire,
la ligne `Jeu manche : …` lance la traversée.

### Tester

Ouvrir http://localhost:8080/?scene=f03-margaret&objectif=0, cliquer « Nouvelle partie », puis
« Continuer » jusqu'à la traversée (`objectif=0` fait gagner le serpent tout de suite).
Cliquer « Suivant » à chaque événement et regarder l'écran changer.

---

## Tests automatiques

- `node --test tests/unit/*.test.js` : règles des énigmes, de la traversée et de l'histoire.
- `npm run test:e2e` : le jeu dans un vrai navigateur (Playwright), dont les tests
  « Cyber Escape » et « traversée sous la Manche ».
