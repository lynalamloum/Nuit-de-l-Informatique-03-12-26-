import { test } from 'node:test';
import assert from 'node:assert/strict';
import { V3_SCENES } from '../../js/story-v3.js';
import { WHEEL_YEARS } from '../../js/wheel.js';
import { PAGES } from '../../js/carnet.js';
import { ENUMS } from '../../js/game-state.js';

// Scénario v3 (LYNA_Scenario_v3.pdf) : S01 à S18, dans l'ordre du document.
const WHO = new Set(['narration', 'delbo', 'thought', 'valchat', 'crowd', 'choice', 'game']);
const byId = new Map(V3_SCENES.map((s) => [s.id, s]));
const texts = (id) => byId.get(id).steps.map((st) => st.text);
const choices = (id) => byId.get(id).steps.filter((st) => st.who === 'choice');
const names = (id) => byId.get(id).crowd.map((c) => c.name);

test('v3 : 18 scènes, dans l’ordre S01 → S18, années sur la roue', () => {
  assert.equal(V3_SCENES.length, 18);
  V3_SCENES.forEach((s, i) => assert.ok(s.id.startsWith(`s${String(i + 1).padStart(2, '0')}-`), s.id));
  assert.deepEqual(V3_SCENES.map((s) => s.year),
    [2026, 2026, 2046, 2046, 2046, 2046, 2046, 2046, 2014, 2046, 2025, 2023, 2022, 2046, 2046, 2046, 2046, 2026]);
  for (const s of V3_SCENES) assert.ok(WHEEL_YEARS.includes(s.year), `${s.id} : ${s.year}`);
});

test('v3 : locuteurs connus, textes non vides, figurants présents, sorties branchées ailleurs', () => {
  for (const s of V3_SCENES) {
    const ids = new Set(s.crowd.map((c) => c.id));
    assert.equal(s.exit, undefined, s.id);
    s.steps.forEach((st, i) => {
      assert.ok(WHO.has(st.who), `${s.id}[${i}] who=${st.who}`);
      assert.ok(st.text.trim(), `${s.id}[${i}] texte vide`);
      if (st.who === 'crowd') assert.ok(ids.has(st.crowd), `${s.id} : figurant inconnu ${st.crowd}`);
    });
  }
});

test('S01 : Delbot et Valentin à la Nuit de l’Info, première réplique du document', () => {
  assert.match(texts('s01-batiment-g')[0], /3 décembre 2026, 16 h 35/);
  assert.match(texts('s01-batiment-g')[1], /^Valentin ! Dis-moi que tu as une solution/);
  assert.deepEqual(names('s01-batiment-g'), ['Valentin']);
});

test('S03 : le panneau montre la date avant que Valchat annonce 2046', () => {
  const t = texts('s03-esplanade');
  const panneau = t.findIndex((x) => /03\/12\/2046/.test(x));
  const annonce = t.findIndex((x) => /Nous sommes désormais le 3 décembre 2046/.test(x));
  assert.ok(panneau !== -1 && annonce > panneau);
});

test('Connor n’apparaît que dans S10, Margaret à partir de S06, Valentin en 2026', () => {
  for (const s of V3_SCENES) {
    if (s.id !== 's10-connor') assert.ok(!names(s.id).includes('Connor'), s.id);
    if (names(s.id).includes('Valentin')) assert.equal(s.year, 2026, s.id);
  }
  assert.ok(names('s06-margaret').includes('Margaret'));
  assert.ok(!names('s04-centre-cortical').includes('Margaret'));
});

test('les choix du scénario et leurs variables', () => {
  const setOf = (ch) => ch.options.map((o) => o.effects?.set ?? {});
  assert.deepEqual(setOf(choices('s05-choix-societe')[0]).map((x) => x.position_societe), ENUMS.position_societe);
  assert.deepEqual(setOf(choices('s11-2025')[0]).map((x) => x.vision_ia), ENUMS.vision_ia);
  assert.deepEqual(setOf(choices('s12-2023')[0]).map((x) => x.regulation), ENUMS.regulation);
  assert.deepEqual(setOf(choices('s13-2022')[0]).map((x) => x.vision_ia_finale), ENUMS.vision_ia_finale);
  const [premiere, roue] = choices('s10-connor');
  assert.equal(premiere.options.length, 3);
  assert.deepEqual(setOf(roue), [{ objet_montre: false }, { objet_montre: true }, { curiosite_connor: true }]);
});

test('chaque page du carnet est obtenue quelque part dans l’histoire', () => {
  const unlocked = new Set();
  for (const s of V3_SCENES) {
    for (const st of s.steps) {
      (st.effects?.unlock ?? []).forEach((id) => unlocked.add(id));
      (st.options ?? []).forEach((o) => (o.effects?.unlock ?? []).forEach((id) => unlocked.add(id)));
    }
  }
  assert.deepEqual([...unlocked].sort(), PAGES.map((p) => p.id).sort());
});

test('S18 : la conclusion de Delbot dépend du premier choix, puis « Le futur n’est pas écrit. »', () => {
  const steps = byId.get('s18-revelation').steps;
  const conds = steps.filter((st) => st.only?.variable === 'position_societe').map((st) => st.only.value);
  assert.deepEqual(conds, ENUMS.position_societe);
  assert.equal(steps.at(-1).text, 'Le futur n\'est pas écrit.');
});

test('décors : on réutilise les décors existants (Oslo 2014, ville future pour 2046, labo pour 2025)', () => {
  const themes = Object.fromEntries(V3_SCENES.map((s) => [s.id, s.theme]));
  assert.equal(themes['s09-oslo'], 't2014');
  assert.equal(themes['s11-2025'], 't2012');
  for (const s of V3_SCENES.filter((x) => x.year === 2046)) assert.equal(s.theme, 't2042', s.id);
});

test('S10 : course si Delbot esquive Connor ou cache la Roue, sinon une course de secours (règle de Jessy)', () => {
  const games = byId.get('s10-connor').steps.filter((st) => st.who === 'game');
  assert.ok(games.every((g) => g.game === 'course'));
  assert.deepEqual(games.map((g) => g.only), [
    { choice: 'choix1', option: 'C' },
    { choice: 'choix2', option: 'A' },
    { variable: 'course_faite', value: false },
  ]);
});

test('mini-jeux : serpent en S06 et vol en S18 pour tout le monde (choix de Jessy)', () => {
  const where = V3_SCENES.flatMap((s) => s.steps.filter((st) => st.who === 'game' && !st.only).map((st) => `${s.id}:${st.game}`));
  assert.deepEqual(where, ['s06-margaret:serpent', 's18-revelation:vol']);
});
