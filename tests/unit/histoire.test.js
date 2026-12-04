import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, START_SCENE } from '../../js/histoire.js';
import * as partie from '../../js/story-data.js';

const byId = new Map(SCENES.map((s) => [s.id, s]));

function parcours() {
  const ids = [];
  let s = byId.get(START_SCENE);
  while (s && !ids.includes(s.id)) {
    ids.push(s.id);
    s = s.exit ? byId.get(s.exit.to) : null;
  }
  return ids;
}

test('l’histoire commence au prologue 2026 de la Nuit de l’Info', () => {
  assert.equal(START_SCENE, 'prologue-2026');
});

test('le parcours suit l’ordre du PDF, avec la partie 2014 → 2006 entre 2018 et 2038', () => {
  assert.deepEqual(parcours().map((id) => byId.get(id).year),
    [2026, 2046, 2042, 2018, 2014, 2034, 2012, 2006, 2038, 2046, 2026]);
});

test('le parcours va jusqu’à l’épilogue, qui termine le jeu', () => {
  const ids = parcours();
  assert.equal(ids.at(-1), 'epilogue-2026');
  assert.equal(byId.get('epilogue-2026').exit, undefined);
});

test('chaque sortie pointe vers une scène existante', () => {
  for (const s of SCENES) if (s.exit) assert.ok(byId.has(s.exit.to), `${s.id} → ${s.exit.to}`);
});

test('les textes de la partie 2014 → 2006 sont repris tels quels', () => {
  for (const original of partie.SCENES) {
    const s = byId.get(original.id);
    assert.deepEqual(s.steps.slice(0, original.steps.length), original.steps, original.id);
    assert.equal(s.title, original.title);
    assert.deepEqual(s.crowd, original.crowd);
  }
});

test('seule la sortie de 2006 change : elle mène à l’acte VII 2038', () => {
  for (const original of partie.SCENES) {
    if (original.id === 'kyoto-2006') continue;
    assert.deepEqual(byId.get(original.id).exit, original.exit, original.id);
  }
  assert.equal(byId.get('kyoto-2006').exit.to, 'acte7-2038');
});

test('le choix 3 de la bible (progrès médical) est ajouté à la fin de la scène 2034', () => {
  const s = byId.get('hopital-2034');
  const original = partie.SCENES.find((x) => x.id === 'hopital-2034');
  assert.equal(s.steps.length, original.steps.length + 4, 'le choix, puis la réplique de Delbot selon l’option');
  const choix = s.steps[original.steps.length];
  assert.equal(choix.who, 'choice');
  assert.equal(choix.text, 'Comment réagir au progrès médical ?');
  assert.deepEqual(choix.options.map((o) => o.effects), [
    { set: { visionProgres: 'liberte' } },
    { set: { visionProgres: 'equilibre' } },
    { set: { visionProgres: 'prudence' } },
  ]);
});

test('les autres scènes de la partie 2014 → 2006 n’ont aucune réplique en plus', () => {
  for (const original of partie.SCENES) {
    if (original.id === 'hopital-2034') continue;
    assert.equal(byId.get(original.id).steps.length, original.steps.length, original.id);
  }
});
