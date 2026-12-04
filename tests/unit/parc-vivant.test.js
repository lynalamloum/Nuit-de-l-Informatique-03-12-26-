import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LAMPES, FENETRES, ETOILES, creerParc, tournerLampe, basculerLampe, reglerEnseigne, basculerFenetre,
  pollution, energie, relier, obstacles, liensActifs, corridor, securite, constellationVisible,
  relierEtoiles, bilan, scoreParc, conseil, conseilBilan,
} from '../../js/parc-vivant.js';

const appliquer = (s, ...fs) => fs.reduce((e, f) => f(e), s);
const versLeSol = (s) => LAMPES.reduce((e, id) => tournerLampe(e, id, 0), s);
const detecteurs = (s) => LAMPES.reduce((e, id) => basculerLampe(e, id), s);
const eteindreBureaux = (s) => FENETRES.reduce((e, id) => basculerFenetre(e, id), s);
const enseigneEteinte = (s) => reglerEnseigne(s, 0);
const toutRelier = (s) => relier(relier(s, 'A', 'B').etat, 'B', 'C').etat;
const constellation = (s) => ETOILES.slice(1).reduce((e, id, i) => relierEtoiles(e, ETOILES[i], id), s);

test('parc de 2042 : tout allumé, faisceaux vers le ciel, ciel saturé et chemin mal éclairé', () => {
  const s = creerParc();
  assert.deepEqual(Object.keys(s.lampes), ['l1', 'l2', 'l3']);
  assert.ok(pollution(s) > 80, `pollution ${pollution(s)}`);
  assert.ok(energie(s) < 30);
  assert.equal(securite(s), false, 'éclairer le ciel n’éclaire pas le chemin');
  assert.equal(constellationVisible(s), false);
  assert.equal(scoreParc(s), 0);
});

test('tourner la tête d’un lampadaire : borné entre 0 et 120°, immuable, le ciel s’assombrit', () => {
  const s = creerParc();
  const t = tournerLampe(s, 'l1', -30);
  assert.equal(t.lampes.l1.angle, 0);
  assert.equal(tournerLampe(s, 'l1', 400).lampes.l1.angle, 120);
  assert.equal(s.lampes.l1.angle, 105, 'immuable');
  assert.ok(pollution(t) < pollution(s));
  assert.throws(() => tournerLampe(s, 'l9', 0), /Lampadaire inconnu/);
});

test('interrupteur à trois positions : allumé → détecteur → éteint → allumé', () => {
  let s = creerParc();
  const modes = [];
  for (let i = 0; i < 3; i++) { s = basculerLampe(s, 'l2'); modes.push(s.lampes.l2.mode); }
  assert.deepEqual(modes, ['detecteur', 'eteint', 'allume']);
});

test('sécurité : chaque lampadaire doit éclairer le chemin (vers le sol, allumé ou à détecteur)', () => {
  const sol = versLeSol(creerParc());
  assert.equal(securite(sol), true);
  assert.equal(securite(detecteurs(sol)), true, 'le détecteur rallume au passage');
  assert.equal(securite(basculerLampe(detecteurs(sol), 'l3')), false, 'un lampadaire éteint : chemin noir');
});

test('corridor écologique : bloqué par les lampes allumées et l’enseigne, ouvert avec détecteurs', () => {
  let s = versLeSol(creerParc());
  const r = relier(s, 'A', 'B');
  assert.equal(r.ok, false);
  assert.deepEqual(r.obstacles, ['l1']);
  assert.deepEqual(relier(s, 'A', 'C').obstacles, ['distance'], 'les zones doivent être voisines');
  s = detecteurs(s);
  assert.equal(relier(s, 'A', 'B').ok, true);
  assert.deepEqual(obstacles(s, 'B-C'), ['enseigne']);
  s = toutRelier(enseigneEteinte(s));
  assert.equal(corridor(s), true);
  const rallume = basculerLampe(basculerLampe(s, 'l1'), 'l1');
  assert.deepEqual(liensActifs(rallume), ['B-C'], 'rallumer la lampe coupe le passage');
  assert.equal(corridor(rallume), false);
});

test('constellation : seulement quand le ciel est assez sombre, étoiles voisines dans l’ordre', () => {
  const clair = creerParc();
  assert.deepEqual(relierEtoiles(clair, 'e1', 'e2'), clair);
  const sombre = appliquer(creerParc(), versLeSol, detecteurs, enseigneEteinte, eteindreBureaux);
  assert.equal(constellationVisible(sombre), true);
  assert.deepEqual(relierEtoiles(sombre, 'e1', 'e3'), sombre, 'pas voisines');
  const fin = constellation(sombre);
  assert.equal(fin.traces.length, 4);
  assert.equal(fin.fini, true);
  assert.deepEqual(tournerLampe(fin, 'l1', 90), fin, 'plus rien ne change après la fin');
});

test('mission bien menée : chemin sûr, corridor, ciel noir, énergie → equilibreNuit = 4', () => {
  const s = appliquer(creerParc(), versLeSol, detecteurs, enseigneEteinte, eteindreBureaux, toutRelier, constellation);
  const b = bilan(s);
  assert.deepEqual([b.securite, b.biodiversite, b.ciel, b.energie], [true, true, true, true]);
  assert.equal(scoreParc(s), 4);
  assert.match(conseilBilan(b), /éclairer juste/);
});

test('lampes allumées mais vers le sol : ciel visible, mais pas de corridor (equilibreNuit = 3)', () => {
  const s = appliquer(creerParc(), versLeSol, enseigneEteinte, eteindreBureaux, constellation);
  assert.equal(s.fini, true);
  assert.equal(scoreParc(s), 3);
  assert.match(conseilBilan(bilan(s)), /animaux/);
});

test('tout éteindre : ciel noir, mais le chemin n’est plus sûr', () => {
  const toutEteint = (s) => LAMPES.reduce((e, id) => basculerLampe(basculerLampe(e, id), id), s);
  const s = appliquer(creerParc(), toutEteint, enseigneEteinte, eteindreBureaux, toutRelier, constellation);
  assert.equal(bilan(s).securite, false);
  assert.equal(scoreParc(s), 3);
  assert.match(conseilBilan(bilan(s)), /chemin/);
});

test('conseils de Delbot pendant la mission : guident vers la prochaine étape', () => {
  assert.match(conseil(creerParc()), /tête vers le sol/);
  const sol = versLeSol(creerParc());
  assert.match(conseil(sol), /enseigne/);
  assert.match(conseil(appliquer(sol, enseigneEteinte, eteindreBureaux)), /bosquet/);
  assert.match(conseil(appliquer(sol, detecteurs, enseigneEteinte, eteindreBureaux, toutRelier)), /Cassiopée/);
  assert.match(conseil(basculerLampe(basculerLampe(sol, 'l1'), 'l1')), /éteint/);
});
