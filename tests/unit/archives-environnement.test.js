import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVES_ENVIRONNEMENT, archiveEnvironnement } from '../../js/archives-environnement.js';

const NATURES = ['fait', 'recherche', 'projection', 'fiction'];

test('archives Environnement : A05 (fait 2018) et P01 (projection 2042), modèle du document de conception', () => {
  assert.deepEqual(ARCHIVES_ENVIRONNEMENT.map((a) => a.id), ['A05', 'P01']);
  for (const a of ARCHIVES_ENVIRONNEMENT) {
    for (const champ of ['id', 'date', 'titre', 'theme', 'resume', 'details', 'nature', 'statut', 'salle']) {
      assert.ok(a[champ] !== undefined && a[champ] !== '', `${a.id}.${champ}`);
    }
    assert.ok(NATURES.includes(a.nature), a.nature);
    assert.ok(Array.isArray(a.sources));
    assert.ok(Object.isFrozen(a));
  }
  assert.equal(archiveEnvironnement('A05').nature, 'fait');
  assert.equal(archiveEnvironnement('P01').nature, 'projection');
  assert.equal(archiveEnvironnement('X99'), undefined);
});

test('archives Environnement : un fait historique cite au moins une source avec un lien', () => {
  const a05 = archiveEnvironnement('A05');
  assert.ok(a05.sources.length >= 1);
  for (const s of a05.sources) assert.match(s.url, /^https:\/\//);
});

test('archives Environnement : la projection 2042 est signalée comme fiction pédagogique', () => {
  assert.match(archiveEnvironnement('P01').details, /fictif|projection/i);
});
