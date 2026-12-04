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

test('petit Valentin (16 × 16, pull bleu marine) et tête de Margaret (12 × 12, lunettes)', async () => {
  const { VALENTIN_FLY, MARGARET_HEAD } = await import('../../js/pixel-art.js');
  assert.equal(VALENTIN_FLY.length, 16);
  VALENTIN_FLY.forEach((r) => assert.equal(r.length, 16));
  assert.equal(MARGARET_HEAD.length, 12);
  MARGARET_HEAD.forEach((r) => assert.equal(r.length, 12));
  for (const c of [...VALENTIN_FLY, ...MARGARET_HEAD].join('')) if (c !== '.') assert.ok(PALETTE[c], `lettre inconnue ${c}`);
  assert.ok(VALENTIN_FLY.join('').includes('n'), 'pull bleu marine');
  assert.ok(MARGARET_HEAD.join('').includes('g'), 'lunettes');
});
