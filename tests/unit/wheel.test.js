import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WHEEL_YEARS,
  segmentAngle,
  indexOfYear,
  indexAtRotation,
  computeTargetRotation,
  travelDirection,
} from '../../js/wheel.js';

test('la roue contient les années du jeu, dans l’ordre chronologique', () => {
  assert.deepEqual(WHEEL_YEARS, [2006, 2012, 2014, 2018, 2022, 2023, 2025, 2026, 2034, 2038, 2042, 2046]);
});

test('segmentAngle découpe 360° en parts égales', () => {
  assert.equal(segmentAngle(4), 90);
  assert.equal(segmentAngle(7), 360 / 7);
});

test('indexOfYear retrouve une année, et lève une erreur si elle est absente', () => {
  assert.equal(indexOfYear(2034), 8);
  assert.equal(indexOfYear(2006), 0);
  assert.throws(() => indexOfYear(1999), /1999/);
});

test('indexAtRotation : rotation 0 → le segment 0 est sous le pointeur', () => {
  assert.equal(indexAtRotation(0, 7), 0);
});

test('indexAtRotation gère les rotations négatives et multiples de 360', () => {
  const seg = segmentAngle(7);
  assert.equal(indexAtRotation(-seg * 2, 7), 2);
  assert.equal(indexAtRotation(720 - seg * 3, 7), 3);
  assert.equal(indexAtRotation(-720 - seg * 5, 7), 5);
});

test('computeTargetRotation : la roue s’arrête bien sur l’année visée (sens horaire)', () => {
  const n = WHEEL_YEARS.length;
  for (const start of [0, 17, -400, 1234.5]) {
    for (let i = 0; i < n; i++) {
      const r = computeTargetRotation(start, i, n, { turns: 3, direction: 1 });
      assert.equal(indexAtRotation(r, n), i, `start=${start} i=${i}`);
    }
  }
});

test('computeTargetRotation : sens horaire = la rotation augmente d’au moins N tours', () => {
  const r = computeTargetRotation(100, 2, 7, { turns: 3, direction: 1 });
  assert.ok(r >= 100 + 3 * 360, `r=${r}`);
  assert.ok(r < 100 + 4 * 360, `pas plus d’un tour en trop, r=${r}`);
});

test('computeTargetRotation : sens anti-horaire (retour dans le passé) = la rotation diminue', () => {
  const n = 7;
  const r = computeTargetRotation(100, 0, n, { turns: 2, direction: -1 });
  assert.ok(r <= 100 - 2 * 360, `r=${r}`);
  assert.ok(r > 100 - 3 * 360, `r=${r}`);
  assert.equal(indexAtRotation(r, n), 0);
});

test('computeTargetRotation refuse un index invalide', () => {
  assert.throws(() => computeTargetRotation(0, 7, 7), RangeError);
  assert.throws(() => computeTargetRotation(0, -1, 7), RangeError);
});

test('travelDirection : vers le futur = 1, vers le passé = -1', () => {
  assert.equal(travelDirection(2014, 2034), 1);
  assert.equal(travelDirection(2034, 2012), -1);
  assert.equal(travelDirection(2012, 2006), -1);
  assert.equal(travelDirection(2006, 2042), 1);
});
