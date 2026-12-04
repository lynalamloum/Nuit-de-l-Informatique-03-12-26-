import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  REGLAGES_2042, calculerIndicateurs, estReussi, conseilDelbo, changerReglage,
} from '../../js/rendre-la-nuit.js';

const regler = (modifs) => Object.entries(modifs)
  .reduce((r, [cle, val]) => changerReglage(r, cle, val), REGLAGES_2042);

test('la ville de 2042 au départ : sûre, mais sans étoiles ni biodiversité', () => {
  const i = calculerIndicateurs(REGLAGES_2042);
  assert.ok(i.securite >= 60);
  assert.equal(i.etoiles, 0);
  assert.equal(i.biodiversite, 0);
  assert.equal(estReussi(i), false);
});

test('tout éteindre ne gagne pas : la sécurité s\'effondre', () => {
  const i = calculerIndicateurs(regler({
    commerces: false, residentiel: false, parcs: false,
    orientation: 'sol', couleur: 'ambre', coupureNuit: true,
  }));
  assert.ok(i.securite < 60);
  assert.equal(estReussi(i), false);
  assert.match(conseilDelbo(i), /lampe torche/);
});

test('un éclairage réfléchi (parcs sombres, vers le sol, ambré, coupure) réussit', () => {
  const i = calculerIndicateurs(regler({
    parcs: false, orientation: 'sol', couleur: 'ambre', coupureNuit: true,
  }));
  assert.equal(estReussi(i), true);
  assert.match(conseilDelbo(i), /luciole/);
});

test('il existe plus d\'une bonne solution', () => {
  const sansCommerces = calculerIndicateurs(regler({
    commerces: false, orientation: 'sol', couleur: 'ambre', coupureNuit: true,
  }));
  assert.equal(estReussi(sansCommerces), true);
});

test('les indicateurs restent entre 0 et 100', () => {
  for (const i of [calculerIndicateurs(REGLAGES_2042), calculerIndicateurs(regler({ parcs: false }))]) {
    for (const v of Object.values(i)) assert.ok(v >= 0 && v <= 100);
  }
});

test('changerReglage ne modifie pas l\'état d\'origine et refuse un réglage inconnu', () => {
  const r = changerReglage(REGLAGES_2042, 'parcs', false);
  assert.equal(REGLAGES_2042.zones.parcs, true);
  assert.equal(r.zones.parcs, false);
  assert.throws(() => changerReglage(REGLAGES_2042, 'lasers', true));
});

test('equilibreNuit : un point par indicateur au-dessus de son seuil (0 à 4)', async () => {
  const { scoreEquilibreNuit, calculerIndicateurs, REGLAGES_2042 } = await import('../../js/rendre-la-nuit.js');
  assert.equal(scoreEquilibreNuit({ securite: 0, biodiversite: 0, etoiles: 0, energie: 0 }), 0);
  assert.equal(scoreEquilibreNuit({ securite: 100, biodiversite: 100, etoiles: 100, energie: 100 }), 4);
  assert.equal(scoreEquilibreNuit(calculerIndicateurs(REGLAGES_2042)), 1); // la ville de 2042 : seule la sécurité passe
  const tout = { zones: { commerces: false, residentiel: false, parcs: false }, orientation: 'sol', couleur: 'ambre', coupureNuit: true };
  assert.equal(scoreEquilibreNuit(calculerIndicateurs(tout)), 3); // tout éteindre ne donne pas 4
  const reussi = { zones: { commerces: true, residentiel: true, parcs: false }, orientation: 'sol', couleur: 'ambre', coupureNuit: true };
  assert.equal(scoreEquilibreNuit(calculerIndicateurs(reussi)), 4);
});
