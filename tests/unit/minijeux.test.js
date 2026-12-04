import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, START_SCENE } from '../../js/histoire.js';
import { createStoryEngine } from '../../js/story-engine.js';
import { createGameState } from '../../js/game-state.js';

// Règle de Jessy : quels que soient les choix, chaque partie contient au moins une fois
// la course de Delbo, le vol de Valentin et le serpent de Margaret.
// (« Rendre la nuit », le mini-jeu de la partie environnement, est aussi joué en 2042.)
// On joue l'histoire pour TOUTES les combinaisons de choix (3 options × 5 choix = 243 parties).

function play(picks) {
  const game = createGameState({ startScene: START_SCENE });
  const engine = createStoryEngine(SCENES, START_SCENE, { game });
  const games = [];
  let r = { type: 'step', step: engine.step() };
  let choice = 0;
  for (let i = 0; i < 2000 && r.type !== 'end'; i++) {
    if (r.step?.who === 'game') games.push(`${engine.scene().id}:${r.step.game}`);
    if (engine.awaitingChoice()) r = engine.choose(engine.step().options[picks[choice++]].key);
    else if (engine.awaitingTravel()) r = engine.travel();
    else r = engine.next();
  }
  assert.equal(r.type, 'end', `partie ${picks} terminée`);
  return { games, choices: choice };
}

const combos = (n) => (n === 0 ? [[]] : combos(n - 1).flatMap((c) => [0, 1, 2].map((k) => [...c, k])));

test('l’histoire a 5 choix', () => {
  assert.equal(play([0, 0, 0, 0, 0]).choices, 5);
});

test('chaque chemin contient la course, le vol et le serpent au moins une fois', () => {
  for (const picks of combos(5)) {
    const kinds = new Set(play(picks).games.map((g) => g.split(':')[1]));
    assert.deepEqual([...kinds].sort(), ['course', 'serpent', 'vol'], `choix ${picks.join('')}`);
  }
});

test('placement : serpent avec Margaret, course avec Connor, vol au retour en 2026', () => {
  const { games } = play([0, 0, 0, 0, 0]);
  assert.deepEqual(games, ['f03-margaret:serpent', 'f10-connor:course', 'f14-retour:vol']);
});

test('esquiver Connor lance la course tout de suite, sans course de secours ensuite', () => {
  const { games } = play([0, 2, 0, 0, 0]);
  assert.deepEqual(games.filter((g) => g.endsWith('course')), ['f10-connor:course']);
});

test('objectif 0 (démo, tests du navigateur) : chaque mini-jeu est gagné dès le départ', async () => {
  const { createRunner } = await import('../../js/runner.js');
  const { createFlyer } = await import('../../js/flyer.js');
  const { createSnake } = await import('../../js/snake.js');
  for (const create of [createRunner, createFlyer, createSnake]) {
    const g = create({ seed: 1, goal: 0 });
    g.press();
    g.step(0.2);
    assert.equal(g.state().phase, 'won', create.name);
  }
});
