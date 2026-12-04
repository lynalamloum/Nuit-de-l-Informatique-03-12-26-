import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseScript } from '../../js/script.js';

// Les dialogues de la bible s'écrivent comme un script de théâtre :
// « Nom : réplique », une réplique par ligne.

test('Delbot, Valchat et Narration deviennent delbo, valchat et narration', () => {
  const { steps } = parseScript(`
    Narration : La roue ralentit.
    Delbot : Bonjour !
    Valchat : Bienvenue.
  `);
  assert.deepEqual(steps, [
    { who: 'narration', text: 'La roue ralentit.' },
    { who: 'delbo', text: 'Bonjour !' },
    { who: 'valchat', text: 'Bienvenue.' },
  ]);
});

test('les autres personnages deviennent des figurants, placés automatiquement', () => {
  const { steps, crowd } = parseScript(`
    Mina : Encore ?
    Étudiant 1 : Un café ?
    Mina : Oui.
  `);
  assert.deepEqual(steps, [
    { who: 'crowd', crowd: 'mina', text: 'Encore ?' },
    { who: 'crowd', crowd: 'etudiant-1', text: 'Un café ?' },
    { who: 'crowd', crowd: 'mina', text: 'Oui.' },
  ]);
  assert.deepEqual(crowd, [
    { id: 'mina', name: 'Mina', x: 20 },
    { id: 'etudiant-1', name: 'Étudiant 1', x: 80 },
  ]);
});

test('un seul figurant est à droite, trois sont répartis', () => {
  assert.deepEqual(parseScript('Eli : Papa !').crowd.map((c) => c.x), [78]);
  assert.deepEqual(parseScript('A : 1\nB : 2\nC : 3').crowd.map((c) => c.x), [15, 50, 85]);
});

test('le « : » dans le texte est gardé (seul le premier sépare le nom)', () => {
  assert.deepEqual(parseScript("Narration : L'écran affiche : FIN.").steps,
    [{ who: 'narration', text: "L'écran affiche : FIN." }]);
});

test('une ligne sans « Nom : » est une erreur (faute de frappe)', () => {
  assert.throws(() => parseScript('Delbot Bonjour'), /ligne 1/);
});

test('au-delà de trois figurants, ils sont répartis régulièrement', () => {
  assert.deepEqual(parseScript('A : 1\nB : 2\nC : 3\nD : 4').crowd.map((c) => c.x), [10, 37, 63, 90]);
});

// --- Choix (bible §5) ---
// « Choix : question », puis une ligne par option « A) texte [effets] ».
// Une réplique précédée de [B] ne s'affiche que si l'option B a été choisie.

test('un choix devient une étape « choice » avec ses options et leurs effets', () => {
  const { steps } = parseScript(`
    Choix : Comment Delbot répond-il ?
    A) « Je suis professeur. » [confianceConnor+1]
    B) « Je viens de 2026. » [preuvesValentin+1]
    C) Delbot se tait.
  `);
  assert.deepEqual(steps.slice(0, 1), [{
    who: 'choice', id: 'choix1', text: 'Comment Delbot répond-il ?',
    options: [
      { key: 'A', label: '« Je suis professeur. »', effects: { add: { confianceConnor: 1 } } },
      { key: 'B', label: '« Je viens de 2026. »', effects: { add: { preuvesValentin: 1 } } },
      { key: 'C', label: 'Delbot se tait.', effects: {} },
    ],
  }]);
});

test('effets : =valeur, -points, archive:id, plusieurs à la fois', () => {
  const { steps } = parseScript(`
    Choix : ?
    A) Liberté [visionProgres=liberte equilibreNuit=4 archive:nuit-2018 confianceMina-1]
  `);
  assert.deepEqual(steps[0].options[0].effects, {
    set: { visionProgres: 'liberte', equilibreNuit: 4 },
    add: { confianceMina: -1 },
    unlock: ['nuit-2018'],
  });
});

test('[C] avant une réplique : elle dépend de l’option C du dernier choix', () => {
  const { steps } = parseScript(`
    Choix : Confiance ?
    A) Oui
    C) Non
    [C] Connor : Vous avez raison de poser la question.
    Delbot : On continue.
  `);
  assert.deepEqual(steps[1], { who: 'crowd', crowd: 'connor', text: 'Vous avez raison de poser la question.', only: { choice: 'choix1', option: 'C' } });
  assert.equal(steps[2].only, undefined);
});

test('les choix sont numérotés dans l’ordre du script', () => {
  const { steps } = parseScript('Choix : un ?\nA) a\nB) b\nChoix : deux ?\nA) a\nB) b');
  assert.deepEqual(steps.map((s) => s.id), ['choix1', 'choix2']);
});

test('erreurs : option sans choix, [X] sans choix, effet illisible', () => {
  assert.throws(() => parseScript('A) seule'), /ligne 1/);
  assert.throws(() => parseScript('[A] Delbot : ok'), /ligne 1/);
  assert.throws(() => parseScript('Choix : ?\nA) a [confiance]'), /ligne 2/);
});

test('places : on peut fixer la position d’un personnage (en % de la largeur)', () => {
  const { crowd } = parseScript('A : 1\nB : 2\nValentin : 3', { places: { Valentin: 84, A: 10 } });
  assert.deepEqual(crowd.map((c) => c.x), [10, 50, 84]);
});

// --- Scénario v3 ---

test('v3 : une option entre « » est dite par Delbot juste après le choix', () => {
  const { steps } = parseScript(`
    Choix : Que faire ?
    A) « Il faut remettre l’humain au centre. » [position_societe=humain]
    B) Esquiver.
    [A] Valchat : Vous privilégiez la responsabilité humaine.
  `);
  assert.deepEqual(steps.slice(1), [
    { who: 'delbo', text: 'Il faut remettre l’humain au centre.', only: { choice: 'choix1', option: 'A' } },
    { who: 'valchat', text: 'Vous privilégiez la responsabilité humaine.', only: { choice: 'choix1', option: 'A' } },
  ]);
});

test('v3 : [variable=valeur] avant une réplique la fait dépendre d’une variable', () => {
  const { steps } = parseScript(`
    [position_societe=outil] Delbot : Une technologie peut être formidable.
    [objet_montre=true] Connor : Cet objet…
  `);
  assert.deepEqual(steps[0].only, { variable: 'position_societe', value: 'outil' });
  assert.deepEqual(steps[1].only, { variable: 'objet_montre', value: true });
});

test('v3 : des effets en fin de réplique s’appliquent quand elle s’affiche', () => {
  const { steps } = parseScript('Delbot : Oui. Et au musée. [archive:A01 relation_margaret=1]');
  assert.deepEqual(steps[0], {
    who: 'delbo', text: 'Oui. Et au musée.',
    effects: { unlock: ['A01'], set: { relation_margaret: 1 } },
  });
});

test('v3 : effets vrai/faux, et guillemets « » autour d’une réplique retirés', () => {
  const { steps } = parseScript('Choix : ?\nA) Montrer la Roue [objet_montre=true curiosite_connor=false]\nDelbot : « Bon. Un test simple. »');
  assert.deepEqual(steps[0].options[0].effects, { set: { objet_montre: true, curiosite_connor: false } });
  assert.equal(steps.at(-1).text, 'Bon. Un test simple.');
});

test('« Jeu course / vol / serpent : … » lance un mini-jeu, avec ou sans condition', () => {
  const { steps, crowd } = parseScript(`
Choix : Que fait Delbot ?
A) Il reste.
B) Il s'enfuit.
[B] Jeu course : Connor le suit, cours ! [course_faite=true]
Jeu vol : Valentin guide le retour.
Jeu serpent : Aide Margaret.
`);
  assert.deepEqual(steps.slice(-3), [
    { who: 'game', game: 'course', text: 'Connor le suit, cours !', effects: { set: { course_faite: true } }, only: { choice: 'choix1', option: 'B' } },
    { who: 'game', game: 'vol', text: 'Valentin guide le retour.' },
    { who: 'game', game: 'serpent', text: 'Aide Margaret.' },
  ]);
  assert.deepEqual(crowd, [], 'Jeu n’est pas un figurant');
});

test('un mini-jeu inconnu est une erreur claire', () => {
  assert.throws(() => parseScript('Jeu tetris : non'), /Script, ligne 1 : mini-jeu inconnu « tetris »/);
});

test('Nom (pose) : réplique fixe l’expression du personnage pour cette réplique', () => {
  const { steps } = parseScript(`
    Delbot (choque) : Où sont les amphis ?!
    Margaret (depite) : Encore refusé…
    Delbot : Bon.
  `);
  assert.deepEqual(steps, [
    { who: 'delbo', text: 'Où sont les amphis ?!', pose: 'choque' },
    { who: 'crowd', crowd: 'margaret', text: 'Encore refusé…', pose: 'depite' },
    { who: 'delbo', text: 'Bon.' },
  ]);
  assert.throws(() => parseScript('Delbot (furieux) : Non !'), /ligne 1 : pose inconnue « furieux »/);
});

test('Décor : nom change l’image de fond à partir de la réplique suivante', () => {
  const { steps } = parseScript(`
    Décor : 2018-lancement
    Valchat : Nous sommes en 2018.
    Delbot : Bien.
    Décor : 2018-ocean
    Delbot : La mer !
  `);
  assert.deepEqual(steps.map((s) => s.decor), ['2018-lancement', '2018-lancement', '2018-ocean']);
});

test('Présents : des personnages visibles qui ne parlent pas (encore)', () => {
  const { steps, crowd } = parseScript(`
    Présents : Geoffrey Hinton, Sam Altman
    Valchat : En 2023…
  `);
  assert.deepEqual(steps, [{ who: 'valchat', text: 'En 2023…' }]);
  assert.deepEqual(crowd.map((c) => c.id), ['geoffrey-hinton', 'sam-altman']);
});

test('Jeu nuit : lance le mini-jeu « Rendre la nuit » de la partie environnement', () => {
  const { steps } = parseScript('Jeu nuit : Règle les lampadaires.');
  assert.deepEqual(steps, [{ who: 'minigame', id: 'rendre-la-nuit', text: 'Règle les lampadaires.' }]);
});

test('Jeu manche : lance la traversée sous la Manche (défi Eurotunnel)', () => {
  const { steps } = parseScript('Jeu manche : Le tunnel approche.');
  assert.deepEqual(steps, [{ who: 'minigame', id: 'traversee', text: 'Le tunnel approche.' }]);
});
