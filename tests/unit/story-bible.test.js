import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BIBLE_SCENES } from '../../js/story-bible.js';
import { WHEEL_YEARS } from '../../js/wheel.js';

// Scènes de la bible (PDF) autour de la partie 2014 → 2006 : même format que story-data.js.
const WHO = new Set(['narration', 'delbo', 'thought', 'valchat', 'crowd']);
const byId = new Map(BIBLE_SCENES.map((s) => [s.id, s]));
const text = (id) => byId.get(id).steps.map((st) => st.text).join(' ');

test('scènes de la bible : identifiants uniques, années sur la roue', () => {
  assert.equal(byId.size, BIBLE_SCENES.length);
  for (const s of BIBLE_SCENES) assert.ok(WHEEL_YEARS.includes(s.year), `${s.id} : ${s.year}`);
});

test('scènes de la bible : locuteurs connus, textes non vides, figurants présents', () => {
  for (const s of BIBLE_SCENES) {
    const ids = new Set(s.crowd.map((c) => c.id));
    assert.ok(s.steps.length > 0, `${s.id} sans répliques`);
    s.steps.forEach((st, i) => {
      assert.ok(WHO.has(st.who), `${s.id}[${i}] who=${st.who}`);
      assert.ok(st.text.trim(), `${s.id}[${i}] texte vide`);
      if (st.who === 'crowd') assert.ok(ids.has(st.crowd), `${s.id} : figurant inconnu ${st.crowd}`);
    });
  }
});

test('les sorties sont branchées à l’assemblage, pas en dur', () => {
  for (const s of BIBLE_SCENES) assert.equal(s.exit, undefined, s.id);
});

test('prologue 2026 : la Nuit de l’Info, Delbot et Valentin, puis le départ vers 2046', () => {
  const p = byId.get('prologue-2026');
  assert.equal(p.year, 2026);
  assert.equal(p.steps[0].text, 'On prend le défi cybersécurité ou le défi accessibilité ?');
  assert.ok(p.crowd.some((c) => c.name === 'Valentin'));
  assert.match(text('prologue-2026'), /Bienvenue en 2046/);
});

test('acte I 2046 : Mina, la borne et Connor', () => {
  assert.equal(byId.get('acte1-2046').year, 2046);
  assert.match(text('acte1-2046'), /ACCÈS REFUSÉ/);
  assert.deepEqual(byId.get('acte1-2046').crowd.map((c) => c.name).sort(), ['Connor', 'Mina']);
});

test('acte II 2042 : la ville éclairée toute la nuit, avec Eli', () => {
  assert.equal(byId.get('acte2-2042').year, 2042);
  assert.match(text('acte2-2042'), /3 h 17/);
  assert.match(text('acte2-2042'), /En 2018, dans les Cévennes/);
});

test('acte III 2018 : les Cévennes et le ciel étoilé, puis l’annonce de 2034', () => {
  assert.equal(byId.get('acte3-2018').year, 2018);
  assert.match(text('acte3-2018'), /Réserve internationale de ciel étoilé/);
  assert.match(text('acte3-2018'), /2034/);
});

test('acte VII 2038 : l’enquête de Connor et le projet Orpheus', () => {
  assert.equal(byId.get('acte7-2038').year, 2038);
  assert.match(text('acte7-2038'), /PROJET ORPHEUS/);
});

test('acte VIII 2046 : la confrontation avec Valentin au laboratoire', () => {
  const s = byId.get('acte8-2046');
  assert.equal(s.year, 2046);
  assert.deepEqual(s.crowd.map((c) => c.name).sort(), ['Connor', 'Mina', 'Valentin']);
  assert.match(text('acte8-2046'), /PROTOCOLE FINAL/);
});

test('épilogue 2026 : retour à la Nuit de l’Info et fin', () => {
  const s = byId.get('epilogue-2026');
  assert.equal(s.year, 2026);
  assert.equal(s.steps.at(-1).text, 'Fondu au noir. Fin.');
});
