// Mini-jeu du serpent de Margaret : logique pure (sans dessin), testée dans tests/unit/snake.test.js.
// Margaret tire un câble dans la borne d'archives et ramasse des fragments de mémoire.
// turn(dir) : démarre puis change de direction ; press() relance après une perte.
import { random, pick } from './rng.js';

export const SNAKE = { cols: 20, rows: 12, tick: 0.14 };

const MOVES = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

export function createSnake({ seed = Date.now(), goal = 12, length = 3 } = {}) {
  const rand = random(seed);
  let s = fresh();
  let best = 0;
  let tries = 0;

  function fresh() {
    const y = Math.floor(SNAKE.rows / 2);
    const body = Array.from({ length }, (_, i) => ({ x: length + 1 - i, y }));
    const g = { phase: 'ready', score: 0, dir: 'right', next: 'right', body, food: null, clock: 0 };
    g.food = placeFood(g.body);
    return g;
  }

  function placeFood(body) {
    const free = [];
    for (let y = 0; y < SNAKE.rows; y++) {
      for (let x = 0; x < SNAKE.cols; x++) if (!body.some((c) => c.x === x && c.y === y)) free.push({ x, y });
    }
    return free[pick(rand, free.length)];
  }

  function start() {
    s = fresh();
    s.phase = 'running';
    tries += 1;
  }

  function move() {
    s.dir = s.next;
    const [dx, dy] = MOVES[s.dir];
    const head = { x: s.body[0].x + dx, y: s.body[0].y + dy };
    const eats = head.x === s.food.x && head.y === s.food.y;
    const body = eats ? s.body : s.body.slice(0, -1); // la queue se libère si on ne grandit pas
    const out = head.x < 0 || head.y < 0 || head.x >= SNAKE.cols || head.y >= SNAKE.rows;
    if (out || body.some((c) => c.x === head.x && c.y === head.y)) { s.phase = 'over'; return; }
    s.body = [head, ...body];
    if (eats) {
      s.score += 1;
      if (s.score >= goal) { s.phase = 'won'; return; }
      s.food = placeFood(s.body);
    }
  }

  return {
    /** Flèche, ZQSD ou glissement : change la direction (jamais de demi-tour). */
    turn(dir) {
      if (s.phase === 'ready') start();
      if (s.phase !== 'running') return;
      if (dir !== OPPOSITE[s.dir]) s.next = dir;
    },

    /** Espace : démarre, ou relance après une perte. */
    press() {
      if (s.phase === 'ready' || s.phase === 'over') start();
    },

    step(dt) {
      if (s.phase !== 'running') return;
      if (s.score >= goal) { s.phase = 'won'; return; } // objectif 0 : démo
      s.clock += dt;
      while (s.clock >= SNAKE.tick - 1e-9 && s.phase === 'running') {
        s.clock -= SNAKE.tick;
        move();
      }
      best = Math.max(best, s.score);
    },

    state() {
      return { ...s, best, tries, goal, body: s.body.map((c) => ({ ...c })), food: { ...s.food } };
    },
  };
}
