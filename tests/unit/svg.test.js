import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decorFor, figurantSVG, wheelSVG } from '../../js/svg.js';
import { SCENES } from '../../js/story-data.js';
import { WHEEL_YEARS } from '../../js/wheel.js';

test('chaque thème de scène a un décor SVG', () => {
  for (const s of SCENES) {
    const svg = decorFor(s.theme);
    assert.match(svg, /^<svg[\s>]/, s.theme);
    assert.match(svg, /data-theme="[^"]+"/);
    assert.notEqual(svg.match(/data-theme="([^"]+)"/)[1], 'default', `décor manquant pour ${s.theme}`);
  }
});

test('un thème inconnu renvoie un décor par défaut (pas d’erreur)', () => {
  assert.match(decorFor('nope'), /data-theme="default"/);
});

test('figurantSVG produit une silhouette, avec des couleurs différentes selon l’index', () => {
  const a = figurantSVG(0);
  const b = figurantSVG(1);
  assert.match(a, /^<svg[\s>]/);
  assert.notEqual(a, b);
});

test('wheelSVG dessine un segment et une étiquette par année', () => {
  const svg = wheelSVG(WHEEL_YEARS);
  assert.equal((svg.match(/class="seg /g) ?? []).length, WHEEL_YEARS.length);
  for (const y of WHEEL_YEARS) assert.ok(svg.includes(`>${y}<`), `année ${y}`);
});

test('wheelSVG marque chaque segment avec son année (pour le surligner)', () => {
  const svg = wheelSVG([2006, 2012]);
  assert.match(svg, /data-year="2006"/);
  assert.match(svg, /data-year="2012"/);
});
