import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES_ENVIRONNEMENT } from '../../js/archives-environnement.js';
import { PAGES, SALLES, museum, projections } from '../../js/carnet.js';

const page = (id) => PAGES_ENVIRONNEMENT.find((p) => p.id === id);

test('pages Environnement : A05 et P01, au format du carnet', () => {
  assert.deepEqual(PAGES_ENVIRONNEMENT.map((p) => p.id), ['A05', 'P01']);
  const champs = Object.keys(PAGES.find((p) => p.id === 'A01')).filter((k) => !['pourquoi', 'nuance'].includes(k));
  for (const p of PAGES_ENVIRONNEMENT) for (const c of champs) assert.ok(c in p, `${p.id}.${c}`);
  for (const p of PAGES_ENVIRONNEMENT) assert.ok(PAGES.includes(p), `${p.id} dans le carnet`);
});

test('A05 : fait historique daté, exposé dans la salle Environnement, sources avec lien', () => {
  const a = page('A05');
  assert.equal(a.nature, 'Fait historique');
  assert.equal(a.date, '2018-08-13');
  assert.ok(SALLES.includes(a.salle));
  assert.deepEqual(museum(['A05']).find((s) => s.nom === 'Environnement').archives, ['A05']);
  for (const s of a.sources) assert.match(s, /https:\/\//);
});

test('P01 : projection, jamais exposée comme archive historique', () => {
  const p = page('P01');
  assert.equal(p.nature, 'Projection fictionnelle');
  assert.equal(p.salle, null);
  assert.match(p.resume, /pédagogiques simulés/);
  assert.deepEqual(projections(['P01'], []).map((x) => x.id), ['P01']);
});
