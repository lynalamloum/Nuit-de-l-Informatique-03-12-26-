import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES_ENVIRONNEMENT, SCENE_2042, SCENE_2018 } from '../../js/environnement.js';
import { FINAL_SCENES } from '../../js/story-final.js';
import { SCENES, START_SCENE } from '../../js/histoire.js';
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
  assert.equal(steps[i].id, 'parc-vivant');
  assert.match(steps[i - 1].text, /^Mission pour toi/, 'Valchat confie la mission juste avant');
  assert.match(steps[i + 1].text, /^Le parc s'assombrit/);
  assert.equal(steps.filter((st) => st.who === 'choice').length, 0);
});

test('environnement : texte d’origine, sans effet sur le carnet (pages A05 / P01 pas encore branchées)', () => {
  const steps = SCENES_ENVIRONNEMENT.flatMap((s) => s.steps);
  assert.ok(steps.some((st) => st.text === 'Archive débloquée : protéger l\'obscurité naturelle.'));
  assert.ok(steps.some((st) => st.text.startsWith('Archive ajoutée au musée : Les gardiens de la nuit')));
  assert.ok(steps.every((st) => !st.effects), 'aucune archive débloquée : le carnet de l’équipe ne la connaît pas');
});

test('environnement : Eli (2042) et l’astronome (2018) sont des figurants', () => {
  assert.deepEqual(trouver(SCENES_ENVIRONNEMENT, SCENE_2042).crowd.map((c) => c.id), ['eli']);
  assert.deepEqual(trouver(SCENES_ENVIRONNEMENT, SCENE_2018).crowd.map((c) => c.id), ['astronome']);
});

test('environnement : partie à part, le parcours de la version finale n’est pas modifié', () => {
  const byId = new Map(SCENES.map((s) => [s.id, s]));
  const parcours = [];
  for (let s = byId.get(START_SCENE); s && !parcours.includes(s.id); s = s.exit && byId.get(s.exit.to)) parcours.push(s.id);
  assert.deepEqual(parcours, FINAL_SCENES.map((s) => s.id));
  assert.ok(!SCENES.some((s) => s.exit && [SCENE_2042, SCENE_2018].includes(s.exit.to) && s.id !== SCENE_2042), 'personne ne mène à la partie');
});

test('environnement : 2042 → 2018 par la roue, puis fin de la partie', () => {
  assert.deepEqual(trouver(SCENES, SCENE_2042).exit, { to: SCENE_2018, label: 'Tourner la roue → 2018' });
  assert.equal(trouver(SCENES, SCENE_2018).exit, undefined);
});
