import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGameState, loadGameState, hasSave, clearSave, SAVE_KEY } from '../../js/game-state.js';

// --- État initial (bible §9 « Variables minimales ») ---

test('état initial : variables de la bible à leur valeur de départ', () => {
  const g = createGameState();
  const v = g.variables();
  const bible = ['confianceConnor', 'confianceMina', 'visionProgres', 'archives', 'equilibreNuit', 'preuvesValentin'];
  assert.deepEqual(Object.fromEntries(bible.map((k) => [k, v[k]])), {
    confianceConnor: 0,
    confianceMina: 0,
    visionProgres: 'equilibre',
    archives: [],
    equilibreNuit: 0,
    preuvesValentin: 0,
  });
  assert.equal(g.currentScene(), 'prologue_2026');
});

test('on peut choisir la scène de départ', () => {
  assert.equal(createGameState({ startScene: 'intro-2014' }).currentScene(), 'intro-2014');
});

// --- setVariable(name, value) ---

test('setVariable change une variable', () => {
  const g = createGameState();
  g.setVariable('confianceConnor', 2);
  assert.equal(g.get('confianceConnor'), 2);
});

test('setVariable garde les nombres dans leurs bornes (§5)', () => {
  const g = createGameState();
  g.setVariable('confianceConnor', 9);
  g.setVariable('confianceMina', 5);
  g.setVariable('equilibreNuit', 7);
  g.setVariable('preuvesValentin', -2);
  assert.equal(g.get('confianceConnor'), 3);
  assert.equal(g.get('confianceMina'), 2);
  assert.equal(g.get('equilibreNuit'), 4);
  assert.equal(g.get('preuvesValentin'), 0);
});

test('visionProgres n’accepte que prudence / equilibre / liberte', () => {
  const g = createGameState();
  g.setVariable('visionProgres', 'liberte');
  assert.equal(g.get('visionProgres'), 'liberte');
  assert.throws(() => g.setVariable('visionProgres', 'chaos'), /visionProgres/);
});

test('setVariable refuse une variable inconnue (faute de frappe)', () => {
  const g = createGameState();
  assert.throws(() => g.setVariable('confianceConor', 1), /inconnue/i);
});

test('archives ne se modifie pas avec setVariable (utiliser unlockArchive)', () => {
  const g = createGameState();
  assert.throws(() => g.setVariable('archives', ['x']), /unlockArchive/);
});

test('addVariable ajoute (ou retire) des points, toujours dans les bornes', () => {
  const g = createGameState();
  g.addVariable('confianceConnor', 1);
  g.addVariable('confianceConnor', 1);
  assert.equal(g.get('confianceConnor'), 2);
  g.addVariable('confianceMina', -1);
  assert.equal(g.get('confianceMina'), 0);
});

test('variables() renvoie une copie : la modifier ne change pas le jeu', () => {
  const g = createGameState();
  const v = g.variables();
  v.confianceConnor = 3;
  v.archives.push('triche');
  assert.equal(g.get('confianceConnor'), 0);
  assert.deepEqual(g.get('archives'), []);
});

// --- unlockArchive(id) ---

test('unlockArchive ajoute une archive et dit si elle est nouvelle', () => {
  const g = createGameState();
  assert.equal(g.unlockArchive('malala-2014'), true);
  assert.deepEqual(g.get('archives'), ['malala-2014']);
});

test('unlockArchive ne compte pas deux fois la même archive', () => {
  const g = createGameState();
  g.unlockArchive('malala-2014');
  assert.equal(g.unlockArchive('malala-2014'), false);
  assert.deepEqual(g.get('archives'), ['malala-2014']);
});

test('unlockArchive garde l’ordre de découverte', () => {
  const g = createGameState();
  g.unlockArchive('b');
  g.unlockArchive('a');
  assert.deepEqual(g.get('archives'), ['b', 'a']);
  assert.equal(g.hasArchive('a'), true);
  assert.equal(g.hasArchive('z'), false);
});

test('unlockArchive refuse un identifiant vide', () => {
  assert.throws(() => createGameState().unlockArchive(''), /archive/i);
});

// --- condition(variable, operator, value) ---

test('condition compare un nombre avec ==, !=, >, >=, <, <=', () => {
  const g = createGameState();
  g.setVariable('confianceConnor', 2);
  assert.equal(g.condition('confianceConnor', '==', 2), true);
  assert.equal(g.condition('confianceConnor', '!=', 2), false);
  assert.equal(g.condition('confianceConnor', '>', 1), true);
  assert.equal(g.condition('confianceConnor', '>=', 3), false);
  assert.equal(g.condition('confianceConnor', '<', 3), true);
  assert.equal(g.condition('confianceConnor', '<=', 1), false);
});

test('condition sur visionProgres (texte)', () => {
  const g = createGameState();
  g.setVariable('visionProgres', 'prudence');
  assert.equal(g.condition('visionProgres', '==', 'prudence'), true);
  assert.equal(g.condition('visionProgres', '!=', 'liberte'), true);
});

test('condition sur archives : un nombre compare le nombre d’archives (fins A et D)', () => {
  const g = createGameState();
  ['a', 'b', 'c', 'd'].forEach((id) => g.unlockArchive(id));
  assert.equal(g.condition('archives', '>=', 4), true);
  assert.equal(g.condition('archives', '<', 3), false);
});

test('condition sur archives : « contient » teste une archive précise', () => {
  const g = createGameState();
  g.unlockArchive('malala-2014');
  assert.equal(g.condition('archives', 'contient', 'malala-2014'), true);
  assert.equal(g.condition('archives', 'contient', 'iss-2006'), false);
});

test('condition refuse un opérateur inconnu ou une variable inconnue', () => {
  const g = createGameState();
  assert.throws(() => g.condition('confianceConnor', '=>', 1), /opérateur/i);
  assert.throws(() => g.condition('confiance', '>', 1), /inconnue/i);
});

// --- nextScene(id) ---

test('nextScene change la scène courante', () => {
  const g = createGameState();
  g.nextScene('acte1_2046');
  assert.equal(g.currentScene(), 'acte1_2046');
});

test('nextScene refuse un identifiant vide', () => {
  assert.throws(() => createGameState().nextScene(''), /scène/i);
});

// --- applyEffects(effects) : les effets d’un choix (bible §9 « Choice : label, effects, nextLine ») ---

test('applyEffects applique set, add et unlock en une fois', () => {
  const g = createGameState();
  g.applyEffects({
    set: { visionProgres: 'liberte' },
    add: { confianceConnor: 1, preuvesValentin: 1 },
    unlock: ['malala-2014'],
  });
  assert.equal(g.get('visionProgres'), 'liberte');
  assert.equal(g.get('confianceConnor'), 1);
  assert.equal(g.get('preuvesValentin'), 1);
  assert.deepEqual(g.get('archives'), ['malala-2014']);
});

test('applyEffects sans effet ne change rien', () => {
  const g = createGameState();
  g.applyEffects();
  g.applyEffects({});
  assert.deepEqual(g.variables(), createGameState().variables());
});

// --- Sauvegarde (stockage local, bible annexe §7) ---

/** Faux localStorage pour les tests. */
function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}

test('save puis loadGameState retrouve la scène, les variables et les archives', () => {
  const storage = fakeStorage();
  const g = createGameState();
  g.nextScene('acte3_2018');
  g.setVariable('confianceMina', 2);
  g.setVariable('visionProgres', 'prudence');
  g.unlockArchive('malala-2014');
  g.save(storage);

  const back = loadGameState(storage);
  assert.equal(back.currentScene(), 'acte3_2018');
  assert.deepEqual(back.variables(), g.variables());
});

test('la sauvegarde est du JSON sous une seule clé', () => {
  const storage = fakeStorage();
  createGameState().save(storage);
  assert.deepEqual(Object.keys(storage.data), [SAVE_KEY]);
  assert.doesNotThrow(() => JSON.parse(storage.data[SAVE_KEY]));
});

test('sans sauvegarde, loadGameState démarre une nouvelle partie', () => {
  const g = loadGameState(fakeStorage(), { startScene: 'intro-2014' });
  assert.equal(g.currentScene(), 'intro-2014');
  assert.deepEqual(g.variables(), createGameState().variables());
});

test('une sauvegarde abîmée ne bloque pas le jeu : nouvelle partie', () => {
  const g = loadGameState(fakeStorage({ [SAVE_KEY]: '{pas du json' }));
  assert.equal(g.currentScene(), 'prologue_2026');
});

test('une sauvegarde trafiquée est remise dans les bornes', () => {
  const storage = fakeStorage({
    [SAVE_KEY]: JSON.stringify({
      currentScene: 'acte2_2042',
      variables: { confianceConnor: 99, visionProgres: 'chaos', archives: ['a', 'a', 'b'], inconnue: 1 },
    }),
  });
  const g = loadGameState(storage);
  assert.equal(g.currentScene(), 'acte2_2042');
  assert.equal(g.get('confianceConnor'), 3);
  assert.equal(g.get('visionProgres'), 'equilibre');
  assert.deepEqual(g.get('archives'), ['a', 'b']);
});

test('hasSave et clearSave', () => {
  const storage = fakeStorage();
  assert.equal(hasSave(storage), false);
  createGameState().save(storage);
  assert.equal(hasSave(storage), true);
  clearSave(storage);
  assert.equal(hasSave(storage), false);
});

test('si le stockage est indisponible (navigation privée), rien ne plante', () => {
  const broken = {
    getItem() { throw new Error('bloqué'); },
    setItem() { throw new Error('bloqué'); },
    removeItem() { throw new Error('bloqué'); },
  };
  assert.equal(createGameState().save(broken), false);
  assert.equal(loadGameState(broken).currentScene(), 'prologue_2026');
  assert.equal(hasSave(broken), false);
  assert.doesNotThrow(() => clearSave(broken));
});

test('setVariable refuse un nombre qui n’en est pas un', () => {
  const g = createGameState();
  assert.throws(() => g.setVariable('confianceConnor', 'beaucoup'), /nombre/);
  assert.equal(g.get('confianceConnor'), 0);
});

test('une archive invalide dans la sauvegarde n’efface pas les autres', () => {
  const storage = fakeStorage({
    [SAVE_KEY]: JSON.stringify({ variables: { archives: ['a', '', 42, 'b'], confianceMina: 'x' } }),
  });
  const g = loadGameState(storage);
  assert.deepEqual(g.get('archives'), ['a', 'b']);
  assert.equal(g.get('confianceMina'), 0);
});

// --- snapshot / restore (pour revenir en arrière) ---

test('restore remet la partie exactement comme au moment du snapshot', () => {
  const g = createGameState();
  g.setVariable('confianceConnor', 1);
  const snap = g.snapshot();
  g.addVariable('confianceConnor', 2);
  g.unlockArchive('x');
  g.nextScene('ailleurs');
  g.setVariable('visionProgres', 'liberte');
  g.restore(snap);
  assert.deepEqual(g.snapshot(), snap);
  assert.equal(g.get('confianceConnor'), 1);
  assert.deepEqual(g.get('archives'), []);
});

test('snapshot est une copie : la modifier ne change pas le jeu', () => {
  const g = createGameState();
  const snap = g.snapshot();
  snap.variables.archives.push('triche');
  assert.deepEqual(g.get('archives'), []);
});

// --- Variables du scénario v3 (§9.1) ---

test('v3 : variables de choix à « non choisi » au départ', () => {
  const g = createGameState();
  for (const name of ['position_societe', 'vision_ia', 'regulation', 'vision_ia_finale']) assert.equal(g.get(name), null, name);
  assert.equal(g.get('objet_montre'), false);
  assert.equal(g.get('curiosite_connor'), false);
  assert.equal(g.get('relation_margaret'), 0);
  assert.equal(g.get('course_faite'), false, 'la course de S10 n’a pas encore eu lieu');
  assert.deepEqual(g.get('pagesLues'), []);
});

test('v3 : les choix n’acceptent que leurs valeurs (§9.1)', () => {
  const g = createGameState();
  g.setVariable('position_societe', 'humain');
  g.setVariable('vision_ia', 'innovation_responsable');
  g.setVariable('regulation', 'encadrement');
  g.setVariable('vision_ia_finale', 'dependance');
  assert.equal(g.get('vision_ia'), 'innovation_responsable');
  assert.throws(() => g.setVariable('regulation', 'chaos'), /regulation/);
});

test('v3 : objet_montre et curiosite_connor sont vrai/faux, relation_margaret va de 0 à 2', () => {
  const g = createGameState();
  g.setVariable('objet_montre', true);
  assert.equal(g.get('objet_montre'), true);
  assert.throws(() => g.setVariable('curiosite_connor', 'oui'), /curiosite_connor/);
  g.setVariable('relation_margaret', 5);
  assert.equal(g.get('relation_margaret'), 2);
});

test('v3 : markRead marque une page lue, une seule fois', () => {
  const g = createGameState();
  g.unlockArchive('A01');
  assert.equal(g.markRead('A01'), true);
  assert.equal(g.markRead('A01'), false);
  assert.deepEqual(g.get('pagesLues'), ['A01']);
  const back = createGameState();
  back.restore(g.snapshot());
  assert.deepEqual(back.get('pagesLues'), ['A01']);
});

// --- Pièces temporelles, cartes mémoire, énigmes résolues (demande de Jessy) ---

test('pièces : on commence avec 2 pièces, jamais en dessous de 0', () => {
  const g = createGameState();
  assert.equal(g.get('pieces'), 2);
  g.addVariable('pieces', 5);
  assert.equal(g.get('pieces'), 7);
  g.addVariable('pieces', -20);
  assert.equal(g.get('pieces'), 0);
});

test('cartes et énigmes : listes sans doublon, gardées par la sauvegarde et le retour en arrière', () => {
  const g = createGameState();
  assert.deepEqual(g.get('cartes'), []);
  assert.equal(g.addTo('cartes', 'C01'), true);
  assert.equal(g.addTo('cartes', 'C01'), false);
  assert.equal(g.addTo('enigmes', 'E1'), true);
  assert.throws(() => g.addTo('pieces', 'x'), /pieces/);
  const snap = g.snapshot();
  g.addTo('cartes', 'C02');
  g.restore(snap);
  assert.deepEqual(g.get('cartes'), ['C01']);
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  g.save(storage);
  const back = loadGameState(storage);
  assert.deepEqual(back.get('cartes'), ['C01']);
  assert.deepEqual(back.get('enigmes'), ['E1']);
});
