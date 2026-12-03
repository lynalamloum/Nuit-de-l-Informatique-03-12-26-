import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, START_SCENE } from '../../js/story-data.js';
import { WHEEL_YEARS } from '../../js/wheel.js';

const WHO = new Set(['narration', 'delbo', 'thought', 'valchat', 'crowd']);
const byId = new Map(SCENES.map((s) => [s.id, s]));

test('les identifiants de scène sont uniques', () => {
  assert.equal(byId.size, SCENES.length);
});

test('la scène de départ existe', () => {
  assert.ok(byId.has(START_SCENE));
});

test('chaque sortie pointe vers une scène existante', () => {
  for (const s of SCENES) {
    if (s.exit) assert.ok(byId.has(s.exit.to), `${s.id} → ${s.exit.to}`);
  }
});

test('chaque année de scène est sur la roue', () => {
  for (const s of SCENES) assert.ok(WHEEL_YEARS.includes(s.year), `${s.id} : ${s.year}`);
});

test('chaque réplique a un locuteur connu et un texte non vide', () => {
  for (const s of SCENES) {
    assert.ok(s.steps.length > 0, `${s.id} sans répliques`);
    s.steps.forEach((st, i) => {
      assert.ok(WHO.has(st.who), `${s.id}[${i}] who=${st.who}`);
      assert.ok(typeof st.text === 'string' && st.text.trim(), `${s.id}[${i}] texte vide`);
    });
  }
});

test('une réplique de figurant référence un figurant de la scène', () => {
  for (const s of SCENES) {
    const ids = new Set((s.crowd ?? []).map((c) => c.id));
    s.steps.filter((st) => st.who === 'crowd').forEach((st) => {
      assert.ok(ids.has(st.crowd), `${s.id} : figurant inconnu ${st.crowd}`);
    });
  }
});

test('le parcours suit l’ordre : 2014 → 2034 → 2012 → 2006 → 2042', () => {
  const years = [];
  let s = byId.get(START_SCENE);
  const seen = new Set();
  while (s && !seen.has(s.id)) {
    seen.add(s.id);
    years.push(s.year);
    s = s.exit ? byId.get(s.exit.to) : null;
  }
  assert.deepEqual(years, [2014, 2034, 2012, 2006, 2042]);
});

test('2012 parle de Charpentier et Doudna, 2006 de Yamanaka', () => {
  const text = (y) => SCENES.filter((s) => s.year === y).flatMap((s) => s.steps.map((st) => st.text)).join(' ');
  assert.match(text(2012), /Charpentier/);
  assert.match(text(2012), /Doudna/);
  assert.match(text(2006), /Yamanaka/);
});

test('points de branchement : entrée et sortie de ma partie', async () => {
  const { PART_ENTRY, PART_EXIT } = await import('../../js/story-data.js');
  assert.equal(PART_ENTRY, START_SCENE);
  assert.equal(byId.get(PART_ENTRY).year, 2014);
  assert.equal(byId.get(PART_EXIT).year, 2042);
  assert.equal(byId.get(PART_EXIT).exit, undefined, 'la sortie est branchée par linkScenes, pas en dur');
});
