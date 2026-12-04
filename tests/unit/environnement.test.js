import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enrichirEnvironnement, ACTE_2042, ACTE_2018 } from '../../js/environnement.js';
import { BIBLE_SCENES } from '../../js/story-bible.js';
import { SCENES } from '../../js/histoire.js';
import { decorFor } from '../../js/svg.js';

const trouver = (scenes, id) => scenes.find((s) => s.id === id);

test('environnement : les actes 2042 et 2018 reçoivent leur décor', () => {
  const scenes = enrichirEnvironnement(BIBLE_SCENES);
  for (const id of [ACTE_2042, ACTE_2018]) {
    const s = trouver(scenes, id);
    assert.ok(s.theme, `${id} sans thème`);
    assert.match(decorFor(s.theme), new RegExp(`data-theme="${s.theme}"`));
  }
});

test('environnement : le mini-jeu se place juste avant le retour des étoiles', () => {
  const steps = trouver(enrichirEnvironnement(BIBLE_SCENES), ACTE_2042).steps;
  const i = steps.findIndex((st) => st.who === 'minigame');
  assert.ok(i > 0, 'mini-jeu présent');
  assert.equal(steps[i].id, 'rendre-la-nuit');
  assert.ok(steps[i].text.trim());
  assert.match(steps[i + 1].text, /^Le parc s'assombrit/);
  assert.equal(steps.filter((st) => st.who === 'minigame').length, 1);
});

test('environnement : le mini-jeu remplace le choix « Quel éclairage choisir ? », le reste du texte est gardé', () => {
  const avant = JSON.stringify(BIBLE_SCENES);
  const scenes = enrichirEnvironnement(BIBLE_SCENES);
  assert.equal(JSON.stringify(BIBLE_SCENES), avant, 'scènes d\'origine intactes');
  const estChoixEclairage = (st) => st.who === 'choice' && /éclairage/.test(st.text);
  const origine = trouver(BIBLE_SCENES, ACTE_2042).steps;
  assert.equal(origine.filter(estChoixEclairage).length, 1, 'la bible contient bien ce choix');
  const enrichi = trouver(scenes, ACTE_2042).steps;
  assert.equal(enrichi.filter(estChoixEclairage).length, 0, 'choix retiré');
  assert.ok(!enrichi.some((st) => st.only?.choice === origine.find(estChoixEclairage).id), 'pas de réplique orpheline');
  const sansEffets = ({ effects, ...st }) => st;
  assert.deepEqual(
    enrichi.filter((st) => st.who !== 'minigame').map(sansEffets),
    origine.filter((st) => !estChoixEclairage(st)),
  );
});

test('environnement : les archives P01 (2042) et A05 (2018) se débloquent dans l\'histoire', () => {
  const scenes = enrichirEnvironnement(BIBLE_SCENES);
  const debloque = (id, archive) => trouver(scenes, id).steps.find((st) => st.effects?.unlock?.includes(archive));
  assert.match(debloque(ACTE_2042, 'P01').text, /Archive débloquée/);
  assert.match(debloque(ACTE_2018, 'A05').text, /Archive ajoutée/);
});

test('environnement : sans la réplique repère, on refuse plutôt que de placer le jeu au hasard', () => {
  const sansRepere = BIBLE_SCENES.map((s) => (s.id === ACTE_2042
    ? { ...s, steps: s.steps.filter((st) => !st.text.startsWith("Le parc s'assombrit")) } : s));
  assert.throws(() => enrichirEnvironnement(sansRepere), /Rendre la nuit/);
});

test('environnement : l\'histoire complète contient le mini-jeu et les décors', () => {
  const acte = trouver(SCENES, ACTE_2042);
  assert.ok(acte.steps.some((st) => st.who === 'minigame'));
  assert.ok(acte.theme && trouver(SCENES, ACTE_2018).theme);
});
