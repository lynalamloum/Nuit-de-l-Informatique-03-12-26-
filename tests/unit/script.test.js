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
