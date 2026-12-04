import { test } from 'node:test';
import assert from 'node:assert/strict';
import { poseFor, idlePose, spriteDir, decorImages, POSES } from '../../js/staging.js';

test('les 8 poses des planches de Jessy', () => {
  assert.deepEqual(POSES, ['default', 'content', 'reflechit', 'choque', 'sceptique', 'serieux', 'depite', 'fier']);
});

test('poseFor : la pose écrite dans l’histoire est toujours respectée', () => {
  assert.equal(poseFor({ text: 'Montre-moi.', pose: 'choque' }), 'choque');
});

test('poseFor : sans pose, on la devine d’après la ponctuation', () => {
  assert.equal(poseFor({ text: 'Quoi ?!' }), 'choque');
  assert.equal(poseFor({ text: 'Et les oiseaux ?' }), 'reflechit');
  assert.equal(poseFor({ text: 'Marché conclu !' }), 'content');
  assert.equal(poseFor({ text: 'Bon… Très bien.' }), 'sceptique');
});

test('poseFor : une phrase neutre donne une pose calme, toujours la même pour le même texte', () => {
  const p = poseFor({ text: 'Je supervise.' });
  assert.ok(['default', 'fier', 'serieux'].includes(p));
  assert.equal(poseFor({ text: 'Je supervise.' }), p);
});

test('idlePose : les personnages changent doucement de pose sans qu’on clique', () => {
  const seen = new Set([0, 1, 2, 3].map((t) => idlePose('connor', t)));
  assert.ok(seen.size > 1, 'la pose change avec le temps');
  assert.ok([...seen].every((p) => POSES.includes(p)));
  assert.equal(idlePose('connor', 5), idlePose('connor', 5), 'même temps → même pose');
});

test('spriteDir : Delbo, Connor, Valentin et Margaret ont des images, pas les autres', () => {
  assert.equal(spriteDir('connor'), 'assets/connor');
  assert.equal(spriteDir('valentin'), 'assets/valentin');
  assert.equal(spriteDir('delbo'), 'assets/delbo');
  assert.equal(spriteDir('margaret'), 'assets/margaret');
  assert.equal(spriteDir('mina'), null);
});

test('decorImages : les locaux de la Nuit de l’Info pour les scènes de 2026', () => {
  const imgs = decorImages({ year: 2026 });
  assert.equal(imgs.length, 4);
  assert.ok(imgs.every((src) => src.startsWith('assets/decors/nuit-info-')));
  assert.deepEqual(decorImages({ year: 2014 }), []);
});

test('spriteFor : image d’un personnage pour une pose (planche de 8 poses, ou portrait unique)', async () => {
  const { spriteFor } = await import('../../js/staging.js');
  assert.equal(spriteFor('delbo', 'choque'), 'assets/delbo/choque.png');
  assert.equal(spriteFor('malala', 'content'), 'assets/personnages/malala.png');
  assert.equal(spriteFor('geoffrey-hinton', 'default'), 'assets/personnages/hinton.png');
  assert.equal(spriteFor('le-pere', 'default'), 'assets/personnages/pere.png');
  assert.equal(spriteFor('mina', 'default'), null);
});

test('decorImages : toutes les images de la scène défilent ; en 2026 sans image, les locaux', async () => {
  assert.deepEqual(decorImages({ year: 2018, decors: ['2018-lancement', '2018-ocean'] }),
    ['assets/decors/2018-lancement.jpg', 'assets/decors/2018-ocean.jpg']);
  assert.equal(decorImages({ year: 2026 }).length, 4);
  assert.deepEqual(decorImages({ year: 2014 }), []);
});

test('decorFocus : l’image mise en avant par « Décor : … » dans la réplique, sinon aucune', async () => {
  const { decorFocus } = await import('../../js/staging.js');
  assert.equal(decorFocus({ decor: '2018-ocean' }), 'assets/decors/2018-ocean.jpg');
  assert.equal(decorFocus({}), null);
  assert.equal(decorFocus(undefined), null);
});
