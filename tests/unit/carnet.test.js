import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, frise, projections, notificationsFor, unreadCount, readNotice, museum, SALLES } from '../../js/carnet.js';

// Carnet de découverte (scénario v3, §8 et §17).

test('pages du carnet : P00, A01 à A04 puis la partie Environnement, avec des identifiants stables', () => {
  assert.deepEqual(PAGES.map((p) => p.id), ['P00', 'A01', 'A02', 'A03', 'A04', 'A05', 'S01', 'P02', 'P01']);
  assert.equal(PAGES.find((p) => p.id === 'P00').nature, 'Projection fictionnelle');
});

test('frise : triée par date de l’événement, même si découverte dans un autre ordre (§8.4)', () => {
  const f = frise(['A02', 'A03', 'A04', 'A01'], []);
  assert.deepEqual(f.map((p) => p.id), ['A01', 'A05', 'A02', 'A03', 'A04'], 'A05 (2018) prend sa place dans la frise');
  assert.deepEqual(f.map((p) => p.rang), [4, null, 1, 2, 3], 'l’ordre de découverte est conservé ; A05 pas encore retrouvée');
});

test('frise : les pages pas encore retrouvées restent visibles, sans leur résumé', () => {
  const f = frise(['A03'], []);
  const a01 = f.find((p) => p.id === 'A01');
  assert.equal(a01.statut, 'inconnue');
  assert.equal(a01.titre, 'Archive non retrouvée');
  assert.equal(a01.resume, undefined);
});

test('frise : statut nouvelle puis lue ; P00 n’est pas mêlée aux pages historiques', () => {
  const f = frise(['P00', 'A01', 'A02'], ['A01']);
  assert.ok(!f.some((p) => p.id === 'P00'));
  assert.equal(f.find((p) => p.id === 'A01').statut, 'lue');
  assert.equal(f.find((p) => p.id === 'A02').statut, 'nouvelle');
  assert.deepEqual(projections(['P00'], []).map((p) => p.id), ['P00']);
});

test('notification : NOUVELLE DÉCOUVERTE avec la date et le titre (§8.3)', () => {
  assert.deepEqual(notificationsFor('A01', []), [{
    type: 'nouvelle', id: 'A01',
    text: 'NOUVELLE DÉCOUVERTE — 2014 : Malala et le droit à l’éducation. Une nouvelle page a été ajoutée à votre carnet.',
  }]);
});

test('notification : 2014 après 2025 → aussi PAGE ANTÉRIEURE RETROUVÉE (§17)', () => {
  const n = notificationsFor('A01', ['A04', 'A03', 'A02']);
  assert.deepEqual(n.map((x) => x.type), ['nouvelle', 'anterieure']);
  assert.equal(n[1].text, 'PAGE ANTÉRIEURE RETROUVÉE — Vous venez de découvrir une information datant de 2014. Votre carnet a été mis à jour. Consultez les pages précédentes pour retrouver les découvertes que vous aviez manquées.');
});

test('notification : DÉJÀ ARCHIVÉ si la page est déjà dans le carnet (pas de doublon)', () => {
  assert.deepEqual(notificationsFor('A02', ['A02']), [{
    type: 'deja', id: 'A02', text: 'DÉJÀ ARCHIVÉ — Cette information figure déjà dans votre carnet.',
  }]);
});

test('badge : nombre de pages découvertes pas encore lues ; PAGE LUE', () => {
  assert.equal(unreadCount(['P00', 'A01', 'A02'], ['A01']), 2);
  assert.equal(readNotice('A01'), 'PAGE LUE — Malala et le droit à l’éducation.');
});

test('musée : cinq salles ; A01 en Éducation et droits, A02 à A04 en IA et société', () => {
  assert.equal(SALLES.length, 5);
  const m = museum(['A01', 'A04', 'P00']);
  assert.deepEqual(m.find((s) => s.nom === 'Éducation et droits').archives, ['A01']);
  assert.deepEqual(m.find((s) => s.nom === 'IA et société').archives, ['A04']);
  assert.deepEqual(m.find((s) => s.nom === 'Environnement').archives, []);
});
