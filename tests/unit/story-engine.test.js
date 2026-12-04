import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStoryEngine } from '../../js/story-engine.js';

const scenes = [
  {
    id: 'a', year: 2014,
    steps: [
      { who: 'valchat', text: 'Bonjour' },
      { who: 'delbo', text: 'Salut' },
    ],
    exit: { to: 'b', label: 'Tourner la roue' },
  },
  {
    id: 'b', year: 2034,
    steps: [{ who: 'narration', text: 'Fin' }],
  },
];

test('démarre sur la première étape de la scène de départ', () => {
  const e = createStoryEngine(scenes, 'a');
  assert.equal(e.scene().id, 'a');
  assert.deepEqual(e.step(), { who: 'valchat', text: 'Bonjour' });
});

test('next() avance d’une réplique', () => {
  const e = createStoryEngine(scenes, 'a');
  const r = e.next();
  assert.equal(r.type, 'step');
  assert.equal(r.step.text, 'Salut');
});

test('à la fin d’une scène avec sortie, next() demande un voyage (sans changer de scène)', () => {
  const e = createStoryEngine(scenes, 'a');
  e.next();
  const r = e.next();
  assert.deepEqual(r, { type: 'travel', from: 2014, to: 2034, sceneId: 'b', label: 'Tourner la roue' });
  assert.equal(e.scene().id, 'a', 'on reste dans la scène tant que la roue n’a pas tourné');
  assert.equal(e.awaitingTravel(), true);
});

test('travel() entre dans la scène cible à l’étape 0', () => {
  const e = createStoryEngine(scenes, 'a');
  e.next(); e.next();
  const r = e.travel();
  assert.equal(r.type, 'step');
  assert.equal(e.scene().id, 'b');
  assert.equal(e.step().text, 'Fin');
  assert.equal(e.awaitingTravel(), false);
});

test('travel() sans voyage en attente lève une erreur', () => {
  const e = createStoryEngine(scenes, 'a');
  assert.throws(() => e.travel(), /voyage/i);
});

test('next() pendant l’attente du voyage ne fait rien de plus', () => {
  const e = createStoryEngine(scenes, 'a');
  e.next(); e.next();
  const r = e.next();
  assert.equal(r.type, 'travel');
  assert.equal(e.scene().id, 'a');
});

test('fin de la dernière scène sans sortie → type "end"', () => {
  const e = createStoryEngine(scenes, 'b');
  assert.deepEqual(e.next(), { type: 'end' });
});

test('scène de départ inconnue → erreur explicite', () => {
  assert.throws(() => createStoryEngine(scenes, 'zzz'), /zzz/);
});

test('onChange est appelé à chaque changement', () => {
  const calls = [];
  const e = createStoryEngine(scenes, 'a', { onChange: (s) => calls.push(s.type) });
  e.next(); e.next(); e.travel();
  assert.deepEqual(calls, ['step', 'travel', 'step']);
});

// --- Choix et retour en arrière ---
import { createGameState } from '../../js/game-state.js';

const withChoice = [
  {
    id: 'c', year: 2046,
    steps: [
      { who: 'delbo', text: 'Avant' },
      { who: 'choice', id: 'choix1', text: 'Confiance ?', options: [
        { key: 'A', label: 'Oui', effects: { add: { confianceConnor: 1 } } },
        { key: 'C', label: 'Non', effects: {} },
      ] },
      { who: 'crowd', crowd: 'connor', text: 'Merci', only: { choice: 'choix1', option: 'A' } },
      { who: 'crowd', crowd: 'connor', text: 'Vous avez raison', only: { choice: 'choix1', option: 'C' } },
      { who: 'delbo', text: 'Après' },
    ],
    exit: { to: 'd', label: 'Go' },
  },
  { id: 'd', year: 2038, steps: [{ who: 'narration', text: 'Suite' }] },
];

test('un choix bloque next() tant qu’on n’a pas choisi', () => {
  const e = createStoryEngine(withChoice, 'c');
  const r = e.next();
  assert.equal(r.type, 'choice');
  assert.equal(r.step.id, 'choix1');
  assert.equal(e.awaitingChoice(), true);
  assert.equal(e.next().type, 'choice', 'toujours bloqué');
});

test('choose() applique les effets et n’affiche que les répliques de l’option choisie', () => {
  const game = createGameState();
  const e = createStoryEngine(withChoice, 'c', { game });
  e.next();
  const r = e.choose('A');
  assert.equal(r.step.text, 'Merci');
  assert.equal(game.get('confianceConnor'), 1);
  assert.equal(e.next().step.text, 'Après', 'la réplique de l’option C est sautée');
  assert.equal(e.answer('c', 'choix1'), 'A');
});

test('choose() avec une autre option suit l’autre branche', () => {
  const e = createStoryEngine(withChoice, 'c');
  e.next();
  assert.equal(e.choose('C').step.text, 'Vous avez raison');
  assert.equal(e.next().step.text, 'Après');
});

test('choose() hors d’un choix ou avec une option inconnue : erreur', () => {
  const e = createStoryEngine(withChoice, 'c');
  assert.throws(() => e.choose('A'), /choix/i);
  e.next();
  assert.throws(() => e.choose('Z'), /Z/);
});

test('back() revient à la réplique précédente', () => {
  const e = createStoryEngine(scenes, 'a');
  assert.equal(e.canGoBack(), false);
  e.next();
  assert.equal(e.canGoBack(), true);
  const r = e.back();
  assert.equal(r.type, 'step');
  assert.equal(r.step.text, 'Bonjour');
  assert.equal(e.canGoBack(), false);
  assert.equal(e.back(), null, 'rien avant le début');
});

test('back() après un choix annule le choix et ses effets', () => {
  const game = createGameState();
  const e = createStoryEngine(withChoice, 'c', { game });
  e.next();
  e.choose('A');
  const r = e.back();
  assert.equal(r.step.who, 'choice');
  assert.equal(e.awaitingChoice(), true);
  assert.equal(e.answer('c', 'choix1'), undefined);
  assert.equal(game.get('confianceConnor'), 0);
  assert.equal(e.choose('C').step.text, 'Vous avez raison', 'on peut choisir autre chose');
});

test('back() après un voyage revient dans la scène d’avant (sceneChanged)', () => {
  const game = createGameState({ startScene: 'a' });
  const e = createStoryEngine(scenes, 'a', { game });
  e.next(); e.next(); e.travel();
  assert.equal(game.currentScene(), 'b');
  const r = e.back();
  assert.equal(r.sceneChanged, true);
  assert.equal(e.scene().id, 'a');
  assert.equal(e.step().text, 'Salut');
  assert.equal(game.currentScene(), 'a');
});

test('back() pendant l’attente du voyage annule le voyage', () => {
  const e = createStoryEngine(scenes, 'a');
  e.next(); e.next();
  assert.equal(e.awaitingTravel(), true);
  const r = e.back();
  assert.equal(e.awaitingTravel(), false);
  assert.equal(r.step.text, 'Bonjour');
});

// --- Scénario v3 : conditions sur variables, effets de réplique, scènes de la même année ---

const v3 = [
  {
    id: 's1', year: 2046,
    steps: [
      { who: 'delbo', text: 'Début' },
      { who: 'delbo', text: 'Archive !', effects: { unlock: ['A01'] } },
      { who: 'delbo', text: 'Humain', only: { variable: 'position_societe', value: 'humain' } },
      { who: 'delbo', text: 'Outil', only: { variable: 'position_societe', value: 'outil' } },
    ],
    exit: { to: 's2', label: 'Suite' },
  },
  { id: 's2', year: 2046, steps: [{ who: 'narration', text: 'Même année' }], exit: { to: 's3', label: 'Roue' } },
  { id: 's3', year: 2014, steps: [{ who: 'narration', text: 'Oslo' }] },
];

test('une réplique peut dépendre d’une variable de la partie', () => {
  const game = createGameState();
  game.setVariable('position_societe', 'outil');
  const e = createStoryEngine(v3, 's1', { game });
  e.next();
  assert.equal(e.next().step.text, 'Outil');
});

test('les effets d’une réplique s’appliquent quand elle s’affiche, et s’annulent avec Retour', () => {
  const game = createGameState();
  const e = createStoryEngine(v3, 's1', { game });
  e.next();
  assert.deepEqual(game.get('archives'), ['A01']);
  e.back();
  assert.deepEqual(game.get('archives'), []);
});

test('scène suivante de la même année : on y passe sans tourner la roue', () => {
  const game = createGameState();
  const e = createStoryEngine(v3, 's1', { game });
  e.next(); // Archive
  const r = e.next(); // plus de réplique visible → s2 directement
  assert.equal(r.type, 'step');
  assert.equal(r.sceneChanged, true);
  assert.equal(e.scene().id, 's2');
  assert.equal(game.currentScene(), 's2');
  assert.equal(e.next().type, 'travel', 'changer d’année demande toujours la roue');
});
