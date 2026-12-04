import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, START_SCENE } from '../../js/histoire.js';
import { V3_SCENES } from '../../js/story-v3.js';
import * as partie from '../../js/story-data.js';
import { SCENES_ENVIRONNEMENT } from '../../js/environnement.js';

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

test('l’histoire commence en S01, au bâtiment G de la Nuit de l’Info', () => {
  assert.equal(START_SCENE, 's01-batiment-g');
});

test('le parcours suit le scénario v3 dans l’ordre, de S01 à S18, avec 2042 et 2018 entre S10 et S11', () => {
  const ids = V3_SCENES.map((s) => s.id);
  const i = ids.indexOf('s10-connor') + 1;
  assert.deepEqual(parcours(), [...ids.slice(0, i), ...SCENES_ENVIRONNEMENT.map((s) => s.id), ...ids.slice(i)]);
});

test('S18 termine le jeu', () => {
  assert.equal(byId.get('s18-revelation').exit, undefined);
});

test('la roue ne sert que pour changer d’année, sinon on continue', () => {
  for (const s of SCENES) {
    if (!s.exit || !s.id.startsWith('s')) continue;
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
