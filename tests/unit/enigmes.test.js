import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENIGMES, REWARD, available, isCorrect, solve, normalize } from '../../js/enigmes.js';
import { createGameState } from '../../js/game-state.js';
import { FINAL_SCENES } from '../../js/story-final.js';
import { PAGES } from '../../js/carnet.js';

// Cyber Escape Challenge (mission de Valchat) : 3 énigmes liées à l'histoire, qui rapportent des pièces.

test('3 énigmes, chacune débloquée après une scène du parcours, dans l’ordre de l’histoire', () => {
  assert.deepEqual(ENIGMES.map((e) => e.id), ['E1', 'E2', 'E3']);
  const order = FINAL_SCENES.map((s) => s.id);
  const idx = ENIGMES.map((e) => order.indexOf(e.after));
  assert.ok(idx.every((i) => i >= 0));
  assert.deepEqual([...idx].sort((a, b) => a - b), idx);
});

test('available : rien au début, puis les énigmes arrivent au fil des scènes', () => {
  assert.deepEqual(available('f01-prologue'), []);
  assert.deepEqual(available('f02-esplanade'), []);
  assert.deepEqual(available('f03-margaret').map((e) => e.id), ['E1']);
  assert.deepEqual(available('f10-connor').map((e) => e.id), ['E1', 'E2']);
  assert.deepEqual(available('f13-2025').map((e) => e.id), ['E1', 'E2', 'E3']);
  assert.deepEqual(available('f15-musee').map((e) => e.id), ['E1', 'E2', 'E3']);
  assert.deepEqual(available('intro-2014'), [], 'hors du parcours : pas de mission');
});

test('E1 : la borne de maintenance 1202 demande la date du jour, écrite de plusieurs façons', () => {
  const e = ENIGMES[0];
  for (const a of ['03122046', '03/12/2046', '3/12/2046', ' 03.12.2046 ', '3 décembre 2046', '3 Decembre 2046']) {
    assert.ok(isCorrect(e, a), a);
  }
  assert.ok(!isCorrect(e, '03122026'));
});

test('E3 : le tableau d’enquête relie chaque difficulté à la solution humaine (dernier dialogue)', () => {
  const e = ENIGMES[2];
  assert.equal(e.type, 'relier');
  assert.equal(e.items.length, 4);
  const good = Object.fromEntries(e.items.map((it) => [it.id, e.solution[it.id]]));
  assert.ok(isCorrect(e, good));
  const swapped = { ...good, [e.items[0].id]: good[e.items[1].id], [e.items[1].id]: good[e.items[0].id] };
  assert.ok(!isCorrect(e, swapped));
  assert.ok(!isCorrect(e, {}), 'tout doit être relié');
  // chaque solution proposée est une vraie option, et les options ne sont pas dans l'ordre des difficultés
  const ids = e.options.map((o) => o.id);
  assert.deepEqual([...ids].sort(), Object.values(e.solution).sort());
  assert.notDeepEqual(ids, e.items.map((it) => e.solution[it.id]));
});

test('aide graduée : indice après 2 erreurs, solution accompagnée après 3', async () => {
  const { aide } = await import('../../js/enigmes.js');
  assert.equal(aide(0), 'aucune');
  assert.equal(aide(1), 'aucune');
  assert.equal(aide(2), 'indice');
  assert.equal(aide(3), 'solution');
  assert.equal(aide(7), 'solution');
  for (const e of ENIGMES) assert.ok(e.indice && e.solutionTexte, `${e.id} : indice et solution écrits`);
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
