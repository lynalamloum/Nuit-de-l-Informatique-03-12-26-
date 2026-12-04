import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MENU, menuItems, showAccueil, savedStart, readReduce, writeReduce } from '../../js/accueil.js';

// Écran d'accueil (maquette de Jessy) : titre, ville de 2046 et six boutons.

const memory = (init = {}) => {
  const data = { ...init };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
};

test('six boutons, dans l’ordre de la maquette', () => {
  assert.deepEqual(MENU.map((m) => m.label),
    ['Nouvelle partie', 'Charger une partie', 'Paramètres', 'Archives', 'Crédits', 'Quitter']);
});

test('« Charger une partie » n’est possible que s’il existe une sauvegarde', () => {
  const charger = (items) => items.find((m) => m.id === 'charger');
  assert.equal(charger(menuItems({ hasSave: false })).disabled, true);
  assert.equal(charger(menuItems({ hasSave: true })).disabled, false);
  assert.ok(menuItems({ hasSave: false }).filter((m) => m.id !== 'charger').every((m) => !m.disabled));
});

test('l’accueil s’affiche au lancement, sauf quand une scène ou un chargement est demandé', () => {
  assert.equal(showAccueil(''), true);
  assert.equal(showAccueil('?objectif=0'), true);
  assert.equal(showAccueil('?scene=f04-oslo'), false);
  assert.equal(showAccueil('?charger=1'), false);
});

test('savedStart : reprend à la scène sauvegardée si elle existe encore', () => {
  const scenes = [{ id: 'f01-prologue' }, { id: 'f04-oslo' }];
  assert.equal(savedStart({ currentScene: 'f04-oslo' }, scenes, 'f01-prologue'), 'f04-oslo');
  assert.equal(savedStart({ currentScene: 's09-oslo' }, scenes, 'f01-prologue'), 'f01-prologue', 'ancienne scène v3');
  assert.equal(savedStart(null, scenes, 'f01-prologue'), 'f01-prologue');
});

test('paramètre « réduire les animations » : retenu, et sans erreur si le stockage est bloqué', () => {
  const s = memory();
  assert.equal(readReduce(s), false);
  writeReduce(s, true);
  assert.equal(readReduce(s), true);
  writeReduce(s, false);
  assert.equal(readReduce(s), false);
  const blocked = { getItem() { throw new Error('bloqué'); }, setItem() { throw new Error('bloqué'); } };
  assert.equal(readReduce(blocked), false);
  assert.doesNotThrow(() => writeReduce(blocked, true));
});
