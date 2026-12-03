import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bubbleShift } from '../../js/layout.js';

// bubbleShift(centreX, largeurBulle, largeurScène, marge) → décalage en px
test('bulle déjà dans la scène → aucun décalage', () => {
  assert.equal(bubbleShift(200, 100, 400, 8), 0);
});

test('bulle qui dépasse à gauche → décalée vers la droite', () => {
  // bord gauche = 30 - 50 = -20 → doit aller à 8 → +28
  assert.equal(bubbleShift(30, 100, 400, 8), 28);
});

test('bulle qui dépasse à droite → décalée vers la gauche', () => {
  // bord droit = 380 + 50 = 430 → doit aller à 392 → -38
  assert.equal(bubbleShift(380, 100, 400, 8), -38);
});

test('bulle plus large que la scène → collée à la marge gauche', () => {
  assert.equal(bubbleShift(200, 500, 400, 8), 8 - (200 - 250));
});
