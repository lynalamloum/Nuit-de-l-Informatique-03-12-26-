import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES_ENVIRONNEMENT, SCENE_2042, SCENE_2018 } from '../../js/environnement.js';
import { cueOf, cueAt, debutsReperes, SCENES_MISES_EN_SCENE, SCENE_FINALE_2042 } from '../../js/env-cues.js';
import { FINAL_SCENES } from '../../js/story-final.js';
import { eliSVG, pereSVG, astronomeSVG } from '../../js/env-persos.js';
import { decorFor } from '../../js/svg.js';
import { parcSVG, conePath, angleVers, flaque, pivot, ETOILES_FOND, SPHERES } from '../../js/parc-vivant-svg.js';

const scene = (id) => [...SCENES_ENVIRONNEMENT, ...FINAL_SCENES].find((s) => s.id === id);
const indexDe = (s, debut) => s.steps.findIndex((st) => st.text.startsWith(debut));

test('repères visuels : chaque repère correspond à une vraie réplique de l’histoire', () => {
  assert.deepEqual(SCENES_MISES_EN_SCENE, [SCENE_2042, SCENE_2018, SCENE_FINALE_2042]);
  for (const id of SCENES_MISES_EN_SCENE) {
    for (const debut of debutsReperes(id)) assert.ok(indexDe(scene(id), debut) >= 0, `« ${debut}… » introuvable dans ${id}`);
  }
});

test('« Le parc s’assombrit… » : la nuit revient, Eli et son père sont là, pause de contemplation', () => {
  const s = scene(SCENE_2042);
  const i = indexDe(s, "Le parc s'assombrit");
  const c = cueAt(s, i);
  for (const j of ['nuit', 'famille', 'cinematique', 'zoom']) assert.ok(c.jetons.includes(j), j);
  assert.ok(c.pause >= 3000);
  assert.equal(c.debut, true);
  assert.ok(cueAt(s, indexDe(s, 'Papa ! Regarde')).jetons.includes('montre'), 'Eli montre le ciel');
});

test('état visuel : vaut jusqu’au repère suivant, et se recalcule en revenant en arrière', () => {
  const s = scene(SCENE_2042);
  const i = indexDe(s, 'La lumière artificielle nocturne');
  assert.deepEqual(cueAt(s, i).jetons, ['jour', 'insectes']);
  const suivante = cueAt(s, i + 1);
  assert.equal(suivante.debut, false);
  assert.ok(!cueAt(s, indexDe(s, 'Eli, un enfant') - 1).jetons.includes('famille'), 'Eli n’est pas encore là');
  assert.equal(cueAt(s, 0).jetons[0], 'jour');
  assert.ok(cueAt(s, indexDe(s, 'Une archive locale')).jetons.includes('holo'), 'Valchat projette l’archive');
  assert.ok(!cueAt(s, indexDe(s, "Si j'éteins tout")).jetons.includes('holo'), 'puis elle disparaît');
  const mg = s.steps.findIndex((st) => st.who === 'minigame');
  assert.ok(cueAt(s, mg).jetons.includes('mission'), 'pendant le mini-jeu, on reste sur la mission');
  assert.equal(cueOf('s01', { text: 'Il est trois heures du matin' }), null, 'aucun effet sur les autres scènes');
});

test('2018 : les Perséides et l’astronome qui observe', () => {
  const s = scene(SCENE_2018);
  assert.ok(cueAt(s, indexDe(s, 'Vous venez observer')).jetons.includes('perseides'));
  assert.ok(cueAt(s, indexDe(s, "Elles n'ont jamais disparu")).jetons.includes('astronome'));
});

test('personnages : membres articulés pour les gestes (bras d’Eli, tête du père)', () => {
  const eli = eliSVG('montre');
  assert.match(eli, /data-pose="montre"/);
  for (const c of ['eli-bras-d', 'eli-tete', 'eli-tablette', 'eli-doigt']) assert.ok(eli.includes(c), c);
  for (const c of ['pere-tete', 'pere-bras']) assert.ok(pereSVG().includes(c), c);
  assert.ok(astronomeSVG().includes('astro-lunette'));
});

test('décors 2042 / 2018 : couches nommées pour la mise en scène', () => {
  const v = decorFor('ville-2042');
  for (const c of ['env-ciel-nuit', 'env-etoile', 'env-halo', 'env-cone-sol', 'env-luciole', 'env-insectes', 'env-oiseaux', 'env-constel', 'env-enseigne']) {
    assert.ok(v.includes(c), c);
  }
  for (const c of ['env-animaux', 'env-chouette', 'env-herisson', 'env-chauve-souris', 'env-phalene', 'env-holo', 'env-feuillage']) assert.ok(v.includes(c), c);
  assert.ok(!/undefined|NaN/.test(v), 'pas de valeur manquante dans le décor');
  const c = decorFor('cevennes-2018');
  for (const k of ['env-filante', 'env-voie-2018', 'env-constel']) assert.ok(c.includes(k), k);
});

test('parc vivant : la scène contient les éléments à manipuler et leurs sphères', () => {
  const svg = parcSVG();
  for (const id of ['l1', 'l2', 'l3']) assert.ok(svg.includes(`data-lampe="${id}"`));
  for (const k of ['pv-variateur', 'pv-fenetre', 'pv-zone', 'pv-etoile', 'pv-passant', 'perso--eli', 'perso--pere', 'pv-lucioles']) assert.ok(svg.includes(k), k);
  assert.deepEqual(Object.keys(SPHERES), ['l1', 'l2', 'l3', 'enseigne', 'bureaux', 'corridor', 'ciel']);
  assert.equal((svg.match(/class="pv-sphere"/g) ?? []).length, 7);
  assert.ok(ETOILES_FOND.length >= 100);
});

test('parc vivant : la tête suit le pointeur, le cône suit la tête', () => {
  const p = pivot('l1');
  assert.equal(Math.round(angleVers('l1', p.x, p.y + 100)), 0, 'pointeur en dessous : vers le sol');
  assert.equal(Math.round(angleVers('l1', p.x + 100, p.y)), 90, 'à droite : à l’horizontale');
  assert.ok(angleVers('l1', p.x + 50, p.y - 100) > 120, 'au-dessus : vers le ciel');
  assert.notEqual(conePath('l1', 0), conePath('l1', 105));
  assert.equal(flaque('l1', 100), null, 'vers le ciel : pas de lumière au sol');
  assert.equal(Math.round(flaque('l1', 0).x), p.x);
});
