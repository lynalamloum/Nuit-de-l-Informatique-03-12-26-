import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENIGMES, REWARD, available, isCorrect, solve, normalize } from '../../js/enigmes.js';
import { createGameState } from '../../js/game-state.js';
import { FINAL_SCENES } from '../../js/story-final.js';
import { PAGES, genre } from '../../js/carnet.js';

// Mission de Valchat : 3 énigmes liées à l'histoire, qui rapportent des pièces.

test('3 énigmes, chacune débloquée après une scène du parcours, dans l’ordre de l’histoire', () => {
  assert.deepEqual(ENIGMES.map((e) => e.id), ['E1', 'E2', 'E3']);
  const order = FINAL_SCENES.map((s) => s.id);
  const idx = ENIGMES.map((e) => order.indexOf(e.after));
  assert.ok(idx.every((i) => i >= 0));
  assert.deepEqual([...idx].sort((a, b) => a - b), idx);
});

test('available : rien au début, puis les énigmes arrivent au fil des scènes', () => {
  assert.deepEqual(available('f01-prologue'), []);
  assert.deepEqual(available('f02-esplanade').map((e) => e.id), ['E1']);
  assert.deepEqual(available('f10-connor').map((e) => e.id), ['E1', 'E2']);
  assert.deepEqual(available('f13-2025').map((e) => e.id), ['E1', 'E2', 'E3']);
  assert.deepEqual(available('f15-musee').map((e) => e.id), ['E1', 'E2', 'E3']);
  assert.deepEqual(available('intro-2014'), [], 'hors du parcours : pas de mission');
});

test('E1 : la date de l’arrivée en 2046, écrite de plusieurs façons', () => {
  const e = ENIGMES[0];
  for (const a of ['03122046', '03/12/2046', '3/12/2046', ' 03.12.2046 ', '3 décembre 2046', '3 Decembre 2046']) {
    assert.ok(isCorrect(e, a), a);
  }
  assert.ok(!isCorrect(e, '03122026'));
});

test('E3 : remettre les 4 archives dans l’ordre des dates (comme la frise du carnet)', () => {
  const e = ENIGMES[2];
  assert.equal(e.type, 'ordre');
  // les quatre archives de l'énigme : les faits historiques hors salle Environnement (A05 et la fiche S01 n'en font pas partie)
  const byDate = PAGES.filter((p) => genre(p) === 'fait' && p.salle !== 'Environnement').sort((a, b) => a.date.localeCompare(b.date)).map((p) => p.id);
  assert.deepEqual([...e.items.map((i) => i.id)].sort(), [...byDate].sort());
  assert.notDeepEqual(e.items.map((i) => i.id), byDate, 'proposées dans le désordre');
  assert.ok(isCorrect(e, byDate));
  assert.ok(!isCorrect(e, [...byDate].reverse()));
});

test('E2 : le dossier chiffré de Connor (décalage de 3 lettres) cache PROJET ORPHEUS', () => {
  const e = ENIGMES[1];
  assert.equal(e.chiffre, 'RUSKHXV');
  const decale = [...e.chiffre].map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + 23) % 26) + 65)).join('');
  assert.equal(decale, 'ORPHEUS');
  assert.ok(isCorrect(e, 'Orpheus'));
  assert.ok(isCorrect(e, 'projet ORPHÉUS'));
  assert.ok(!isCorrect(e, 'possibilite'));
});

test('solve : une bonne réponse rapporte des pièces une seule fois ; une mauvaise, rien', () => {
  const g = createGameState();
  assert.deepEqual(solve(g, 'E1', 'faux'), { ok: false, gained: 0 });
  assert.deepEqual(solve(g, 'E1', '03/12/2046'), { ok: true, gained: REWARD });
  assert.equal(g.get('pieces'), REWARD);
  assert.deepEqual(solve(g, 'E1', '03/12/2046'), { ok: true, gained: 0 }, 'déjà résolue');
  assert.deepEqual(g.get('enigmes'), ['E1']);
});

test('normalize : sans accents, majuscules, espaces ni ponctuation', () => {
  assert.equal(normalize(' Orphéus ! '), 'orpheus');
  assert.equal(normalize('3 Décembre'), '3decembre');
});
