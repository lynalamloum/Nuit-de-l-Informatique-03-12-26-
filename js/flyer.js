// Mini-jeu de vol de Valentin : logique pure (sans dessin), testée dans tests/unit/flyer.test.js.
// Valentin vole à travers des portes temporelles ; press() démarre puis donne un coup d'aile.
// Unités : pixels et secondes. y = hauteur depuis le haut de l'écran (0 = plafond).
import { random } from './rng.js';

export const FLYER = {
  width: 480,
  height: 320,
  gravity: 1300,
  flap: 380, // vitesse vers le haut après un coup d'aile
  maxFall: 520,
  speed: 150,
  gateWidth: 52,
  gap: 120, // hauteur du passage dans une porte
  spacing: 220, // distance entre deux portes
  margin: 30, // le passage reste loin du plafond et du sol
};

const PLAYER = { x: 110, r: 12 };

export function createFlyer({ seed = Date.now(), goal = 10 } = {}) {
  const rand = random(seed);
  let s = fresh();
  let best = 0;
  let tries = 0;
  let nextId = 1;

  function fresh() {
    return { phase: 'ready', score: 0, distance: 0, player: { ...PLAYER, y: FLYER.height / 2, vy: 0 }, gates: [], untilGate: 120 };
  }

  function addGate() {
    const lo = FLYER.margin + FLYER.gap / 2;
    const hi = FLYER.height - FLYER.margin - FLYER.gap / 2;
    s.gates.push({ id: nextId++, x: FLYER.width + 10, gapY: Math.round(lo + rand() * (hi - lo)), passed: false });
    s.untilGate = FLYER.spacing;
  }

  function crashed() {
    const p = s.player;
    if (p.y - p.r <= 0 || p.y + p.r >= FLYER.height) return true;
    return s.gates.some((g) => p.x + p.r > g.x && p.x - p.r < g.x + FLYER.gateWidth
      && (p.y - p.r < g.gapY - FLYER.gap / 2 || p.y + p.r > g.gapY + FLYER.gap / 2));
  }

  return {
    press() {
      if (s.phase !== 'running') {
        if (s.phase === 'won') return;
        s = fresh();
        s.phase = 'running';
        tries += 1;
      }
      s.player.vy = -FLYER.flap;
    },

    step(dt) {
      if (s.phase !== 'running') return;
      const p = s.player;
      p.vy = Math.min(FLYER.maxFall, p.vy + FLYER.gravity * dt);
      p.y += p.vy * dt;
      const dx = FLYER.speed * dt;
      s.distance += dx;
      s.gates.forEach((g) => { g.x -= dx; });
      s.untilGate -= dx;
      if (s.untilGate <= 0) addGate();
      for (const g of s.gates) {
        if (!g.passed && g.x + FLYER.gateWidth < p.x - p.r) { g.passed = true; s.score += 1; }
      }
      s.gates = s.gates.filter((g) => g.x + FLYER.gateWidth > -10);
      if (crashed()) s.phase = 'over';
      else if (s.score >= goal) s.phase = 'won';
      best = Math.max(best, s.score);
    },

    state() {
      return { ...s, best, tries, goal, player: { ...s.player }, gates: s.gates.map((g) => ({ ...g })) };
    },
  };
}
