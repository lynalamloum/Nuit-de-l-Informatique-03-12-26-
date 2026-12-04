import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES_ENVIRONNEMENT, SCENE_2042, SCENE_2018, APRES, insererEnvironnement } from '../../js/environnement.js';
import { V3_SCENES } from '../../js/story-v3.js';
import { SCENES } from '../../js/histoire.js';
import { decorFor } from '../../js/svg.js';
import { WHEEL_YEARS } from '../../js/wheel.js';

const trouver = (scenes, id) => scenes.find((s) => s.id === id);

test('environnement : deux scènes, 2042 puis 2018, avec leur décor et une année de la roue', () => {
  assert.deepEqual(SCENES_ENVIRONNEMENT.map((s) => [s.id, s.year]), [[SCENE_2042, 2042], [SCENE_2018, 2018]]);
  for (const s of SCENES_ENVIRONNEMENT) {
    assert.match(decorFor(s.theme), new RegExp(`data-theme="${s.theme}"`));
    assert.ok(WHEEL_YEARS.includes(s.year));
  }
});

test('environnement : le mini-jeu se place juste avant le retour des étoiles, sans choix A/B/C', () => {
  const steps = trouver(SCENES_ENVIRONNEMENT, SCENE_2042).steps;
  const i = steps.findIndex((st) => st.who === 'minigame');
  assert.equal(steps.filter((st) => st.who === 'minigame').length, 1);
  assert.equal(steps[i].id, 'rendre-la-nuit');
  assert.match(steps[i + 1].text, /^Le parc s'assombrit/);
  assert.equal(steps.filter((st) => st.who === 'choice').length, 0);
});

test('environnement : P01 en 2042 et A05 en 2018 sont ajoutés au carnet', () => {
  const debloque = (id, archive) => trouver(SCENES_ENVIRONNEMENT, id).steps.filter((st) => st.effects?.unlock?.includes(archive));
  assert.equal(debloque(SCENE_2042, 'P01').length, 1);
  assert.equal(debloque(SCENE_2018, 'A05').length, 1);
});

test('environnement : Eli (2042) et l’astronome (2018) sont des figurants', () => {
  assert.deepEqual(trouver(SCENES_ENVIRONNEMENT, SCENE_2042).crowd.map((c) => c.id), ['eli']);
  assert.deepEqual(trouver(SCENES_ENVIRONNEMENT, SCENE_2018).crowd.map((c) => c.id), ['astronome']);
});

test('environnement : insertion entre S10 et S11, scénario v3 inchangé', () => {
  const avant = JSON.stringify(V3_SCENES);
  const ids = insererEnvironnement(V3_SCENES).map((s) => s.id);
  assert.equal(JSON.stringify(V3_SCENES), avant);
  const i = ids.indexOf(APRES);
  assert.deepEqual(ids.slice(i, i + 4), [APRES, SCENE_2042, SCENE_2018, 's11-2025']);
  assert.throws(() => insererEnvironnement([]), /introuvable/);
});

test('environnement : dans l’histoire, S10 → 2042 → 2018 → S11 par la roue', () => {
  assert.equal(trouver(SCENES, APRES).exit.to, SCENE_2042);
  assert.equal(trouver(SCENES, SCENE_2042).exit.to, SCENE_2018);
  assert.deepEqual(trouver(SCENES, SCENE_2018).exit, { to: 's11-2025', label: 'Tourner la roue → 2025' });
});
