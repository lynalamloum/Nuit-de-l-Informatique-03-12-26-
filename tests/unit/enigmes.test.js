import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENIGMES, REWARD, available, isCorrect, solve, normalize } from '../../js/enigmes.js';
import { createGameState } from '../../js/game-state.js';
import { V3_SCENES } from '../../js/story-v3.js';
import { PAGES } from '../../js/carnet.js';

// Mission de Valchat : 3 énigmes liées à l'histoire, qui rapportent des pièces.

test('3 énigmes, chacune débloquée après une scène du parcours, dans l’ordre de l’histoire', () => {
  assert.deepEqual(ENIGMES.map((e) => e.id), ['E1', 'E2', 'E3']);
  const order = V3_SCENES.map((s) => s.id);
  const idx = ENIGMES.map((e) => order.indexOf(e.after));
  assert.ok(idx.every((i) => i >= 0));
  assert.deepEqual([...idx].sort((a, b) => a - b), idx);
});

test('available : rien au début, puis les énigmes arrivent au fil des scènes', () => {
  assert.deepEqual(available('s01-batiment-g'), []);
  assert.deepEqual(available('s03-esplanade').map((e) => e.id), ['E1']);
  assert.deepEqual(available('s14-depot').map((e) => e.id), ['E1', 'E2']);
  assert.deepEqual(available('s18-revelation').map((e) => e.id), ['E1', 'E2', 'E3']);
  assert.deepEqual(available('intro-2014'), [], 'hors du parcours : pas de mission');
});

test('E1 : la date du panneau de l’esplanade, écrite de plusieurs façons', () => {
  const e = ENIGMES[0];
  for (const a of ['03122046', '03/12/2046', '3/12/2046', ' 03.12.2046 ', '3 décembre 2046', '3 Decembre 2046']) {
    assert.ok(isCorrect(e, a), a);
  }
  assert.ok(!isCorrect(e, '03122026'));
});

test('E2 : remettre les 4 archives dans l’ordre des dates (comme la frise du carnet)', () => {
  const e = ENIGMES[1];
  assert.equal(e.type, 'ordre');
  const byDate = PAGES.filter((p) => !p.id.startsWith('P')).sort((a, b) => a.date.localeCompare(b.date)).map((p) => p.id);
  assert.deepEqual([...e.items.map((i) => i.id)].sort(), [...byDate].sort());
  assert.notDeepEqual(e.items.map((i) => i.id), byDate, 'proposées dans le désordre');
  assert.ok(isCorrect(e, byDate));
  assert.ok(!isCorrect(e, [...byDate].reverse()));
});

test('E3 : le message chiffré de Valentin (décalage de 3 lettres)', () => {
  const e = ENIGMES[2];
  assert.equal(e.chiffre, 'SRVVLELOLWH');
  assert.ok(isCorrect(e, 'possibilité'));
  assert.ok(isCorrect(e, 'Possibilite'));
  assert.ok(!isCorrect(e, 'prediction'));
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
  assert.equal(normalize(' Possibilité ! '), 'possibilite');
  assert.equal(normalize('3 Décembre'), '3decembre');
});
