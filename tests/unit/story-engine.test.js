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
