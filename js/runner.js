// Mini-jeu de course de Delbo : logique pure (sans dessin), testée dans tests/unit/runner.test.js.
// Unités : pixels et secondes. y = hauteur au-dessus du sol (0 = au sol).
// press() : démarre (ou relance) la course, puis fait sauter Delbo.

export const RUNNER = {
  gravity: 2400,
  jumpSpeed: 760,
  startSpeed: 300,
  acceleration: 9, // px/s gagnés chaque seconde
  maxSpeed: 620,
  pointsPerPixel: 0.1,
  spawnX: 640, // les obstacles apparaissent hors de l'écran, à droite
  gap: [1.0, 1.9], // secondes entre deux obstacles (au hasard dans cet intervalle)
  kinds: ['borne', 'robot', 'drone-bas'], // décor 2046 : borne d'identité, robot livreur, drone posé
  sizes: { borne: [18, 40], robot: [30, 32], 'drone-bas': [40, 22] },
  margin: 6, // hitbox un peu plus petite que le dessin : moins frustrant
};

const PLAYER = { x: 50, w: 34, h: 46 };

/** Petit générateur pseudo-aléatoire (mulberry32) : même graine → même course. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRunner({ seed = Date.now(), goal = 500 } = {}) {
  const rand = random(seed);
  let s = fresh();
  let best = 0;
  let tries = 0;
  let nextId = 1;

  function fresh() {
    return {
      phase: 'ready', score: 0, distance: 0, speed: RUNNER.startSpeed, untilSpawn: 0.6,
      player: { ...PLAYER, y: 0, vy: 0 }, obstacles: [],
    };
  }

  const between = ([lo, hi]) => lo + rand() * (hi - lo);

  function spawn() {
    const kind = RUNNER.kinds[Math.floor(rand() * RUNNER.kinds.length)];
    const [w, h] = RUNNER.sizes[kind];
    s.obstacles.push({ id: nextId++, kind, x: RUNNER.spawnX, w, h });
    s.untilSpawn = between(RUNNER.gap);
  }

  function hits(o) {
    const p = s.player;
    const m = RUNNER.margin;
    return p.x + p.w - m > o.x + m && p.x + m < o.x + o.w - m && p.y + m < o.h - m / 2;
  }

  return {
    press() {
      if (s.phase === 'running') {
        if (s.player.y === 0) s.player.vy = RUNNER.jumpSpeed;
        return;
      }
      s = fresh();
      s.phase = 'running';
      tries += 1;
    },

    step(dt) {
      if (s.phase !== 'running') return;
      const p = s.player;
      if (p.y > 0 || p.vy > 0) {
        p.vy -= RUNNER.gravity * dt;
        p.y = Math.max(0, p.y + p.vy * dt);
        if (p.y === 0) p.vy = 0;
      }
      s.speed = Math.min(RUNNER.maxSpeed, s.speed + RUNNER.acceleration * dt);
      s.distance += s.speed * dt;
      s.score = Math.floor(s.distance * RUNNER.pointsPerPixel);
      s.obstacles.forEach((o) => { o.x -= s.speed * dt; });
      s.obstacles = s.obstacles.filter((o) => o.x + o.w > -20);
      s.untilSpawn -= dt;
      if (s.untilSpawn <= 0) spawn();
      if (s.obstacles.some(hits)) s.phase = 'over';
      else if (s.score >= goal) s.phase = 'won';
      best = Math.max(best, s.score);
    },

    state() {
      return {
        ...s, best, tries, goal,
        player: { ...s.player },
        obstacles: s.obstacles.map((o) => ({ ...o })),
      };
    },
  };
}

/** Après 3 essais ratés, un bouton « Passer » apparaît : la course ne bloque jamais l'histoire. */
export const canSkip = ({ phase, tries }) => phase !== 'running' && tries >= 3;
