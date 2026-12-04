import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FINAL_SCENES } from '../../js/story-final.js';
import { WHEEL_YEARS } from '../../js/wheel.js';
import { PAGES } from '../../js/carnet.js';
import { ENUMS } from '../../js/game-state.js';
import { POSES, spriteFor, decorImages } from '../../js/staging.js';

// Version finale des dialogues (Bible narrative intégrale, séquences 1 à 10), choisie par Jessy.
const byId = new Map(FINAL_SCENES.map((s) => [s.id, s]));
const texts = (id) => byId.get(id).steps.map((st) => st.text);
const names = (id) => byId.get(id).crowd.map((c) => c.name);
const choices = (id) => byId.get(id).steps.filter((st) => st.who === 'choice');
const all = FINAL_SCENES.flatMap((s) => s.steps.map((st) => ({ ...st, scene: s.id })));

test('final : parcours 2026 → 2046 → 2014 → 2034 → 2006 → 2012 → 2042 → 2018 → 2038 → 2022 → 2023 → 2025 → 2026', () => {
  assert.deepEqual(FINAL_SCENES.map((s) => s.year),
    [2026, 2046, 2046, 2014, 2034, 2006, 2012, 2042, 2018, 2038, 2022, 2023, 2025, 2026, 2026]);
  for (const s of FINAL_SCENES) assert.ok(WHEEL_YEARS.includes(s.year), s.id);
  FINAL_SCENES.forEach((s, i) => assert.ok(s.id.startsWith(`f${String(i + 1).padStart(2, '0')}-`), s.id));
});

test('final : répliques clés du document, mot pour mot', () => {
  assert.match(texts('f01-prologue').join(' '), /^.*Valentin ! Dis-moi que tu as une solution\. Le sujet de la Nuit de l'Info tombe dans quatre minutes/);
  assert.ok(texts('f01-prologue').includes('Anomalie de synchronisation. Coordonnées temporelles verrouillées : 3 décembre 2046. Transfert en cours.'));
  assert.ok(texts('f02-esplanade').some((t) => t.includes('Mais on est dans Detroit: Become Human ou quoi ?!')));
  assert.ok(texts('f04-oslo').some((t) => t.includes('Un enfant, un enseignant, un stylo et un livre peuvent changer le monde. L\'éducation est la seule solution.')));
  assert.ok(texts('f10-connor').some((t) => t.includes('J\'ai ouvert un dossier confidentiel : PROJET ORPHEUS.')));
  assert.ok(texts('f15-musee').includes('Ouvrons le Musée des Réussites aux étudiants !'));
});

test('final : chaque réplique de Delbot a une expression choisie, et elles varient', () => {
  const delbo = all.filter((st) => st.who === 'delbo');
  for (const st of delbo) assert.ok(POSES.includes(st.pose), `${st.scene} : « ${st.text.slice(0, 40)} » sans expression`);
  assert.ok(new Set(delbo.map((st) => st.pose)).size >= 7, 'au moins 7 expressions différentes');
  for (const s of FINAL_SCENES) {
    const p = s.steps.filter((st) => st.who === 'delbo').map((st) => st.pose);
    if (p.length >= 3) assert.ok(new Set(p).size >= 2, `${s.id} : Delbot garde toujours la même tête`);
  }
});

test('final : personnages à leur place (Connor seulement en 2038, Margaret en 2046, Malala en 2014, Valentin en 2026)', () => {
  for (const s of FINAL_SCENES) {
    if (names(s.id).includes('Connor')) assert.equal(s.id, 'f10-connor');
    if (names(s.id).includes('Margaret')) assert.equal(s.year, 2046, s.id);
    if (names(s.id).includes('Valentin')) assert.equal(s.year, 2026, s.id);
  }
  assert.deepEqual(names('f04-oslo'), ['Malala']);
  assert.deepEqual(names('f08-2042'), ['Le père', 'Eli']);
  assert.deepEqual(names('f12-2023'), ['Geoffrey Hinton', 'Sam Altman', 'Demis Hassabis', 'Dario Amodei', 'Yoshua Bengio']);
});

test('final : chaque personnage a une image', () => {
  for (const s of FINAL_SCENES) {
    for (const c of s.crowd) assert.ok(spriteFor(c.id, 'default'), `${s.id} : pas d'image pour ${c.name}`);
  }
});

test('final : pas de fond gris, chaque scène fait défiler au moins 2 images qui existent', () => {
  for (const s of FINAL_SCENES) {
    const imgs = decorImages(s);
    assert.ok(imgs.length >= 2, `${s.id} : ${imgs.length} image(s)`);
    for (const src of imgs) assert.ok(existsSync(src), `${s.id} : ${src} manquant`);
    for (const st of s.steps) if (st.decor) assert.ok(imgs.includes(`assets/decors/${st.decor}.jpg`), `${s.id} : ${st.decor} hors du diaporama`);
  }
});

test('final : choix gardés (société, Connor, 2022, 2023, 2025), sans réplique ajoutée', () => {
  const setOf = (ch) => ch.options.map((o) => o.effects?.set ?? {});
  assert.deepEqual(setOf(choices('f02-esplanade')[0]).map((x) => x.position_societe), ENUMS.position_societe);
  assert.equal(choices('f10-connor')[0].options.length, 3);
  assert.deepEqual(setOf(choices('f11-2022')[0]).map((x) => x.vision_ia_finale), ENUMS.vision_ia_finale);
  assert.deepEqual(setOf(choices('f12-2023')[0]).map((x) => x.regulation), ENUMS.regulation);
  assert.deepEqual(setOf(choices('f13-2025')[0]).map((x) => x.vision_ia), ENUMS.vision_ia);
  assert.ok(all.every((st) => !st.only || st.who === 'game'), 'seuls les mini-jeux dépendent des choix');
});

test('final : mini-jeux (serpent avec Margaret, « Rendre la nuit » en 2042, course avec Connor, vol au retour)', () => {
  const games = all.filter((st) => st.who === 'game' || st.who === 'minigame').map((st) => `${st.scene}:${st.game ?? st.id}`);
  assert.deepEqual(games, ['f03-margaret:serpent', 'f03-margaret:traversee', 'f08-2042:rendre-la-nuit', 'f10-connor:course', 'f10-connor:course', 'f14-retour:vol']);
});

test('final : chaque page du carnet est obtenue quelque part', () => {
  const unlocked = new Set();
  for (const st of all) {
    (st.effects?.unlock ?? []).forEach((id) => unlocked.add(id));
    (st.options ?? []).forEach((o) => (o.effects?.unlock ?? []).forEach((id) => unlocked.add(id)));
  }
  assert.deepEqual([...unlocked].sort(), PAGES.map((p) => p.id).sort());
});

test('final : dernier dialogue Delbot / Valentin (Nanterre, décembre 2026), mot pour mot', () => {
  const t = texts('f14-retour');
  const joined = t.join(' ');
  assert.ok(t.includes('Le terminal de la salle de réunion de Nanterre crépite une dernière fois avant de stabiliser sa fréquence. Nous sommes revenus en décembre 2026. Face à Valentin, l\'unité Delbot projette sur l\'écran mural l\'ensemble des archives restaurées, du badge 1202 de Margaret Hamilton jusqu\'aux relevés environnementaux de 2042.'));
  assert.match(joined, /Tu\.\.\. tu as remonté tout le fil \? Les journaux de 2038, l'accès au serveur, les alertes de 2023\.\.\./);
  assert.match(joined, /Une page blanche ne protège personne, Valentin\./);
  assert.match(joined, /Margaret Hamilton n'a pas renoncé\. Elle a inventé la rigueur de l'ingénierie logicielle/);
  assert.match(joined, /On ne cache plus les erreurs, on s'en sert comme d'une boussole\./);
  assert.equal(t.at(-1), 'L\'avenir n\'est pas écrit : il reste entre nos mains.');
  // les didascalies deviennent des expressions de Valentin, pas du texte
  assert.ok(!joined.includes('reculant d\'un pas'));
  const valentin = byId.get('f14-retour').steps.filter((st) => st.crowd === 'valentin').map((st) => st.pose);
  assert.ok(new Set(valentin).size >= 3, `expressions de Valentin : ${valentin}`);
});
