import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, START_SCENE } from '../../js/histoire.js';
import { FINAL_SCENES } from '../../js/story-final.js';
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

test('l’histoire commence à la Cité internationale de la recherche, pour la Nuit de l’Info (prologue 2026)', () => {
  assert.equal(START_SCENE, 'f01-prologue');
});

test('le parcours suit la version finale dans l’ordre, du prologue au musée', () => {
  assert.deepEqual(parcours(), FINAL_SCENES.map((s) => s.id));
});

test('l’ouverture du musée termine le jeu', () => {
  assert.equal(byId.get('f15-musee').exit, undefined);
});

test('la roue ne sert que pour changer d’année, sinon on continue', () => {
  for (const s of SCENES) {
    if (!s.exit || !s.id.startsWith('f')) continue;
    const to = byId.get(s.exit.to);
    const label = to.year === s.year ? 'Continuer ▸' : `Tourner la roue → ${to.year}`;
    assert.equal(s.exit.label, label, s.id);
  }
});

test('chaque sortie pointe vers une scène existante', () => {
  for (const s of SCENES) if (s.exit) assert.ok(byId.has(s.exit.to), `${s.id} → ${s.exit.to}`);
});

test('la partie 2014 → 2042 de Jessy reste disponible telle quelle (?scene=…)', () => {
  for (const original of partie.SCENES) assert.deepEqual(byId.get(original.id), original, original.id);
});
