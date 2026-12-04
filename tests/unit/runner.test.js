import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRunner, RUNNER, canSkip } from '../../js/runner.js';

// Mini-jeu de course : logique pure (sans dessin), avancée à pas de temps fixes.
const DT = 1 / 60;
const run = (r, seconds, each = () => {}) => {
  for (let t = 0; t < seconds; t += DT) { each(r); r.step(DT); }
};
// Joueur automatique : saute quand un obstacle arrive devant Delbo.
const autoJump = (r) => {
  const s = r.state();
  const p = s.player;
  if (s.obstacles.some((o) => o.x > p.x + p.w && o.x - (p.x + p.w) < s.speed * 0.16)) r.press();
};

test('au départ : en attente, score 0, Delbo au sol', () => {
  const s = createRunner({ seed: 1 }).state();
  assert.equal(s.phase, 'ready');
  assert.equal(s.score, 0);
  assert.equal(s.player.y, 0);
  assert.deepEqual(s.obstacles, []);
});

test('rien ne bouge avant le départ', () => {
  const r = createRunner({ seed: 1 });
  run(r, 2);
  assert.equal(r.state().phase, 'ready');
  assert.equal(r.state().score, 0);
});

test('Espace (press) démarre la course, puis le score monte avec la distance', () => {
  const r = createRunner({ seed: 1 });
  r.press();
  assert.equal(r.state().phase, 'running');
  r.step(0.5);
  assert.ok(r.state().score > 0);
});

test('press pendant la course : saut, puis retour au sol ; pas de double saut', () => {
  const r = createRunner({ seed: 1 });
  r.press();
  r.press();
  r.step(DT);
  const vy = r.state().player.vy;
  assert.ok(r.state().player.y > 0, 'en l’air');
  r.press(); // en l'air : ignoré
  assert.equal(r.state().player.vy, vy);
  let top = 0;
  for (let i = 0; i < 120; i++) { r.step(DT); top = Math.max(top, r.state().player.y); }
  assert.equal(r.state().player.y, 0, 'retombe au sol');
  assert.ok(top > 60, `saute assez haut (${top})`);
});

test('les obstacles arrivent par la droite et avancent vers Delbo', () => {
  const r = createRunner({ seed: 2 });
  r.press();
  run(r, 1.2, autoJump);
  const [o] = r.state().obstacles;
  assert.ok(o, 'un obstacle est apparu');
  const x = o.x;
  r.step(0.1);
  assert.ok(r.state().obstacles.find((p) => p.id === o.id).x < x);
  assert.ok(RUNNER.kinds.includes(o.kind));
});

test('la vitesse augmente avec le temps, jusqu’à un maximum', () => {
  const r = createRunner({ seed: 3, goal: Infinity });
  r.press();
  const v0 = r.state().speed;
  run(r, 5, autoJump);
  assert.ok(r.state().speed > v0);
  run(r, 120, autoJump);
  assert.ok(r.state().speed <= RUNNER.maxSpeed);
});

test('toucher un obstacle termine la partie ; le meilleur score est gardé ; press relance à 0', () => {
  const r = createRunner({ seed: 4 });
  r.press();
  run(r, 10); // personne ne saute
  const s = r.state();
  assert.equal(s.phase, 'over');
  assert.ok(s.best >= s.score && s.score > 0);
  const frozen = s.score;
  r.step(1);
  assert.equal(r.state().score, frozen, 'figé après la chute');
  r.press();
  assert.equal(r.state().phase, 'running');
  assert.equal(r.state().score, 0);
  assert.equal(r.state().best, s.best);
  assert.equal(r.state().tries, 2);
});

test('en sautant au bon moment, on atteint l’objectif : la course est gagnée', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const r = createRunner({ seed, goal: 400 });
    r.press();
    run(r, 40, autoJump);
    assert.equal(r.state().phase, 'won', `graine ${seed}`);
    assert.ok(r.state().score >= 400);
  }
});

test('même graine → même course (tests reproductibles)', () => {
  const a = createRunner({ seed: 9 });
  const b = createRunner({ seed: 9 });
  a.press(); b.press();
  run(a, 3, autoJump); run(b, 3, autoJump);
  assert.deepEqual(a.state(), b.state());
});

test('state() renvoie une copie : la modifier ne change pas la course', () => {
  const r = createRunner({ seed: 1 });
  r.state().player.y = 99;
  assert.equal(r.state().player.y, 0);
});

test('canSkip : après 3 chutes, on peut passer la course (pour ne jamais bloquer l’histoire)', () => {
  assert.equal(canSkip({ phase: 'over', tries: 2 }), false);
  assert.equal(canSkip({ phase: 'over', tries: 3 }), true);
  assert.equal(canSkip({ phase: 'running', tries: 5 }), false);
  assert.equal(canSkip({ phase: 'ready', tries: 4 }), true, 'aussi entre deux essais');
});
