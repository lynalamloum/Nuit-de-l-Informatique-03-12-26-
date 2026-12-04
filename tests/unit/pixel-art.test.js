import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DELBO_FRAMES, PALETTE, spritePixels } from '../../js/pixel-art.js';

test('petit Delbo : trois images de 16 × 23 pixels', () => {
  assert.deepEqual(Object.keys(DELBO_FRAMES), ['run1', 'run2', 'jump']);
  for (const [name, rows] of Object.entries(DELBO_FRAMES)) {
    assert.equal(rows.length, 23, name);
    rows.forEach((r, y) => assert.equal(r.length, 16, `${name} ligne ${y}`));
  }
});

test('chaque lettre a une couleur dans la palette', () => {
  for (const rows of Object.values(DELBO_FRAMES)) {
    for (const c of rows.join('')) if (c !== '.') assert.ok(PALETTE[c], `lettre inconnue ${c}`);
  }
});

test('spritePixels : les pixels colorés, sans les transparents', () => {
  assert.deepEqual(spritePixels(['.h', 'e.'], { h: '#111', e: '#222' }), [
    { x: 1, y: 0, color: '#111' },
    { x: 0, y: 1, color: '#222' },
  ]);
});
