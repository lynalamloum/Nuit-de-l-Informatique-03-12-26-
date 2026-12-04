import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSnake, SNAKE } from '../../js/snake.js';

// Mini-jeu du serpent de Margaret : elle tire un câble dans la borne et ramasse des fragments d'archive.
// Grille SNAKE.cols × SNAKE.rows ; la tête est le premier élément de `body`.
const tick = (g, n = 1) => { for (let i = 0; i < n; i++) g.step(SNAKE.tick); };

test('au départ : en attente, câble de 3 cases vers la droite, un fragment sur une case libre', () => {
  const s = createSnake({ seed: 1 }).state();
  assert.equal(s.phase, 'ready');
  assert.equal(s.body.length, 3);
  assert.equal(s.dir, 'right');
  assert.ok(!s.body.some((c) => c.x === s.food.x && c.y === s.food.y));
});

test('une direction (ou Espace) démarre ; le câble avance d’une case par tic', () => {
  const g = createSnake({ seed: 1 });
  g.turn('right');
  assert.equal(g.state().phase, 'running');
  const head = g.state().body[0];
  tick(g);
  assert.deepEqual(g.state().body[0], { x: head.x + 1, y: head.y });
  assert.equal(g.state().body.length, 3);
});

test('tourner change de direction, mais le demi-tour direct est interdit', () => {
  const g = createSnake({ seed: 1 });
  g.turn('right');
  g.turn('left');
  tick(g);
  assert.equal(g.state().dir, 'right');
  g.turn('up');
  tick(g);
  assert.equal(g.state().dir, 'up');
});

test('deux virages dans le même tic ne permettent pas de se retourner sur soi', () => {
  const g = createSnake({ seed: 1 });
  g.turn('right');
  g.turn('up');
  g.turn('left'); // ignoré : à droite → gauche en un seul tic
  tick(g);
  assert.equal(g.state().phase, 'running');
  assert.equal(g.state().dir, 'up');
});

test('toucher le bord termine la partie', () => {
  const g = createSnake({ seed: 1 });
  g.turn('right');
  tick(g, SNAKE.cols);
  assert.equal(g.state().phase, 'over');
});

test('ramasser un fragment : +1 point, le câble grandit, un nouveau fragment apparaît', () => {
  const g = createSnake({ seed: 2 });
  g.turn('right');
  const goTo = (target) => {
    for (let i = 0; i < 60 && g.state().score === 0; i++) {
      const h = g.state().body[0];
      if (h.x < target.x) g.turn('right'); else if (h.x > target.x) g.turn('left');
      else if (h.y < target.y) g.turn('down'); else g.turn('up');
      tick(g);
    }
  };
  const food = g.state().food;
  goTo(food);
  const s = g.state();
  assert.equal(s.score, 1);
  assert.equal(s.body.length, 4);
  assert.notDeepEqual(s.food, food);
});

test('se mordre (rentrer dans son câble) termine la partie', () => {
  const g = createSnake({ seed: 3, length: 6 });
  g.turn('right');
  for (const d of ['down', 'left', 'up']) { g.turn(d); tick(g); }
  assert.equal(g.state().phase, 'over');
});

test('objectif atteint : la partie est gagnée ; après une perte, Espace relance avec record gardé', () => {
  const g = createSnake({ seed: 4, goal: 1 });
  g.turn('right');
  for (let i = 0; i < 80 && g.state().phase === 'running'; i++) {
    const h = g.state().body[0];
    const f = g.state().food;
    if (h.x !== f.x) g.turn(h.x < f.x ? 'right' : 'left'); else g.turn(h.y < f.y ? 'down' : 'up');
    tick(g);
  }
  assert.equal(g.state().phase, 'won');

  const h = createSnake({ seed: 1 });
  h.turn('right');
  tick(h, SNAKE.cols);
  assert.equal(h.state().phase, 'over');
  h.turn('up');
  assert.equal(h.state().phase, 'over', 'une flèche ne relance pas : on ne recommence pas par erreur');
  h.press();
  assert.equal(h.state().phase, 'running');
  assert.equal(h.state().tries, 2);
});

test('le temps s’accumule : un demi-tic ne fait pas avancer, deux demi-tics oui', () => {
  const g = createSnake({ seed: 1 });
  g.turn('right');
  const x = g.state().body[0].x;
  g.step(SNAKE.tick / 2);
  assert.equal(g.state().body[0].x, x);
  g.step(SNAKE.tick / 2 + 1e-9);
  assert.equal(g.state().body[0].x, x + 1);
});
