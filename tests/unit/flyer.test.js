import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFlyer, FLYER } from '../../js/flyer.js';

// Mini-jeu de vol de Valentin : il bat des ailes (press) pour passer dans les portes temporelles.
// y = hauteur depuis le HAUT de l'écran (0 = plafond, FLYER.height = sol).
const DT = 1 / 60;
const run = (f, seconds, each = () => {}) => {
  for (let t = 0; t < seconds; t += DT) { each(f); f.step(DT); }
};
// Pilote automatique : remonte quand Valentin descend sous le centre de la prochaine porte.
const autopilot = (f) => {
  const s = f.state();
  const p = s.player;
  const gate = s.gates.find((g) => g.x + FLYER.gateWidth > p.x - p.r) ?? { gapY: FLYER.height / 2 };
  if (p.y > gate.gapY + 12 && p.vy > -50) f.press();
};

test('au départ : en attente, Valentin au milieu, aucune porte', () => {
  const s = createFlyer({ seed: 1 }).state();
  assert.equal(s.phase, 'ready');
  assert.equal(s.score, 0);
  assert.equal(s.player.y, FLYER.height / 2);
  assert.deepEqual(s.gates, []);
});

test('press démarre et donne un coup d’aile vers le haut ; sans rien faire, Valentin tombe', () => {
  const f = createFlyer({ seed: 1 });
  f.press();
  assert.equal(f.state().phase, 'running');
  f.step(DT);
  assert.ok(f.state().player.y < FLYER.height / 2, 'monte');
  run(f, 3);
  assert.equal(f.state().phase, 'over', 'tombe jusqu’au sol');
});

test('toucher le plafond termine aussi la partie', () => {
  const f = createFlyer({ seed: 1 });
  f.press();
  run(f, 2, (x) => { if (x.state().phase === 'running') x.press(); });
  assert.equal(f.state().phase, 'over');
});

test('les portes arrivent par la droite, avec un passage dans l’écran', () => {
  const f = createFlyer({ seed: 2 });
  f.press();
  run(f, 1.5, autopilot);
  const [g] = f.state().gates;
  assert.ok(g, 'une porte est apparue');
  assert.ok(g.gapY - FLYER.gap / 2 >= FLYER.margin && g.gapY + FLYER.gap / 2 <= FLYER.height - FLYER.margin);
  const x = g.x;
  f.step(0.1);
  assert.ok(f.state().gates.find((h) => h.id === g.id).x < x);
});

test('passer une porte rapporte 1 point ; l’objectif atteint, le vol est gagné', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const f = createFlyer({ seed, goal: 6 });
    f.press();
    run(f, 30, autopilot);
    assert.equal(f.state().phase, 'won', `graine ${seed}`);
    assert.equal(f.state().score, 6);
  }
});

test('après une chute : score figé, record gardé, press relance', () => {
  const f = createFlyer({ seed: 3 });
  f.press();
  run(f, 4, autopilot);
  run(f, 5);
  const s = f.state();
  assert.equal(s.phase, 'over');
  f.step(1);
  assert.deepEqual(f.state(), s);
  f.press();
  assert.equal(f.state().phase, 'running');
  assert.equal(f.state().score, 0);
  assert.equal(f.state().best, s.best);
  assert.equal(f.state().tries, 2);
});

test('même graine → même vol', () => {
  const a = createFlyer({ seed: 7 });
  const b = createFlyer({ seed: 7 });
  a.press(); b.press();
  run(a, 3, autopilot); run(b, 3, autopilot);
  assert.deepEqual(a.state(), b.state());
});
