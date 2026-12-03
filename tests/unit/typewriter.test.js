import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTypewriter } from '../../js/typewriter.js';

// Planificateur factice : on fait avancer le temps à la main, sans vrai setTimeout.
function fakeScheduler() {
  const queue = [];
  return {
    schedule: (fn) => { queue.push(fn); return queue.length; },
    cancel: () => { queue.length = 0; },
    tick(n = 1) { for (let i = 0; i < n && queue.length; i++) queue.shift()(); },
    flush() { while (queue.length) queue.shift()(); },
  };
}

test('affiche le texte lettre par lettre', () => {
  const s = fakeScheduler();
  const seen = [];
  createTypewriter('abc', { onUpdate: (t) => seen.push(t), schedule: s.schedule, cancel: s.cancel });
  s.flush();
  assert.deepEqual(seen, ['a', 'ab', 'abc']);
});

test('appelle onDone une seule fois à la fin', () => {
  const s = fakeScheduler();
  let done = 0;
  createTypewriter('hé', { onUpdate() {}, onDone: () => done++, schedule: s.schedule, cancel: s.cancel });
  s.flush();
  assert.equal(done, 1);
});

test('skip() affiche tout de suite le texte complet', () => {
  const s = fakeScheduler();
  const seen = [];
  let done = 0;
  const tw = createTypewriter('bonjour', {
    onUpdate: (t) => seen.push(t), onDone: () => done++, schedule: s.schedule, cancel: s.cancel,
  });
  s.tick(2);
  tw.skip();
  s.flush();
  assert.equal(seen.at(-1), 'bonjour');
  assert.equal(done, 1);
  assert.equal(tw.isDone(), true);
});

test('isDone() est faux pendant la frappe', () => {
  const s = fakeScheduler();
  const tw = createTypewriter('abc', { onUpdate() {}, schedule: s.schedule, cancel: s.cancel });
  s.tick(1);
  assert.equal(tw.isDone(), false);
});

test('texte vide → terminé immédiatement', () => {
  const s = fakeScheduler();
  let done = 0;
  const tw = createTypewriter('', { onUpdate() {}, onDone: () => done++, schedule: s.schedule, cancel: s.cancel });
  assert.equal(tw.isDone(), true);
  assert.equal(done, 1);
});

test('gère les caractères accentués et emojis sans les couper', () => {
  const s = fakeScheduler();
  const seen = [];
  createTypewriter('é🧬', { onUpdate: (t) => seen.push(t), schedule: s.schedule, cancel: s.cancel });
  s.flush();
  assert.deepEqual(seen, ['é', 'é🧬']);
});
