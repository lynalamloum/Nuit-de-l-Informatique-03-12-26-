import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeParts, linkScenes, startSceneFrom } from '../../js/parts.js';

const a = [{ id: 'a1', year: 2014, steps: [] }, { id: 'a2', year: 2042, steps: [] }];
const b = [{ id: 'b1', year: 2042, steps: [] }];

test('mergeParts : concatène les scènes de plusieurs parties', () => {
  assert.deepEqual(mergeParts(a, b).map((s) => s.id), ['a1', 'a2', 'b1']);
});

test('mergeParts : refuse deux scènes avec le même id', () => {
  assert.throws(() => mergeParts(a, [{ id: 'a1', year: 2046, steps: [] }]), /a1/);
});

test('linkScenes : ajoute une sortie sans modifier les scènes d’origine', () => {
  const all = mergeParts(a, b);
  const linked = linkScenes(all, 'a2', 'b1', 'Suite → 2042');
  assert.deepEqual(linked.find((s) => s.id === 'a2').exit, { to: 'b1', label: 'Suite → 2042' });
  assert.equal(all.find((s) => s.id === 'a2').exit, undefined);
});

test('linkScenes : erreur si une des deux scènes est inconnue', () => {
  assert.throws(() => linkScenes(a, 'a2', 'zzz', 'x'), /zzz/);
  assert.throws(() => linkScenes(a, 'zzz', 'a1', 'x'), /zzz/);
});

test('startSceneFrom : lit ?scene=… si la scène existe, sinon la scène par défaut', () => {
  assert.equal(startSceneFrom('?scene=a2', a, 'a1'), 'a2');
  assert.equal(startSceneFrom('?scene=inconnue', a, 'a1'), 'a1');
  assert.equal(startSceneFrom('', a, 'a1'), 'a1');
});
