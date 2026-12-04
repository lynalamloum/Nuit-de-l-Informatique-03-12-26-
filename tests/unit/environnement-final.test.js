import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FINAL_SCENES } from '../../js/story-final.js';
import { cueAt, SCENE_FINALE_2042 } from '../../js/env-cues.js';
import { PAGES, frise, projections, fiches, genre, notificationsFor, museum } from '../../js/carnet.js';
import { codeObjectifs, resultatsNuit } from '../../js/archives-environnement.js';
import { createGameState } from '../../js/game-state.js';

// Partie Environnement dans la version finale : décors fixes, nuit de 2042, pages du carnet.
const byId = new Map(FINAL_SCENES.map((s) => [s.id, s]));
const decorsVus = (id) => [...new Set(byId.get(id).steps.map((st) => st.decor).filter(Boolean))];
const indexDe = (s, debut) => s.steps.findIndex((st) => st.text?.startsWith(debut));
const unlocks = (id) => byId.get(id).steps.flatMap((st) => st.unlock ?? st.effects?.unlock ?? []);

test('lieu : « Cité internationale de la recherche » dans les narrations, plus de « Bâtiment G »', () => {
  const tout = FINAL_SCENES.flatMap((s) => s.steps.map((st) => st.text ?? '')).join('\n');
  assert.doesNotMatch(tout, /Bâtiment G/i);
  assert.match(byId.get('f01-prologue').steps.map((st) => st.text).join(' '), /Cité internationale de la recherche/);
});

test('Margaret : deux décors de ville seulement, sans diaporama automatique', () => {
  const s = byId.get('f03-margaret');
  assert.equal(s.fixe, true);
  assert.deepEqual(s.decors, ['2046-ville', '2042-ville']);
  assert.deepEqual(decorsVus('f03-margaret'), ['2046-ville', '2042-ville']);
});

test('2023 : la Cité internationale de la recherche montre le musée de l’IA', () => {
  const s = byId.get('f12-2023');
  assert.equal(s.fixe, true);
  const i = indexDe(s, 'Cité internationale de la recherche');
  assert.ok(i >= 0);
  assert.equal(s.steps[i].decor, '2038-hologramme');
  for (const d of s.decors) assert.match(d, /^2038-(hologramme|frise)$/);
});

test('2042 : la mission se joue sur la ville, puis la nuit tombe et Eli montre le ciel', () => {
  const s = byId.get(SCENE_FINALE_2042);
  assert.equal(s.fixe, true);
  const mg = s.steps.findIndex((st) => st.who === 'minigame');
  assert.equal(s.steps[mg].id, 'parc-vivant');
  assert.equal(s.steps[mg].decor, '2042-ville');
  assert.ok(cueAt(s, mg).jetons.includes('mission'));
  const nuit = cueAt(s, indexDe(s, "C'est la valorisation circulaire"));
  for (const j of ['nuit', 'cinematique']) assert.ok(nuit.jetons.includes(j), j);
  assert.ok(nuit.pause >= 3000, 'pause de contemplation');
  assert.ok(cueAt(s, indexDe(s, 'Papa ! Regarde')).jetons.includes('montre'));
  assert.ok(!cueAt(s, 0).jetons.includes('nuit'), 'il fait jour au début');
});

test('carnet : chaque archive débloquée par l’histoire existe dans le carnet', () => {
  const ids = new Set(PAGES.map((p) => p.id));
  for (const s of FINAL_SCENES) {
    for (const st of s.steps) {
      for (const m of JSON.stringify(st).matchAll(/"(A\d\d|P\d\d|S\d\d)"/g)) assert.ok(ids.has(m[1]), `${s.id} : ${m[1]}`);
    }
  }
});

test('carnet : faits, science et fiction séparés ; 2038 et 2042 jamais présentés comme réels', () => {
  const p = (id) => PAGES.find((x) => x.id === id);
  assert.equal(genre(p('A05')), 'fait');
  assert.equal(genre(p('S01')), 'science');
  for (const id of ['P01', 'P02']) {
    assert.equal(genre(p(id)), 'fiction');
    assert.equal(p(id).salle, null);
    assert.match(p(id).titre, /\(fiction\)/);
    assert.match(p(id).resume, /^Fiction/);
  }
  const tout = ['A01', 'A05', 'S01', 'P01', 'P02'];
  assert.ok(frise(tout, []).some((x) => x.id === 'A05'));
  assert.ok(!frise(tout, []).some((x) => ['S01', 'P01', 'P02'].includes(x.id)));
  assert.deepEqual(fiches(tout, []).map((x) => x.id), ['S01']);
  assert.deepEqual(projections(['P00', 'P01', 'P02'], []).map((x) => x.id), ['P02', 'P01', 'P00'], 'projections dans l’ordre des années');
  assert.deepEqual(museum(tout).find((s) => s.nom === 'Environnement').archives, ['A05']);
});

test('carnet : A05 et S01 ont des sources vérifiables (DarkSky International, Parc national des Cévennes)', () => {
  const a05 = PAGES.find((x) => x.id === 'A05');
  assert.ok(a05.sources.some((s) => s.includes('darksky.org')));
  assert.ok(a05.sources.some((s) => s.includes('cevennes-parcnational.fr')));
  for (const id of ['A05', 'S01']) for (const s of PAGES.find((x) => x.id === id).sources) assert.match(s, /https:\/\//);
  const s01 = PAGES.find((x) => x.id === 'S01').sections.map(([t]) => t).join(' | ');
  for (const t of ['Rythmes', 'Oiseaux', 'Insectes', 'tortues', 'étoiles', 'énergie', 'solutions']) assert.match(s01, new RegExp(t, 'i'));
});

test('carnet : une fiche scientifique ou une fiction ne déclenche pas « page antérieure »', () => {
  assert.deepEqual(notificationsFor('S01', ['A04']).map((n) => n.type), ['nouvelle']);
  assert.deepEqual(notificationsFor('P02', ['A04']).map((n) => n.type), ['nouvelle']);
  assert.deepEqual(notificationsFor('A05', ['A04']).map((n) => n.type), ['nouvelle', 'anterieure']);
});

test('bilan du Parc vivant : enregistré dans la partie et lisible dans la page P01', () => {
  const code = codeObjectifs({ securite: true, biodiversite: false, ciel: true, energie: true });
  assert.equal(code, 0b1101);
  assert.equal(resultatsNuit(-1), null, 'mission pas encore jouée');
  assert.deepEqual(resultatsNuit(code).map((l) => l.ok), [true, false, true, true]);
  const game = createGameState();
  assert.equal(game.get('objectifsNuit'), -1);
  game.setVariable('objectifsNuit', code);
  assert.equal(game.get('objectifsNuit'), 13);
});
