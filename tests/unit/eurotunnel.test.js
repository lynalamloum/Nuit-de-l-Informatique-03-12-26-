import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENEMENTS, etatApres, texte, QUIZ, verifierQuiz, PIECES_QUIZ } from '../../js/eurotunnel.js';

// Traversée sous la Manche (entre 2046 et Oslo 2014) : 5 événements dans l'ordre du défi Eurotunnel.

test('5 événements, dans l’ordre : remous, tunnel, contrôle britannique, retour, pause en famille', () => {
  assert.deepEqual(EVENEMENTS.map((e) => e.id), ['remous', 'tunnel', 'controle', 'retour', 'pause']);
  assert.deepEqual(EVENEMENTS.map((e) => e.emoji), ['🌊', '🌑', '🇬🇧', '🇫🇷', '🎲']);
  for (const e of EVENEMENTS) {
    assert.ok(e.titre.fr && e.titre.en, `${e.id} : titre FR et EN`);
    assert.ok(e.texte.fr && e.texte.en, `${e.id} : texte FR et EN`);
  }
});

test('etatApres : effets cumulés sur l’interface à chaque étape', () => {
  assert.deepEqual(etatApres(0), { secousse: true, sombre: false, langue: 'fr' });
  assert.deepEqual(etatApres(1), { secousse: false, sombre: true, langue: 'fr' });
  assert.deepEqual(etatApres(2), { secousse: false, sombre: true, langue: 'en' });
  // côté français : on sort du tunnel et on revient au français
  assert.deepEqual(etatApres(3), { secousse: false, sombre: false, langue: 'fr' });
  assert.deepEqual(etatApres(4), { secousse: false, sombre: false, langue: 'fr' });
});

test('texte : libellés de l’interface en français et en anglais, repli sur le français', () => {
  assert.equal(texte('fr', 'next'), 'Continuer ▸');
  assert.equal(texte('en', 'next'), 'Continue ▸');
  assert.equal(texte('en', 'back'), '◂ Back');
  assert.equal(texte('en', 'carnet'), 'Notebook');
  assert.equal(texte('de', 'carnet'), 'Carnet');
  assert.equal(texte('en', 'inconnu'), 'inconnu');
});

test('pause en famille : défi bilingue hors connexion, réponses souples', () => {
  assert.equal(QUIZ.length, 3);
  for (const q of QUIZ) assert.ok(q.question && q.reponses.length && q.solution);
  const [ecole] = QUIZ;
  assert.ok(verifierQuiz(ecole, 'School'));
  assert.ok(verifierQuiz(ecole, '  the school '));
  assert.ok(!verifierQuiz(ecole, 'scool'));
  assert.ok(!verifierQuiz(ecole, ''));
  assert.equal(PIECES_QUIZ, 1);
});
