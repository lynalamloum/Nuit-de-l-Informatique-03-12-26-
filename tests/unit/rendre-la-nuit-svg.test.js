import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vueNuitSVG } from '../../js/rendre-la-nuit-svg.js';
import { REGLAGES_2042, calculerIndicateurs, changerReglage } from '../../js/rendre-la-nuit.js';

const vue = (r) => vueNuitSVG(r, calculerIndicateurs(r));
const count = (svg, re) => (svg.match(re) ?? []).length;

test('vue : la ville de 2042 n\'a aucune étoile, une ville réglée en a', () => {
  const sombre = ['parcs', 'orientation', 'couleur', 'coupureNuit']
    .reduce((r, k, i) => changerReglage(r, k, [false, 'sol', 'ambre', true][i]), REGLAGES_2042);
  assert.equal(count(vue(REGLAGES_2042), /class="star"/g), 0);
  assert.ok(count(vue(sombre), /class="star"/g) > 5);
});

test('vue : un lampadaire par zone allumée, de la bonne couleur', () => {
  assert.equal(count(vue(REGLAGES_2042), /class="lamp"/g), 3);
  const r = changerReglage(changerReglage(REGLAGES_2042, 'parcs', false), 'couleur', 'ambre');
  const svg = vue(r);
  assert.equal(count(svg, /class="lamp"/g), 2);
  assert.match(svg, /#ffb347/);
});

test('vue : la luciole n\'apparaît que si le défi est réussi', () => {
  assert.doesNotMatch(vue(REGLAGES_2042), /class="luciole"/);
  const ok = ['parcs', 'orientation', 'couleur', 'coupureNuit']
    .reduce((r, k, i) => changerReglage(r, k, [false, 'sol', 'ambre', true][i]), REGLAGES_2042);
  assert.match(vue(ok), /class="luciole"/);
});
