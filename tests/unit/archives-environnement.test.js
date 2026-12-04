import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES_ENVIRONNEMENT } from '../../js/archives-environnement.js';
import { PAGES, SALLES } from '../../js/carnet.js';

const page = (id) => PAGES_ENVIRONNEMENT.find((p) => p.id === id);

test('pages Environnement : A05, S01, P02, P01, au format du carnet et ajoutées une seule fois', () => {
  assert.deepEqual(PAGES_ENVIRONNEMENT.map((p) => p.id), ['A05', 'S01', 'P02', 'P01']);
  const champs = ['id', 'date', 'annee', 'dateLongue', 'titre', 'nature', 'salle', 'resume', 'sources'];
  for (const p of PAGES_ENVIRONNEMENT) for (const c of champs) assert.ok(c in p, `${p.id}.${c}`);
  for (const p of PAGES_ENVIRONNEMENT) assert.equal(PAGES.filter((x) => x.id === p.id).length, 1, `${p.id} : une seule fois dans le carnet`);
});

test('A05 : fait historique daté, exposé dans la salle Environnement, sources avec lien', () => {
  const a = page('A05');
  assert.equal(a.nature, 'Fait historique');
  assert.equal(a.date, '2018-08-13');
  assert.ok(SALLES.includes(a.salle));
  for (const s of a.sources) assert.match(s, /https:\/\//);
  const titres = a.sections.map(([t]) => t).join(' | ');
  for (const t of ['contexte', 'RICE', 'protéger la nuit', 'Qui a agi', 'mesures', 'Biodiversité']) assert.ok(titres.includes(t), t);
  assert.ok(a.pourquoi && a.nuance, 'leçons et nuance');
});

test('S01 : connaissances scientifiques, hors du musée et de la frise', () => {
  const s = page('S01');
  assert.equal(s.nature, 'Connaissances scientifiques');
  assert.equal(s.salle, null);
});

test('P01 et P02 : projections fictionnelles, jamais exposées comme archives historiques', () => {
  for (const id of ['P01', 'P02']) {
    const p = page(id);
    assert.equal(p.nature, 'Projection fictionnelle');
    assert.equal(p.salle, null);
  }
  assert.match(page('P01').nuance, /pédagogiques simulés/);
  assert.equal(page('P01').resultats, 'parc-vivant');
});
